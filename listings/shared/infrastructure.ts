/**
 * NOT FROM THE BOOK.
 *
 * The book's listings assume some infrastructure already exists (`_db`,
 * `_messageBus`, `Guid`, ...). These are the smallest TypeScript shapes that
 * let every listing type-check. They are interfaces only — swap in whatever
 * you actually use (pg, Prisma, Kysely, an SQS client, ...).
 */

/** C#'s `Guid`. In TypeScript a UUID is just a string (see `crypto.randomUUID()`). */
export type Guid = string;

/** A relational database with explicit transactions, as used in chapters 5 and 8. */
export interface Database {
  startTransaction(): Promise<void>;
  commit(): Promise<void>;
  rollback(): Promise<void>;
  /** Runs a statement and resolves to the number of affected rows. */
  execute(sql: string, ...params: unknown[]): Promise<number>;
}

/** A message bus / broker (Kafka, SQS, RabbitMQ, ...). */
export interface MessageBus {
  publish(topic: string, message: unknown): Promise<void>;
}
