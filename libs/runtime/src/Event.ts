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

export const Event = z.discriminatedUnion('type', [PlaybackStarted, PlaybackStopped]);
export type Event = z.infer<typeof Event>;
