import type { RedisLuaScriptOptions } from './RedisLuaScriptOptions';
import * as z from 'zod/v4/core';

/**
 * A type‑safe wrapper around a Lua script stored in Redis.
 *
 * The class takes care of:
 *  - validating the number of `keys` and `args`
 *  - loading the script into Redis on first use and caching its SHA‑1 hash
 *  - transparently retrying the call when Redis answers `NOSCRIPT`
 *  - parsing the raw Redis reply through a caller‑supplied Zod schema so that
 *    the returned value is fully type‑checked
 */
export class RedisLuaScript<ResultSchema extends z.$ZodType> {
  private scriptId: Promise<string> | null = null;

  public constructor(private readonly options: RedisLuaScriptOptions<ResultSchema>) {}

  public async execute(
    keys: ReadonlyArray<string | number>,
    args: ReadonlyArray<string | number>,
  ): Promise<z.infer<ResultSchema>> {
    if (keys.length !== this.options.keys) {
      throw new Error(`Unexpected number of keys: expected=${this.options.keys} got=${keys.length}`);
    }

    if (args.length !== this.options.args) {
      throw new Error(`Unexpected number of args: expected=${this.options.args} got=${args.length}`);
    }

    const skeys = keys.map((key) => key.toString());
    const sargs = args.map((arg) => arg.toString());

    try {
      // Attempt to execute the script using its cached SHA1 hash
      return await this.loadAndExecute(skeys, sargs);
    } catch (err) {
      if (err instanceof Error && err.message.includes('NOSCRIPT')) {
        // If Redis reports the script is not loaded, clear the cached ID and retry
        this.scriptId = null;
        return this.loadAndExecute(skeys, sargs);
      }
      // Re-throw any other errors.
      throw err;
    }
  }

  /**
   * Loads the script if necessary and executes it using EVALSHA.
   * This is the internal execution logic without the retry mechanism.
   */
  private async loadAndExecute(keys: string[], args: string[]): Promise<z.infer<ResultSchema>> {
    const scriptId = await this.getScriptId();
    const result = await this.options.redis.send('EVALSHA', [scriptId, keys.length.toString(), ...keys, ...args]);
    return z.parse(this.options.schema, result);
  }

  /**
   * Gets the SHA1 hash of the script, loading it into Redis if it hasn't been loaded yet.
   * This method caches the promise for loading the script to prevent multiple SCRIPT LOAD
   * commands from being sent simultaneously
   */
  private getScriptId(): Promise<string> {
    if (!this.scriptId) {
      this.scriptId = this.options.redis.send('SCRIPT', ['LOAD', this.options.source]).then(
        (id) => id,
        (err) => {
          this.scriptId = null;
          throw err;
        },
      );
    }

    return this.scriptId;
  }
}
