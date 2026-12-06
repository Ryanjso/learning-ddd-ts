// Listing 7-6 — An event-sourced aggregate. Its state is rebuilt by replaying
// past events; executing a command produces new events.
//
// TS notes:
//  - The book uses `((dynamic)state).Apply((dynamic)@event)` to pick the
//    right overload at runtime. TS doesn't need that trick: `TicketState.apply`
//    takes the `TicketEvent` union and switches on `event.type`.
//  - Small deviation: the book's constructor routes *replayed* events through
//    `AppendEvent` too, which puts history into `_domainEvents`. Here history is
//    only applied to state, and `domainEvents` holds just the NEW events, so the
//    repository (7-5) can commit exactly those.

import { TicketState, type TicketEvent } from './07-07.js';
import type { EscalationReason } from './shared/tickets.js';

export class Ticket {
  // ...
  private readonly _domainEvents: TicketEvent[] = [];
  private readonly state: TicketState;
  // ...

  constructor(events: Iterable<TicketEvent>) {
    this.state = new TicketState();
    for (const e of events) {
      this.state.apply(e);
    }
  }

  private appendEvent(event: TicketEvent): void {
    this._domainEvents.push(event);
    this.state.apply(event);
  }

  execute(cmd: RequestEscalation): void {
    if (!this.state.isEscalated && this.state.remainingTimePercentage <= 0) {
      this.appendEvent({ type: 'ticket-escalated', id: this.state.id, reason: cmd.reason });
    }
  }

  // ...

  get version(): number { return this.state.version; }
  get isEscalated(): boolean { return this.state.isEscalated; }
  get domainEvents(): readonly TicketEvent[] { return this._domainEvents; }
}

// ---------------------------------------------------------------------------
// Supporting declarations (not in the book)

export interface RequestEscalation {
  readonly reason: EscalationReason;
}
