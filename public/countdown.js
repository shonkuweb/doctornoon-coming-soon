// One shared deadline: 24 hours after the countdown was requested.
// This value is deliberately fixed, so visits, refreshes, and deploys never reset it.
export const STARTS_AT = Date.parse('2026-12-09T11:51:32.000Z');
export const ENDS_AT = STARTS_AT + 24 * 60 * 60 * 1000;

export function getCountdown(now = Date.now()) {
  const totalSeconds = Math.max(0, Math.min(86400, Math.ceil((ENDS_AT - now) / 1000)));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return {
    totalSeconds,
    values: [hours, minutes, seconds].map((value) => String(value).padStart(2, '0')),
    label: `${hours} hours, ${minutes} minutes, ${seconds} seconds`,
  };
}
