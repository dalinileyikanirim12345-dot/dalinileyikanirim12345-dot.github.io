export type ExpiringChatMessage = { expiresAt?: number };

export function secondsUntilExpiry(expiresAt: number | undefined, now: number) {
  if (expiresAt === undefined) return 0;
  return Math.max(0, Math.ceil((expiresAt - now) / 1000));
}

export function removeExpiredMessages<T extends ExpiringChatMessage>(messages: T[], now: number) {
  return messages.filter((message) => message.expiresAt === undefined || message.expiresAt > now);
}
