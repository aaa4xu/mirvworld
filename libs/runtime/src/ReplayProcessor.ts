import { CommonStatsAdapter } from './CommonStatsAdapter.ts';

/**
 * Utility that replays turns through a runner while forwarding events to a metric target.
 */
export class ReplayProcessor {
  public static processWithLogging<K>(
    turns: Array<K>,
    runner: GameRunner<K>,
    adapter: ReplayProcessorAdapter<K>,
    consolex?: Record<string, Function>,
  ): void {
    consolex && adapter.captureConsolex(consolex);
    adapter.playbackStarted();
    for (let i = 0; i < turns.length; i++) {
      const turn = turns[i]!;
      adapter.turnStarted(i, turn);
      runner.addTurn(turns[i]!);
      runner.executeNextTick();
      adapter.turnEnded();
    }
    adapter.playbackEnded();
    consolex && adapter.releaseConsolex();
  }
}

export interface GameRunner<T> {
  addTurn(turn: T): void;
  executeNextTick(): void;
}

export interface ReplayProcessorAdapter<T> {
  turnStarted(i: number, turn: T): void;
  turnEnded(): void;
  playbackStarted(): void;
  playbackEnded(): void;
  captureConsolex(consolex: Record<string, Function>): void;
  releaseConsolex(): void;
}
