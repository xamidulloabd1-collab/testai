import { describe, it, expect } from 'vitest';
import { computeRemainingMs, createTimer, isExpired } from './timer';
import { shuffleWithSeed } from './random';

describe('Exam timer', () => {
  it('computeRemainingMs reflects timestamp-based calc', () => {
    const timer = createTimer(10);
    const now = timer.startedAt + 60_000;
    expect(computeRemainingMs(timer, now)).toBe(9 * 60_000);
  });
  it('isExpired true past deadline', () => {
    const timer = createTimer(1);
    expect(isExpired(timer, timer.deadlineAt! + 1)).toBe(true);
    expect(isExpired(timer, timer.deadlineAt! - 1)).toBe(false);
  });
  it('Survives refresh — deadline stable after serialize/deserialize', () => {
    const t1 = createTimer(30);
    const restored = JSON.parse(JSON.stringify(t1));
    expect(restored.deadlineAt).toBe(t1.deadlineAt);
  });
  it('Null deadline = unlimited', () => {
    const t = createTimer(null);
    expect(t.deadlineAt).toBeNull();
    expect(computeRemainingMs(t)).toBeNull();
  });
});

describe('Deterministic shuffle', () => {
  it('Same seed → same order', () => {
    expect(shuffleWithSeed([1, 2, 3, 4, 5], 'seed-xyz')).toEqual(shuffleWithSeed([1, 2, 3, 4, 5], 'seed-xyz'));
  });
  it('Different seed → different order (likely)', () => {
    const a = shuffleWithSeed([1, 2, 3, 4, 5, 6, 7, 8], 'seed-a');
    const b = shuffleWithSeed([1, 2, 3, 4, 5, 6, 7, 8], 'seed-b');
    expect(a).not.toEqual(b);
  });
});
