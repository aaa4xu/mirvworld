import packageJson from './package.json';
import { PlaybackEngine } from './src/PlaybackEngine';
import { type AssetLoader, type EventSink, MapDataLoaderV14, type RuntimePackage } from '@mirvworld/runtime';
import { MAP_FILE_NAMES } from './game/src/core/game/TerrainMapFileLoader.ts';
import { GameMapImpl } from './game/src/core/game/GameMap.ts';
import type { GameRecord } from './game/src/core/Schemas.ts';

export class Runtime implements RuntimePackage {
  public static readonly assets = packageJson.openfront.assets;
  public static readonly name = packageJson.name;
  public static readonly rev = packageJson.openfront.rev;

  private readonly mapLoader: MapDataLoaderV14<GameMapImpl>;

  public static create(loader: AssetLoader) {
    return new Runtime(loader);
  }

  public constructor(loader: AssetLoader) {
    this.mapLoader = new MapDataLoaderV14(
      loader,
      MAP_FILE_NAMES,
      (width, height, payload, numLand) => new GameMapImpl(width, height, payload, numLand),
    );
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
