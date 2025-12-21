export interface EventTarget {
  playbackStarted(): void;
  playbackEnded(): void;

  turnStarted(i: number, intentsLength: number): void;
  turnEnded(): void;

  captureConsole(consolex?: Record<string, Function>): void;
  releaseConsole(): void;

  goldFromWorkers(player: number, gold: number | bigint): void;
  goldFromWar(player: number, from: number, gold: number | bigint): void;
  goldFromDonation(player: number, from: number, gold: number | bigint): void;
  goldFromTrade(player: number, from: number, gold: number | bigint): void;
  goldFromPiracy(player: number, from: number, gold: number | bigint): void;

  tilesUpdate(tiles: Map<number, number>): void;
}
