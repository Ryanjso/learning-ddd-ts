import { describe, expect, it } from 'vitest';
import rawLeadEvents from '../listings/07-01.json' with { type: 'json' };
import { parseLeadEvents } from '../listings/07-01.js';
import { LeadSearchModelProjection } from '../listings/07-02.js';
import { AnalysisModelProjection, LeadStatus } from '../listings/07-03.js';
import { InMemoryEventStore } from '../listings/07-04.js';
import { EventSourcedTicketsRepository, TicketAPI } from '../listings/07-05.js';
import { Ticket } from '../listings/07-06.js';
import type { TicketEvent } from '../listings/07-07.js';
import { ConcurrencyException } from '../listings/shared/tickets.js';

const events = parseLeadEvents(rawLeadEvents);

describe('Listings 7-1 → 7-3: projecting the lead event stream', () => {
  it('builds the search model (7-2)', () => {
    const search = new LeadSearchModelProjection();
    events.forEach((e) => search.apply(e));

    expect(search.leadId).toBe(12);
    expect([...search.firstNames]).toEqual(['Casey']);
    expect([...search.lastNames]).toEqual(['David', 'Davis']);
    expect([...search.phoneNumbers]).toEqual(['555-2951', '555-8101']);
    expect(search.version).toBe(6);
  });

  it('builds the analysis model from the same events (7-3)', () => {
    const analysis = new AnalysisModelProjection();
    events.forEach((e) => analysis.apply(e));

    expect(analysis.followups).toBe(1);
    expect(analysis.status).toBe(LeadStatus.CONVERTED);
    expect(analysis.version).toBe(6);
  });

  it('can project any point in the past by replaying a prefix', () => {
    const analysis = new AnalysisModelProjection();
    events.slice(0, 6).forEach((e) => analysis.apply(e));
    expect(analysis.status).toBe(LeadStatus.PENDING_PAYMENT);
  });
});

describe('Listings 7-4 → 7-7: event-sourced Ticket aggregate', () => {
  const HOUR = 3_600_000;
  const id = 'c9d286ff-3bca-4f57-94d4-4d4e490867d1';

  async function setup(respondBy: Date) {
    const store = new InMemoryEventStore<TicketEvent>();
    await store.append(id, [{
      type: 'ticket-initialized',
      id,
      openedOn: new Date(Date.now() - 2 * HOUR),
      respondBy,
    }], -1);
    const api = new TicketAPI(new EventSourcedTicketsRepository(store));
    return { store, api };
  }

  it('escalates an overdue ticket by appending a TicketEscalated event', async () => {
    const { store, api } = await setup(new Date(Date.now() - HOUR));

    await api.requestEscalation(id, 'missed-sla');

    const stream = await store.fetch(id);
    expect(stream.map((e) => e.type)).toEqual(['ticket-initialized', 'ticket-escalated']);
    expect(new Ticket(stream).isEscalated).toBe(true);
    expect(new Ticket(stream).version).toBe(1);
  });

  it('does nothing when there is still time left', async () => {
    const { store, api } = await setup(new Date(Date.now() + HOUR));
    await api.requestEscalation(id, 'missed-sla');
    expect(await store.fetch(id)).toHaveLength(1);
  });

  it('is idempotent: a second escalation request adds no event', async () => {
    const { store, api } = await setup(new Date(Date.now() - HOUR));
    await api.requestEscalation(id, 'missed-sla');
    await api.requestEscalation(id, 'missed-sla');
    expect(await store.fetch(id)).toHaveLength(2);
  });

  it('rejects appends with a stale expected version (optimistic concurrency)', async () => {
    const { store } = await setup(new Date());
    await expect(
      store.append(id, [{ type: 'ticket-escalated', id, reason: 'other' }], -1),
    ).rejects.toBeInstanceOf(ConcurrencyException);
  });
});
