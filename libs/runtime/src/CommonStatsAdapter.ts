import type { EventSink } from './EventSink.ts';

export class CommonStatsAdapter {
  public constructor(protected readonly target: EventSink) {}

  public boatArriveTrade(player: Player, target: Player, gold: number | bigint): void {
    this.target.goldFromTrade(player.smallID(), target.smallID(), gold);
  }

  public boatCapturedTrade(player: Player, target: Player, gold: number | bigint): void {
    this.target.goldFromPiracy(player.smallID(), target.smallID(), gold);
  }

  public goldWar(player: Player, captured: Player, gold: number | bigint): void {
    this.target.goldFromWar(player.smallID(), captured.smallID(), gold);
  }

  public goldWork(player: Player, gold: number | bigint): void {
    this.target.goldFromWorkers(player.smallID(), gold);
  }

  public goldDonate(player: Player, target: Player, gold: number | bigint): void {
    this.target.goldFromDonation(player.smallID(), target.smallID(), gold);
  }

  public stats() {
    // Mock for Stats interface
    return {};
  }

  public getPlayerStats(player: Player) {
    // Mock for Stats interface
    return null;
  }
}

export interface Player {
  smallID(): number;
}
