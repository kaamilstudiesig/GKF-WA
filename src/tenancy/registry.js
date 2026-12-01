const db = require('../db');
const env = require('../config/env');
const tenancy = require('./context');
const secrets = require('./secrets');
const logger = require('../utils/logger');

/**
 * The tenants (client businesses) and their settings, cached in memory.
 *
 * Tenant 1 is the business this deployment ran before K8. Any of its settings
 * that are not stored in the tenants table come from the env vars, so an
 * existing deployment keeps working unchanged. Other tenants never fall back to
 * the env vars: a missing token stays missing instead of borrowing tenant 1's.
 *
 * The list is small, so all of it is cached and re-read every minute. A lookup
 * that misses (a new tenant added by another process) re-reads at most every 10s.
 */
const DEFAULT_TENANT_ID = 1;
const REFRESH_MS = 60 * 1000;
const MISS_RELOAD_MS = 10 * 1000;
const SLUG_RE = /^[a-z0-9][a-z0-9-]{1,29}$/;
const HOST_RE = /^(?=.{1,253}$)([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z0-9-]{2,63}$/;
const SECRET_KEYS = ['metaAccessToken', 'metaAppSecret', 'metaVerifyToken', 'razorpayKeyId', 'razorpayKeySecret', 'razorpayWebhookSecret',
  'zohoClientId', 'zohoClientSecret', 'zohoRefreshToken',
  // K9 Embedded Signup: the number's two-step verification PIN we set when registering it.
  'metaTwoStepPin',
  // R16: signs server-to-server lead intake (portals, Zapier). Regenerated on Business settings.
  'intakeSecret'];
const SETTING_KEYS = ['crmBaseUrl', 'telegramChatId', 'telegramOpsChatId', 'metaDatasetId', 'metaPageId', 'metaCapiTestEventCode',
  'botPauseHours', 'dailyReplyCap', 'aiMonthlyTokenBudget', 'aiMonthlyRequestBudget', 'staffAlertTemplate',
  // K20 Zoho CRM sync (scripts/zoho-connect.js sets these). No env fallback, tenant 1 included:
  // the database trigger that marks leads for sync reads zohoSync from the tenants row.
  'zohoSync', 'zohoAccountsUrl', 'zohoApiDomain', 'zohoIdField', 'zohoLinkField', 'zohoLeadSource',
  'zohoDealPipeline', 'zohoWonStage', 'zohoLostStage', 'zohoLostStatuses', 'zohoStatusMap',
  // R14: a demo client (portfolio). Only demo clients can be filled with sample data in production.
  'demo',
  // K9: how the WhatsApp number was connected and which setup steps are done (src/services/embeddedSignup.js).
  'whatsappSetup',
  // R16 lead intake: the website form's public key and allowed origins, the country code for local
  // phone numbers ("91", "971"), and the approved welcome template (empty = no welcome message).
  'intakeFormKey', 'intakeOrigins', 'phoneCountry', 'leadWelcomeTemplate', 'leadWelcomeLanguage', 'leadWelcomeDailyCap',
  // K26: leads included per month in the client's plan (Schedule A). Empty = count only, no alerts.
  'leadMonthlyLimit',
  // K31: months after a lead's last interaction before it is deleted (Schedule A; default 24).
  'retentionMonths', 'retentionAllowSurgeUntil',
  // K24: price questions get a WhatsApp catalog card ('on') when the number has a catalog connected,
  // and the plan whose photo is the card's thumbnail (its content ID / retailer id; empty = Meta picks).
  'whatsappCatalog', 'catalogThumbnail',
  // An https image (for example a plans banner) sent just before the fixed price reply. Empty = none.
  'priceImage'];

// Our lead status -> Zoho's standard Lead Status values. A client can override any of them (zohoStatusMap).
const ZOHO_STATUS_MAP = {
  new: 'Not Contacted', contacted: 'Contacted', qualified: 'Pre-Qualified', hot: 'Pre-Qualified',
  cold: 'Contact in Future', converted: 'Pre-Qualified', lost: 'Lost Lead'
};
const ZOHO_LOST_STATUSES = ['Lost Lead', 'Junk Lead', 'Not Qualified'];

let rows = new Map(); // id -> { row, secrets, secretsError }
// Tenant 1 before the tenants table has been read: settings come from the env vars.
const DEFAULT_ENTRY = () => ({
  row: { id: DEFAULT_TENANT_ID, slug: env.clientId, name: 'Default', status: 'active', settings: {} },
  secrets: {}, secretsError: null
});
let loadedAt = 0;
let lastMissReload = 0;
let loading = null;

const blank = v => v === undefined || v === null || v === '';

function decode(row) {
  try {
    return { row, secrets: row.secrets ? secrets.decrypt(row.secrets) : {}, secretsError: null };
  } catch (err) {
    logger.error('Tenant secrets cannot be read; the tenant is unavailable', { tenant: row.slug, error: err.message });
    return { row, secrets: {}, secretsError: err.message };
  }
}

/** The settings a service needs for one tenant. Built on each call so env changes (tests) apply. */
function resolve(entry) {
  const { row, secrets: sec, secretsError } = entry;
  const isDefault = row.id === DEFAULT_TENANT_ID;
  const s = row.settings || {};
  // Tenant 1 falls back to the env var; other tenants get only what is stored for them.
  const pick = (stored, fallback) => (!blank(stored) ? stored : (isDefault ? (fallback || '') : ''));
  const limit = (stored, fallback) => (!blank(stored) && Number.isFinite(Number(stored)) ? Number(stored) : fallback);
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    status: row.status,
    isDefault,
    demo: s.demo === true || s.demo === 'on' || s.demo === 'true',
    active: row.status === 'active' && !secretsError,
    whatsapp: {
      phoneNumberId: pick(row.phone_number_id, env.metaPhoneNumberId),
      wabaId: pick(row.waba_id, env.metaWabaId),
      accessToken: pick(sec.metaAccessToken, env.metaAccessToken),
      appSecret: pick(sec.metaAppSecret, env.metaAppSecret),
      verifyToken: pick(sec.metaVerifyToken, env.metaWebhookVerifyToken),
      twoStepPin: sec.metaTwoStepPin || '',
      setup: s.whatsappSetup || null // K9: set when the number was connected through Embedded Signup
    },
    crm: {
      host: row.crm_host || null,
      // No own CRM host: links go to the shared CRM (staff sign in there), when it is on.
      baseUrl: String(pick(s.crmBaseUrl, process.env.CRM_BASE_URL) || (row.crm_host ? `https://${row.crm_host}` : '')
        || (env.sharedCrmHosts()[0] ? `https://${env.sharedCrmHosts()[0]}` : '')).replace(/\/+$/, '')
    },
    telegram: {
      chatId: pick(s.telegramChatId, process.env.TELEGRAM_CHAT_ID),
      opsChatId: pick(s.telegramOpsChatId, process.env.TELEGRAM_OPS_CHAT_ID || process.env.TELEGRAM_CHAT_ID)
    },
    razorpay: {
      keyId: pick(sec.razorpayKeyId, process.env.RAZORPAY_KEY_ID),
      keySecret: pick(sec.razorpayKeySecret, process.env.RAZORPAY_KEY_SECRET),
      webhookSecret: pick(sec.razorpayWebhookSecret, process.env.RAZORPAY_WEBHOOK_SECRET)
    },
    capi: {
      datasetId: pick(s.metaDatasetId, env.metaDatasetId),
      pageId: pick(s.metaPageId, env.metaPageId),
      testEventCode: pick(s.metaCapiTestEventCode, env.metaCapiTestEventCode)
    },
    limits: {
      botPauseHours: limit(s.botPauseHours, env.botPauseHoursAfterStaffReply),
      dailyReplyCap: limit(s.dailyReplyCap, env.maxBotRepliesPerLeadPerDay),
      aiMonthlyTokenBudget: limit(s.aiMonthlyTokenBudget, env.aiMonthlyTokenBudget),
      aiMonthlyRequestBudget: limit(s.aiMonthlyRequestBudget, env.aiMonthlyRequestBudget)
    },
    staffAlertTemplate: s.staffAlertTemplate || env.staffAlertTemplate,
    // R16: lead intake from portals and website forms (src/routes/intake.js).
    intake: {
      secret: sec.intakeSecret || '',
      formKey: s.intakeFormKey || '',
      origins: (Array.isArray(s.intakeOrigins) ? s.intakeOrigins : []).map(o => String(o).trim().toLowerCase().replace(/\/+$/, '')).filter(Boolean),
      phoneCountry: /^[1-9][0-9]{0,3}$/.test(String(s.phoneCountry || '')) ? String(s.phoneCountry) : '91',
      welcomeTemplate: s.leadWelcomeTemplate || '',
      // The template's language code as approved by Meta ("en", "ar", "en_US").
      welcomeLanguage: /^[a-z]{2,3}(_[A-Z]{2})?$/.test(String(s.leadWelcomeLanguage || '')) ? s.leadWelcomeLanguage : 'en',
      // Paid welcome templates per rolling 24 hours for the whole client (abuse budget; default 50).
      welcomeDailyCap: Number.isInteger(Number(s.leadWelcomeDailyCap)) && Number(s.leadWelcomeDailyCap) > 0 ? Number(s.leadWelcomeDailyCap) : 50
    },
    // K31: months before an inactive lead is deleted (null = the default, 24), and a date until which a
    // large first batch is allowed (src/services/retention.js surge check).
    retentionMonths: s.retentionMonths === undefined || s.retentionMonths === '' ? null : Number(s.retentionMonths),
    retentionAllowSurgeUntil: s.retentionAllowSurgeUntil || null,
    // K26: no default on purpose; it comes from the client's plan.
    leadMonthlyLimit: Number.isInteger(Number(s.leadMonthlyLimit)) && Number(s.leadMonthlyLimit) > 0 && !blank(s.leadMonthlyLimit) ? Number(s.leadMonthlyLimit) : null,
    // K24: catalog card for price questions (src/services/deterministicRouter.js, whatsappService.sendText).
    catalog: {
      on: s.whatsappCatalog === 'on',
      thumbnail: /^[A-Za-z0-9._-]{1,100}$/.test(String(s.catalogThumbnail || '')) ? String(s.catalogThumbnail) : ''
    },
    // Meta fetches the image by link, so only a public https URL is accepted.
    priceImage: /^https:\/\/[^\s"'<>]{1,500}$/.test(String(s.priceImage || '')) ? String(s.priceImage) : '',
    zoho: {
      on: s.zohoSync === 'on' && Boolean(sec.zohoClientId && sec.zohoClientSecret && sec.zohoRefreshToken),
      accountsUrl: String(s.zohoAccountsUrl || 'https://accounts.zoho.com').replace(/\/+$/, ''),
      apiDomain: String(s.zohoApiDomain || '').replace(/\/+$/, ''),
      clientId: sec.zohoClientId || '',
      clientSecret: sec.zohoClientSecret || '',
      refreshToken: sec.zohoRefreshToken || '',
      idField: s.zohoIdField || '',
      linkField: s.zohoLinkField || '',
      leadSource: s.zohoLeadSource || '',
      pipeline: s.zohoDealPipeline || '',
      wonStage: s.zohoWonStage || 'Closed Won',
      lostStage: s.zohoLostStage || 'Closed Lost',
      lostStatuses: Array.isArray(s.zohoLostStatuses) && s.zohoLostStatuses.length ? s.zohoLostStatuses : ZOHO_LOST_STATUSES,
      statusMap: { ...ZOHO_STATUS_MAP, ...(s.zohoStatusMap && typeof s.zohoStatusMap === 'object' ? s.zohoStatusMap : {}) }
    }
  };
}

const registry = {
  DEFAULT_TENANT_ID,
  SECRET_KEYS,
  SETTING_KEYS,

  /** Reads all tenants. */
  async load() {
    if (loading) return loading;
    loading = tenancy.runAsSystem(async () => {
      const list = await db.many('SELECT * FROM tenants ORDER BY id');
      rows = new Map(list.map(r => [r.id, decode(r)]));
      loadedAt = Date.now();
      if (!rows.has(DEFAULT_TENANT_ID)) logger.error('Tenant 1 is missing from the tenants table');
      return rows.size;
    }).finally(() => { loading = null; });
    return loading;
  },

  async ensureLoaded() {
    if (!loadedAt || Date.now() - loadedAt > REFRESH_MS) await this.load();
  },

  /** Re-reads after a lookup missed, at most every 10 seconds (unknown ids can't flood the database). */
  async reloadAfterMiss() {
    if (Date.now() - lastMissReload < MISS_RELOAD_MS) return false;
    lastMissReload = Date.now();
    await this.load();
    return true;
  },

  invalidate() { loadedAt = 0; },

  /**
   * Resolved settings for a tenant id (default: the current tenant). Null when unknown.
   * Tenant 1 always exists (the migration creates it), so before the first load it
   * resolves from the env vars alone.
   */
  config(tenantId = tenancy.tenantId()) {
    const id = Number(tenantId);
    const entry = rows.get(id) || (id === DEFAULT_TENANT_ID ? DEFAULT_ENTRY() : null);
    return entry ? resolve(entry) : null;
  },

  list() {
    const all = [...rows.values()];
    if (!rows.has(DEFAULT_TENANT_ID)) all.unshift(DEFAULT_ENTRY());
    return all.map(resolve);
  },

  /** The tenant that owns a WhatsApp phone number id, or null. */
  async byPhoneNumberId(phoneNumberId) {
    if (!phoneNumberId) return null;
    await this.ensureLoaded();
    const find = () => this.list().find(t => t.whatsapp.phoneNumberId === String(phoneNumberId)) || null;
    return find() || ((await this.reloadAfterMiss()) ? find() : null);
  },

  /** The tenant whose CRM runs on this stored hostname, or null. (Tenant 1's CRM_HOSTS are matched by src/app.js.) */
  async byCrmHost(host) {
    const h = String(host || '').toLowerCase();
    if (!h) return null;
    await this.ensureLoaded();
    const find = () => this.list().find(t => t.crm.host === h) || null;
    return find() || ((await this.reloadAfterMiss()) ? find() : null);
  },

  async bySlug(slug) {
    const s = String(slug || '').toLowerCase();
    if (!SLUG_RE.test(s)) return null;
    await this.ensureLoaded();
    const find = () => this.list().find(t => t.slug === s) || null;
    return find() || ((await this.reloadAfterMiss()) ? find() : null);
  },

  /**
   * Checks a new or changed tenant. Throws with a message an operator can act on.
   * Stops two tenants from sharing a WhatsApp number or CRM host, including the
   * ones tenant 1 uses through env vars.
   */
  validate(input, { existingId = null } = {}) {
    const slug = String(input.slug || '').toLowerCase();
    if (!SLUG_RE.test(slug)) throw new Error('slug: 2-30 lowercase letters, digits or dashes, starting with a letter or digit.');
    if (!String(input.name || '').trim()) throw new Error('name is required.');
    if (input.phoneNumberId && !/^[0-9]{5,30}$/.test(String(input.phoneNumberId))) throw new Error('phoneNumberId must be digits (from WhatsApp Manager).');
    if (input.wabaId && !/^[0-9]{5,30}$/.test(String(input.wabaId))) throw new Error('wabaId must be digits.');
    const host = input.crmHost ? String(input.crmHost).toLowerCase() : null;
    if (host && !HOST_RE.test(host)) throw new Error('crmHost must be a hostname like crm.client.com (no https://, no path).');
    const others = this.list().filter(t => t.id !== existingId);
    if (input.phoneNumberId && others.some(t => t.whatsapp.phoneNumberId === String(input.phoneNumberId))) {
      throw new Error('Another tenant already uses this WhatsApp phone number id.');
    }
    if (host && (others.some(t => t.crm.host === host) || (existingId !== DEFAULT_TENANT_ID && env.crmHosts.includes(host)))) {
      throw new Error('Another tenant already uses this CRM host.');
    }
    if (host && env.sharedCrmHosts().includes(host)) throw new Error('This is the shared CRM host (SHARED_CRM_HOSTS); a tenant cannot own it.');
    if (others.some(t => t.slug === slug)) throw new Error('Another tenant already uses this slug.');
    for (const k of Object.keys(input.secrets || {})) if (!SECRET_KEYS.includes(k)) throw new Error(`Unknown secret: ${k}`);
    for (const k of Object.keys(input.settings || {})) if (!SETTING_KEYS.includes(k)) throw new Error(`Unknown setting: ${k}`);
    return { slug, host };
  },

  /** Creates a tenant. Returns its resolved settings. */
  async create(input) {
    await this.load();
    const { slug, host } = this.validate(input);
    const secretsText = input.secrets && Object.keys(input.secrets).length ? secrets.encrypt(input.secrets) : null;
    const row = await tenancy.runAsSystem(() => db.one(`
      INSERT INTO tenants (slug, name, phone_number_id, waba_id, crm_host, settings, secrets)
      VALUES ($1, $2, $3, $4, $5, $6::jsonb, $7) RETURNING id`,
    [slug, String(input.name).trim(), input.phoneNumberId || null, input.wabaId || null, host, JSON.stringify(input.settings || {}), secretsText]));
    await this.load();
    logger.info('Tenant created', { tenant: slug, id: row.id });
    return this.config(row.id);
  },

  /** Changes a tenant. Secrets and settings are merged into the stored ones. */
  async update(id, input) {
    await this.load();
    const entry = rows.get(Number(id));
    if (!entry) throw new Error(`No tenant ${id}`);
    const merged = {
      slug: input.slug ?? entry.row.slug,
      name: input.name ?? entry.row.name,
      phoneNumberId: input.phoneNumberId !== undefined ? input.phoneNumberId : entry.row.phone_number_id,
      wabaId: input.wabaId !== undefined ? input.wabaId : entry.row.waba_id,
      crmHost: input.crmHost !== undefined ? input.crmHost : entry.row.crm_host,
      settings: { ...(entry.row.settings || {}), ...(input.settings || {}) },
      secrets: { ...entry.secrets, ...(input.secrets || {}) }
    };
    if (entry.secretsError && input.secrets) throw new Error('Stored secrets cannot be read; fix TENANT_SECRETS_KEY first.');
    const { slug, host } = this.validate(merged, { existingId: entry.row.id });
    const status = input.status || entry.row.status;
    if (!['active', 'suspended'].includes(status)) throw new Error('status must be active or suspended.');
    const secretsText = Object.keys(merged.secrets).length ? secrets.encrypt(merged.secrets) : null;
    await tenancy.runAsSystem(() => db.query(`
      UPDATE tenants SET slug = $2, name = $3, phone_number_id = $4, waba_id = $5, crm_host = $6,
        settings = $7::jsonb, secrets = $8, status = $9, updated_at = now() WHERE id = $1`,
    [entry.row.id, slug, String(merged.name).trim(), merged.phoneNumberId || null, merged.wabaId || null, host,
      JSON.stringify(merged.settings), secretsText, status]));
    await this.load();
    return this.config(entry.row.id);
  },

  startRefresh(ms = REFRESH_MS) {
    const t = setInterval(() => this.load().catch(err => logger.warn('Tenant refresh failed', { error: err.message })), ms);
    t.unref();
    return t;
  },

  /** Tests only: forget the cache. */
  resetForTests() { rows = new Map(); loadedAt = 0; lastMissReload = 0; }
};

module.exports = registry;
