import { describe, expect, it } from 'bun:test';
import { PerPlayerWindowedSumMetric } from './PerPlayerWindowedSumMetric.ts';

describe('PerPlayerWindowedSumMetric', () => {
  it('flushes only on turn window-1 (not on turn 0)', () => {
    const metric = new TestMetric(3);

    runTurn(metric, 0, () => metric.add(1, 1));
    expect(metric.value().values).toEqual({ 1: [] });

    runTurn(metric, 1, () => metric.add(1, 1));
    expect(metric.value().values).toEqual({ 1: [] });

    runTurn(metric, 2, () => metric.add(1, 1)); // flush
    expect(metric.value().values).toEqual({ 1: [3n] });
  });

  it('records sums per window for a single player', () => {
    const metric = new TestMetric(3);

    runTurn(metric, 0, () => metric.add(1, 1));
    runTurn(metric, 1, () => metric.add(1, 1));
    runTurn(metric, 2, () => metric.add(1, 1)); // flush

    expect(metric.value().values).toEqual({ 1: [3n] });
  });

  it('records multiple windows and keeps accumulating across turns', () => {
    const metric = new TestMetric(2);

    // Window 1: turns 0-1
    runTurn(metric, 0, () => metric.add(1, 2));
    runTurn(metric, 1, () => metric.add(1, 3)); // flush

    // Window 2: turns 2-3
    runTurn(metric, 2, () => metric.add(1, 5));
    runTurn(metric, 3, () => metric.add(1, 7)); // flush

    expect(metric.value().values).toEqual({ 1: [5n, 12n] });
  });

  it('supports multiple players; players with no income in a window still get 0n for that window', () => {
    const metric = new TestMetric(2);

    // Window 1: turns 0-1
    runTurn(metric, 0, () => {
      metric.add(1, 10);
      metric.add(2, 1);
    });
    runTurn(metric, 1, () => {
      metric.add(1, 5);
      // player 2 gets nothing this turn
    }); // flush

    // Window 2: turns 2-3
    runTurn(metric, 2, () => {
      // player 1 gets nothing in this window
      metric.add(2, 9);
    });
    runTurn(metric, 3, () => {
      metric.add(2, 1);
    }); // flush

    expect(metric.value().values).toEqual({
      1: [15n, 0n],
      2: [1n, 10n],
    });
  });

  it('pads history with zeros when a player appears after some completed windows (non-boundary turn)', () => {
    const metric = new TestMetric(5);

    // Window 1: turns 0-4
    for (let t = 0; t <= 4; t++) {
      runTurn(metric, t, () => metric.add(1, 1));
    } // flush at 4

    // Window 2: turns 5-9
    runTurn(metric, 5, () => metric.add(1, 1));
    runTurn(metric, 6, () => {
      metric.add(1, 1);
      metric.add(2, 10); // player 2 first appears mid-window
    });
    runTurn(metric, 7, () => metric.add(1, 1));
    runTurn(metric, 8, () => metric.add(1, 1));
    runTurn(metric, 9, () => metric.add(1, 1)); // flush at 9

    expect(metric.value().values).toEqual({
      1: [5n, 5n],
      2: [0n, 10n],
    });
  });

  it('does not over-pad when a player first appears on a boundary turn', () => {
    const metric = new TestMetric(5);

    // Window 1: turns 0-4 (player 1 earns)
    for (let t = 0; t <= 4; t++) {
      runTurn(metric, t, () => metric.add(1, 1));
    } // flush at 4 => player 1: [5]

    // Window 2: turns 5-9
    for (let t = 5; t <= 8; t++) runTurn(metric, t); // no income
    runTurn(metric, 9, () => metric.add(2, 7)); // player 2 appears on boundary, flush

    expect(metric.value().values).toEqual({
      1: [5n, 0n],
      2: [0n, 7n],
    });
  });

  it('rejects invalid window sizes', () => {
    expect(() => new TestMetric(0)).toThrow();
    expect(() => new TestMetric(-1)).toThrow();
    expect(() => new TestMetric(1.5)).toThrow();
  });
});

/**
 * Test helper exposing add() to drive the metric under test.
 */
class TestMetric extends PerPlayerWindowedSumMetric {
  public add(player: number, gold: number | bigint) {
    this.getPlayerAcc(player).add(gold);
  }
}

function runTurn(metric: TestMetric, turn: number, fn?: () => void): void {
  metric.turnStarted(turn);
  fn?.();
  metric.turnEnded();
}
