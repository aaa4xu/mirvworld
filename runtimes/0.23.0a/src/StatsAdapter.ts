import type { Stats } from '../game/src/core/game/Stats.ts';
import type { Player } from '../game/src/core/game/Game.ts';
import type { NukeType, OtherUnitType } from '../game/src/core/StatsSchemas.ts';
import { CommonStatsAdapter } from '@mirvworld/runtime';

export class StatsAdapter extends CommonStatsAdapter implements Stats {
  public bombIntercept(player: Player, attacker: Player, type: NukeType): void {
    this.target.bombIntercept(player.smallID(), this.bombType(type), 1);
  }
}
