// Listing 6-16 — A domain event, serialized. The raw JSON is in 06-16.json.
//
// Not in the book: the TypeScript type describing that JSON shape. Event
// payloads that cross a process boundary are plain data, so an interface
// (not a class) is the natural fit.

export interface TicketEscalatedMessage {
  'ticket-id': string;
  'event-id': number;
  'event-type': 'ticket-escalated';
  'escalation-reason': 'missed-sla' | (string & {});
  /** Unix epoch seconds. */
  'escalation-time': number;
}
