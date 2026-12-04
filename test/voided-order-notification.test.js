const assert = require('node:assert/strict');
const test = require('node:test');
const { sendVoidedOrderNotification } = require('../src/voided-order-notification');

const order = {
  id: 'order-1',
  guildId: 'guild-1',
  customerId: 'buyer-1',
  items: 'DEKOR',
};

test('voided order notification posts the buyer, item, and reason in the configured channel', async () => {
  let sentPayload;
  const channel = {
    guildId: 'guild-1',
    isTextBased: () => true,
    send: async (payload) => {
      sentPayload = payload;
    },
  };
  const client = {
    channels: { fetch: async () => channel },
    users: { fetch: async () => ({ id: 'buyer-1', username: 'Buyer' }) },
  };

  await sendVoidedOrderNotification(order, { client, settings: { voidedChannelId: 'voided-channel' } });

  assert.match(sentPayload.content, /warranty.+voided/);
  assert.match(sentPayload.content, /\*\*Buyer\*\*/);
  assert.match(sentPayload.content, /DEKOR/);
  assert.deepEqual(sentPayload.allowedMentions, { users: ['buyer-1'] });
});

test('voided order notification reports a missing configured channel', async () => {
  await assert.rejects(
    sendVoidedOrderNotification(order, { client: {}, settings: {} }),
    /No voided channel is configured/,
  );
});
