export interface TimerState { startedAt: number; deadlineAt: number | null; durationMs: number | null; }

export function computeRemainingMs(timer: TimerState, now: number = Date.now()): number | null {
  if (timer.deadlineAt === null) return null;
  return Math.max(0, timer.deadlineAt - now);
}
export function isExpired(timer: TimerState, now: number = Date.now()): boolean {
  if (timer.deadlineAt === null) return false;
  return now >= timer.deadlineAt;
}
export function createTimer(durationMinutes: number | null): TimerState {
  const startedAt = Date.now();
  const durationMs = durationMinutes === null ? null : durationMinutes * 60 * 1000;
  const deadlineAt = durationMs === null ? null : startedAt + durationMs;
  return { startedAt, deadlineAt, durationMs };
}
export function formatTime(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const pad = (n: number) => n.toString().padStart(2, '0');
  return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
}
export function shouldWarn(remainingMs: number | null): boolean {
  if (remainingMs === null) return false;
  return remainingMs <= 60_000 && remainingMs > 0;
}
