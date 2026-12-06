// Listing 6-9 — The same operation, with its inputs packaged as a command object.

import { Message, type UserId } from './shared/tickets.js';

export class Ticket {
  private readonly messages: Message[] = [];
  // ...

  execute(cmd: AddMessage): void {
    const message = new Message(cmd.from, cmd.body);
    this.messages.push(message);
  }

  // ...
}

// ---------------------------------------------------------------------------
// Supporting declarations (not in the book)

/** In TS a command is usually just a plain, readonly data type. */
export interface AddMessage {
  readonly from: UserId;
  readonly subject: string;
  readonly body: string;
}
