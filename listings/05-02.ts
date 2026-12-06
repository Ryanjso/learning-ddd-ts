// Listing 5-2 — A transaction script WITHOUT a transaction.
// If the INSERT fails, the UPDATE has already been applied: the data is left inconsistent.

import type { Database, Guid } from './shared/infrastructure.js';

export class LogVisit {
  constructor(private readonly db: Database) {}

  async execute(userId: Guid, visitedOn: Date): Promise<void> {
    await this.db.execute('UPDATE Users SET last_visit=@p1 WHERE user_id=@p2',
      visitedOn, userId);
    await this.db.execute(`INSERT INTO VisitsLog(user_id, visit_date)
                           VALUES(@p1, @p2)`, userId, visitedOn);
  }
}
