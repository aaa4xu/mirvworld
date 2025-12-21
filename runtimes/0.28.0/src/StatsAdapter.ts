import type { Stats } from '../game/src/core/game/Stats.ts';
import type { Player, TerraNullius } from '../game/src/core/game/Game.ts';
import type { NukeType, OtherUnitType, PlayerStats } from '../game/src/core/StatsSchemas.ts';
import type { AllPlayersStats } from '../game/src/core/Schemas.ts';
import { CommonStatsAdapter, type EventSink } from '@mirvworld/runtime';

export class StatsAdapter extends CommonStatsAdapter implements Stats {
  public bombIntercept(player: Player, type: NukeType, count: number | bigint): void {
    this.target.bombIntercept(player.smallID(), this.bombType(type), count);
  }

  public lobbyFillTime(fillTimeMs: number): void {}

  public numMirvsLaunched(): bigint {
    return 0n;
  }

  public playerKilled(player: Player, tick: number): void {}
}
