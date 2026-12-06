// Listing 6-11 — The aggregate carries a version number, incremented on every
// change, which enables optimistic concurrency control (see 6-12).

import type { TicketId } from './shared/tickets.js';

export class Ticket {
  private id!: TicketId;
  private version = 0;

  // ...
}
