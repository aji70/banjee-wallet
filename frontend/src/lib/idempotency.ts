/** One key per reviewed transaction: retrying the same review can never move money twice. */
export function newIdempotencyKey(): string {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `web_${Date.now()}_${Math.random().toString(36).slice(2, 12)}`;
}
