import type { Console, Event } from './Event.ts';

export class EventLog {
  private turn = -1;

  private readonly events: Event[] = [];

  private readonly originalConsole = {
    log: console.log.bind(console),
    info: console.info.bind(console),
    warn: console.warn.bind(console),
    error: console.error.bind(console),
  };

  public playbackStarted() {
    this.events.push({ type: 'playback.started', time: Date.now() });
    this.captureConsole();
  }

  public playbackStopped() {
    this.events.push({ type: 'playback.stopped', time: Date.now() });
    this.releaseConsole();
  }

  public turnStarted(i: number) {
    this.turn = i;
  }

  public turnEnded() {
    this.turn = -1;
  }

  public captureConsolex(instance: any) {
    instance.log = this.console.bind(this, 'log');
    instance.warn = this.console.bind(this, 'warn');
    instance.error = this.console.bind(this, 'error');
  }

  private console(level: Console['level'], message: string) {
    this.events.push({ type: 'console', level, message, turn: this.turn });
  }

  private captureConsole() {
    console.log = this.console.bind(this, 'log');
    console.info = this.console.bind(this, 'info');
    console.warn = this.console.bind(this, 'warn');
    console.error = this.console.bind(this, 'error');
  }

  private releaseConsole() {
    console.log = this.originalConsole.log;
    console.info = this.originalConsole.info;
    console.warn = this.originalConsole.warn;
    console.error = this.originalConsole.error;
  }

  public getEvents(): ReadonlyArray<Event> {
    return this.events;
  }
}
