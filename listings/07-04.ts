// Listing 7-4 — The event store interface. That's the whole contract:
// read an instance's events, and append new ones with an expected version
// (optimistic concurrency).
//
// TS notes: `IEnumerable<Event>` → `readonly Event[]`; I/O is async; the
// store is generic over the event type. Interface names drop the C# `I` prefix.

import type { Guid } from './shared/infrastructure.js';
import { ConcurrencyException } from './shared/tickets.js';

export interface EventStore<Event> {
  fetch(instanceId: Guid): Promise<readonly Event[]>;
  append(instanceId: Guid, newEvents: readonly Event[], expectedVersion: number): Promise<void>;
}

// ---------------------------------------------------------------------------
// Not in the book: an in-memory implementation, handy for tests.
//
// Versions are 0-based like the book's aggregates: a stream holding N events
// is at version N - 1, and an empty/new stream is at version -1.

export class InMemoryEventStore<Event> implements EventStore<Event> {
  private readonly streams = new Map<Guid, Event[]>();

  async fetch(instanceId: Guid): Promise<readonly Event[]> {
    return [...(this.streams.get(instanceId) ?? [])];
  }

  async append(instanceId: Guid, newEvents: readonly Event[], expectedVersion: number): Promise<void> {
    const stream = this.streams.get(instanceId) ?? [];
    const currentVersion = stream.length - 1;
    if (currentVersion !== expectedVersion) {
      throw new ConcurrencyException(
        `Stream ${instanceId} is at version ${currentVersion}, expected ${expectedVersion}`,
      );
    }
    this.streams.set(instanceId, [...stream, ...newEvents]);
  }
}
