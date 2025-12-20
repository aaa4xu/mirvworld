import { describe, expect, it } from 'bun:test';
import { PerPlayerFromPlayerWindowedSumMetric } from './PerPlayerFromPlayerWindowedSumMetric.ts';

describe('PerPlayerFromPlayerWindowedSumMetric', () => {
  it('flushes only on turn window-1 (not on turn 0)', () => {
    const metric = new TestMetric(3);

    runTurn(metric, 0, () => metric.add(1, 2, 1));
    expect(metric.value().values).toEqual({ 1: { 2: [] } });

    runTurn(metric, 1, () => metric.add(1, 2, 1));
    expect(metric.value().values).toEqual({ 1: { 2: [] } });

    runTurn(metric, 2, () => metric.add(1, 2, 1)); // flush
    expect(metric.value().values).toEqual({ 1: { 2: [3n] } });
  });

  it('records multiple windows for a single player/from-player pair', () => {
    const metric = new TestMetric(2);

    // Window 1: turns 0-1
    runTurn(metric, 0, () => metric.add(1, 2, 2));
    runTurn(metric, 1, () => metric.add(1, 2, 3)); // flush

    // Window 2: turns 2-3
    runTurn(metric, 2, () => metric.add(1, 2, 5));
    runTurn(metric, 3, () => metric.add(1, 2, 7)); // flush

    expect(metric.value().values).toEqual({ 1: { 2: [5n, 12n] } });
  });

  it('supports multiple players and from-players; missing values yield 0n for that window', () => {
    const metric = new TestMetric(2);

    // Window 1: turns 0-1
    runTurn(metric, 0, () => {
      metric.add(1, 2, 10);
      metric.add(1, 3, 4);
      metric.add(2, 1, 7);
    });
    runTurn(metric, 1, () => {
      metric.add(1, 2, 5);
      // player 1 from 3 gets nothing this turn
      // player 2 from 1 gets nothing this turn
    }); // flush

    // Window 2: turns 2-3
    runTurn(metric, 2, () => {
      metric.add(1, 3, 9);
      // player 1 from 2 gets nothing this turn
    });
    runTurn(metric, 3, () => {
      metric.add(2, 1, 3);
    }); // flush

    expect(metric.value().values).toEqual({
      1: { 2: [15n, 0n], 3: [4n, 9n] },
      2: { 1: [7n, 3n] },
    });
  });

  it('pads history with zeros when a new from-player appears after some completed windows', () => {
    const metric = new TestMetric(3);

    // Window 1: turns 0-2
    runTurn(metric, 0, () => metric.add(1, 2, 1));
    runTurn(metric, 1, () => metric.add(1, 2, 1));
    runTurn(metric, 2, () => metric.add(1, 2, 1)); // flush

    // Window 2: turns 3-5
    runTurn(metric, 3, () => metric.add(1, 2, 1));
    runTurn(metric, 4, () => {
      metric.add(1, 2, 1);
      metric.add(1, 3, 10); // from-player 3 appears mid-window
    });
    runTurn(metric, 5, () => metric.add(1, 2, 1)); // flush

    expect(metric.value().values).toEqual({
      1: { 2: [3n, 3n], 3: [0n, 10n] },
    });
  });

  it('pads history with zeros when a new player appears after some completed windows', () => {
    const metric = new TestMetric(4);

    // Window 1: turns 0-3 (player 1 earns)
    for (let t = 0; t <= 3; t++) {
      runTurn(metric, t, () => metric.add(1, 2, 1));
    } // flush at 3

    // Window 2: turns 4-7
    runTurn(metric, 4, () => metric.add(1, 2, 1));
    runTurn(metric, 5, () => metric.add(2, 1, 7)); // player 2 appears mid-window
    runTurn(metric, 6);
    runTurn(metric, 7, () => metric.add(1, 2, 1)); // flush at 7

    expect(metric.value().values).toEqual({
      1: { 2: [4n, 2n] },
      2: { 1: [0n, 7n] },
    });
  });
});

class TestMetric extends PerPlayerFromPlayerWindowedSumMetric {
  public add(player: number, fromPlayer: number, value: number | bigint) {
    this.getPlayerAcc(player, fromPlayer).add(value);
  }
}

function runTurn(metric: TestMetric, turn: number, fn?: () => void): void {
  metric.turnStarted(turn);
  fn?.();
  metric.turnEnded();
}
