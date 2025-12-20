import type { Metric } from './Metric.ts';
import { MetricEventDispatcher } from './MetricEventDispatcher.ts';

/**
 * Base class that creates metrics from factories and aggregates their values.
 */
export abstract class MetricRecorder<T extends Record<string, unknown>> extends MetricEventDispatcher {
  protected readonly metrics: MetricInstances<T>;

  public constructor() {
    super();
    const { metricFactories } = this.constructor as unknown as MetricRecorderConstructor<T>;
    this.metrics = MetricRecorder.createMetrics(metricFactories);
    this.register(Object.values(this.metrics));
  }

  public value(): T {
    return MetricRecorder.collectMetricValues(this.metrics);
  }

  protected static createMetrics<T extends Record<string, unknown>>(factories: MetricFactories<T>): MetricInstances<T> {
    const metrics = {} as MetricInstances<T>;

    for (const [key, factory] of this.entriesOf(factories)) {
      metrics[key] = factory();
    }

    return metrics;
  }

  protected static collectMetricValues<T extends Record<string, Metric<any>>>(
    metrics: T,
  ): { [K in keyof T]: ReturnType<T[K]['value']> } {
    const out = {} as { [K in keyof T]: ReturnType<T[K]['value']> };

    for (const [key, metric] of this.entriesOf(metrics)) {
      out[key] = metric.value();
    }

    return out;
  }

  protected static entriesOf<T extends Record<string, unknown>>(value: T): Entries<T> {
    return Object.entries(value) as Entries<T>;
  }
}

export type MetricFactories<T extends Record<string, unknown>> = {
  [K in keyof T]: () => Metric<T[K]>;
};

type MetricInstances<T extends Record<string, unknown>> = {
  [K in keyof T]: Metric<T[K]>;
};

type Entries<T> = { [K in keyof T]: [K, T[K]] }[keyof T][];

type MetricRecorderConstructor<T extends Record<string, unknown>> = {
  metricFactories: MetricFactories<T>;
};
