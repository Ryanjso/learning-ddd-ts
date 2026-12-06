// Listing 6-15 — Entities inside the aggregate (Message) are modified only
// through the aggregate root (Ticket).
//
// TS note: LINQ's `.First()` throws when nothing matches; `Array.find`
// returns `undefined`, so the "not found" case is handled explicitly.

import type { Message, MessageId } from './shared/tickets.js';

export class Ticket {
  // ...
  private readonly messages: Message[] = [];
  // ...

  execute(cmd: AcknowledgeMessage): void {
    const message = this.messages.find((x) => x.id === cmd.id);
    if (!message) throw new Error(`Message ${cmd.id} not found`);
    message.wasRead = true;
  }
  // ...
}

// ---------------------------------------------------------------------------
// Supporting declarations (not in the book)

export interface AcknowledgeMessage {
  readonly id: MessageId;
}
