require('./ts-register');

const test = require('node:test');
const assert = require('node:assert/strict');
const { publishRealtime, subscribeRealtime } = require('../src/lib/realtime');

test('realtime bus delivers scoped events to subscribers and cleans up on unsubscribe', () => {
  const received = [];
  const unsubscribe = subscribeRealtime((evt) => received.push(evt));

  publishRealtime({ type: 'order.status', userId: 'usr-1', data: { orderId: 'ord-1', status: 'CONFIRMED' } });
  assert.equal(received.length, 1);
  assert.equal(received[0].type, 'order.status');
  assert.equal(received[0].userId, 'usr-1');
  assert.ok(received[0].at);

  unsubscribe();
  publishRealtime({ type: 'order.status', userId: 'usr-1', data: { orderId: 'ord-2', status: 'DELIVERED' } });
  assert.equal(received.length, 1);
});
