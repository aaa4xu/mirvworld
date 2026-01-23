# @mirvworld/redis-script

A tiny helper for running Redis Lua scripts with Bun’s `RedisClient`. It validates inputs and outputs with Zod, loads the script once with `SCRIPT LOAD`, retries on `NOSCRIPT`, and parses the reply through your schema so you get type-safe results.