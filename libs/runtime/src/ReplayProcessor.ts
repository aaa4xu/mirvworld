import type { EventLog } from './EventLog.ts';

export class ReplayProcessor {
  public static processWithLogging<T>(turns: ReadonlyArray<T>, runner: GameRunner<T>, log: EventLog): EventLog {
    log.playbackStarted();
    for (let i = 0; i < turns.length; i++) {
      log.turnStarted(i);
      runner.addTurn(turns[i]!);
      runner.executeNextTick();
      log.turnEnded();
    }
    log.playbackStopped();

    return log;
  }
}

export interface GameRunner<T> {
  addTurn(turn: T): void;
  executeNextTick(): void;
}
