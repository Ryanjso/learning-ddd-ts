// Listing 5-6 — Idempotent version: the caller passes the new absolute value,
// so retrying the same call is harmless.

import type { Database, Guid } from './shared/infrastructure.js';

export class LogVisit {
  constructor(private readonly db: Database) {}

  async execute(userId: Guid, visits: number): Promise<void> {
    await this.db.execute('UPDATE Users SET visits = @p1 WHERE user_id=@p2',
                          visits, userId);
  }
}
