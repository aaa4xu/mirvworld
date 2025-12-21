# @mirvworld/runtime

Runtime helpers for replay processing, event-driven metrics, and map asset loading.

## Replay processing

Use `ReplayProcessor` to drive turns through a game runner while forwarding events to an `EventTarget` (for example, a metric recorder).

```ts
import { ReplayProcessor, ExampleMetricRecorder } from "@mirvworld/runtime";

const recorder = new ExampleMetricRecorder();

ReplayProcessor.processWithLogging(turns, runner, recorder, console);

const result = recorder.value();
```

`runner` must implement:

```ts
interface GameRunner<T> {
  addTurn(turn: T): void;
  executeNextTick(): void;
}
```

## Metrics overview

Metrics are event handlers that expose a `value()` snapshot. The dispatcher and recorder classes wire metrics to events and collect their values.

- `Metric`: a partial `EventTarget` plus `value()`.
- `MetricEventDispatcher`: forwards supported `EventTarget` calls to registered metrics.
- `MetricRecorder`: base class that instantiates metrics from factories and aggregates their values.
- `ExampleMetricRecorder`: ready-made recorder with built-in metrics.

### Built-in metrics

- `ProcessingTimeMetric`: per-turn processing time and intent counts, plus total playback duration.
- `ConsoleLogMetric`: captures console output and records which turns emitted each message.
- `GoldFromWorkersMetric`: per-player gold from workers per window.
- `GoldFromTradeMetric`: per-player and source-player gold from trade per window.
- `GoldFromPiracyMetric`: per-player and source-player gold from piracy per window.

### Windowed sum metrics

- `PerPlayerWindowedSumMetric`: sums values per player per fixed turn window.
- `PerPlayerFromPlayerWindowedSumMetric`: sums values per player and source player per window.
- `WindowedSumAccumulator`: low-level accumulator used by the windowed metrics.

Values are stored as `bigint`. The exported Zod schemas (for example, `PerPlayerWindowedSumMetricValue`) use a codec that serializes bigints as strings.

## Map data loaders

Map loaders consume an `AssetLoader` so they can be backed by the filesystem or another storage layer.

```ts
import { LocalAssetLoader, MapDataLoaderV20 } from "@mirvworld/runtime";

const loader = new LocalAssetLoader("/path/to/maps");
const mapData = new MapDataLoaderV20(loader, { desert: "Desert" });

const desert = mapData.getMapData("Desert");
const manifest = await desert.manifest();
```

- `MapDataLoaderV1`: loads legacy map binaries and builds terrain via a factory callback.
- `MapDataLoaderV20`: loads the latest map assets and exposes lazy accessors.
- `AssetLoader`: interface for `bytes()` and `json()`.
- `LocalAssetLoader`: filesystem-backed implementation using `Bun.file`.

## Testing

```bash
bun test
```
