// Listing 6-10 — An application-layer method that orchestrates the aggregate:
// load it, execute the command, save it, and translate concurrency failures.
//
// Fix vs. the book: `new Escalate()` never receives `reason`; it's passed here.

import {
  ConcurrencyException, type EscalationReason, type TicketId,
} from './shared/tickets.js';

export class TicketService {
  constructor(private readonly ticketRepository: TicketRepository) {}

  async escalate(id: TicketId, reason: EscalationReason): Promise<ExecutionResult> {
    try {
      const ticket = await this.ticketRepository.load(id);
      const cmd: Escalate = { reason };
      ticket.execute(cmd);
      await this.ticketRepository.save(ticket);
      return ExecutionResult.success();
    } catch (ex) {
      if (ex instanceof ConcurrencyException) {
        return ExecutionResult.error(ex);
      }
      throw ex;
    }
  }
}

// ---------------------------------------------------------------------------
// Supporting declarations (not in the book)

interface Escalate {
  readonly reason: EscalationReason;
}

interface Ticket {
  execute(cmd: Escalate): void;
}

interface TicketRepository {
  load(id: TicketId): Promise<Ticket>;
  save(ticket: Ticket): Promise<void>;
}

/**
 * A result type instead of throwing. In TS this is often written as a
 * discriminated union: `{ ok: true } | { ok: false; error: Error }`.
 */
export type ExecutionResult = { ok: true } | { ok: false; error: Error };

export const ExecutionResult = {
  success: (): ExecutionResult => ({ ok: true }),
  error: (error: Error): ExecutionResult => ({ ok: false, error }),
};
