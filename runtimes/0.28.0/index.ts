import packageJson from './package.json';
import { PlaybackEngine } from './src/PlaybackEngine';
import { GameMapType } from './game/src/core/game/Game';
import { type AssetLoader, type EventSink, MapDataLoaderV20 } from '@mirvworld/runtime';
import type { MapManifest } from './game/src/core/game/TerrainMapLoader.ts';

export async function play(replay: unknown, assets: AssetLoader, target: EventSink) {
  const record = typeof replay === 'string' ? JSON.parse(replay) : replay;
  if (record.gitCommit !== packageJson.openfront.rev) {
    throw new Error(`Unsupported replay version: ${record.gitCommit}. Expected: ${packageJson.openfront.rev}`);
  }

  const mapLoader = new MapDataLoaderV20<MapManifest>(assets, GameMapType);
  const engine = new PlaybackEngine(mapLoader);
  return await engine.process(record, target);
}

export const rev = packageJson.openfront.rev;
