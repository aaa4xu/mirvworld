import { LocalAssetLoader } from '@mirvworld/runtime';
import { play as play0280 } from '@mirvworld/runtime-0.28.0';
import { play as play0230a } from '@mirvworld/runtime-0.23.0a';

await play0230a(
  await Bun.file('../../storage/8aRiycQj-0.23.0a.json').json(),
  new LocalAssetLoader('../../runtimes/0.23.0a/game/resources/maps'),
);

await play0280(
  await Bun.file('../../storage/26DoB1XM-0.28.0.json').json(),
  new LocalAssetLoader('../../runtimes/0.28.0/game/resources/maps'),
);

console.log('Done!');
