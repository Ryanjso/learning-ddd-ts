// Listing 7-1 — An event-sourced lead: its history as a stream of events.
// The raw JSON is in 07-01.json.
//
// Not in the book: the TypeScript types for these events, and a parser that
// turns the kebab-case JSON into typed domain events.
//
// TS note: where C# uses one class per event plus method overloading
// (`Apply(LeadInitialized e)`, `Apply(Contacted e)`, ...), TypeScript uses a
// *discriminated union*: every event has a literal `type` field, and a
// `switch (event.type)` narrows to the right shape. See 07-02 / 07-03.

export type LeadId = number;
export type PhoneNumber = string;

interface LeadEventBase {
  leadId: LeadId;
  eventId: number;
  timestamp: Date;
}

export interface LeadInitialized extends LeadEventBase {
  type: 'lead-initialized';
  firstName: string;
  lastName: string;
  phoneNumber: PhoneNumber;
}

export interface Contacted extends LeadEventBase {
  type: 'contacted';
}

export interface FollowupSet extends LeadEventBase {
  type: 'followup-set';
  followupOn: Date;
}

/** Called `ContactDetailsChanged` in listings 7-2/7-3; `contact-details-updated` in the JSON. */
export interface ContactDetailsChanged extends LeadEventBase {
  type: 'contact-details-updated';
  firstName: string;
  lastName: string;
  phoneNumber: PhoneNumber;
}

export interface OrderSubmitted extends LeadEventBase {
  type: 'order-submitted';
  paymentDeadline: Date;
}

export interface PaymentConfirmed extends LeadEventBase {
  type: 'payment-confirmed';
  status: 'converted';
}

export type LeadEvent =
  | LeadInitialized
  | Contacted
  | FollowupSet
  | ContactDetailsChanged
  | OrderSubmitted
  | PaymentConfirmed;

// ---------------------------------------------------------------------------
// Parsing the wire format

type RawLeadEvent = Record<string, unknown> & {
  'lead-id': number;
  'event-id': number;
  'event-type': string;
};

const str = (raw: RawLeadEvent, key: string) => String(raw[key]);
const date = (raw: RawLeadEvent, key: string) => new Date(str(raw, key));

export function parseLeadEvent(raw: RawLeadEvent): LeadEvent {
  const base = {
    leadId: raw['lead-id'],
    eventId: raw['event-id'],
    // 11-04.json omits the timestamp on the first event.
    timestamp: raw.timestamp ? date(raw, 'timestamp') : new Date(NaN),
  };

  switch (raw['event-type']) {
    case 'lead-initialized':
    case 'contact-details-updated':
      return {
        ...base,
        type: raw['event-type'],
        firstName: str(raw, 'first-name'),
        lastName: str(raw, 'last-name'),
        phoneNumber: str(raw, 'phone-number'),
      };
    case 'contacted':
      return { ...base, type: 'contacted' };
    case 'followup-set':
      return { ...base, type: 'followup-set', followupOn: date(raw, 'followup-on') };
    case 'order-submitted':
      return { ...base, type: 'order-submitted', paymentDeadline: date(raw, 'payment-deadline') };
    case 'payment-confirmed':
      return { ...base, type: 'payment-confirmed', status: 'converted' };
    default:
      throw new Error(`Unknown lead event type: ${raw['event-type']}`);
  }
}

export function parseLeadEvents(raw: readonly RawLeadEvent[]): LeadEvent[] {
  return raw.map(parseLeadEvent);
}

/** Compile-time exhaustiveness check for `switch` over a union. */
export function assertNever(x: never): never {
  throw new Error(`Unhandled case: ${JSON.stringify(x)}`);
}
