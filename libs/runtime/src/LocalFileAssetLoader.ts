import path from 'node:path';
import fs from 'node:fs/promises';
import type { AssetLoader } from './AssetLoader.ts';

/**
 * Asset loader that reads bytes and JSON from a local filesystem root
 */
export class LocalFileAssetLoader implements AssetLoader {
  public constructor(private readonly root: string) {}

  public bytes(filename: string): Promise<Uint8Array> {
    return fs.readFile(path.join(this.root, filename));
  }

  public async json<T>(filename: string): Promise<T> {
    const content = await fs.readFile(path.join(this.root, filename), 'utf8');
    return JSON.parse(content);
  }
}
