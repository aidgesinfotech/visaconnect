/** Customer destination pass is managed in whole days. 1 day = 24 hours. */

export function passDaysFromHours(hours) {
  return Math.max(1, Math.round(Number(hours || 24) / 24));
}

export function hoursFromPassDays(days) {
  const n = Math.max(1, Math.min(365, Math.round(Number(days) || 1)));
  return n * 24;
}

export function formatPassDays(days) {
  const n = Math.max(1, Math.round(Number(days) || 1));
  return n === 1 ? '1 day' : `${n} days`;
}
