// Listing 6-14 — Referencing other aggregates BY ID. Customer, products and
// agent are separate aggregates, so the ticket holds only their identifiers.
// Messages are part of this aggregate's boundary, so they're held directly.

import type { Message, ProductId, UserId } from './shared/tickets.js';

export class Ticket {
  private customer!: UserId;
  private products: ProductId[] = [];
  private assignedAgent!: UserId;
  private messages: Message[] = [];

  // ...
}
