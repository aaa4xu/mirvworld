import z from 'zod/v4';
import type { Metric } from '../EventTarget/Metric.ts';
import { WindowedSumAccumulator, WindowedSumAccumulatorValue } from './WindowedSumAccumulator.ts';

/**
 * Metric that accumulates per-window sums for each player and source player pair.
 */
export class PerPlayerFromPlayerWindowedSumMetric implements Metric<PerPlayerFromPlayerWindowedSumMetricValue> {
  private turn = 0;
  private windowsFlushed = 0;

  private readonly accumulators = new Map<number, Map<number, WindowedSumAccumulator>>();
  private readonly history: PerPlayerFromPlayerWindowedSumMetricValue;

  public constructor(private readonly window: number) {
    if (!Number.isInteger(window) || window <= 0) {
      throw new Error('window must be a positive integer');
    }

    this.history = { window, values: {} };
  }

  public value(): PerPlayerFromPlayerWindowedSumMetricValue {
    return this.history;
  }

  public turnStarted(i: number): void {
    this.turn = i;
  }

  public turnEnded(): void {
    if ((this.turn + 1) % this.window !== 0) return;

    for (const [player, fromPlayerAccs] of this.accumulators) {
      const playerHistory = this.history.values[player]!;
      for (const [fromPlayer, accumulator] of fromPlayerAccs) {
        playerHistory[fromPlayer]!.push(accumulator.value());
      }
    }

    this.windowsFlushed++;
  }

  protected getPlayerAcc(player: number, fromPlayer: number): WindowedSumAccumulator {
    let playerAccs = this.accumulators.get(player);
    if (!playerAccs) {
      playerAccs = new Map<number, WindowedSumAccumulator>();
      this.accumulators.set(player, playerAccs);
      this.history.values[player] = {};
    }

    let acc = playerAccs.get(fromPlayer);
    if (!acc) {
      acc = new WindowedSumAccumulator();
      playerAccs.set(fromPlayer, acc);

      // Pad with the amount of windows already flushed
      this.history.values[player]![fromPlayer] = Array.from(
        { length: this.windowsFlushed },
        () => 0n,
      );
    }

    return acc;
  }
}

export const PerPlayerFromPlayerWindowedSumMetricValue = z.object({
  window: z.int().min(1),
  values: z.record(z.string(), z.record(z.string(), z.array(WindowedSumAccumulatorValue))),
});
export type PerPlayerFromPlayerWindowedSumMetricValue = z.infer<
  typeof PerPlayerFromPlayerWindowedSumMetricValue
>;
