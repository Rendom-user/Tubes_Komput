/** Each started 24-hour period after the exact due time counts as one day. */
export function overdueDays(dueAt: Date, until: Date): number {
  return Math.max(0, Math.ceil((until.getTime() - dueAt.getTime()) / 86_400_000));
}
