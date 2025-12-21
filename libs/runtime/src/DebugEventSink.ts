import type { EventSink } from './EventSink.ts';

export class DebugEventSink {
  public readonly proxy: EventSink;

  private readonly counts = new Map<string, number>();
  private readonly methodCache = new Map<string, (...args: unknown[]) => unknown>();
  private log: [method: string, args: unknown[]][] = [];

  public constructor(private readonly target?: EventSink) {
    if (target) {
      for (const method of collectMethodNames(target)) {
        this.counts.set(method, 0);
      }
    }

    this.proxy = new Proxy(
      {},
      {
        get: (_target, prop) => {
          if (typeof prop !== 'string') {
            return undefined;
          }

          return this.getHandler(prop);
        },
      },
    ) as EventSink;
  }

  public getCounts(): EventSinkCallCounts {
    return Object.fromEntries(this.counts) as EventSinkCallCounts;
  }

  public getLog() {
    return this.log;
  }

  public getCount(method: EventSinkMethod): number {
    return this.counts.get(method) ?? 0;
  }

  public resetCounts(): void {
    for (const method of this.counts.keys()) {
      this.counts.set(method, 0);
    }
    this.log = [];
  }

  private getHandler(method: string) {
    const cached = this.methodCache.get(method);
    if (cached) {
      return cached;
    }

    const handler = (...args: unknown[]) => {
      this.counts.set(method, (this.counts.get(method) ?? 0) + 1);
      this.log.push([method, args]);

      const target = this.target;
      if (!target) {
        return;
      }

      const targetMethod = target[method as EventSinkMethod] as (...args: unknown[]) => unknown;
      if (typeof targetMethod !== 'function') {
        return;
      }

      return targetMethod.apply(target, args);
    };

    this.methodCache.set(method, handler);
    return handler;
  }
}

function collectMethodNames(target: EventSink): string[] {
  const methods = new Set<string>();
  let current: object | null = target;

  while (current && current !== Object.prototype) {
    for (const name of Object.getOwnPropertyNames(current)) {
      if (name === 'constructor') {
        continue;
      }

      const descriptor = Object.getOwnPropertyDescriptor(current, name);
      if (descriptor && typeof descriptor.value === 'function') {
        methods.add(name);
      }
    }

    current = Object.getPrototypeOf(current);
  }

  return [...methods];
}

type EventSinkMethod = keyof EventSink;
export type EventSinkCallCounts = Readonly<Partial<Record<EventSinkMethod, number>>>;
