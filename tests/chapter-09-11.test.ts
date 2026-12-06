import { describe, expect, it } from 'vitest';
import { BookingProcessManager, type Route, type RoutingService } from '../listings/09-06.js';
import { ApplyBonus, Player } from '../listings/11-03.js';

describe('Listing 9-6: booking process manager', () => {
  const routeA: Route = { legs: ['TLV', 'SOF'] };
  const routeB: Route = { legs: ['TLV', 'IST', 'SOF'] };
  const routing: RoutingService = {
    calculate: () => routeA,
    calculateAltRoute: (_d, _p, rejected) => {
      expect(rejected).toEqual([routeA]);
      return routeB;
    },
  };

  it('issues the next command based on its own state', () => {
    const pm = new BookingProcessManager('booking-1', routing);
    pm.initialize('Sofia', { departOn: new Date(), returnOn: new Date() }, 'emp-7');
    pm.process({ type: 'route-rejected' });
    pm.process({ type: 'rerouting-confirmed' });
    pm.process({ type: 'route-confirmed' });

    const issued = pm.events
      .filter((e) => e.type === 'command-issued')
      .map((e) => (e.type === 'command-issued' ? e.command.type : ''));
    expect(issued).toEqual([
      'request-employee-approval',
      'request-rerouting',
      'request-employee-approval',
      'book-flights',
    ]);
    expect(pm.rejectedRoutes).toEqual([routeA]);
  });
});

describe('Listing 11-3: logic moved into the domain object', () => {
  it('applies the bonus through the application service', async () => {
    const saved: Player[] = [];
    const player = new Player('p1', 100);
    const service = new ApplyBonus({
      load: async () => player,
      save: async (p) => { saved.push(p); },
    });

    await service.execute('p1', 10);

    expect(player.points).toBe(110);
    expect(saved).toEqual([player]);
  });
});
