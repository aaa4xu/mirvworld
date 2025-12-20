import type { Metric } from '../EventTarget/Metric.ts';

/**
 * Metric that measures wall-clock playback duration between start and end events.
 */
export class ProcessingTimeMetric implements Metric<number> {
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
