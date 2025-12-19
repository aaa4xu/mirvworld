import { $ } from 'bun';
import fs from 'node:fs/promises';
import path from 'node:path';

const gameRepoPath = 'storage/OpenFrontIO.git';
const runtimesPath = 'runtimes';

const exists = (filepath: string) =>
  fs.stat(filepath).then(
    () => true,
    () => false,
  );

console.log('Updating game repo:');
if (await exists(gameRepoPath)) {
  await $`git fetch --all --prune --tags`.cwd(gameRepoPath);
} else {
  await $`git clone --bare https://github.com/openfrontio/OpenFrontIO.git ${gameRepoPath}`;
}

console.log('Preparing runtimes:');
const runtimes = await fs.readdir(runtimesPath);

for (const runtime of runtimes) {
  const packageJson = await Bun.file(path.join(runtimesPath, runtime, 'package.json')).json();
  const gameRev = packageJson?.openfront?.rev;
  if (!(typeof gameRev === 'string') || gameRev.length === 0) {
    console.log(`- 🚧 ${runtime}: Skipping, no rev found in package.json`);
    continue;
  }

  const gamePath = path.join(runtimesPath, runtime, 'game');
  if (await exists(gamePath)) {
    await $`git --git-dir=${gameRepoPath} worktree remove ${gamePath}`.quiet();
    await fs.rm(gamePath, { recursive: true }).catch((err) => {
      if (err.code !== 'ENOENT') throw err;
    });
  }

  await $`git --git-dir=${gameRepoPath} worktree add ${gamePath} ${gameRev}`.quiet();
  console.log(`- ✅ ${runtime}`);
}
