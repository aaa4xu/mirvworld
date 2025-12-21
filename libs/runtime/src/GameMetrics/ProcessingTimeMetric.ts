import type { Metric } from '../EventTarget/Metric.ts';
import z from 'zod/v4';

/**
 * Metric that captures per-turn processing time and intent counts, plus total playback duration.
 */
export class ProcessingTimeMetric implements Metric<ProcessingTimeMetricValue> {
  private startTime: number | null = null;
  private endTime: number | null = null;
  private currentTurn: { index: number; intents: number; startedAt: number } | null = null;
  private history: ProcessingTimeMetricValue = { total: 0, turns: [], tps: 0 };

  public playbackStarted() {
    this.startTime = performance.now();
    this.endTime = null;
    this.currentTurn = null;
    this.history = { total: 0, tps: 0, turns: [] };
  }

  public playbackEnded() {
    this.endTime = performance.now();
    if (this.startTime !== null) {
      this.history.total = Math.max(0, this.endTime - this.startTime);
      this.history.tps = this.history.turns.length / (this.history.total / 1000);
    }
  }

  public turnStarted(i: number, intentsLength: number): void {
    this.currentTurn = {
      index: i,
      intents: intentsLength,
      startedAt: performance.now(),
    };
  }

  public turnEnded(): void {
    if (!this.currentTurn) return;

    const durationMs = Math.max(0, performance.now() - this.currentTurn.startedAt);
    this.history.turns.push({
      turn: this.currentTurn.index,
      intents: this.currentTurn.intents,
      durationMs,
    });
    this.currentTurn = null;
  }

  public value() {
    return this.history;
  }
}

export const ProcessingTimeMetricTurnValue = z.object({
  turn: z.int().min(0),
  intents: z.int().min(0),
  durationMs: z.number().min(0),
});

export const ProcessingTimeMetricValue = z.object({
  total: z.number().min(0),
  tps: z.number().min(0),
  turns: z.array(ProcessingTimeMetricTurnValue),
});
export type ProcessingTimeMetricValue = z.infer<typeof ProcessingTimeMetricValue>;
export type ProcessingTimeMetricTurnValue = z.infer<typeof ProcessingTimeMetricTurnValue>;
