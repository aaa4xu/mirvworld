import type { EventTarget } from './EventTarget.ts';

export interface Metric<T> extends Partial<EventTarget> {
  value(): T;
}
