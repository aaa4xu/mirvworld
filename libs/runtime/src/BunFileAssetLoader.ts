import path from 'node:path';
import type { AssetLoader } from './AssetLoader.ts';

/**
 * Asset loader that reads bytes and JSON from a local filesystem root using Bun.
 */
export class BunFileAssetLoader implements AssetLoader {
  public constructor(private readonly root: string) {}

  public bytes(filename: string): Promise<Uint8Array> {
    return Bun.file(path.join(this.root, filename)).bytes();
  }

  public json<T>(filename: string): Promise<T> {
    return Bun.file(path.join(this.root, filename)).json();
  }
}
