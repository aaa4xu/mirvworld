# @mirvworld/runtime

Runtime helpers for replay processing, tile update decoding, and map asset loading.

## Tile update decoding

`TilesUnpacker` converts packed tile updates into ownership data and forwards it to `EventTarget.tilesUpdate`.

```ts
import { TilesUnpacker } from "@mirvworld/runtime";

const unpacker = new TilesUnpacker(target);
unpacker.process({ packedTileUpdates });
```

Updates with `{ errMsg: string }` are ignored.

## Map asset loading

Map loaders consume an `AssetLoader`, so they can be backed by the filesystem or another storage layer.

```ts
import { BunFileAssetLoader, MapDataLoaderV20 } from "@mirvworld/runtime";

const loader = new BunFileAssetLoader("/path/to/maps");
const mapData = new MapDataLoaderV20(loader, { desert: "Desert" });

const desert = mapData.getMapData("Desert");
const manifest = await desert.manifest();
```

- `AssetLoader`: interface for `bytes()` and `json()`.
- `BunFileAssetLoader`: filesystem-backed implementation using `Bun.file`.
- `MapDataLoaderV1`: loads legacy map binaries and builds terrain via a factory callback.
- `MapDataLoaderV20`: loads the latest map assets and exposes lazy accessors.