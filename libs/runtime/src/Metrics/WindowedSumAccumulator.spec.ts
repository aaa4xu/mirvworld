import { describe, it, expect } from 'bun:test';
import { WindowedSumAccumulator } from './WindowedSumAccumulator';

describe('WindowedSumAccumulator', () => {
  it('returns bigint values', () => {
    const acc = new WindowedSumAccumulator();
    acc.add(1);
    const v = acc.value();
    expect(typeof v).toBe('bigint');
  });

  it('accumulates bigint values within a window', () => {
    const acc = new WindowedSumAccumulator();
    acc.add(10n);
    acc.add(5n);
    expect(acc.value()).toBe(15n);
  });

  it('accumulates number integer parts and carries remainder across windows', () => {
    const acc = new WindowedSumAccumulator();

    acc.add(2.3);
    // value() flushes whole, carries the remainder (0.3)
    expect(acc.value()).toBe(2n);

    acc.add(0.4); // remainder becomes 0.7, no carry
    expect(acc.value()).toBe(0n);

    acc.add(0.4); // remainder becomes ~1.1, carry 1
    expect(acc.value()).toBe(1n);
  });

  it('normalizes remainder during add() to prevent unbounded growth', () => {
    const acc = new WindowedSumAccumulator();

    acc.add(0.6);
    acc.add(0.6); // remainder crosses 1, carry should be applied inside add()
    expect(acc.value()).toBe(1n);

    // remainder should be ~0.2 after the carry; adding 0.8 should produce another carry
    acc.add(0.8);
    expect(acc.value()).toBe(1n);
  });

  it('handles negative numbers and negative carries correctly', () => {
    const acc = new WindowedSumAccumulator();

    acc.add(-1.2);
    expect(acc.value()).toBe(-1n); // remainder -0.2 carried

    acc.add(-0.9); // remainder ~-1.1, carry -1
    expect(acc.value()).toBe(-1n);
  });

  it('mixes bigint and number inputs', () => {
    const acc = new WindowedSumAccumulator();

    acc.add(5n);
    acc.add(2.9);
    expect(acc.value()).toBe(7n); // remainder ~0.9 carried

    acc.add(0.2); // remainder ~1.1, carry 1
    expect(acc.value()).toBe(1n);
  });

  it('throws on non-finite number inputs', () => {
    const acc = new WindowedSumAccumulator();

    expect(() => acc.add(Number.NaN)).toThrow();
    expect(() => acc.add(Number.POSITIVE_INFINITY)).toThrow();
    expect(() => acc.add(Number.NEGATIVE_INFINITY)).toThrow();
  });

  it('treats exact integers as pure whole values', () => {
    const acc = new WindowedSumAccumulator();

    acc.add(5);
    acc.add(7.0);
    expect(acc.value()).toBe(12n);

    // remainder should be zero-ish; adding 0 should not create carry
    acc.add(0);
    expect(acc.value()).toBe(0n);
  });
});
