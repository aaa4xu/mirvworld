import { LocalFileAssetLoader } from '@mirvworld/runtime';
import { play as play0280, rev as rev0280 } from '@mirvworld/runtime-0.28.0';
import { play as play0230a, rev as rev0230a } from '@mirvworld/runtime-0.23.0a';

const testReplays = ['WfZWEaqD', '8aRiycQj', '26DoB1XM'];

// Configure available runtimes
const runtimes = new Map<string, (replay: unknown) => Promise<unknown>>();
runtimes.set(rev0230a, (replay: unknown) =>
  play0230a(replay, new LocalFileAssetLoader('../../runtimes/0.23.0a/game/resources/maps')),
);
runtimes.set(rev0280, (replay: unknown) =>
  play0280(replay, new LocalFileAssetLoader('../../runtimes/0.28.0/game/resources/maps')),
);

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
  // Play replay
  await runtime(replay);
}

console.log('Done!');
