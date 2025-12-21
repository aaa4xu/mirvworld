import type { Stats } from '../game/src/core/game/Stats.ts';
import type { Player, TerraNullius } from '../game/src/core/game/Game.ts';
import type { NukeType, OtherUnitType } from '../game/src/core/StatsSchemas.ts';
import { CommonStatsAdapter } from '@mirvworld/runtime';

export class StatsAdapter extends CommonStatsAdapter implements Stats {
  attack(player: Player, target: Player | TerraNullius, troops: number | bigint): void {}

  attackCancel(player: Player, target: Player | TerraNullius, troops: number | bigint): void {}

  betray(player: Player): void {}

  boatArriveTroops(player: Player, target: Player | TerraNullius, troops: number | bigint): void {}

  boatDestroyTrade(player: Player, target: Player): void {}

  boatDestroyTroops(player: Player, target: Player, troops: number | bigint): void {}

  boatSendTrade(player: Player, target: Player): void {}

  boatSendTroops(player: Player, target: Player | TerraNullius, troops: number | bigint): void {}

  bombIntercept(player: Player, attacker: Player, type: NukeType): void {}

  bombLand(player: Player, target: Player | TerraNullius, type: NukeType): void {}

  bombLaunch(player: Player, target: Player | TerraNullius, type: NukeType): void {}

  unitBuild(player: Player, type: OtherUnitType): void {}

  unitCapture(player: Player, type: OtherUnitType): void {}

  unitDestroy(player: Player, type: OtherUnitType): void {}

  unitLose(player: Player, type: OtherUnitType): void {}
}
