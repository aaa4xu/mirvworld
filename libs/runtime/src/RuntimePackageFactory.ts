import type { AssetLoader } from './AssetLoader.ts';
import type { RuntimePackage } from './RuntimePackage.ts';

export interface RuntimePackageFactory {
  readonly rev: string;
  readonly assets: string;
  readonly name: string;

  create(assets: AssetLoader): RuntimePackage;
}