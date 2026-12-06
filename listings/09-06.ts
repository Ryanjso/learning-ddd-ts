// Listing 9-6 — A process manager: unlike a saga, it keeps its own state
// (the current route, rejected routes, ...) and decides what to do next based
// on it. Like the saga in 9-5, it records commands as events.
//
// TS note: the C# `Process(...)` overloads → one `process(event)` + `switch`.
// Fixes vs. the book: in `Process(ReroutingConfirmed)` the C# refers to
// `route`, `destination`, `parameters`, `rejectedRoutes` without the `_`
// prefix; they're the private fields.

import { assertNever } from './07-01.js';
import type { Guid } from './shared/infrastructure.js';

export class BookingProcessManager {
  private readonly _events: DomainEvent[] = [];
  private _destination!: Destination;
  private _parameters!: TripDefinition;
  private _traveler!: EmployeeId;
  private _route!: Route;
  private readonly _rejectedRoutes: Route[] = [];
  // ...

  constructor(
    private readonly _id: BookingId,
    private readonly _routing: RoutingService,
  ) {}

  initialize(destination: Destination,
             parameters: TripDefinition,
             traveler: EmployeeId): void {
    this._destination = destination;
    this._parameters = parameters;
    this._traveler = traveler;
    this._route = this._routing.calculate(destination, parameters);

    const routeGenerated: RouteGeneratedEvent = {
      type: 'route-generated',
      bookingId: this._id,
      route: this._route,
    };

    const commandIssuedEvent = commandIssued(
      { type: 'request-employee-approval', traveler: this._traveler, route: this._route },
    );

    this._events.push(routeGenerated);
    this._events.push(commandIssuedEvent);
  }

  process(event: BookingEvent): void {
    switch (event.type) {
      case 'route-confirmed': {
        const commandIssuedEvent = commandIssued(
          { type: 'book-flights', route: this._route, parameters: this._parameters },
        );
        this._events.push(event);
        this._events.push(commandIssuedEvent);
        return;
      }

      case 'route-rejected': {
        const commandIssuedEvent = commandIssued(
          { type: 'request-rerouting', traveler: this._traveler, route: this._route },
        );
        this._events.push(event);
        this._events.push(commandIssuedEvent);
        return;
      }

      case 'rerouting-confirmed': {
        this._rejectedRoutes.push(this._route);
        this._route = this._routing.calculateAltRoute(this._destination,
                                                      this._parameters, this._rejectedRoutes);
        const routeGenerated: RouteGeneratedEvent = {
          type: 'route-generated',
          bookingId: this._id,
          route: this._route,
        };

        const commandIssuedEvent = commandIssued(
          { type: 'request-employee-approval', traveler: this._traveler, route: this._route },
        );

        this._events.push(event);
        this._events.push(routeGenerated);
        this._events.push(commandIssuedEvent);
        return;
      }

      case 'flight-booked': {
        const commandIssuedEvent = commandIssued(
          { type: 'book-hotel', destination: this._destination, parameters: this._parameters },
        );
        this._events.push(event);
        this._events.push(commandIssuedEvent);
        return;
      }

      default:
        assertNever(event);
    }
  }

  // ...

  get events(): readonly DomainEvent[] { return this._events; }
  get rejectedRoutes(): readonly Route[] { return this._rejectedRoutes; }
}

// ---------------------------------------------------------------------------
// Supporting declarations (not in the book)

type BookingId = Guid;
type EmployeeId = Guid;
type Destination = string;
export interface TripDefinition { departOn: Date; returnOn: Date }
export interface Route { legs: string[] }

export interface RoutingService {
  calculate(destination: Destination, parameters: TripDefinition): Route;
  calculateAltRoute(destination: Destination, parameters: TripDefinition,
                    rejected: readonly Route[]): Route;
}

type Command =
  | { type: 'request-employee-approval'; traveler: EmployeeId; route: Route }
  | { type: 'book-flights'; route: Route; parameters: TripDefinition }
  | { type: 'request-rerouting'; traveler: EmployeeId; route: Route }
  | { type: 'book-hotel'; destination: Destination; parameters: TripDefinition };

interface CommandIssuedEvent { type: 'command-issued'; command: Command }
interface RouteGeneratedEvent { type: 'route-generated'; bookingId: BookingId; route: Route }

export type BookingEvent =
  | { type: 'route-confirmed' }
  | { type: 'route-rejected' }
  | { type: 'rerouting-confirmed' }
  | { type: 'flight-booked' };

type DomainEvent = BookingEvent | RouteGeneratedEvent | CommandIssuedEvent;

const commandIssued = (command: Command): CommandIssuedEvent =>
  ({ type: 'command-issued', command });
