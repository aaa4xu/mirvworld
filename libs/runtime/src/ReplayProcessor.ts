import type { EventTarget } from './EventTarget/EventTarget.ts';

/**
 * Utility that replays turns through a runner while forwarding events to a metric target.
 */
export class ReplayProcessor {
  public static processWithLogging<T extends { intents: unknown[] }>(
    turns: ReadonlyArray<T>,
    runner: GameRunner<T>,
    target: EventTarget,
    consolex?: Record<string, Function>,
  ): EventTarget {
    target.captureConsole(consolex);
    target.playbackStarted();
    for (let i = 0; i < turns.length; i++) {
      const turn = turns[i]!;
      target.turnStarted(i, turn.intents.length);
      runner.addTurn(turns[i]!);
      runner.executeNextTick();
      target.turnEnded();
    }
    target.playbackEnded();
    target.releaseConsole();

    return target;
  }
}

export interface GameRunner<T> {
  addTurn(turn: T): void;
  executeNextTick(): void;
}
