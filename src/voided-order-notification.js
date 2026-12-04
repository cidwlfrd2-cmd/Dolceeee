const { voidedOrderMessage } = require('./embeds');
const { sendV2, standardPayload } = require('./v2-messages');

async function sendVoidedOrderNotification(order, { client, settings }) {
  if (!settings?.voidedChannelId) {
    throw new Error('No voided channel is configured.');
  }

  const channel = await client.channels.fetch(settings.voidedChannelId);
  if (!channel
    || channel.guildId !== order.guildId
    || !channel.isTextBased()
    || typeof channel.send !== 'function') {
    throw new Error(`Configured voided channel ${settings.voidedChannelId} is unavailable or not a sendable server text channel.`);
  }

  const user = await client.users.fetch(order.customerId).catch(() => null);
  await sendV2(channel, standardPayload({
    content: voidedOrderMessage(
      user ?? { id: order.customerId, username: `user-${order.customerId}` },
      order.items ?? order.item ?? 'Unknown product',
    ),
    allowedMentions: { users: [order.customerId] },
  }));
}

module.exports = { sendVoidedOrderNotification };
