// K24: price questions get a WhatsApp catalog card when the tenant turns it on, with a plain-text fallback.
const { db, converse, reset } = require('./helpers');
const { test, beforeEach, afterEach, after } = require('node:test');
const assert = require('node:assert');
const registry = require('../src/tenancy/registry');
const tenancy = require('../src/tenancy/context');
const whatsappService = require('../src/services/whatsappService');

const LEAD = '919877700301';
let sent;
const httpError = status => Object.assign(new Error(`HTTP ${status}`), { response: { status, data: { error: { message: `HTTP ${status}` } } } });
const setCatalog = settings => registry.update(1, { settings });
const replies = () => sent.filter(p => p.status !== 'read');
const outMessages = () => tenancy.run(1, () => db.many("SELECT text FROM messages WHERE wa_id = $1 AND direction = 'out' ORDER BY id", [LEAD]));

beforeEach(async () => {
  await reset();
  sent = [];
  whatsappService.transport = async p => { sent.push(p); return { messages: [{ id: `wamid.c${sent.length}` }] }; };
});
afterEach(async () => {
  whatsappService.transport = null;
  await setCatalog({ whatsappCatalog: '', catalogThumbnail: '' });
});
after(() => db.close());

test('off by default: prices stay one text message with buttons', async () => {
  await converse(LEAD, 'prices');
  const r = replies();
  assert.strictEqual(r.length, 1);
  assert.strictEqual(r[0].interactive.type, 'button');
  assert.match(r[0].interactive.body.text, /Monthly/);
});

test('on: a catalog card with the plans, then the question with the buttons', async () => {
  await setCatalog({ whatsappCatalog: 'on', catalogThumbnail: 'gkf-annual' });
  await converse(LEAD, 'what are your prices');
  const [card, follow] = replies();
  assert.strictEqual(replies().length, 2);
  assert.strictEqual(card.interactive.type, 'catalog_message');
  assert.strictEqual(card.interactive.action.name, 'catalog_message');
  assert.strictEqual(card.interactive.action.parameters.thumbnail_product_retailer_id, 'gkf-annual');
  assert.match(card.interactive.body.text, /Monthly/);
  assert.match(card.interactive.body.text, /View catalog/);
  assert.strictEqual(follow.interactive.type, 'button');
  assert.doesNotMatch(follow.interactive.body.text, /Monthly/);
  assert.ok(follow.interactive.action.buttons.length >= 1);
  const texts = (await outMessages()).map(m => m.text);
  assert.ok(texts.some(t => t.startsWith('[Catalog]')));
});

test('no thumbnail set: Meta picks one', async () => {
  await setCatalog({ whatsappCatalog: 'on' });
  await converse(LEAD, 'prices');
  assert.strictEqual(replies()[0].interactive.action.parameters, undefined);
});

test('Meta refuses the card: the plain text with buttons goes out instead', async () => {
  await setCatalog({ whatsappCatalog: 'on' });
  whatsappService.transport = async p => {
    if (p.interactive?.type === 'catalog_message') throw httpError(400);
    sent.push(p);
    return { messages: [{ id: `wamid.f${sent.length}` }] };
  };
  await converse(LEAD, 'prices');
  const r = replies();
  assert.strictEqual(r.length, 1);
  assert.strictEqual(r[0].interactive.type, 'button');
  assert.match(r[0].interactive.body.text, /Monthly/);
  const out = await tenancy.run(1, () => db.one("SELECT status FROM outbound_messages WHERE wa_id = $1 ORDER BY id DESC LIMIT 1", [LEAD]));
  assert.strictEqual(out.status, 'sent');
});

test('a 5xx on the card is retried, not swapped for text', async () => {
  await setCatalog({ whatsappCatalog: 'on' });
  let failed = false;
  whatsappService.transport = async p => {
    if (p.interactive?.type === 'catalog_message' && !failed) { failed = true; throw httpError(503); }
    sent.push(p);
    return { messages: [{ id: `wamid.r${sent.length}` }] };
  };
  await converse(LEAD, 'prices');
  assert.ok(failed);
  assert.strictEqual(replies().length, 0, 'no text fallback on a 5xx');
  await tenancy.run(1, () => db.query('UPDATE outbound_messages SET available_at = now() WHERE wa_id = $1', [LEAD]));
  await require('./helpers').drainAll();
  const card = replies().find(p => p.interactive?.type === 'catalog_message');
  assert.ok(card, 'the card went out on retry');
});

test('a bad thumbnail value is ignored', () => {
  const cfg = registry.config(1);
  assert.strictEqual(typeof cfg.catalog.on, 'boolean');
  return setCatalog({ whatsappCatalog: 'on', catalogThumbnail: 'bad id with spaces' })
    .then(() => assert.strictEqual(registry.config(1).catalog.thumbnail, ''));
});
