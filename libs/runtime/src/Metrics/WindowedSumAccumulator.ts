import z from 'zod/v4';
import { BigIntStringCodec } from '../BigIntStringCodec.ts';

/**
 * Accumulator that sums numbers/bigints per window and carries fractional remainders.
 */
export class WindowedSumAccumulator {
  private whole = 0n;
  private remainder = 0;

  public add(value: number | bigint) {
    if (typeof value === 'bigint') {
      this.whole += value;
      return;
    }

    if (!Number.isFinite(value)) {
      throw new Error('Non-finite value passed to WindowedSumAccumulator.add()');
    }

    const intPart = Math.trunc(value);
    this.whole += BigInt(intPart);
    this.remainder += value - intPart;

    // Normalize so remainder stays near [-1, 1) and reduces float drift.
    const carry = Math.trunc(this.remainder);
    if (carry !== 0) {
      this.whole += BigInt(carry);
      this.remainder -= carry;
    }
  }

  public value(): WindowedSumAccumulatorValue {
    const carry = Math.trunc(this.remainder);
    const out = this.whole + BigInt(carry);
    this.whole = 0n;
    this.remainder -= carry; // keep fractional remainder for next window
    return out;
  }
}

export const WindowedSumAccumulatorValue = BigIntStringCodec;
export type WindowedSumAccumulatorValue = z.infer<typeof WindowedSumAccumulatorValue>;
