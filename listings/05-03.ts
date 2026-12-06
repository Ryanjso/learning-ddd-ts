// Listing 5-3 — The same script, fixed by wrapping both statements in a transaction.

import type { Database, Guid } from './shared/infrastructure.js';

export class LogVisit {
  constructor(private readonly db: Database) {}

  async execute(userId: Guid, visitedOn: Date): Promise<void> {
    try {
      await this.db.startTransaction();

      await this.db.execute(`UPDATE Users SET last_visit=@p1
                             WHERE user_id=@p2`,
                            visitedOn, userId);

      await this.db.execute(`INSERT INTO VisitsLog(user_id, visit_date)
                             VALUES(@p1, @p2)`,
                            userId, visitedOn);

      await this.db.commit();
    } catch (err) {
      await this.db.rollback();
      throw err;
    }
  }
}
