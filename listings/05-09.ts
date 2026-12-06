// Listing 5-9 — Business logic with no transactional consistency. Several
// things can go wrong between each step (see the exercise at the end of ch. 5).

import { randomUUID } from 'node:crypto';
import type { Guid } from './shared/infrastructure.js';

export async function createTicket(data: TicketData): Promise<void> {
  const agent = await findLeastBusyAgent();
  agent.activeTickets = agent.activeTickets + 1;
  await agent.save();
  const ticket = new Ticket();
  ticket.id = randomUUID();
  ticket.data = data;
  ticket.assignedAgent = agent;
  await ticket.save();
  await alerts.send(agent, 'You have a new ticket!');
}

// ---------------------------------------------------------------------------
// Supporting declarations (not in the book)

type TicketData = Record<string, unknown>;

declare class Agent {
  activeTickets: number;
  save(): Promise<void>;
}

declare class Ticket {
  id: Guid;
  data: TicketData;
  assignedAgent: Agent;
  save(): Promise<void>;
}

declare function findLeastBusyAgent(): Promise<Agent>;
declare const alerts: { send(agent: Agent, text: string): Promise<void> };
