// Listing 15-5 — Three kinds of message, all describing "someone got married":
//
//  - event notification: a terse "something happened" + a link to fetch details
//  - event-carried state transfer (ECST): a snapshot of the changed state
//  - domain event: the business-meaningful fact, with its own payload
//
// The book's listing is untyped JS. In TS, the types make the difference
// between the three explicit. (Listings 15-1…15-4 are JSON examples of the
// same kinds; their raw files are next to this one.)

interface Message<Type extends string, Payload> {
  type: Type;
  'person-id': string;
  payload: Payload;
}

export type EventNotification = Message<'marriage-recorded', {
  'person-id': string;
  /** Consumers call back to this URL for the details. */
  details: string;
}>;

export type EventCarriedStateTransfer = Message<'personal-details-changed', {
  'new-last-name': string;
}>;

export type DomainEvent = Message<'married', {
  'person-id': string;
  'assumed-partner-last-name': boolean;
}>;

export const eventNotification: EventNotification = {
  type: 'marriage-recorded',
  'person-id': '01b9a761',
  payload: {
    'person-id': '126a7b61',
    details: '/01b9a761/marriage-data',
  },
};

export const ecst: EventCarriedStateTransfer = {
  type: 'personal-details-changed',
  'person-id': '01b9a761',
  payload: {
    'new-last-name': 'Williams',
  },
};

export const domainEvent: DomainEvent = {
  type: 'married',
  'person-id': '01b9a761',
  payload: {
    'person-id': '126a7b61',
    'assumed-partner-last-name': true,
  },
};
