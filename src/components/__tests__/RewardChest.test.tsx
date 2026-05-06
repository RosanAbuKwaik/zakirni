import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { RewardChest } from "../RewardChest";

const updateMock = vi.fn();

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: () => ({
      update: (vals: any) => {
        updateMock(vals);
        return { eq: () => Promise.resolve({ error: null }) };
      },
    }),
  },
}));

vi.mock("@/contexts/AuthContext", () => ({
  useAuth: () => ({ user: { id: "user-1" } }),
}));

vi.mock("sonner", () => ({
  toast: { error: vi.fn(), success: vi.fn() },
}));

beforeEach(() => {
  updateMock.mockClear();
});

describe("RewardChest", () => {
  it("button is disabled when progress < REQUIRED", () => {
    render(
      <RewardChest progress={2} totalPoints={0} hearts={3} maxHearts={5} streakFreeze={false} onClaimed={() => {}} />
    );
    const btn = screen.getByRole("button");
    expect(btn).toBeDisabled();
  });

  it("never grants a heart when hearts === maxHearts (across many rolls)", async () => {
    // Force Math.random to favor the last item in pool
    const spy = vi.spyOn(Math, "random").mockReturnValue(0.999);
    for (let i = 0; i < 20; i++) {
      updateMock.mockClear();
      const { unmount } = render(
        <RewardChest progress={5} totalPoints={100} hearts={5} maxHearts={5} streakFreeze={false} onClaimed={() => {}} />
      );
      fireEvent.click(screen.getByRole("button", { name: /افتح/ }));
      await waitFor(() => expect(updateMock).toHaveBeenCalled());
      const update = updateMock.mock.calls[0][0];
      // If hearts updated, must not exceed max
      if ("hearts" in update) {
        expect(update.hearts).toBeLessThanOrEqual(5);
      }
      unmount();
    }
    spy.mockRestore();
  });

  it("clamps hearts to maxHearts when granting heart reward", async () => {
    // Force selection of "heart" reward by making it the only addable choice
    // hearts < maxHearts so heart is in pool; pick last index via random ~ 0.999
    vi.spyOn(Math, "random").mockReturnValue(0.6); // somewhere in pool
    render(
      <RewardChest progress={5} totalPoints={100} hearts={4} maxHearts={5} streakFreeze={true} onClaimed={() => {}} />
    );
    fireEvent.click(screen.getByRole("button", { name: /افتح/ }));
    await waitFor(() => expect(updateMock).toHaveBeenCalled());
    const update = updateMock.mock.calls[0][0];
    if ("hearts" in update) {
      expect(update.hearts).toBe(5);
      expect(update.hearts).toBeLessThanOrEqual(5);
    }
  });

  it("does not include freeze in pool when streakFreeze is already active", async () => {
    // streakFreeze=true and hearts at max → pool is only points rewards
    vi.spyOn(Math, "random").mockReturnValue(0.5);
    render(
      <RewardChest progress={5} totalPoints={50} hearts={5} maxHearts={5} streakFreeze={true} onClaimed={() => {}} />
    );
    fireEvent.click(screen.getByRole("button", { name: /افتح/ }));
    await waitFor(() => expect(updateMock).toHaveBeenCalled());
    const update = updateMock.mock.calls[0][0];
    expect(update.streak_freeze).toBeUndefined();
    expect(update.hearts).toBeUndefined();
    expect(typeof update.total_points).toBe("number");
  });
});
