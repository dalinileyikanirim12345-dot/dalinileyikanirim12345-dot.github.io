import { describe, expect, it } from "vitest";
import { removeExpiredMessages, secondsUntilExpiry } from "./transientChatMemory";

describe("30-second temporary chat memory", () => {
  it("shows a rounded-up live countdown and reaches zero at expiry", () => {
    expect(secondsUntilExpiry(30_000, 1)).toBe(30);
    expect(secondsUntilExpiry(1_001, 1)).toBe(1);
    expect(secondsUntilExpiry(1_000, 1_000)).toBe(0);
  });

  it("removes expired messages from the state list while retaining live and un-timed entries", () => {
    const messages = [{ id: "live", expiresAt: 30_001 }, { id: "expired", expiresAt: 30_000 }, { id: "untimed" }];
    expect(removeExpiredMessages(messages, 30_000).map((message) => message.id)).toEqual(["live", "untimed"]);
  });
});
