import type { AssetLoader } from './AssetLoader.ts';

/**
 * Loader for legacy map binaries that builds terrain data via a factory callback (v0.14.1+)
 */
export class MapDataLoaderV14<T> {
  public constructor(
    private readonly loader: AssetLoader,
    private readonly mapping: Record<string, string>,
    private readonly factory: (width: number, height: number, payload: Uint8Array, land: number) => T,
  ) {}

  public async loadTerrainMap(map: string) {
    const mapFiles = await this.loadMapData(map);

    const [gameMap, miniGameMap] = await Promise.all([
      this.genTerrainFromBin(mapFiles.mapBin),
      this.genTerrainFromBin(mapFiles.miniMapBin),
    ]);

    return {
      nationMap: mapFiles.nationMap,
      gameMap,
      miniGameMap,
    };
  }

  private async loadMapData(map: string) {
    const filename = this.mapping[map];
    if (!filename) {
      throw new Error(`No file name mapping found for map: ${map}`);
    }

    const [mapBin, miniMapBin, nationMap] = await Promise.all([
      this.loader.bytes(`${filename}.bin`),
      this.loader.bytes(`${filename}Mini.bin`),
      this.loader.json(`${filename}.json`),
    ]);

    return {
      mapBin,
      miniMapBin,
      nationMap,
    };
  }

  private genTerrainFromBin(data: Uint8Array) {
    const width = (data[1]! << 8) | data[0]!;
    const height = (data[3]! << 8) | data[2]!;

    if (data.length !== width * height + 4) {
      throw new Error(
        `Invalid data: buffer size ${data.length} incorrect for ${width}x${height} terrain plus 4 bytes for dimensions.`,
      );
    }

    const payload = data.slice(4);
    const numLand = payload.reduce((acc, byte) => acc + (byte & 0b10000000 ? 1 : 0), 0);
    return this.factory(width, height, payload, numLand);
  }
}
