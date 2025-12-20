import { ExampleMetricRecorder, LocalAssetLoader, ExampleMetricRecorderValue } from '@mirvworld/runtime';
import packageJson from './package.json';
import { play } from './index.ts';

const startTime = Date.now();
const metrics = new ExampleMetricRecorder();
const assetLoader = new LocalAssetLoader(packageJson.openfront.assets);
await play(await Bun.file('debug-replay.json').json(), assetLoader, metrics);
const json = JSON.stringify(ExampleMetricRecorderValue.encode(metrics.value()), null, 2);
await Bun.file('debug-events.json').write(json);
await Bun.file('debug-events.json.zstd').write(await Bun.zstdCompress(json, { level: 17 }));
console.log(`Done! Duration: ${Date.now() - startTime}ms`);
