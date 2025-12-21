import type { UnitType } from './UnitType.ts';
import type { BombType } from './BombType.ts';

export interface EventSink {
  // Replay playback
  playbackStarted(): void;
  playbackEnded(): void;
  turnStarted(i: number, intents: number): void;
  turnEnded(): void;
  captureConsolex(consolex: Record<string, Function>): void;
  releaseConsolex(): void;
  // Gold income
  goldWork(player: number, gold: number | bigint): void;
  goldWar(player: number, from: number, gold: number | bigint): void;
  goldDonate(player: number, from: number, gold: number | bigint): void;
  // Attacks
  attack(player: number, target: number, troops: number | bigint): void;
  attackCancel(player: number, target: number, troops: number | bigint): void;
  // Boat with troops
  boatSendTroops(player: number, target: number, troops: number | bigint): void;
  boatArriveTroops(player: number, target: number, troops: number | bigint): void;
  boatDestroyTroops(player: number, target: number, troops: number | bigint): void;
  // Trade boat
  boatSendTrade(player: number, target: number): void;
  boatDestroyTrade(player: number, target: number): void;
  boatCapturedTrade(player: number, from: number, gold: number | bigint): void;
  boatArriveTrade(player: number, from: number, gold: number | bigint): void;
  // Bombs
  bombLaunch(player: number, target: number, type: BombType): void;
  bombLand(player: number, target: number, type: BombType): void;
  bombIntercept(player: number, type: BombType, count: number | bigint): void;
  // Units
  unitBuild(player: number, type: UnitType): void;
  unitCapture(player: number, type: UnitType): void;
  unitDestroy(player: number, type: UnitType): void;
  unitLose(player: number, type: UnitType): void;
  unitUpgrade(player: number, type: UnitType): void;
  // Misc
  tilesUpdate(tiles: Map<number, number>): void;
}
