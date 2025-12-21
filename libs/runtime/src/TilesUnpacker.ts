import type { EventTarget } from './EventTarget/EventTarget.ts';

export class TilesUnpacker {
  // State bits (Uint16Array)
  private static readonly PLAYER_ID_OFFSET = 0; // Uses bits 0-11 (12 bits)
  private static readonly PLAYER_ID_MASK = 0xfff;
  private static readonly FALLOUT_BIT = 13;
  private static readonly DEFENSE_BONUS_BIT = 14;
  // Bit 15 still reserved

  public constructor(private readonly target: EventTarget) {
    this.process = this.process.bind(this);
  }

  public process(update: GameUpdateError | GameUpdateViewData) {
    if ('errMsg' in update) return;

    let tiles = new Map<number, number>();
    for (const tu of update.packedTileUpdates) {
      // Extract tile reference and state from the TileUpdate
      // Last 16 bits are state, rest is tile reference
      const tileRef = Number(tu >> 16n);
      const state = Number(tu & 0xffffn);

      const owner = this.hasFallout(tileRef) ? 0 : this.ownerId(state);
      tiles.set(tileRef, owner);
    }

    this.target.tilesUpdate(tiles);
  }

  private hasFallout(state: number) {
    return Boolean(state & (1 << TilesUnpacker.FALLOUT_BIT));
  }

  private ownerId(state: number): number {
    return state & TilesUnpacker.PLAYER_ID_MASK;
  }
}

interface GameUpdateError {
  errMsg: string;
}

interface GameUpdateViewData {
  packedTileUpdates: BigUint64Array;
}
