import { PerPlayerFromPlayerWindowedSumMetric } from '../Metrics/PerPlayerFromPlayerWindowedSumMetric.ts';

/**
 * Metric that aggregates gold gained from piracy by player and victim per window.
 */
export class GoldFromPiracyMetric extends PerPlayerFromPlayerWindowedSumMetric {
  public goldFromPiracy(player: number, from: number, gold: number | bigint): void {
    this.getPlayerAcc(player, from).add(gold);
  }
}
