import fs from 'node:fs/promises';
import packageJson from './package.json';
import { LocalFileAssetLoader, DebugEventSink } from '@mirvworld/runtime';
import { Runtime } from './index.ts';

const startTime = Date.now();
const runtime = new Runtime(new LocalFileAssetLoader(packageJson.openfront.assets));
const debugEventSink = new DebugEventSink();
await runtime.play(await fs.readFile('debug-replay.json', 'utf8'), debugEventSink.proxy);
console.log(`Done! Duration: ${Date.now() - startTime}ms`);
console.log('Event counts:', debugEventSink.getCounts());
