export function membershipDaysLeft(expiresAt, now) {
  const end = Date.parse(expiresAt);
  return Number.isFinite(end) ? Math.max(0, Math.ceil((end - now) / 86400000)) : 0;
}

const dateFormat = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeZone: 'Asia/Kolkata' });

export function membershipDate(value) {
  const date = new Date(typeof value === 'string' && /^\d{12,}$/.test(value) ? Number(value) : value || NaN);
  return Number.isNaN(date.getTime()) ? '—' : dateFormat.format(date);
}
