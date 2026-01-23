import { LocalFileAssetLoader } from '@mirvworld/runtime';
import path from 'node:path';

export class RuntimePackageAssetLoader extends LocalFileAssetLoader {
  public constructor(root: string, name: string, assetsRoot: string) {
    const version = name.split('/runtime-')[1];
    if (!version) {
      throw new Error(`Invalid runtime package name: ${name}`);
    }

    super(path.join(root, version, assetsRoot));
  }
}
