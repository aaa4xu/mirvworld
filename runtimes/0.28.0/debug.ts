import { LocalAssetLoader } from '@mirvworld/runtime';
import packageJson from './package.json';
import { play } from './index.ts';

const startTime = Date.now();
const assetLoader = new LocalAssetLoader(packageJson.openfront.assets);
const events = await play(await Bun.file('debug-replay.json').json(), assetLoader);
await Bun.file('debug-events.json').write(JSON.stringify(events.getEvents(), null, 2));
console.log(`Done! Duration: ${Date.now() - startTime}ms`);
