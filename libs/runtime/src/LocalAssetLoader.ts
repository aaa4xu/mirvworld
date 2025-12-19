import path from 'node:path';
import type { AssetLoader } from './AssetLoader.ts';

export class LocalAssetLoader implements AssetLoader {
  public constructor(private readonly root: string) {}

  bytes(filename: string): Promise<Uint8Array> {
    return Bun.file(path.join(this.root, filename)).bytes();
  }

  json<T>(filename: string): Promise<T> {
    return Bun.file(path.join(this.root, filename)).json();
  }
}
