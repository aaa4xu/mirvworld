import type { EventSink } from './EventSink.ts';

export interface RuntimePackage {
  play: (replay: unknown, target: EventSink) => Promise<void>;
}
