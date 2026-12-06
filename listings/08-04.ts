// Listing 8-4 — Ports & adapters: the business logic layer defines the port
// (an interface); the infrastructure layer provides an adapter for it.
//
// TS notes:
//  - Namespaces → would be separate files/folders in a TS project:
//      src/business-logic/messaging.ts          (the port)
//      src/infrastructure/adapters/sqs-bus.ts   (the adapter)
//    The dependency arrow points INTO the business logic: the adapter imports
//    the port, never the other way round.
//  - The book's `Subscribe(Message type, Action callback)` is made type-safe
//    with generics: subscribing to a message type gives you that type's payload.

// --- namespace App.BusinessLogicLayer ---------------------------------------

export interface Message {
  readonly type: string;
}

export interface Messaging {
  publish(payload: Message): Promise<void>;
  subscribe<M extends Message>(type: M['type'], callback: (message: M) => void): void;
}

// --- namespace App.Infrastructure.Adapters ----------------------------------

export class SQSBus implements Messaging {
  constructor(private readonly client: SqsLikeClient, private readonly queueUrl: string) {}

  async publish(payload: Message): Promise<void> {
    await this.client.sendMessage({ QueueUrl: this.queueUrl, MessageBody: JSON.stringify(payload) });
  }

  subscribe<M extends Message>(type: M['type'], callback: (message: M) => void): void {
    /* ... poll the queue, JSON.parse, filter by `type`, invoke callback ... */
  }
}

// ---------------------------------------------------------------------------
// Supporting declarations (not in the book) — stand-in for @aws-sdk/client-sqs

interface SqsLikeClient {
  sendMessage(input: { QueueUrl: string; MessageBody: string }): Promise<unknown>;
}
