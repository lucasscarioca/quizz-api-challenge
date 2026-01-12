export type ScoringInput = {
  questionId: string;
  selectedOptionId: string;
  correctOptionId: string;
  explanation: string;
};

export type ScoringBreakdown = {
  questionId: string;
  selectedOptionId: string;
  correctOptionId: string;
  isCorrect: boolean;
  explanation: string;
};

export type ScoreResult = {
  correctCount: number;
  totalQuestions: number;
  percentage: number;
  breakdown: ScoringBreakdown[];
};

export const feedbackForPercentage = (percentage: number): string => {
  if (percentage >= 80) {
    return "Excellent work! You have a strong grasp of the material.";
  }
  if (percentage >= 60) {
    return "Good effort! Keep practicing to solidify your understanding.";
  }
  return "Keep going! Review the material and try again to improve.";
};

export const calculateScore = (inputs: ScoringInput[]): ScoreResult => {
  const breakdown = inputs.map((input) => ({
    questionId: input.questionId,
    selectedOptionId: input.selectedOptionId,
    correctOptionId: input.correctOptionId,
    isCorrect: input.selectedOptionId === input.correctOptionId,
    explanation: input.explanation,
  }));

  const correctCount = breakdown.filter((item) => item.isCorrect).length;
  const totalQuestions = breakdown.length;
  const percentage = totalQuestions === 0 ? 0 : Math.round((correctCount / totalQuestions) * 100);

  return {
    correctCount,
    totalQuestions,
    percentage,
    breakdown,
  };
};
