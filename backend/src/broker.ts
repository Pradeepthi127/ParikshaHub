import amqp, { ConfirmChannel } from "amqplib";

let channel: ConfirmChannel | undefined;

export const ADMIT_CARD_QUEUE = "admit-card.generate.v2";
export const ADMIT_CARD_RETRY_QUEUE = "admit-card.generate.retry.v2";
export const ADMIT_CARD_DLQ = "admit-card.generate.dead.v2";

export async function getChannel(): Promise<ConfirmChannel> {
  if (channel) return channel;

  const conn = await amqp.connect(
    process.env.RABBITMQ_URL || "amqp://guest:guest@localhost:5672"
  );

  channel = await conn.createConfirmChannel();

  await channel.assertQueue(ADMIT_CARD_QUEUE, {
    durable: true
  });

  await channel.assertQueue(ADMIT_CARD_RETRY_QUEUE, {
    durable: true,
    arguments: {
      "x-message-ttl": 5000,
      "x-dead-letter-exchange": "",
      "x-dead-letter-routing-key": ADMIT_CARD_QUEUE
    }
  });

  await channel.assertQueue(ADMIT_CARD_DLQ, {
    durable: true
  });

  await channel.assertQueue("sheet.score", {
    durable: true
  });

  return channel;
}

export async function publish(queue: string, payload: unknown) {
  const ch = await getChannel();

  const targetQueue =
    queue === "admit-card.generate" ? ADMIT_CARD_QUEUE : queue;

  ch.sendToQueue(
    targetQueue,
    Buffer.from(JSON.stringify(payload)),
    { persistent: true }
  );
}