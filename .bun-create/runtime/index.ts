import packageJson from './package.json';
import { type AssetLoader } from '@mirvworld/runtime';

export async function play(replay: unknown, assets: AssetLoader) {
  const record = typeof replay === 'string' ? JSON.parse(replay) : replay;
  if (record.gitCommit !== packageJson.openfront.rev) {
    throw new Error(`Unsupported replay version: ${record.gitCommit}. Expected: ${packageJson.openfront.rev}`);
  }

  // @TODO
  throw new Error('Not implemented');
}

export const rev = packageJson.openfront.rev;
