import z from 'zod/v4';

export const PlaybackStarted = z.object({
  type: z.literal('playback.started'),
  time: z.number(),
});
export type PlaybackStarted = z.infer<typeof PlaybackStarted>;

export const PlaybackStopped = z.object({
  type: z.literal('playback.stopped'),
  time: z.number(),
});
export type PlaybackStopped = z.infer<typeof PlaybackStopped>;

export const Console = z.object({
  type: z.literal('console'),
  turn: z.number(),
  level: z.enum(['log', 'info', 'warn', 'error']),
  message: z.string(),
});
export type Console = z.infer<typeof Console>;

export const Event = z.discriminatedUnion('type', [PlaybackStarted, PlaybackStopped, Console]);
export type Event = z.infer<typeof Event>;
