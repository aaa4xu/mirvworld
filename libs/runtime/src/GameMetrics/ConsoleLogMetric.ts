import type { Metric } from '../EventTarget/Metric.ts';
import z from 'zod/v4';

/**
 * Metric that captures console output and records which turns emitted each message.
 */
export class ConsoleLogMetric implements Metric<ConsoleLogMetricValue> {
  private turn = 0;
  private history: ConsoleLogMetricValue = {};
  private console: Record<string, Function> = {};

  public constructor() {
    for (const [key, value] of Object.entries(console)) {
      if (typeof value === 'function') {
        this.console[key] = value.bind(console);
      }
    }

    this.capture = this.capture.bind(this);
  }

  public turnStarted(i: number): void {
    this.turn = i;
  }

  public captureConsole(consolex?: Record<string, Function>): void {
    if (consolex) {
      for (const key of Object.keys(consolex)) {
        consolex[key] = this.capture;
      }
    }

    console.log = console.warn = console.info = console.error = this.capture;
  }

  public releaseConsole(): void {
    for (const key of Object.keys(this.console)) {
      // @ts-ignore
      console[key] = this.console[key];
    }
  }

  private capture(...args: unknown[]) {
    const string = args.map(String).join(' ');
    this.history[string] ??= [];
    this.history[string].push(this.turn);
  }

  public value(): ConsoleLogMetricValue {
    return this.history;
  }
}

export const ConsoleLogMetricValue = z.record(z.string(), z.array(z.number()));
export type ConsoleLogMetricValue = z.infer<typeof ConsoleLogMetricValue>;
