import type { Event } from './Event.ts';

export class EventLog {
  private readonly events: Event[] = [];

  public playbackStarted() {
    this.events.push({ type: 'playback.started', time: Date.now() });
  }

  public playbackStopped() {
    this.events.push({ type: 'playback.stopped', time: Date.now() });
  }

  public getEvents(): ReadonlyArray<Event> {
    return this.events;
  }
}
