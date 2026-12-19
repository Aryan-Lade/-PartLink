import { EventEmitter } from 'events';

export interface RealtimeEvent {
  type: string;
  requestId: string;
  status?: string;
  offerId?: string;
  at: string;
  data?: unknown;
}

class EventBus {
  private emitter = new EventEmitter();

  constructor() {
    this.emitter.setMaxListeners(200);
  }

  publish(channel: string, event: RealtimeEvent): void {
    this.emitter.emit(channel, event);
  }

  subscribe(channel: string, handler: (event: RealtimeEvent) => void): () => void {
    this.emitter.on(channel, handler);
    return () => {
      this.emitter.off(channel, handler);
    };
  }
}

export const eventBus = new EventBus();
