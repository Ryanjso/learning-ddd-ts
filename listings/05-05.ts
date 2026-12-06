// Listing 5-5 — Implicit distributed transaction: incrementing a counter.
// If the caller doesn't get the response (network timeout) and retries,
// the visit is counted twice.

import type { Database, Guid } from './shared/infrastructure.js';

export class LogVisit {
  constructor(private readonly db: Database) {}

  async execute(userId: Guid): Promise<void> {
    await this.db.execute('UPDATE Users SET visits=visits+1 WHERE user_id=@p1',
                          userId);
  }
}
