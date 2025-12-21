import type { EventSink } from './EventSink.ts';
import { UnitType } from './UnitType.ts';
import { BombType } from './BombType.ts';
import type { ReplayProcessorAdapter } from './ReplayProcessor.ts';

export class CommonStatsAdapter<T extends { intents: unknown[] }> implements ReplayProcessorAdapter<T>, Disposable {
  private restoreConsolex: (() => void) | undefined;
  private originalConsole = {
    log: console.log.bind(console),
    info: console.info.bind(console),
    warn: console.warn.bind(console),
    error: console.error.bind(console),
  };

  public constructor(protected readonly target: EventSink) {}

  public playbackStarted() {
    this.captureConsole();
    this.target.playbackStarted();
  }

  public playbackEnded() {
    this.target.playbackEnded();
    this.releaseConsole();
  }

  public turnStarted(i: number, turn: T): void {
    this.target.turnStarted(i, turn.intents.length);
  }

  public turnEnded(): void {
    this.target.turnEnded();
  }

  public captureConsolex(consolex: Record<string, Function>): void {
    const original = Object.fromEntries(Object.entries(consolex));

    const target = this.target.log.bind(this.target);
    for (const key of Object.keys(consolex)) {
      consolex[key] = target;
    }

    this.restoreConsolex = () => {
      for (const key of Object.keys(original)) {
        consolex[key] = original[key]!;
      }
    };
  }

  public releaseConsolex(): void {
    this.restoreConsolex && this.restoreConsolex();
    this.restoreConsolex = undefined;
  }

  public attack(player: Player, target: Player, troops: number | bigint): void {
    this.target.attack(player.smallID(), target.smallID(), troops);
  }

  public attackCancel(player: Player, target: Player, troops: number | bigint): void {
    this.target.attackCancel(player.smallID(), target.smallID(), troops);
  }

  public boatArriveTrade(player: Player, target: Player, gold: number | bigint): void {
    this.target.boatArriveTrade(player.smallID(), target.smallID(), gold);
  }

  public boatCapturedTrade(player: Player, target: Player, gold: number | bigint): void {
    this.target.boatCapturedTrade(player.smallID(), target.smallID(), gold);
  }

  public goldWar(player: Player, captured: Player, gold: number | bigint): void {
    this.target.goldWar(player.smallID(), captured.smallID(), gold);
  }

  public goldWork(player: Player, gold: number | bigint): void {
    this.target.goldWork(player.smallID(), gold);
  }

  public goldDonate(player: Player, target: Player, gold: number | bigint): void {
    this.target.goldDonate(player.smallID(), target.smallID(), gold);
  }

  public unitBuild(player: Player, type: string): void {
    this.target.unitBuild(player.smallID(), this.unitType(type));
  }

  public boatSendTroops(player: Player, target: Player, troops: number | bigint): void {
    this.target.boatSendTroops(player.smallID(), target.smallID(), troops);
  }

  public boatArriveTroops(player: Player, target: Player, troops: number | bigint): void {
    this.target.boatArriveTroops(player.smallID(), target.smallID(), troops);
  }

  public boatDestroyTroops(player: Player, target: Player, troops: number | bigint): void {
    this.target.boatDestroyTroops(player.smallID(), target.smallID(), troops);
  }

  public boatSendTrade(player: Player, target: Player): void {
    this.target.boatSendTrade(player.smallID(), target.smallID());
  }

  public boatDestroyTrade(player: Player, target: Player): void {
    this.target.boatDestroyTrade(player.smallID(), target.smallID());
  }

  public bombLaunch(player: Player, target: Player, type: string): void {
    this.target.bombLaunch(player.smallID(), target.smallID(), this.bombType(type));
  }

  public bombLand(player: Player, target: Player, type: string): void {
    this.target.bombLand(player.smallID(), target.smallID(), this.bombType(type));
  }

  public unitCapture(player: Player, type: string): void {
    this.target.unitCapture(player.smallID(), this.unitType(type));
  }

  public unitDestroy(player: Player, type: string): void {
    this.target.unitDestroy(player.smallID(), this.unitType(type));
  }

  public unitLose(player: Player, type: string): void {
    this.target.unitLose(player.smallID(), this.unitType(type));
  }

  public unitUpgrade(player: Player, type: string): void {
    this.target.unitUpgrade(player.smallID(), this.unitType(type));
  }

  public stats() {
    // Mock for Stats interface
    return {};
  }

  public getPlayerStats(player: Player) {
    // Mock for Stats interface
    return null;
  }

  public betray(player: Player): void {
    // Looks like a useless event without a target player
  }

  protected unitType(type: string): UnitType {
    const unitType = Object.entries(UnitType).find(([key, value]) => value === type);

    if (!unitType) {
      throw new Error(`Unit type "${type}" not found in common runtime's UnitType enum`);
    }

    return unitType[1];
  }

  protected bombType(type: string): BombType {
    const bombType = Object.entries(BombType).find(([key, value]) => value === type);

    if (!bombType) {
      throw new Error(`Bomb type "${type}" not found in common runtime's BombType enum`);
    }

    return bombType[1];
  }

  private captureConsole() {
    console.log = console.info = console.warn = console.error = this.target.log.bind(this.target);
  }

  private releaseConsole() {
    console.log = this.originalConsole.log;
    console.info = this.originalConsole.info;
    console.warn = this.originalConsole.warn;
    console.error = this.originalConsole.error;
  }

  public [Symbol.dispose](): void {
    this.releaseConsolex();
    this.releaseConsole();
  }
}

export interface Player {
  smallID(): number;
}
