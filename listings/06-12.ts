// Listing 6-12 — Optimistic concurrency at the database.
//
// The SQL itself is in 06-12.sql. This file (not in the book) shows how a
// TypeScript repository would use it: if no row was updated, someone else
// changed the ticket since we loaded it.

import type { Database } from './shared/infrastructure.js';
import { ConcurrencyException, type TicketId } from './shared/tickets.js';

const UPDATE_TICKET_STATUS = `
  UPDATE tickets
  SET ticket_status = @new_status,
      agg_version = agg_version + 1
  WHERE ticket_id = @id AND agg_version = @expected_version`;

export async function saveTicketStatus(
  db: Database,
  id: TicketId,
  newStatus: string,
  expectedVersion: number,
): Promise<void> {
  const affectedRows = await db.execute(UPDATE_TICKET_STATUS, newStatus, id, expectedVersion);
  if (affectedRows === 0) {
    throw new ConcurrencyException(
      `Ticket ${id} is no longer at version ${expectedVersion}`,
    );
  }
}
