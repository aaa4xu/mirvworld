import { $ } from 'bun';
import fs from 'node:fs/promises';
import path from 'node:path';

const rootDir = path.resolve(import.meta.dir, '..');
const gameRepoPath = path.join(rootDir, 'storage', 'OpenFrontIO.git');
const runtimesDir = path.join(rootDir, 'runtimes');

async function exists(p: string): Promise<boolean> {
  try {
    await fs.stat(p);
    return true;
  } catch {
    return false;
  }
}

function isNonEmptyString(v: unknown): v is string {
  return typeof v === 'string' && v.length > 0;
}

async function ensureBareGameRepo(): Promise<void> {
  console.log('Updating game repo:');
  if (await exists(gameRepoPath)) {
    await $`git fetch --all --prune --tags`.cwd(gameRepoPath);
  } else {
    await fs.mkdir(path.dirname(gameRepoPath), { recursive: true });
    await $`git clone --bare https://github.com/openfrontio/OpenFrontIO.git ${gameRepoPath}`;
  }
}

async function listPatchFiles(patchesDir: string): Promise<string[]> {
  if (!(await exists(patchesDir))) {
    return [];
  }

  const entries = await fs.readdir(patchesDir, { withFileTypes: true });
  return entries
    .filter((e) => e.isFile() && e.name.endsWith('.patch'))
    .map((e) => path.join(patchesDir, e.name))
    .sort((a, b) => a.localeCompare(b));
}

async function removeWorktreeIfExists(worktreePath: string): Promise<void> {
  if (!(await exists(worktreePath))) return;

  // Remove from git's worktree list first, then delete the directory.
  // --force is important if the worktree is dirty (e.g. after failed patch apply).
  await $`git --git-dir=${gameRepoPath} worktree remove --force ${worktreePath}`.quiet();

  await fs.rm(worktreePath, { recursive: true, force: true });
}

async function ensureCleanDetachedWorktree(worktreePath: string): Promise<void> {
  // Make sure we're starting from a clean slate inside the worktree.
  await $`git reset --hard`.cwd(worktreePath).quiet();
  await $`git clean -fdx`.cwd(worktreePath).quiet();
  await $`git checkout --detach`.cwd(worktreePath).quiet();

  // Enable rerere to auto-reuse conflict resolutions across runs.
  await $`git config rerere.enabled true`.cwd(worktreePath);
}

async function applyPatchStack(worktreePath: string, patchFiles: string[]): Promise<void> {
  if (patchFiles.length === 0) return;

  for (const patchFile of patchFiles) {
    console.log(`  ✏️ Applying ${path.basename(patchFile)}`);
    await $`git am --3way --rerere-autoupdate ${patchFile}`.cwd(worktreePath).quiet();
  }
}

console.log('Preparing runtimes:');

await ensureBareGameRepo();

const runtimeEntries = await fs.readdir(runtimesDir, { withFileTypes: true });
for (const entry of runtimeEntries) {
  if (!entry.isDirectory()) continue;

  const runtime = entry.name;
  const runtimeDir = path.join(runtimesDir, runtime);

  console.log(`${runtime}:`);

  let gameRev: unknown;
  try {
    const packageJson = await Bun.file(path.join(runtimeDir, 'package.json')).json();
    gameRev = packageJson?.openfront?.rev;
  } catch {
    console.log(`  🚧 ${runtime}: Skipping, failed to read package.json`);
    continue;
  }

  if (!isNonEmptyString(gameRev)) {
    console.log(`  🚧 ${runtime}: Skipping, no openfront.rev found in package.json`);
    continue;
  }

  const gamePath = path.join(runtimeDir, 'game');
  const patchesDir = path.join(runtimeDir, 'patches');

  await removeWorktreeIfExists(gamePath);
  await $`git --git-dir=${gameRepoPath} worktree add ${gamePath} ${gameRev}`.quiet();

  const patchFiles = await listPatchFiles(patchesDir);
  await ensureCleanDetachedWorktree(gamePath);
  await applyPatchStack(gamePath, patchFiles);

  console.log(`  📦 Building runtime`);
  await $`bun run build`.cwd(runtimeDir).quiet();

  console.log(`  🎉 Ready`);
}
