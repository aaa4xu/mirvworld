import type { Stats } from '../game/src/core/game/Stats.ts';
import type { Player } from '../game/src/core/game/Game.ts';
import type { NukeType } from '../game/src/core/StatsSchemas.ts';
import { CommonStatsAdapter } from '@mirvworld/runtime';
import type { Turn } from '../game/src/core/Schemas.ts';

export class StatsAdapter extends CommonStatsAdapter<Turn> implements Stats {
  private ghosts = new Set<Player>();

  public bombIntercept(player: Player, attacker: Player, type: NukeType): void {
    this.target.bombIntercept(player.smallID(), this.bombType(type), 1);
  }

  public override goldWar(player: Player, captured: Player, gold: number | bigint) {
    this.ghosts.add(captured);
    super.goldWar(player, captured, gold);
  }

  public override turnEnded() {
    this.handleGhostPlayers();
    super.turnEnded();
  }

  /**
   * Gold for killing a player is credited not when the player is actually killed, but when the player has less than 100 game cells remaining.
   * This can lead to comical situations where a player was "killed", but they are not only alive, but also performing a comeback.
   * At least one such case was captured on video: https://www.youtube.com/watch?v=_wGDbYqVm5M
   * @TODO Find out specific version where this was fixed
   */
  private handleGhostPlayers() {
    for (const ghost of this.ghosts) {
      if (ghost.isAlive()) continue;
      // Player is dead by the end of the turn
      this.target.playerKilled(ghost.smallID());
    }
    this.ghosts.clear();
  }
}
