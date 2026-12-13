import { afterEach, describe, expect, it, vi } from "vitest";
import { questionBank } from "../data/questionBank";
import { getOfflineQuestion } from "./offlineQuestions";

afterEach(() => vi.restoreAllMocks());

describe("offline question history", () => {
  it("does not select IDs already in the recent history when alternatives exist", () => {
    const seen = questionBank.slice(0, 4).map((item) => item.id);
    vi.spyOn(Math, "random").mockReturnValue(0);
    const next = getOfflineQuestion("Tümü", "Tümü", "Tümü", undefined, seen);
    expect(seen).not.toContain(next.id);
  });
});
