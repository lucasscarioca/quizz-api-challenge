import "dotenv/config";
import { Worker } from "bullmq";
import { feedbackForPercentage, createRedisConnection, emailQueueName } from "@quizz/core";
import { prisma } from "@quizz/db";

const connection = createRedisConnection();

const worker = new Worker(
  emailQueueName,
  async (job) => {
    const notificationId = job.data?.notificationId as string | undefined;

    if (!notificationId) {
      throw new Error("Notification id missing from job payload");
    }

    const notification = await prisma.notification.findUnique({
      where: { id: notificationId },
      include: {
        attempt: {
          include: {
            user: true,
            quiz: true,
          },
        },
      },
    });

    if (!notification || !notification.attempt || !notification.attempt.user) {
      throw new Error("Notification data not found");
    }

    const attempt = notification.attempt;
    const user = attempt.user;

    const percentage = attempt.percentage ?? 0;
    const feedback = feedbackForPercentage(percentage);

    const payload = {
      name: user.name,
      email: user.email,
      quizTitle: attempt.quiz.title,
      score: `${attempt.score ?? 0}/${attempt.totalQuestions ?? 0}`,
      percentage,
      feedback,
      completedAt: attempt.completedAt,
    };

    console.log("Mock email sent", payload);

    await prisma.notification.update({
      where: { id: notification.id },
      data: {
        status: "SENT",
        lastError: null,
      },
    });
  },
  { connection },
);

worker.on("failed", async (job, error) => {
  const notificationId = job?.data?.notificationId as string | undefined;
  if (!notificationId) {
    return;
  }

  await prisma.notification.update({
    where: { id: notificationId },
    data: {
      status: "FAILED",
      lastError: error?.message ?? "Unknown error",
    },
  });
});

const shutdown = async () => {
  await worker.close();
  await connection.quit();
  await prisma.$disconnect();
  process.exit(0);
};

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

console.log("Worker listening for email notifications");
