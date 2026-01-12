import { describe, expect, it, vi } from "vitest";
import { enqueueEmailNotification } from "./queue";

describe("queue", () => {
  it("enqueues email notification job", async () => {
    const add = vi.fn().mockResolvedValue({ id: "job-1" });
    const queue = { add } as unknown as { add: typeof add };

    await enqueueEmailNotification(queue as never, "notification-123");

    expect(add).toHaveBeenCalledWith(
      "send-email",
      { notificationId: "notification-123" },
      expect.objectContaining({ attempts: 3 }),
    );
  });
});
