import type { Stats as GameStats } from '../game/src/core/game/Stats.ts';
import type { Player, TerraNullius } from '../game/src/core/game/Game.ts';
import type { NukeType, OtherUnitType, PlayerStats } from '../game/src/core/StatsSchemas.ts';
import type { AllPlayersStats } from '../game/src/core/Schemas.ts';
import { type EventTarget } from '@mirvworld/runtime';

export class Stats implements GameStats {
  public constructor(private readonly target: EventTarget) {}

  attack(player: Player, target: Player | TerraNullius, troops: number | bigint): void {}

  attackCancel(player: Player, target: Player | TerraNullius, troops: number | bigint): void {}

  betray(player: Player): void {}

  boatArriveTrade(player: Player, target: Player, gold: number | bigint): void {
    this.target.goldFromTrade(player.smallID(), target.smallID(), gold);
  }

  boatArriveTroops(player: Player, target: Player | TerraNullius, troops: number | bigint): void {}

  boatCapturedTrade(player: Player, target: Player, gold: number | bigint): void {
    this.target.goldFromPiracy(player.smallID(), target.smallID(), gold);
  }

  boatDestroyTrade(player: Player, target: Player): void {}

  boatDestroyTroops(player: Player, target: Player, troops: number | bigint): void {}

  boatSendTrade(player: Player, target: Player): void {}

  boatSendTroops(player: Player, target: Player | TerraNullius, troops: number | bigint): void {}

  bombIntercept(player: Player, type: NukeType, count: number | bigint): void {}

  bombLand(player: Player, target: Player | TerraNullius, type: NukeType): void {}

  bombLaunch(player: Player, target: Player | TerraNullius, type: NukeType): void {}

  getPlayerStats(player: Player): PlayerStats | null {
    return null;
  }

  goldWar(player: Player, captured: Player, gold: number | bigint): void {
    this.target.goldFromWar(player.smallID(), captured.smallID(), gold);
  }

  goldWork(player: Player, gold: number | bigint): void {
    this.target.goldFromWorkers(player.smallID(), gold);
  }

  lobbyFillTime(fillTimeMs: number): void {}

  numMirvsLaunched(): bigint {
    return 0n;
  }

  playerKilled(player: Player, tick: number): void {}

  stats(): AllPlayersStats {
    return {};
  }

  unitBuild(player: Player, type: OtherUnitType): void {}

  unitCapture(player: Player, type: OtherUnitType): void {}

  unitDestroy(player: Player, type: OtherUnitType): void {}

  unitLose(player: Player, type: OtherUnitType): void {}

  unitUpgrade(player: Player, type: OtherUnitType): void {}
}
