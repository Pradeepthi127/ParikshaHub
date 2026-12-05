import "dotenv/config";
import type { ConsumeMessage } from "amqplib";
import {
  getChannel,
  ADMIT_CARD_QUEUE,
  ADMIT_CARD_RETRY_QUEUE,
  ADMIT_CARD_DLQ
} from "./broker.js";
import { prisma } from "./db.js";
import { randomUUID } from "node:crypto";

const ch = await getChannel();

ch.prefetch(10);

ch.consume(ADMIT_CARD_QUEUE, async (msg: ConsumeMessage | null) => {
  if (!msg) return;

  try {
    const { candidateId } = JSON.parse(msg.content.toString());

    if (!candidateId) {
      throw new Error("Missing candidateId");
    }

    const allocation = await prisma.allocation.findUnique({
      where: { candidateId }
    });

    if (!allocation) {
      throw new Error("Candidate has no allocation");
    }

    await prisma.$transaction(async (tx) => {
      const current = await tx.admitCard.findUnique({
        where: { candidateId }
      });

      if (!current) {
        await tx.admitCard.create({
          data: {
            candidateId,
            cardCode: randomUUID(),
            status: "READY",
            generatedAt: new Date()
          }
        });

        await tx.auditEvent.create({
          data: {
            type: "ADMIT_CARD_GENERATED",
            aggregate: candidateId,
            payload: {}
          }
        });
      }
    });

    console.log(`Admit card processed: ${candidateId}`);
    ch.ack(msg);

  } catch (error) {
    const attempts =
      Number(msg.properties.headers?.["x-attempts"] ?? 0) + 1;

    const targetQueue =
      attempts < 3 ? ADMIT_CARD_RETRY_QUEUE : ADMIT_CARD_DLQ;

    try {
      ch.sendToQueue(
        targetQueue,
        msg.content,
        {
          persistent: true,
          headers: {
            ...msg.properties.headers,
            "x-attempts": attempts
          }
        }
      );

      await ch.waitForConfirms();
      ch.ack(msg);

      if (attempts < 3) {
        console.error(
          `Admit-card job failed. Retry ${attempts}/3 scheduled.`,
          error
        );
      } else {
        console.error(
          "Admit-card job moved to dead-letter queue after 3 attempts.",
          error
        );
      }

    } catch (publishError) {
      console.error("Could not schedule retry:", publishError);
      ch.nack(msg, false, true);
    }
  }
});

console.log("ParikshaHub worker listening for admit-card jobs");