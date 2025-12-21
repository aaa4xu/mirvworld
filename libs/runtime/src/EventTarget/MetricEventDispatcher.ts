import type { EventTarget } from './EventTarget.ts';
import type { Metric } from './Metric.ts';

/**
 * Event dispatcher that forwards supported EventTarget calls to registered metrics.
 */
export class MetricEventDispatcher implements EventTarget {
  #metricsHandlers: Partial<Record<EventMethod, Handler[]>> = {};

  public register(metrics: Metric<any> | ReadonlyArray<Metric<any>>) {
    const list = Array.isArray(metrics) ? metrics : [metrics];

    for (const metric of list) {
      // Collect candidate method names from:
      // - own enumerable keys (class fields)
      // - full prototype chain (class methods, including inherited)
      const keys = new Set<string>(Object.keys(metric));

      let proto = Object.getPrototypeOf(metric);
      while (proto && proto !== Object.prototype) {
        for (const k of Object.getOwnPropertyNames(proto)) keys.add(k);
        proto = Object.getPrototypeOf(proto);
      }

      for (const key of keys) {
        if (key === 'constructor' || key === 'value') continue;

        // Only register handlers for events that this dispatcher can actually forward.
        // This keeps "random helper methods" from being registered.
        const dispatcherFn = (this as any)[key];
        if (typeof dispatcherFn !== 'function') continue;

        const fn = (metric as any)[key];
        if (typeof fn !== 'function') continue;

        const event = key as EventMethod;

        this.#metricsHandlers[event] ??= [];
        this.#metricsHandlers[event]!.push(fn.bind(metric));
      }
    }
  }

  public captureConsole(...args: unknown[]): void {
    this.#forward('captureConsole', args);
  }

  public releaseConsole(...args: unknown[]): void {
    this.#forward('releaseConsole', args);
  }

  public playbackStarted(...args: unknown[]): void {
    this.#forward('playbackStarted', args);
  }

  public playbackEnded(...args: unknown[]): void {
    this.#forward('playbackEnded', args);
  }

  public turnEnded(...args: unknown[]): void {
    this.#forward('turnEnded', args);
  }

  public turnStarted(...args: unknown[]): void {
    this.#forward('turnStarted', args);
  }

  public goldFromDonation(...args: unknown[]): void {
    this.#forward('goldFromDonation', args);
  }

  public goldFromPiracy(...args: unknown[]): void {
    this.#forward('goldFromPiracy', args);
  }

  public goldFromTrade(...args: unknown[]): void {
    this.#forward('goldFromTrade', args);
  }

  public goldFromWar(...args: unknown[]): void {
    this.#forward('goldFromWar', args);
  }

  public goldFromWorkers(...args: unknown[]): void {
    this.#forward('goldFromWorkers', args);
  }

  public tilesUpdate(...args: unknown[]): void {
    this.#forward('tilesUpdate', args);
  }

  #forward(event: EventMethod, args: unknown[]): void {
    for (const handler of this.#metricsHandlers[event] ?? []) {
      handler(...args);
    }
  }
}

type MethodKeys<T> = {
  [K in keyof T]-?: T[K] extends (...args: any[]) => any ? K : never;
}[keyof T];

type EventMethod = MethodKeys<EventTarget>;
type Handler = (...args: any[]) => unknown;
