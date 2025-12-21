import packageJson from './package.json';
import { play } from './index.ts';
import { LocalFileAssetLoader, DebugEventSink } from '@mirvworld/runtime';

const startTime = Date.now();
const assetLoader = new LocalFileAssetLoader(packageJson.openfront.assets);
const debugEventSink = new DebugEventSink();
await play(await Bun.file('debug-replay.json').json(), assetLoader, debugEventSink.proxy);
console.log(`Done! Duration: ${Date.now() - startTime}ms`);
console.log('Event counts:', debugEventSink.getCounts());
