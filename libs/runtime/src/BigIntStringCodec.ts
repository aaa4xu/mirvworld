import z from 'zod/v4';

export const BigIntStringCodec = z.codec(z.string(), z.bigint(), {
  decode: (v) => BigInt(v),
  encode: (v) => v.toString(),
});
