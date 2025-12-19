import { LocalAssetLoader } from '@mirvworld/runtime';
import packageJson from './package.json';
import { play } from './index.ts';

const assetLoader = new LocalAssetLoader(packageJson.openfront.assets);
await play(await Bun.file('debug-replay.json').json(), assetLoader);
console.log('Done!');
