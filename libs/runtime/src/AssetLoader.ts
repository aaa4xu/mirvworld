export interface AssetLoader {
  bytes(filename: string): Promise<Uint8Array>;
  json<T>(filename: string): Promise<T>;
}
