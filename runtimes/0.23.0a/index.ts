import packageJson from './package.json';
import { PlaybackEngine } from './src/PlaybackEngine';
import { type AssetLoader, type EventTarget, MapDataLoaderV1 } from '@mirvworld/runtime';
import { MAP_FILE_NAMES } from './game/src/core/game/TerrainMapFileLoader.ts';
import { GameMapImpl } from './game/src/core/game/GameMap.ts';

export async function play(replay: unknown, assets: AssetLoader, target: EventTarget) {
  const record = typeof replay === 'string' ? JSON.parse(replay) : replay;
  if (record.gitCommit !== packageJson.openfront.rev) {
    throw new Error(`Unsupported replay version: ${record.gitCommit}. Expected: ${packageJson.openfront.rev}`);
  }

  const mapLoader = new MapDataLoaderV1(
    assets,
    MAP_FILE_NAMES,
    (width, height, payload, numLand) => new GameMapImpl(width, height, payload, numLand),
  );
  const engine = new PlaybackEngine(mapLoader);
  return await engine.process(record, target);
}

export const rev = packageJson.openfront.rev;
