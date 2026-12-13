import { describe, expect, it } from "vitest";
import { removeExpiredMessages, secondsUntilExpiry } from "./transientChatMemory";

describe("one-hour temporary chat memory", () => {
  it("shows a rounded-up live countdown and reaches zero at expiry", () => {
    expect(secondsUntilExpiry(3_600_000, 1)).toBe(3600);
    expect(secondsUntilExpiry(1_001, 1)).toBe(1);
    expect(secondsUntilExpiry(1_000, 1_000)).toBe(0);
  });

  it("removes expired messages from the state list while retaining live and un-timed entries", () => {
    const messages = [{ id: "live", expiresAt: 3_600_001 }, { id: "expired", expiresAt: 3_600_000 }, { id: "untimed" }];
    expect(removeExpiredMessages(messages, 3_600_000).map((message) => message.id)).toEqual(["live", "untimed"]);
  });
});
