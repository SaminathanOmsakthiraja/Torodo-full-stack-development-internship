// YOUR tests. Add at least 5 tests here for rules that the provided tests do not cover.
// Give each test a name that says which rule it checks (see docs/booking-rules.md).
//
// Ideas: the 12-digit "91..." phone form; a hold placed exactly 60 minutes before
// the slot starts; the 23:00 slot at Vijay Nagar on a Friday (and that it does not
// exist on a Thursday); a phone whose hold limit frees up when one hold expires;
// releasing a hold twice; a released hold making the slot free again; the
// Christmas Day price of the Rau football pitch.
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { normalisePhone } from '../src/phone.js';
import { startServer } from './helpers/server.js';

let app;
before(async () => { app = await startServer('2026-12-17T10:00:00+05:30'); });
after(async () => { await app.close(); });

test('example: the health check answers', async () => {
  const res = await app.get('/api/health');
  assert.equal(res.status, 200);
  assert.deepEqual(res.body, { ok: true });
});

test('VN is open through the 23:00 slot on Friday', async () => {
  const res = await app.get('/api/slots?pitch=VN-C1&date=2026-12-18');
  assert.equal(res.status, 200);
  assert.equal(res.body.slots.length, 18);
  assert.equal(res.body.slots.at(-1).start, '23:00');
  assert.equal(res.body.slots.at(-1).end, '24:00');
});

test('Thursday box cricket at 17:00 uses the peak price in paise', async () => {
  const res = await app.get('/api/slots?pitch=VN-C1&date=2026-12-17');
  const slot = res.body.slots.find((item) => item.start === '17:00');
  assert.equal(slot.pricePaise, 140000);
});

test('Indian mobile number formats normalize to the same 10 digits', () => {
  for (const phone of [
    '9826012345',
    '+919826012345',
    '+91 98260 12345',
    '+91-9826012345',
    '919826012345',
    '09826012345',
  ]) {
    assert.equal(normalisePhone(phone), '9826012345', phone);
  }
});

test('a hold stores the normalized 10-digit Indian mobile number', async () => {
  const res = await app.post('/api/holds', {
    slotId: 'VN-C1-2026-12-17-18',
    name: 'Pooja',
    phone: '+91-9826012345',
  });
  assert.equal(res.status, 201);
  const stored = app.db.prepare('SELECT phone FROM holds WHERE id = ?').get(res.body.holdId);
  assert.equal(stored.phone, '9826012345');
});
