import { PerPlayerWindowedSumMetric } from '../Metrics/PerPlayerWindowedSumMetric.ts';

/**
 * Metric that aggregates gold earned from workers per player in fixed turn windows.
 */
export class GoldFromWorkersMetric extends PerPlayerWindowedSumMetric {
  public goldFromWorkers(player: number, gold: number | bigint): void {
    this.getPlayerAcc(player).add(gold);
  }
}
