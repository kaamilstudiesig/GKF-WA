const { db, converse, reset } = require('./helpers');
const { test, describe, beforeEach, after } = require('node:test');
const assert = require('node:assert');
const gymConfig = require('../src/config/gymConfig');
const nonText = require('../src/services/nonTextMessages');

const chat = waId => db.many('SELECT direction, text FROM messages WHERE wa_id = $1 ORDER BY timestamp, id', [waId]);
const outbound = waId => db.many('SELECT text, metadata FROM outbound_messages WHERE wa_id = $1 ORDER BY id', [waId]);
const lead = waId => db.one('SELECT * FROM leads WHERE wa_id = $1', [waId]);
const setPin = (latitude, longitude) => gymConfig.setProfile({ ...(gymConfig.profileFor(1) || gymConfig.DEFAULT_PROFILE), latitude, longitude }, 1);

describe('Messages without typed text', () => {
  beforeEach(async () => { await reset(); gymConfig.resetToDefault(1); });
  after(() => gymConfig.resetToDefault(1));

  test('a reaction is saved but never answered', async () => {
    await converse('919833300001', 'hi');
    await converse('919833300001', null, { type: 'reaction', extra: { reaction: { message_id: 'wamid.x', emoji: '👍' } } });
    assert.ok((await chat('919833300001')).some(m => m.text === '[Reaction 👍]'));
    assert.strictEqual((await outbound('919833300001')).length, 1); // only the reply to "hi"
  });

  test('a reaction before a question does not turn it into a burst (fixed reply, no AI)', async () => {
    await converse('919833300010', 'hi');
    await converse('919833300010', null, { type: 'reaction', extra: { reaction: { message_id: 'wamid.x', emoji: '👍' } } });
    await converse('919833300010', 'prices');
    assert.strictEqual((await db.one(`SELECT COUNT(*)::int AS n FROM ai_usage`)).n, 0);
    assert.strictEqual((await outbound('919833300010')).length, 2);
  });

  test('a removed reaction (no emoji) is not saved', async () => {
    await converse('919833300002', 'hi');
    await converse('919833300002', null, { type: 'reaction', extra: { reaction: { message_id: 'wamid.x', emoji: '' } } });
    assert.ok(!(await chat('919833300002')).some(m => m.text.startsWith('[Reaction')));
  });

  test('a reaction does not opt a lead back in after STOP', async () => {
    await converse('919833300003', 'STOP');
    await converse('919833300003', null, { type: 'reaction', extra: { reaction: { message_id: 'wamid.x', emoji: '👍' } } });
    assert.ok((await lead('919833300003')).opted_out_at);
  });

  test('a sticker as the first message gets the welcome menu', async () => {
    await converse('919833300004', null, { type: 'sticker', extra: { sticker: { id: 'st1' } } });
    const msgs = await chat('919833300004');
    assert.strictEqual(msgs[0].text, '[Sticker]');
    assert.match(msgs[1].text, /welcome/i);
  });

  test('a sticker later in the chat gets no reply', async () => {
    await converse('919833300005', 'hi');
    await converse('919833300005', null, { type: 'sticker', extra: { sticker: { id: 'st1' } } });
    assert.strictEqual((await outbound('919833300005')).length, 1);
  });

  test('a location pin gets the distance, the address and our pin', async () => {
    setPin(12.9716, 77.5946);
    await converse('919833300006', null, { type: 'location', extra: { location: { latitude: 12.9352, longitude: 77.6245 } } });
    const [out] = await outbound('919833300006');
    assert.match(out.text, /about 5\.\d km from us/);
    assert.ok(out.text.includes(gymConfig.DEFAULT_PROFILE.address));
    assert.strictEqual(out.metadata.location.latitude, 12.9716);
    assert.match((await chat('919833300006'))[0].text, /^\[Location\] 12\.93520,77\.62450$/);
  });

  test('without a map pin, a location gets the address only', async () => {
    setPin(null, null);
    await converse('919833300007', null, { type: 'location', extra: { location: { latitude: 12.9, longitude: 77.6 } } });
    const [out] = await outbound('919833300007');
    assert.doesNotMatch(out.text, /km|pin/);
    assert.ok(!out.metadata.location);
  });

  test('a contact card is saved with its details and flagged for staff', async () => {
    await converse('919833300008', null, { type: 'contacts', extra: { contacts: [{ name: { formatted_name: 'Ravi K' }, phones: [{ phone: '+91 98450 00000' }] }] } });
    assert.strictEqual((await chat('919833300008'))[0].text, '[Contact shared] Ravi K, +91 98450 00000');
    const l = await lead('919833300008');
    assert.strictEqual(l.needs_human, true);
    assert.match((await outbound('919833300008'))[0].text, /Thanks for sharing the contact/);
  });

  test('a photo with no caption gets the fallback and is flagged for staff', async () => {
    await converse('919833300009', null, { type: 'image', extra: { image: { id: 'media1' } } });
    assert.match((await outbound('919833300009'))[0].text, /received your attachment/);
    assert.strictEqual((await lead('919833300009')).needs_human, true);
  });

  test('a photo does not overwrite an open hand-off', async () => {
    await converse('919833300011', 'book a trial');
    await converse('919833300011', null, { type: 'image', extra: { image: { id: 'media1' } } });
    assert.strictEqual((await lead('919833300011')).handoff_reason, 'ready_to_book');
  });

  test('a document is not flagged for staff', async () => {
    await converse('919833300012', null, { type: 'document', extra: { document: { id: 'doc1' } } });
    assert.ok(!(await lead('919833300012')).needs_human);
  });

  test('distanceKm is roughly right', () => {
    const km = nonText.distanceKm({ latitude: 12.9716, longitude: 77.5946 }, { latitude: 13.0827, longitude: 80.2707 });
    assert.ok(km > 285 && km < 295, `Bengaluru to Chennai was ${km}`);
  });
});
