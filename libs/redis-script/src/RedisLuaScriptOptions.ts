import type { RedisClient } from "bun";
import * as z from 'zod/v4/core';

export interface RedisLuaScriptOptions<ResultSchema extends z.$ZodType> {
    redis: RedisClient;
    source: string;
    keys: number;
    args: number;
    schema: ResultSchema;
}