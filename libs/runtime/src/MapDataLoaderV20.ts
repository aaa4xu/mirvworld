import type { AssetLoader } from './AssetLoader.ts';

/**
 * Loader for the latest map assets that returns lazy accessors for map files.
 */
export class MapDataLoaderV20<T> {
  public constructor(
    private readonly loader: AssetLoader,
    private readonly mapping: Record<string, string>,
  ) {}

  public getMapData(map: string) {
    const key = Object.keys(this.mapping).find((k) => this.mapping[k] === map);
    const fileName = key?.toLowerCase();

    if (!fileName) {
      throw new Error(`Unknown map: ${map}`);
    }

    return {
      mapBin: () => this.loader.bytes(this.filename(fileName, 'map.bin')),
      map4xBin: () => this.loader.bytes(this.filename(fileName, 'map4x.bin')),
      map16xBin: () => this.loader.bytes(this.filename(fileName, 'map16x.bin')),
      manifest: () => this.loader.json(this.filename(fileName, 'manifest.json')) as Promise<T>,
      webpPath: async () => this.filename(fileName, 'thumbnail.webp'),
    };
  }

  private filename(map: string, file: string) {
    return [map, file].join('/');
  }
}
