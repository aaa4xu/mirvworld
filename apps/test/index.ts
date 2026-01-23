import { DebugEventSink, type RuntimePackageFactory } from '@mirvworld/runtime';
import { Runtime as RuntimePackage0230a } from '@mirvworld/runtime-0.23.0a';
import { Runtime as RuntimePackage0280 } from '@mirvworld/runtime-0.28.0';
import { Runtime as RuntimePackage0290 } from '@mirvworld/runtime-0.29.0';
import { RuntimePackageAssetLoader } from './RuntimePackageAssetLoader';

const testReplays = ['WfZWEaqD', '8aRiycQj', '26DoB1XM', '5bzak4Kf'];

// Configure available runtimes
const runtimes = new Map<string, (replay: unknown) => Promise<unknown>>();
const runtimePackages: ReadonlyArray<RuntimePackageFactory> = [
  RuntimePackage0230a,
  RuntimePackage0280,
  RuntimePackage0290,
];

for (const pkg of runtimePackages) {
  const assetLoader = new RuntimePackageAssetLoader('../../runtimes', pkg.name, pkg.assets);
  const runtime = pkg.create(assetLoader);

  runtimes.set(pkg.rev, async (replay: unknown) => {
    const debugEventSink = new DebugEventSink();
    await runtime.play(replay, debugEventSink.proxy);
    console.log('Event counts:', debugEventSink.getCounts());
  });
}

for (const id of testReplays) {
  // Fetch replay
  const response = await fetch(`https://api.openfront.io/public/game/${id}`, {
    headers: {
      'Accept-Encoding': 'gzip',
    },
  });
  const replay: any = await response.json();
  // Get runtime for replay
  const runtime = runtimes.get(replay.gitCommit);
  if (!runtime) {
    console.error(`Unsupported replay version: ${replay.gitCommit}`);
    continue;
  }

  const startTime = Date.now();
  console.log(`Playing replay ${id} (${replay.gitCommit.substring(0, 7)})...`);
  // Play replay
  await runtime(replay);
  console.log(`Finished in ${Date.now() - startTime}ms`);
}

console.log('Done!');
