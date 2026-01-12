import { z } from "zod";

const optionInputSchema = z.object({
  text: z.string().min(1),
  isCorrect: z.boolean(),
});

const questionInputSchema = z.object({
  prompt: z.string().min(1),
  explanation: z.string().min(1),
  order: z.number().int().min(0),
  options: z.array(optionInputSchema).min(2),
});

export const createQuizSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
  questions: z.array(questionInputSchema).min(1),
});

export const startAttemptSchema = z
  .object({
    userId: z.string().uuid().optional(),
    email: z.string().email().optional(),
    name: z.string().min(1).optional(),
  })
  .refine((data) => Boolean(data.userId) || (Boolean(data.email) && Boolean(data.name)), {
    message: "Provide userId or both name and email.",
    path: ["userId"],
  });

export const submitAttemptSchema = z.object({
  answers: z
    .array(
      z.object({
        questionId: z.string().uuid(),
        optionId: z.string().uuid(),
      }),
    )
    .min(1),
});

export type CreateQuizInput = z.infer<typeof createQuizSchema>;
export type StartAttemptInput = z.infer<typeof startAttemptSchema>;
export type SubmitAttemptInput = z.infer<typeof submitAttemptSchema>;
