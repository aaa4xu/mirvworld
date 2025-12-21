import packageJson from './package.json';
import { play } from './index.ts';
import { BunFileAssetLoader, DebugEventSink } from '@mirvworld/runtime';

const startTime = Date.now();
const assetLoader = new BunFileAssetLoader(packageJson.openfront.assets);
const debugEventSink = new DebugEventSink();
await play(await Bun.file('debug-replay.json').json(), assetLoader, debugEventSink.proxy);
await Bun.file('debug-events.json').write(JSON.stringify(debugEventSink.getLog(), null, 2));
console.log(`Done! Duration: ${Date.now() - startTime}ms`);
console.log('Event counts:', debugEventSink.getCounts());
