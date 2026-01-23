## Repository architecture

- Monorepo with Bun workspaces: `apps/*`, `libs/*`, `runtimes/*` (see root `package.json`).
- TypeScript + ESM everywhere (`type: "module"`). Root `tsconfig.json` uses `moduleResolution: "bundler"` and `noEmit`.

## Key packages and roles

- `libs/runtime`: shared replay helpers and adapters.
  - Core APIs: `EventSink`, `ReplayProcessor`, `TilesUnpacker`, `CommonStatsAdapter`.
  - Map loading: `AssetLoader`, `LocalFileAssetLoader`, `MapDataLoaderV1`, `MapDataLoaderV20`.
  - Debugging: `DebugEventSink` (proxy that counts/logs EventSink calls).
- `runtimes/<version>`: versioned replay runners bound to OpenFrontIO git revisions.
  - Each package exports `play(replay, assets, target)` and `rev`.
  - `openfront.rev` must match `replay.gitCommit` or `play` throws.
  - `openfront.assets` points to the map asset root (usually `game/resources/maps`).
- `apps/test`: sample runner that fetches replays from `https://api.openfront.io/public/game/<id>`,
  selects the runtime by `gitCommit`, and uses `LocalFileAssetLoader` to read map assets.
- `libs/priority-queue`: vendored `@datastructures-js/priority-queue` used by older runtimes.

## Replay processing flow

- `play()` -> `PlaybackEngine.process()`:
  - Decompresses `GameRecord`, builds a `GameRunner`, then steps turns via `ReplayProcessor.processWithLogging`.
  - `StatsAdapter` (per runtime) maps game stats events to `EventSink`.
  - `TilesUnpacker` converts packed tile updates into `tilesUpdate` events.
  - `CommonStatsAdapter` also redirects `console.*` (and `consolex` where used) into `EventSink.log`.
- Map loader differences:
  - `MapDataLoaderV1` (legacy) loads `<name>.bin`, `<name>Mini.bin`, `<name>.json`.
  - `MapDataLoaderV20` (modern) loads `<map>/manifest.json`, `map.bin`, `map4x.bin`, `map16x.bin`.

## Runtimes and game source management

- `scripts/prepare.ts` is the authoritative workflow:
  - Maintains a bare OpenFrontIO repo at `storage/OpenFrontIO.git`.
  - Creates `runtimes/<ver>/game` worktrees at `openfront.rev`.
  - Applies `runtimes/<ver>/patches/*.patch` in lexicographic order.
  - Runs `bun run build` in each runtime.
- Treat `runtimes/<ver>/game` as generated. Do not hand-edit or commit changes there.
  If you need to alter game code, add a patch in `runtimes/<ver>/patches` and re-run `bun run scripts/prepare.ts`.

## Data and samples

- `storage/*.json` contains sample replays (filename includes replay id and runtime version).
- Each runtime includes `debug.ts` and `debug-replay.json` for local playback with `DebugEventSink`.

## Common workflows

- Build a runtime: `bun run build` from `runtimes/<ver>`.
- Prepare/refresh all runtimes: `bun run scripts/prepare.ts` from repo root (requires git + network).

## Bun
Default to using Bun instead of Node.js.

- Use `bun <file>` instead of `node <file>` or `ts-node <file>`
- Use `bun test` instead of `jest` or `vitest`
- Use `bun build <file.html|file.ts|file.css>` instead of `webpack` or `esbuild`
- Use `bun install` instead of `npm install` or `yarn install` or `pnpm install`
- Use `bun run <script>` instead of `npm run <script>` or `yarn run <script>` or `pnpm run <script>`
- Use `bunx <package> <command>` instead of `npx <package> <command>`
- Bun automatically loads .env, so don't use dotenv.

### APIs

- `Bun.serve()` supports WebSockets, HTTPS, and routes. Don't use `express`.
- `bun:sqlite` for SQLite. Don't use `better-sqlite3`.
- `Bun.redis` for Redis. Don't use `ioredis`.
- `Bun.sql` for Postgres. Don't use `pg` or `postgres.js`.
- `WebSocket` is built-in. Don't use `ws`.
- Prefer `Bun.file` over `node:fs`'s readFile/writeFile
- Bun.$`ls` instead of execa.

### Testing

Use `bun test` to run tests.

```ts#index.test.ts
import { test, expect } from "bun:test";

test("hello world", () => {
  expect(1).toBe(1);
});
```

For more information, read the Bun API docs in `node_modules/bun-types/docs/**.mdx`.