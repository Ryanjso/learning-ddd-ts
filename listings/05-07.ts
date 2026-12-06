// Listing 5-7 — Idempotent via optimistic concurrency: only increment if the
// counter still has the value the caller saw.
//
// Fix vs. the book: the C# passes `visits`, which doesn't exist; the parameter
// is `expectedVisits`.

import type { Database, Guid } from './shared/infrastructure.js';

export class LogVisit {
  constructor(private readonly db: Database) {}

  async execute(userId: Guid, expectedVisits: number): Promise<void> {
    await this.db.execute(`UPDATE Users SET visits=visits+1
                           WHERE user_id=@p1 and visits = @p2`,
                          userId, expectedVisits);
  }
}
