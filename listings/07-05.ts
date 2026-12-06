// Listing 7-5 — The application layer for an event-sourced aggregate:
// load events → rebuild aggregate → execute → commit new events with the
// version we started from (optimistic concurrency).
//
// Not in the book: `EventSourcedTicketsRepository`, a minimal repository over
// the event store from 7-4, so this flow can run end to end in the tests.

import type { EventStore } from './07-04.js';
import { Ticket, type RequestEscalation } from './07-06.js';
import type { TicketEvent } from './07-07.js';
import type { EscalationReason, TicketId } from './shared/tickets.js';

export class TicketAPI {
  constructor(private readonly ticketsRepository: TicketsRepository) {}
  // ...

  async requestEscalation(id: TicketId, reason: EscalationReason): Promise<void> {
    const events = await this.ticketsRepository.loadEvents(id);
    const ticket = new Ticket(events);
    const originalVersion = ticket.version;
    const cmd: RequestEscalation = { reason };
    ticket.execute(cmd);
    await this.ticketsRepository.commitChanges(id, ticket, originalVersion);
  }

  // ...
}

// ---------------------------------------------------------------------------
// Supporting declarations (not in the book)

export interface TicketsRepository {
  loadEvents(id: TicketId): Promise<readonly TicketEvent[]>;
  commitChanges(id: TicketId, ticket: Ticket, expectedVersion: number): Promise<void>;
}

export class EventSourcedTicketsRepository implements TicketsRepository {
  constructor(private readonly store: EventStore<TicketEvent>) {}

  loadEvents(id: TicketId): Promise<readonly TicketEvent[]> {
    return this.store.fetch(id);
  }

  async commitChanges(id: TicketId, ticket: Ticket, expectedVersion: number): Promise<void> {
    if (ticket.domainEvents.length === 0) return;
    await this.store.append(id, ticket.domainEvents, expectedVersion);
  }
}
