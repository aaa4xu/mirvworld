import type { Metric } from '../EventTarget/Metric.ts';
import z from 'zod/v4';

/**
 * Metric that measures wall-clock playback duration between start and end events.
 */
export class ProcessingTimeMetric implements Metric<ProcessingTimeMetricValue> {
  private startTime = 0;
  private endTime = 0;

  public playbackStarted() {
    this.startTime = Date.now();
  }

  public playbackEnded() {
    this.endTime = Date.now();
  }

  public value() {
    return this.endTime - this.startTime;
  }
}

export const ProcessingTimeMetricValue = z.number().min(0);
export type ProcessingTimeMetricValue = z.infer<typeof ProcessingTimeMetricValue>;
