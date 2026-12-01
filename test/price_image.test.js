// A picture (plans banner) sent just before the fixed price reply, and the public /media files Meta fetches.
const { db, converse, reset, getApp, request } = require('./helpers');
const { test, beforeEach, afterEach, after } = require('node:test');
const assert = require('node:assert');
const registry = require('../src/tenancy/registry');
const tenancy = require('../src/tenancy/context');
const whatsappService = require('../src/services/whatsappService');

const LEAD = '919877700401';
const BANNER = 'https://wa.example.com/media/gkf/gkf-plans-banner.png';
let sent;
const httpError = status => Object.assign(new Error(`HTTP ${status}`), { response: { status, data: { error: { message: `HTTP ${status}` } } } });
const replies = () => sent.filter(p => p.status !== 'read');
const jobs = () => tenancy.run(1, () => db.many('SELECT dedup_key, status FROM outbound_messages WHERE wa_id = $1 ORDER BY id', [LEAD]));

beforeEach(async () => {
  await reset();
  await tenancy.runAsSystem(() => db.query('DELETE FROM reply_times'));
  sent = [];
  whatsappService.transport = async p => { sent.push(p); return { messages: [{ id: `wamid.i${sent.length}` }] }; };
});
afterEach(async () => {
  whatsappService.transport = null;
  await registry.update(1, { settings: { priceImage: '' } });
});
after(() => db.close());

test('with priceImage set, the picture goes first, then the price reply; reply time counts once', async () => {
  await registry.update(1, { settings: { priceImage: BANNER } });
  await converse(LEAD, 'prices');
  const r = replies();
  assert.strictEqual(r.length, 2);
  assert.deepStrictEqual([r[0].type, r[0].image.link], ['image', BANNER]);
  assert.match(r[1].interactive.body.text, /Monthly/);
  assert.deepStrictEqual((await jobs()).map(j => j.status), ['sent', 'sent']);
  const times = await tenancy.runAsSystem(() => db.many('SELECT * FROM reply_times'));
  assert.strictEqual(times.length, 1);
});

test('no priceImage, or a non-https one: no picture', async () => {
  await registry.update(1, { settings: { priceImage: 'http://insecure.example.com/x.png' } });
  assert.strictEqual(registry.config(1).priceImage, '');
  await converse(LEAD, 'prices');
  assert.strictEqual(replies().length, 1);
  assert.strictEqual(replies()[0].type, 'interactive');
});

test('other questions never get the picture', async () => {
  await registry.update(1, { settings: { priceImage: BANNER } });
  await converse(LEAD, 'where are you located');
  assert.ok(replies().every(p => p.type !== 'image'));
});

test('a failed picture (even a 5xx) is not retried and never holds back the reply', async () => {
  await registry.update(1, { settings: { priceImage: BANNER } });
  whatsappService.transport = async p => {
    if (p.type === 'image') throw httpError(503);
    sent.push(p);
    return { messages: [{ id: `wamid.j${sent.length}` }] };
  };
  await converse(LEAD, 'prices');
  assert.strictEqual(replies().length, 1);
  assert.match(replies()[0].interactive.body.text, /Monthly/);
  assert.deepStrictEqual((await jobs()).map(j => j.status), ['failed', 'sent']);
});

test('the same inbound message delivered twice sends the picture once', async () => {
  await registry.update(1, { settings: { priceImage: BANNER } });
  const { postWebhook, inbound, drainAll } = require('./helpers');
  const payload = inbound({ from: LEAD, text: 'prices' });
  await postWebhook(payload);
  await postWebhook(payload);
  await drainAll();
  assert.strictEqual(replies().filter(p => p.type === 'image').length, 1);
});

test('/media serves client images and nothing outside the folder', async () => {
  const ok = await request(getApp()).get('/media/gkf/gkf-plans-banner.png');
  assert.strictEqual(ok.status, 200);
  assert.match(ok.headers['content-type'], /image\/png/);
  assert.strictEqual((await request(getApp()).get('/media/../package.json')).status, 404);
  assert.strictEqual((await request(getApp()).get('/media/%2e%2e/package.json')).status, 404);
  assert.notStrictEqual((await request(getApp()).get('/media/')).status, 200);
});
