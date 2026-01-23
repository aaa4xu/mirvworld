import packageJson from './package.json';
import { PlaybackEngine } from './src/PlaybackEngine';
import { GameMapType } from './game/src/core/game/Game';
import { type AssetLoader, type EventSink, MapDataLoaderV26, type RuntimePackage } from '@mirvworld/runtime';
import type { MapManifest } from './game/src/core/game/TerrainMapLoader.ts';
import type { GameRecord } from './game/src/core/Schemas.ts';

export class Runtime implements RuntimePackage {
  public static readonly assets = packageJson.openfront.assets;
  public static readonly name = packageJson.name;
  public static readonly rev = packageJson.openfront.rev;

  private readonly mapLoader: MapDataLoaderV26<MapManifest>;

  public static create(loader: AssetLoader) {
    return new Runtime(loader);
  }

  public constructor(loader: AssetLoader) {
    this.mapLoader = new MapDataLoaderV26<MapManifest>(loader, GameMapType);
  }

  public play(replay: unknown, target: EventSink): Promise<void> {
    const engine = new PlaybackEngine(this.mapLoader);
    return engine.process(this.ensureValidReplay(replay), target);
  }

  private ensureValidReplay(replay: unknown): GameRecord {
    const record = typeof replay === 'string' ? JSON.parse(replay) : replay;

    if (record.gitCommit !== Runtime.rev) {
      throw new Error(`Unsupported replay version: ${record.gitCommit}. Expected: ${Runtime.rev}`);
    }

    return record;
  }
}
