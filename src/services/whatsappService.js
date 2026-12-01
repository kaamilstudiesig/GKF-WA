const axios = require('axios');
const env = require('../config/env');
const leadRepository = require('../db/leadRepository');
const identity = require('./identity');
const logger = require('../utils/logger');
const registry = require('../tenancy/registry');
const { OptedOutError } = require('./optOut');

/** The current tenant's WhatsApp number and token (tenant 1: the env vars). */
const creds = () => (registry.config() || { whatsapp: {} }).whatsapp;

/**
 * Meta WhatsApp Cloud API client. Sends from the current tenant's number with its
 * token. Without a token (local dev) or in tests, sends are simulated and still
 * recorded in the conversation.
 */
class WhatsAppService {
  constructor() {
    this.transport = null; // tests replace this to fake Meta responses
    this.retryDelayMs = 1000; // pause before retrying a follow-up in place (tests set 0)
  }

  get live() {
    if (this.transport) return true;
    const c = creds();
    return Boolean(c.accessToken && c.phoneNumberId && env.nodeEnv !== 'test');
  }

  async post(payload, timeout = 10000) {
    if (this.transport) return this.transport(payload);
    const c = creds();
    if (!c.accessToken || !c.phoneNumberId) throw new Error('This tenant has no WhatsApp number or token set');
    const url = `https://graph.facebook.com/${env.metaGraphApiVersion}/${c.phoneNumberId}/messages`;
    const res = await axios.post(url, payload, {
      headers: { Authorization: `Bearer ${c.accessToken}`, 'Content-Type': 'application/json' },
      timeout
    });
    return res.data;
  }

  /**
   * Sends a reply and records it in the conversation. Returns Meta's message id.
   * Optional extras: `buttons` (up to 3 reply buttons, titles up to 20 chars) and
   * `location` (a map pin sent right after the text).
   */
  async sendText(waId, text, { buttons = [], location = null, catalog = null } = {}) {
    if (!waId || !text) throw new Error('sendText needs a recipient and text');
    // Phone when we have it; otherwise Meta's business-scoped user ID (usernames).
    const target = identity.sendTarget(await leadRepository.findByWaId(waId), String(waId));
    if (!target) throw new Error('No phone number or WhatsApp user ID to send to');
    const to = target.to || target.recipient; // for logs (masked)

    const base = { messaging_product: 'whatsapp', recipient_type: 'individual', ...target };
    const replyButtons = (buttons || []).slice(0, 3).map(b => ({
      type: 'reply', reply: { id: String(b.id).slice(0, 256), title: String(b.title).slice(0, 20) }
    }));

    // K24: a catalog card ("View catalog") instead of the plain text, then the follow-up question with
    // the buttons. If Meta refuses the card as a bad request (400/404: no catalog connected, products
    // hidden), the plain text goes out instead. Anything else (network, 429, 5xx, 401/403 token
    // problems) throws as before: the worker retries the whole reply or alerts ops.
    if (catalog?.body && catalog.body.length <= 1024) {
      const card = { ...base, type: 'interactive', interactive: {
        type: 'catalog_message', body: { text: catalog.body },
        action: { name: 'catalog_message', ...(catalog.thumbnail ? { parameters: { thumbnail_product_retailer_id: catalog.thumbnail } } : {}) }
      } };
      let cardSent = false;
      let cardId = null;
      try {
        cardId = await this.deliver(card, to);
        cardSent = true;
      } catch (err) {
        const status = err.response?.status;
        if (status !== 400 && status !== 404) throw err;
        const e = err.response?.data?.error || {};
        logger.warn('Catalog card refused; sending the plain text instead', { status, code: e.code, subcode: e.error_subcode, error: e.message || err.message });
      }
      if (cardSent) {
        // From here on nothing may throw: the card has arrived, and a worker retry would send it twice.
        await this.saveQuietly({ messageId: cardId, waId, direction: 'out', text: `[Catalog] ${catalog.body}` });
        if (catalog.followUp) {
          const followPayload = replyButtons.length && catalog.followUp.length <= 1024
            ? { ...base, type: 'interactive', interactive: { type: 'button', body: { text: catalog.followUp }, action: { buttons: replyButtons } } }
            : { ...base, type: 'text', text: { preview_url: false, body: catalog.followUp } };
          const followId = await this.deliverWithRetry(followPayload, to);
          if (followId !== undefined) await this.saveQuietly({ messageId: followId, waId, direction: 'out', text: catalog.followUp });
        }
        return cardId;
      }
    }
    const payload = replyButtons.length && text.length <= 1024
      ? { ...base, type: 'interactive', interactive: { type: 'button', body: { text }, action: { buttons: replyButtons } } }
      : { ...base, type: 'text', text: { preview_url: false, body: text } };

    const messageId = await this.deliver(payload, to);
    await leadRepository.saveMessage({ messageId, waId, direction: 'out', text });

    if (location && Number.isFinite(location.latitude) && Number.isFinite(location.longitude)) {
      try {
        const pinId = await this.deliver({ ...base, type: 'location', location }, to);
        await leadRepository.saveMessage({ messageId: pinId, waId, direction: 'out', text: `[Location pin] ${location.name || ''}`.trim() });
      } catch (err) {
        // The text already went out; a missing pin is not worth resending the reply for.
        logger.warn('Could not send location pin', { error: err.response?.data?.error?.message || err.message });
      }
    }
    return messageId;
  }

  /**
   * Sends an approved template to a phone number (staff alerts). Not saved in any
   * lead's conversation. tpl: { name, language, body: [texts], button: URL suffix }.
   */
  async sendTemplate(phone, tpl, { staffAlert = false } = {}) {
    if (!/^[0-9]{8,15}$/.test(String(phone || ''))) throw new Error('sendTemplate needs a phone number');
    if (!tpl?.name) throw new Error('sendTemplate needs a template name');
    // K30: a lead who wrote STOP gets no templates (every template send goes through here).
    // Staff alerts go to staff, not leads: a staff number that once wrote STOP still gets them.
    if (!staffAlert && await leadRepository.isOptedOut(phone)) throw new OptedOutError();
    const components = [];
    if (tpl.body?.length) components.push({ type: 'body', parameters: tpl.body.map(text => ({ type: 'text', text: String(text) })) });
    if (tpl.button) components.push({ type: 'button', sub_type: 'url', index: '0', parameters: [{ type: 'text', text: String(tpl.button) }] });
    return this.deliver({
      messaging_product: 'whatsapp', recipient_type: 'individual', to: String(phone), type: 'template',
      template: { name: tpl.name, language: { code: tpl.language || 'en' }, components }
    }, String(phone));
  }

  /** Sends a picture by its public https link and records it in the conversation. Returns Meta's message id. */
  async sendImage(waId, link) {
    if (!waId || !/^https:\/\//.test(String(link || ''))) throw new Error('sendImage needs a recipient and an https link');
    const target = identity.sendTarget(await leadRepository.findByWaId(waId), String(waId));
    if (!target) throw new Error('No phone number or WhatsApp user ID to send to');
    const messageId = await this.deliver({ messaging_product: 'whatsapp', recipient_type: 'individual', ...target, type: 'image', image: { link } }, target.to || target.recipient);
    await this.saveQuietly({ messageId, waId, direction: 'out', text: '[Image]' });
    return messageId;
  }

  /** Saves a sent message to the conversation; a database error is logged, never thrown (K24 card path). */
  async saveQuietly(message) {
    try {
      await leadRepository.saveMessage(message);
    } catch (err) {
      logger.error('Sent message not saved to the conversation', { error: err.message });
    }
  }

  /**
   * Sends a payload, retrying network errors, 429 and 5xx in place (3 tries, short pauses).
   * Returns the message id, or undefined if it never went out (logged, not thrown).
   */
  async deliverWithRetry(payload, to, tries = 3) {
    for (let i = 1; i <= tries; i++) {
      try {
        return await this.deliver(payload, to);
      } catch (err) {
        const status = err.response?.status;
        const retryable = !status || status === 429 || status >= 500;
        if (!retryable || i === tries) {
          logger.warn('Could not send the follow-up after the catalog card', { status, error: err.response?.data?.error?.message || err.message });
          return undefined;
        }
        await new Promise(r => setTimeout(r, this.retryDelayMs * i));
      }
    }
    return undefined;
  }

  async deliver(payload, to) {
    if (!this.live) {
      logger.debug('Simulated WhatsApp send (no Meta token or test mode)', { to_suffix: to.slice(-4), type: payload.type });
      return `wamid.simulated_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    }
    const data = await this.post(payload);
    const messageId = data?.messages?.[0]?.id || null;
    logger.info('WhatsApp message sent', { to_suffix: to.slice(-4), type: payload.type, message_id: messageId });
    return messageId;
  }

  /**
   * Marks the lead's message as read (blue ticks) and shows "typing…" while the
   * reply is prepared. Best effort: failures are logged and ignored.
   */
  async markReadWithTyping(messageId, { typing = true } = {}) {
    if (!this.live || !messageId) return;
    try {
      const payload = { messaging_product: 'whatsapp', status: 'read', message_id: messageId };
      if (typing) payload.typing_indicator = { type: 'text' };
      await this.post(payload, 5000);
    } catch (err) {
      logger.debug('Could not mark message read', { error: err.response?.data?.error?.message || err.message });
    }
  }
}

module.exports = new WhatsAppService();
module.exports.WhatsAppService = WhatsAppService;
