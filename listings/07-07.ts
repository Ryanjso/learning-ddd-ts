// Listing 7-7 — The event-sourced aggregate's state object. It knows how to
// apply each event, and nothing else.
//
// (Defined before 7-5/7-6 in this repo because they import it.)
//
// TS note: C# overloads `Apply` per event type; TS uses a union + `switch`.

import { assertNever } from './07-01.js';
import type { EscalationReason, TicketId } from './shared/tickets.js';

// --- Events (not shown in the book) ----------------------------------------

export interface TicketInitialized {
  type: 'ticket-initialized';
  id: TicketId;
  openedOn: Date;
  respondBy: Date;
}

export interface TicketEscalated {
  type: 'ticket-escalated';
  id: TicketId;
  reason: EscalationReason;
}

export type TicketEvent = TicketInitialized | TicketEscalated;

// --- State ------------------------------------------------------------------

export class TicketState {
  private _id!: TicketId;
  private _version = -1;
  private _isEscalated = false;
  private openedOn = new Date(NaN);
  private respondBy = new Date(NaN);
  // ...

  get id(): TicketId { return this._id; }
  get version(): number { return this._version; }
  get isEscalated(): boolean { return this._isEscalated; }

  /** Fraction of the response window still left (1 → 0, negative once overdue). */
  get remainingTimePercentage(): number {
    const total = this.respondBy.getTime() - this.openedOn.getTime();
    return (this.respondBy.getTime() - Date.now()) / total;
  }

  apply(event: TicketEvent): void {
    switch (event.type) {
      case 'ticket-initialized':
        this._id = event.id;
        this._version = 0;
        this._isEscalated = false;
        this.openedOn = event.openedOn;
        this.respondBy = event.respondBy;
        // ....
        return;

      case 'ticket-escalated':
        this._isEscalated = true;
        this._version += 1;
        return;

      // ...
      default:
        assertNever(event);
    }
  }
}
