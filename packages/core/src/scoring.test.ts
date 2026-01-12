import { describe, expect, it } from "vitest";
import { calculateScore, feedbackForPercentage } from "./scoring";

describe("scoring", () => {
  it("calculates percentage and breakdown", () => {
    const result = calculateScore([
      {
        questionId: "q1",
        selectedOptionId: "o1",
        correctOptionId: "o1",
        explanation: "exp1",
      },
      {
        questionId: "q2",
        selectedOptionId: "o2",
        correctOptionId: "o3",
        explanation: "exp2",
      },
    ]);

    expect(result.correctCount).toBe(1);
    expect(result.totalQuestions).toBe(2);
    expect(result.percentage).toBe(50);
    expect(result.breakdown).toHaveLength(2);
    expect(result.breakdown[0].isCorrect).toBe(true);
    expect(result.breakdown[1].isCorrect).toBe(false);
  });

  it("returns feedback by percentage", () => {
    expect(feedbackForPercentage(85)).toMatch(/Excellent/);
    expect(feedbackForPercentage(70)).toMatch(/Good effort/);
    expect(feedbackForPercentage(40)).toMatch(/Keep going/);
  });
});
