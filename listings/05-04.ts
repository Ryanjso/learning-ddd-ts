// Listing 5-4 — Distributed "transaction": update the DB, then publish a message.
// There is no transaction spanning both; if publishing fails, the systems diverge.
// (Chapter 9's outbox pattern is the fix.)

import type { Database, Guid, MessageBus } from './shared/infrastructure.js';

export class LogVisit {
  constructor(
    private readonly db: Database,
    private readonly messageBus: MessageBus,
  ) {}

  async execute(userId: Guid, visitedOn: Date): Promise<void> {
    await this.db.execute('UPDATE Users SET last_visit=@p1 WHERE user_id=@p2',
                          visitedOn, userId);
    await this.messageBus.publish('VISITS_TOPIC',
                                  { userId, visitDate: visitedOn });
  }
}
