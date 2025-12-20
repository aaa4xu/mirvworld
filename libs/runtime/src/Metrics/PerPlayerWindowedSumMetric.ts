import z from 'zod/v4';
import type { Metric } from '../EventTarget/Metric.ts';
import { WindowedSumAccumulator, WindowedSumAccumulatorValue } from './WindowedSumAccumulator.ts';

/**
 * Metric that accumulates per-window sums for each player across turns.
 */
export class PerPlayerWindowedSumMetric implements Metric<PerPlayerWindowedSumMetricValue> {
  private turn = 0;
  private windowsFlushed = 0;

  private readonly accumulators = new Map<number, WindowedSumAccumulator>();
  private readonly history: PerPlayerWindowedSumMetricValue;

  public constructor(private readonly window: number) {
    if (!Number.isInteger(window) || window <= 0) {
      throw new Error('window must be a positive integer');
    }

    this.history = { window, values: {} };
  }

  public value(): PerPlayerWindowedSumMetricValue {
    return this.history;
  }

  public turnStarted(i: number): void {
    this.turn = i;
  }

  public turnEnded(): void {
    if ((this.turn + 1) % this.window !== 0) return;

    for (const [player, accumulator] of this.accumulators) {
      this.history.values[player]!.push(accumulator.value());
    }

    this.windowsFlushed++;
  }

  protected getPlayerAcc(player: number): WindowedSumAccumulator {
    let acc = this.accumulators.get(player);
    if (!acc) {
      acc = new WindowedSumAccumulator();
      this.accumulators.set(player, acc);

      // Pad with the amount of windows already flushed
      this.history.values[player] = Array.from({ length: this.windowsFlushed }, () => 0n);
    }

    return acc;
  }
}

export const PerPlayerWindowedSumMetricValue = z.object({
  window: z.int().min(1),
  values: z.record(z.string(), z.array(WindowedSumAccumulatorValue)),
});
export type PerPlayerWindowedSumMetricValue = z.infer<typeof PerPlayerWindowedSumMetricValue>;
