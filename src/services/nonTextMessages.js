const gymConfig = require('../config/gymConfig');

/**
 * Messages without typed text (reactions, stickers, location pins, contact cards, photos,
 * unsupported ones): how they show in the conversation and what the bot does with them.
 * Fixed replies only, no AI. Wording uses the business profile, never a hard-coded business.
 */

/**
 * Meta delivers some messages with no content (type "unsupported": view-once media, polls,
 * newer WhatsApp features). We can't see them, so the reply says so instead of "received".
 */
const UNSUPPORTED_REPLY = "Sorry, that message didn't come through on our side. Please type it here or send it as a normal photo.";

/** A staff hand-off, unless one is already open (its reason, e.g. ready to book, must not be overwritten). */
const flag = (lead, summary) => (lead.needs_human ? undefined : { needs_human: true, handoff_reason: 'other', summary });


const firstContact = msg => (Array.isArray(msg?.contacts) ? msg.contacts[0] : null) || null;
const contactName = c => String(c?.name?.formatted_name || c?.name?.first_name || '').trim().slice(0, 80);
const contactPhones = c => (Array.isArray(c?.phones) ? c.phones : []).map(p => String(p?.phone || p?.wa_id || '').trim()).filter(Boolean).slice(0, 3);

/** Kilometres between two points (haversine). */
function distanceKm(a, b) {
  const rad = d => (d * Math.PI) / 180;
  const dLat = rad(b.latitude - a.latitude);
  const dLon = rad(b.longitude - a.longitude);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.latitude)) * Math.cos(rad(b.latitude)) * Math.sin(dLon / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(h));
}

/** How a non-text message is saved in the conversation (what staff see in the CRM). */
function label(msg, caption = '') {
  switch (msg?.type) {
    // Keep '[Reaction' and '[Sticker]' in step with SILENT_SQL in src/db/leadRepository.js.
    case 'reaction': return `[Reaction ${String(msg.reaction?.emoji || '').slice(0, 8)}]`.replace(' ]', ']');
    case 'sticker': return '[Sticker]';
    case 'location': {
      const l = msg.location || {};
      const where = [l.name, l.address].filter(Boolean).join(', ').slice(0, 200);
      const at = Number.isFinite(Number(l.latitude)) && Number.isFinite(Number(l.longitude)) ? `${Number(l.latitude).toFixed(5)},${Number(l.longitude).toFixed(5)}` : '';
      return `[Location] ${[where, at].filter(Boolean).join(' ')}`.trim();
    }
    case 'contacts': {
      const c = firstContact(msg);
      const more = Array.isArray(msg.contacts) && msg.contacts.length > 1 ? ` (+${msg.contacts.length - 1} more)` : '';
      return `[Contact shared] ${[contactName(c), ...contactPhones(c)].filter(Boolean).join(', ')}${more}`.trim();
    }
    case 'unsupported': return "[Message WhatsApp couldn't show us]";
    default: return `[${String(msg?.type || 'unknown').toUpperCase()} message]${caption ? ` ${caption}` : ''}`;
  }
}

/** A reaction never gets a reply (and a removed reaction, with no emoji, is not saved). */
const isReaction = msg => msg?.type === 'reaction';

/**
 * The bot's handling of a non-text message (not reactions: see isReaction).
 * Returns one of:
 *   { silent: true }                              no reply
 *   { routeText: 'hi' }                           answer as if the lead typed this
 *   { text, location?, updates? }                 a fixed reply (updates flag the lead for staff)
 */
function decide(msg, lead = {}) {
  switch (msg?.type) {
    case 'unsupported':
      return { text: UNSUPPORTED_REPLY };
    case 'sticker':
      // A sticker as the first message is a hello; later in a chat it needs no reply.
      return lead.last_outbound_message_at ? { silent: true } : { routeText: 'hi' };
    case 'location': {
      // Same pin as the "Location" reply: the business profile, else the GYM_LATITUDE/LONGITUDE env vars.
      const pin = require('./deterministicRouter').gymLocation(gymConfig);
      const theirs = { latitude: Number(msg.location?.latitude), longitude: Number(msg.location?.longitude) };
      const km = pin && Number.isFinite(theirs.latitude) && Number.isFinite(theirs.longitude) ? distanceKm(theirs, pin) : null;
      const far = km === null ? '' : km < 1 ? "You're less than 1 km from us. " : `You're about ${km < 10 ? km.toFixed(1) : Math.round(km)} km from us. `;
      return {
        text: `Thanks for the location! ${far}${gymConfig.gymName} is at ${gymConfig.facility.location}.${pin ? " Here's our pin for directions." : ''}`.replace(/\s+/g, ' ').trim(),
        location: pin
      };
    }
    case 'contacts':
      return {
        text: 'Thanks for sharing the contact! Our team will take a look.',
        updates: flag(lead, 'Shared a contact card (possible referral). Details are in the conversation.')
      };
    default:
      // A photo is flagged for staff (the CRM can't show it); other files get the reply only.
      return { text: gymConfig.fallbackMessages.nonTextMessage, updates: msg?.type === 'image' ? flag(lead, "Sent a photo (the CRM can't show it). Ask them about it if it matters.") : undefined };
  }
}

module.exports = { UNSUPPORTED_REPLY, label, isReaction, decide, distanceKm };
