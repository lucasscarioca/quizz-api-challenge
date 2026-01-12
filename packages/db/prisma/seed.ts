import "dotenv/config";
import { prisma } from "../src/client";

const quizzes = [
  {
    title: "Agent Fundamentals",
    description: "Core concepts for building reliable AI agents.",
    questions: [
      {
        order: 1,
        prompt: "Which component is primarily responsible for deciding an agent's next action?",
        explanation: "The policy (or planner) selects the next action based on state and goals.",
        options: [
          { text: "Policy / planner", isCorrect: true },
          { text: "Vector store", isCorrect: false },
          { text: "Rate limiter", isCorrect: false },
          { text: "Logger", isCorrect: false },
        ],
      },
      {
        order: 2,
        prompt: "What is the main purpose of a tool abstraction in agent design?",
        explanation:
          "Tools provide controlled, reusable capabilities that the agent can call safely.",
        options: [
          { text: "Expose external actions in a controlled way", isCorrect: true },
          { text: "Replace the memory module", isCorrect: false },
          { text: "Increase token limits", isCorrect: false },
          { text: "Guarantee perfect accuracy", isCorrect: false },
        ],
      },
      {
        order: 3,
        prompt: "Why is state management important in multi-step agent workflows?",
        explanation:
          "State ensures continuity across steps and prevents repeated or conflicting actions.",
        options: [
          { text: "It preserves context across steps", isCorrect: true },
          { text: "It removes the need for validation", isCorrect: false },
          { text: "It replaces logging", isCorrect: false },
          { text: "It guarantees external API success", isCorrect: false },
        ],
      },
      {
        order: 4,
        prompt: "What is a common strategy to reduce hallucinations in agent responses?",
        explanation:
          "Grounding answers in trusted sources and verifying tool outputs reduces hallucinations.",
        options: [
          { text: "Use retrieval with source verification", isCorrect: true },
          { text: "Avoid any tool usage", isCorrect: false },
          { text: "Disable error handling", isCorrect: false },
          { text: "Increase randomness", isCorrect: false },
        ],
      },
      {
        order: 5,
        prompt: "Which pattern best describes dividing complex tasks into smaller steps?",
        explanation: "Task decomposition breaks complex goals into manageable steps.",
        options: [
          { text: "Task decomposition", isCorrect: true },
          { text: "Prompt compression", isCorrect: false },
          { text: "Context truncation", isCorrect: false },
          { text: "Output hashing", isCorrect: false },
        ],
      },
    ],
  },
  {
    title: "Prompt Engineering Essentials",
    description: "Designing prompts that produce reliable, structured outputs.",
    questions: [
      {
        order: 1,
        prompt: "What is the best way to ask for structured JSON output?",
        explanation: "Explicitly specify schema/format requirements to guide the model.",
        options: [
          { text: "Provide an explicit JSON schema or example", isCorrect: true },
          { text: "Ask for a casual response", isCorrect: false },
          { text: "Use only emojis", isCorrect: false },
          { text: "Remove all constraints", isCorrect: false },
        ],
      },
      {
        order: 2,
        prompt: "Why is it useful to include constraints in a prompt?",
        explanation: "Constraints narrow the solution space and improve consistency.",
        options: [
          { text: "They reduce ambiguity and guide outputs", isCorrect: true },
          { text: "They increase randomness", isCorrect: false },
          { text: "They remove the need for testing", isCorrect: false },
          { text: "They prevent any errors", isCorrect: false },
        ],
      },
      {
        order: 3,
        prompt: "Which technique helps ensure the model follows steps?",
        explanation: "Explicit step-by-step instructions guide multi-step reasoning.",
        options: [
          { text: "Provide step-by-step instructions", isCorrect: true },
          { text: "Ask for the shortest answer", isCorrect: false },
          { text: "Remove system guidance", isCorrect: false },
          { text: "Use vague language", isCorrect: false },
        ],
      },
      {
        order: 4,
        prompt: "What is the purpose of few-shot examples?",
        explanation: "Examples demonstrate desired formatting and behavior.",
        options: [
          { text: "Show the model desired patterns", isCorrect: true },
          { text: "Reduce model size", isCorrect: false },
          { text: "Disable safety filters", isCorrect: false },
          { text: "Increase latency", isCorrect: false },
        ],
      },
      {
        order: 5,
        prompt: "Which prompt element most directly sets the model's role?",
        explanation: "System or role instructions define behavior and priorities.",
        options: [
          { text: "System instruction", isCorrect: true },
          { text: "User signature", isCorrect: false },
          { text: "Footer text", isCorrect: false },
          { text: "API key", isCorrect: false },
        ],
      },
    ],
  },
];

const main = async () => {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is not set. Copy .env.example to .env and update it.");
  }

  console.log(`Seeding database at ${process.env.DATABASE_URL}`);

  await prisma.notification.deleteMany();
  await prisma.answer.deleteMany();
  await prisma.attempt.deleteMany();
  await prisma.option.deleteMany();
  await prisma.question.deleteMany();
  await prisma.quiz.deleteMany();
  await prisma.user.deleteMany();

  await prisma.user.create({
    data: {
      name: "Ada Lovelace",
      email: "ada@example.com",
    },
  });

  for (const quiz of quizzes) {
    await prisma.quiz.create({
      data: {
        title: quiz.title,
        description: quiz.description,
        questions: {
          create: quiz.questions.map((question) => ({
            order: question.order,
            prompt: question.prompt,
            explanation: question.explanation,
            options: {
              create: question.options,
            },
          })),
        },
      },
    });
  }

  const [quizCount, userCount] = await Promise.all([prisma.quiz.count(), prisma.user.count()]);
  console.log({ quizCount, userCount });
};

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
