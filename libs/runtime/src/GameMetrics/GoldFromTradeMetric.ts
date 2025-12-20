import { PerPlayerFromPlayerWindowedSumMetric } from '../Metrics/PerPlayerFromPlayerWindowedSumMetric.ts';

/**
 * Metric that aggregates gold earned from trade by player and trading partner per window.
 */
export class GoldFromTradeMetric extends PerPlayerFromPlayerWindowedSumMetric {
  public goldFromTrade(player: number, from: number, gold: number | bigint): void {
    this.getPlayerAcc(player, from).add(gold);
  }
}
