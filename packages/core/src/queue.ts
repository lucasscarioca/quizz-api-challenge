import { Queue } from "bullmq";
import { createRedisConnection } from "./redis";

export const emailQueueName = "email-notifications";

export const createEmailQueue = () =>
  new Queue(emailQueueName, {
    connection: createRedisConnection(),
  });

export const enqueueEmailNotification = async (queue: Queue, notificationId: string) =>
  queue.add(
    "send-email",
    { notificationId },
    {
      attempts: 3,
      backoff: {
        type: "exponential",
        delay: 1000,
      },
      removeOnComplete: true,
      removeOnFail: false,
    },
  );
