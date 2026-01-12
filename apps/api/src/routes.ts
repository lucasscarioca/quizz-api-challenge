import { prisma } from "@quizz/db";
import {
  calculateScore,
  createEmailQueue,
  enqueueEmailNotification,
  feedbackForPercentage,
} from "@quizz/core";
import { createQuizSchema, startAttemptSchema, submitAttemptSchema } from "@quizz/shared";
import type { Prisma } from "@prisma/client";
import { Router } from "express";
import { ApiError, asyncHandler } from "./errors";

export const router = Router();

type QuizWithQuestions = Prisma.QuizGetPayload<{
  include: {
    questions: {
      orderBy: { order: "asc" };
      select: {
        id: true;
        prompt: true;
        order: true;
        options: {
          select: {
            id: true;
            text: true;
          };
        };
      };
    };
  };
}>;

type AttemptWithQuiz = Prisma.AttemptGetPayload<{
  include: {
    quiz: {
      include: {
        questions: {
          orderBy: { order: "asc" };
          include: { options: true };
        };
      };
    };
  };
}>;

const emailQueue = createEmailQueue();

router.get(
  "/quizzes",
  asyncHandler(async (_req, res) => {
    const quizzes = await prisma.quiz.findMany({
      select: { id: true, title: true, description: true },
      orderBy: { createdAt: "asc" },
    });
    res.json({ quizzes });
  }),
);

router.get(
  "/quizzes/:quizId",
  asyncHandler(async (req, res) => {
    const quiz = await prisma.quiz.findUnique({
      where: { id: req.params.quizId },
      include: {
        questions: {
          orderBy: { order: "asc" },
          select: {
            id: true,
            prompt: true,
            order: true,
            options: {
              select: {
                id: true,
                text: true,
              },
            },
          },
        },
      },
    });

    if (!quiz) {
      throw new ApiError(404, "Quiz not found");
    }

    res.json({ quiz: quiz as QuizWithQuestions });
  }),
);

router.post(
  "/quizzes",
  asyncHandler(async (req, res) => {
    const input = createQuizSchema.parse(req.body);

    for (const question of input.questions) {
      const correctCount = question.options.filter((option) => option.isCorrect).length;
      if (correctCount !== 1) {
        throw new ApiError(400, "Each question must have exactly one correct option.");
      }
    }

    const quiz = await prisma.quiz.create({
      data: {
        title: input.title,
        description: input.description,
        questions: {
          create: input.questions.map((question) => ({
            prompt: question.prompt,
            explanation: question.explanation,
            order: question.order,
            options: {
              create: question.options.map((option) => ({
                text: option.text,
                isCorrect: option.isCorrect,
              })),
            },
          })),
        },
      },
      include: {
        questions: {
          orderBy: { order: "asc" },
          select: {
            id: true,
            prompt: true,
            order: true,
            options: {
              select: {
                id: true,
                text: true,
              },
            },
          },
        },
      },
    });

    res.status(201).json({ quiz: quiz as QuizWithQuestions });
  }),
);

router.post(
  "/quizzes/:quizId/attempts",
  asyncHandler(async (req, res) => {
    const input = startAttemptSchema.parse(req.body);

    const quiz = await prisma.quiz.findUnique({
      where: { id: req.params.quizId },
      include: {
        questions: {
          orderBy: { order: "asc" },
          select: {
            id: true,
            prompt: true,
            order: true,
            options: {
              select: {
                id: true,
                text: true,
              },
            },
          },
        },
      },
    });

    if (!quiz) {
      throw new ApiError(404, "Quiz not found");
    }

    let userId = input.userId;
    if (userId) {
      const existing = await prisma.user.findUnique({ where: { id: userId } });
      if (!existing) {
        throw new ApiError(404, "User not found");
      }
    }

    if (!userId && input.email && input.name) {
      const existing = await prisma.user.findUnique({ where: { email: input.email } });
      if (existing) {
        userId = existing.id;
      } else {
        const created = await prisma.user.create({
          data: {
            name: input.name,
            email: input.email,
          },
        });
        userId = created.id;
      }
    }

    if (!userId) {
      throw new ApiError(400, "Invalid user payload.");
    }

    const attempt = await prisma.attempt.create({
      data: {
        userId,
        quizId: quiz.id,
      },
    });

    res.status(201).json({
      attempt: {
        id: attempt.id,
        userId: attempt.userId,
        quizId: attempt.quizId,
        startedAt: attempt.startedAt,
      },
      quiz: quiz as QuizWithQuestions,
    });
  }),
);

router.post(
  "/attempts/:attemptId/submit",
  asyncHandler(async (req, res) => {
    const input = submitAttemptSchema.parse(req.body);

    const attempt = (await prisma.attempt.findUnique({
      where: { id: req.params.attemptId },
      include: {
        quiz: {
          include: {
            questions: {
              orderBy: { order: "asc" },
              include: { options: true },
            },
          },
        },
      },
    })) as AttemptWithQuiz | null;

    if (!attempt) {
      throw new ApiError(404, "Attempt not found");
    }

    if (attempt.completedAt) {
      throw new ApiError(400, "Attempt already completed.");
    }

    const questionMap = new Map(attempt.quiz.questions.map((q) => [q.id, q]));

    const uniqueQuestions = new Set(input.answers.map((answer) => answer.questionId));
    if (
      uniqueQuestions.size !== attempt.quiz.questions.length ||
      input.answers.length !== attempt.quiz.questions.length
    ) {
      throw new ApiError(400, "All questions must be answered exactly once.");
    }

    const scoringInputs = input.answers.map((answer) => {
      const question = questionMap.get(answer.questionId);
      if (!question) {
        throw new ApiError(400, "Answer contains invalid question.");
      }

      const selectedOption = question.options.find((option) => option.id === answer.optionId);
      if (!selectedOption) {
        throw new ApiError(400, "Answer contains invalid option.");
      }

      const correctOption = question.options.find((option) => option.isCorrect);
      if (!correctOption) {
        throw new ApiError(500, "Question missing correct option.");
      }

      return {
        questionId: question.id,
        selectedOptionId: selectedOption.id,
        correctOptionId: correctOption.id,
        explanation: question.explanation,
      };
    });

    const scoreResult = calculateScore(scoringInputs);
    const feedback = feedbackForPercentage(scoreResult.percentage);
    const completedAt = new Date();

    const notification = await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      await tx.answer.createMany({
        data: scoringInputs.map((input) => ({
          attemptId: attempt.id,
          questionId: input.questionId,
          optionId: input.selectedOptionId,
          isCorrect: input.selectedOptionId === input.correctOptionId,
        })),
      });

      await tx.attempt.update({
        where: { id: attempt.id },
        data: {
          completedAt,
          score: scoreResult.correctCount,
          totalQuestions: scoreResult.totalQuestions,
          percentage: scoreResult.percentage,
        },
      });

      return tx.notification.create({
        data: {
          attemptId: attempt.id,
        },
      });
    });

    try {
      await enqueueEmailNotification(emailQueue, notification.id);
    } catch (error) {
      await prisma.notification.update({
        where: { id: notification.id },
        data: {
          status: "FAILED",
          lastError: error instanceof Error ? error.message : "Unknown error",
        },
      });
    }

    res.json({
      attemptId: attempt.id,
      quizId: attempt.quizId,
      completedAt,
      score: {
        correctCount: scoreResult.correctCount,
        totalQuestions: scoreResult.totalQuestions,
        percentage: scoreResult.percentage,
        feedback,
        breakdown: scoreResult.breakdown.map((item) => ({
          questionId: item.questionId,
          isCorrect: item.isCorrect,
          explanation: item.explanation,
        })),
      },
    });
  }),
);

router.get(
  "/users/:userId/attempts",
  asyncHandler(async (req, res) => {
    const attempts = await prisma.attempt.findMany({
      where: { userId: req.params.userId },
      include: { quiz: true },
      orderBy: { createdAt: "desc" },
    });

    res.json({
      attempts: attempts.map((attempt) => ({
        id: attempt.id,
        quizId: attempt.quizId,
        quizTitle: attempt.quiz.title,
        startedAt: attempt.startedAt,
        completedAt: attempt.completedAt,
        score: attempt.score,
        percentage: attempt.percentage,
      })),
    });
  }),
);

router.get(
  "/attempts/:attemptId",
  asyncHandler(async (req, res) => {
    const attempt = await prisma.attempt.findUnique({
      where: { id: req.params.attemptId },
      include: {
        user: true,
        quiz: true,
        answers: {
          include: {
            question: true,
          },
        },
      },
    });

    if (!attempt) {
      throw new ApiError(404, "Attempt not found");
    }

    const breakdown = attempt.answers.map((answer) => ({
      questionId: answer.questionId,
      isCorrect: answer.isCorrect,
      explanation: answer.question.explanation,
    }));

    res.json({
      attempt: {
        id: attempt.id,
        userId: attempt.userId,
        quizId: attempt.quizId,
        quizTitle: attempt.quiz.title,
        startedAt: attempt.startedAt,
        completedAt: attempt.completedAt,
        score: attempt.score,
        totalQuestions: attempt.totalQuestions,
        percentage: attempt.percentage,
        breakdown,
      },
    });
  }),
);

router.get(
  "/users/:userId/stats",
  asyncHandler(async (req, res) => {
    const attempts = await prisma.attempt.findMany({
      where: { userId: req.params.userId, completedAt: { not: null } },
      select: { percentage: true },
    });

    const totalAttempts = attempts.length;
    const averageScore =
      totalAttempts === 0
        ? 0
        : Math.round(
            attempts.reduce((sum, attempt) => sum + (attempt.percentage ?? 0), 0) / totalAttempts,
          );

    res.json({
      stats: {
        totalAttempts,
        averageScore,
      },
    });
  }),
);
