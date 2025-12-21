import type { EventSink } from './EventSink.ts';
import { UnitType } from './UnitType.ts';
import { BombType } from './BombType.ts';

export class CommonStatsAdapter {
  public constructor(protected readonly target: EventSink) {}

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
}

export interface Player {
  smallID(): number;
}
