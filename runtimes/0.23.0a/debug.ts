import fs from 'node:fs/promises';
import packageJson from './package.json';
import { play } from './index.ts';
import { LocalFileAssetLoader, DebugEventSink } from '@mirvworld/runtime';

const startTime = Date.now();
const assetLoader = new LocalFileAssetLoader(packageJson.openfront.assets);
const debugEventSink = new DebugEventSink();
await play(await fs.readFile('debug-replay.json', 'utf8'), assetLoader, debugEventSink.proxy);
// await Bun.file('debug-events.json').write(JSON.stringify(debugEventSink.getLog(), null, 2));
console.log(`Done! Duration: ${Date.now() - startTime}ms`);
console.log('Event counts:', debugEventSink.getCounts());
