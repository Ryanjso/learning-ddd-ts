// Listing 6-17 — The aggregate raises a domain event when its state changes.
// The events are collected and published after the aggregate is saved.

import { TicketEscalated, type DomainEvent, type TicketId } from './shared/tickets.js';

export class Ticket {
  // ...
  private readonly domainEvents: DomainEvent[] = [];
  private isEscalated = false;
  private remainingTimePercentage = 1;
  // ...

  constructor(private readonly id: TicketId) {}

  execute(cmd: RequestEscalation): void {
    if (!this.isEscalated && this.remainingTimePercentage <= 0) {
      this.isEscalated = true;
      const escalatedEvent = new TicketEscalated(this.id);
      this.domainEvents.push(escalatedEvent);
    }
  }

  // ...
}

// ---------------------------------------------------------------------------
// Supporting declarations (not in the book)

export type RequestEscalation = Record<string, never>;
