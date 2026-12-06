// Listing 6-8 — An aggregate exposes state-changing behavior as public
// methods. Here the method takes its inputs as plain parameters.

import { Message, type UserId } from './shared/tickets.js';

export class Ticket {
  private readonly messages: Message[] = [];
  // ...

  addMessage(from: UserId, subject: string, body: string): void {
    const message = new Message(from, body);
    this.messages.push(message);
  }

  // ...
}
