// Listing 6-13 — The aggregate as consistency boundary: a business rule that
// needs the ticket's messages, so the messages belong inside the aggregate.
//
// TS note: LINQ's `.Where(...).Count()` becomes `.filter(...).length`.
// (The book calls the method with a named arg `forAgent:` but declares the
// parameter as `id`; here it's a positional argument.)

import type { Message, UserId } from './shared/tickets.js';

export class Ticket {
  // ...
  private readonly messages: Message[] = [];
  private agent: UserId;
  private isEscalated = false;
  private remainingTimePercentage = 1;
  // ...

  constructor(assignedAgent: UserId, private readonly agents: AgentAssignment) {
    this.agent = assignedAgent;
  }

  execute(cmd: EvaluateAutomaticActions): void {
    if (this.isEscalated && this.remainingTimePercentage < 0.5 &&
        this.getUnreadMessagesCount(this.agent) > 0) {
      this.agent = this.assignNewAgent();
    }
  }

  getUnreadMessagesCount(id: UserId): number {
    return this.messages.filter((x) => x.to === id && !x.wasRead).length;
  }

  // ...

  private assignNewAgent(): UserId {
    return this.agents.findAvailableAgent();
  }
}

// ---------------------------------------------------------------------------
// Supporting declarations (not in the book)

export type EvaluateAutomaticActions = Record<string, never>;

interface AgentAssignment {
  findAvailableAgent(): UserId;
}
