import z from 'zod/v4';
import { MetricRecorder, type MetricFactories } from './EventTarget/MetricRecorder.ts';
import { ConsoleLogMetric, ConsoleLogMetricValue } from './GameMetrics/ConsoleLogMetric.ts';
import { GoldFromPiracyMetric } from './GameMetrics/GoldFromPiracyMetric.ts';
import { GoldFromTradeMetric } from './GameMetrics/GoldFromTradeMetric.ts';
import { GoldFromWorkersMetric } from './GameMetrics/GoldFromWorkersMetric.ts';
import { ProcessingTimeMetric, ProcessingTimeMetricValue } from './GameMetrics/ProcessingTimeMetric.ts';
import { PerPlayerFromPlayerWindowedSumMetricValue } from './Metrics/PerPlayerFromPlayerWindowedSumMetric.ts';
import { PerPlayerWindowedSumMetricValue } from './Metrics/PerPlayerWindowedSumMetric.ts';

/**
 * Example recorder that wires built-in metrics and exposes a typed aggregate value.
 */
export class ExampleMetricRecorder extends MetricRecorder<ExampleMetricRecorderValue> {
  public static readonly metricFactories = (() => {
    const metricWindow = 150;

    return {
      processingTime: () => new ProcessingTimeMetric(),
      logs: () => new ConsoleLogMetric(),
      goldFromWorkers: () => new GoldFromWorkersMetric(metricWindow),
      goldFromTrade: () => new GoldFromTradeMetric(metricWindow),
      goldFromPiracy: () => new GoldFromPiracyMetric(metricWindow),
    } satisfies MetricFactories<ExampleMetricRecorderValue>;
  })();
}

export const ExampleMetricRecorderValue = z.object({
  processingTime: ProcessingTimeMetricValue,
  logs: ConsoleLogMetricValue,
  goldFromWorkers: PerPlayerWindowedSumMetricValue,
  goldFromTrade: PerPlayerFromPlayerWindowedSumMetricValue,
  goldFromPiracy: PerPlayerFromPlayerWindowedSumMetricValue,
});
export type ExampleMetricRecorderValue = z.infer<typeof ExampleMetricRecorderValue>;
