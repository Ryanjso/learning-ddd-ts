// Listing 9-3 — The outbox: the aggregate's state and its not-yet-published
// events are stored together, atomically. The raw JSON is in 09-03.json.
//
// Not in the book: the TS type for that document, plus a sketch of the relay
// that drains the outbox. Delivery is at-least-once, so consumers must be
// idempotent (see the LogVisit examples in chapter 5).

export interface OutboxMessage {
  'campaign-id': string;
  type: string;
  reason?: string;
  published: boolean;
}

export interface CampaignDocument {
  'campaign-id': string;
  state: {
    name: string;
    'publishing-state': 'ACTIVE' | 'DEACTIVATED' | (string & {});
    'ad-locations': string[];
    [key: string]: unknown;
  };
  outbox: OutboxMessage[];
}

/** Publishes every unpublished outbox message, marking each one as it goes. */
export async function relayOutbox(
  doc: CampaignDocument,
  publish: (message: OutboxMessage) => Promise<void>,
  save: (doc: CampaignDocument) => Promise<void>,
): Promise<void> {
  for (const message of doc.outbox) {
    if (message.published) continue;
    await publish(message);
    message.published = true;
    await save(doc);
  }
}
