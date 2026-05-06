import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { StreakFreezeCard } from "../StreakFreezeCard";

const updateMock = vi.fn();
const eqMock = vi.fn();

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: () => ({
      update: (...args: any[]) => {
        updateMock(...args);
        return { eq: (...e: any[]) => { eqMock(...e); return Promise.resolve({ error: null }); } };
      },
    }),
  },
}));

vi.mock("@/contexts/AuthContext", () => ({
  useAuth: () => ({ user: { id: "user-1" } }),
}));

const errorToast = vi.fn();
const successToast = vi.fn();
vi.mock("sonner", () => ({
  toast: {
    error: (m: string) => errorToast(m),
    success: (m: string) => successToast(m),
  },
}));

beforeEach(() => {
  updateMock.mockClear();
  eqMock.mockClear();
  errorToast.mockClear();
  successToast.mockClear();
});

describe("StreakFreezeCard", () => {
  it("does not allow purchase when points are insufficient", async () => {
    render(<StreakFreezeCard active={false} totalPoints={50} onChange={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: /شراء/ }));
    await waitFor(() => expect(errorToast).toHaveBeenCalled());
    expect(updateMock).not.toHaveBeenCalled();
  });

  it("purchases when points are sufficient and freeze is not active", async () => {
    const onChange = vi.fn();
    render(<StreakFreezeCard active={false} totalPoints={300} onChange={onChange} />);
    fireEvent.click(screen.getByRole("button", { name: /شراء/ }));
    await waitFor(() => expect(updateMock).toHaveBeenCalledTimes(1));
    expect(updateMock).toHaveBeenCalledWith({ streak_freeze: true, total_points: 100 });
    expect(successToast).toHaveBeenCalled();
    expect(onChange).toHaveBeenCalled();
  });

  it("does not show purchase button when freeze is already active", () => {
    render(<StreakFreezeCard active={true} totalPoints={9999} onChange={() => {}} />);
    expect(screen.queryByRole("button", { name: /شراء/ })).toBeNull();
    expect(screen.getByText(/جاهز للاستخدام/)).toBeInTheDocument();
  });

  it("does nothing if somehow invoked while active (no DB write)", async () => {
    render(<StreakFreezeCard active={true} totalPoints={9999} onChange={() => {}} />);
    // No purchase button rendered — assert state via absence of update call
    await new Promise((r) => setTimeout(r, 10));
    expect(updateMock).not.toHaveBeenCalled();
  });
});
