import type { Stats } from '../game/src/core/game/Stats.ts';
import type { Player, TerraNullius } from '../game/src/core/game/Game.ts';
import type { NukeType, OtherUnitType, PlayerStats } from '../game/src/core/StatsSchemas.ts';
import type { AllPlayersStats, Turn } from '../game/src/core/Schemas.ts';
import { CommonStatsAdapter, type EventSink } from '@mirvworld/runtime';

export class StatsAdapter extends CommonStatsAdapter<Turn> implements Stats {
  public bombIntercept(player: Player, type: NukeType, count: number | bigint): void {
    this.target.bombIntercept(player.smallID(), this.bombType(type), count);
  }

  public playerKilled(player: Player, tick: number): void {
    this.target.playerKilled(player.smallID());
  }

  public lobbyFillTime(fillTimeMs: number): void {}

  public numMirvsLaunched(): bigint {
    return 0n;
  }

  public trainSelfTrade(player: Player, gold: number | bigint): void {}

  public trainExternalTrade(player: Player, goldPlayer: number | bigint): void {}
}
