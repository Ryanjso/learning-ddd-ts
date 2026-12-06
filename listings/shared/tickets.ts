/**
 * NOT FROM THE BOOK.
 *
 * Small types shared by the WolfDesk "Ticket" examples in chapters 6 and 7.
 */

import { randomUUID } from 'node:crypto';
import type { Guid } from './infrastructure.js';

export type UserId = Guid;
export type TicketId = Guid;
export type MessageId = Guid;
export type ProductId = Guid;

export class Message {
  readonly id: MessageId = randomUUID();
  /** Mutable on purpose: listing 6-15 flips it. */
  wasRead = false;

  constructor(
    readonly from: UserId,
    readonly body: string,
    readonly to?: UserId,
  ) {}
}

/** Base type for domain events raised by aggregates. */
export interface DomainEvent {
  readonly type: string;
}

export class TicketEscalated implements DomainEvent {
  readonly type = 'ticket-escalated';
  constructor(readonly ticketId: TicketId, readonly reason?: EscalationReason) {}
}

export type EscalationReason = 'missed-sla' | 'customer-request' | 'other';

/** Thrown by a repository when an aggregate was modified concurrently. */
export class ConcurrencyException extends Error {
  constructor(message = 'The aggregate was modified by another process') {
    super(message);
    this.name = 'ConcurrencyException';
  }
}
