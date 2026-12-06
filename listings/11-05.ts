// Listings 11-4 / 11-5 — Migrating legacy data to an event-sourced model.
// 11-04.json fabricates a detailed history the legacy system never recorded;
// 11-05.json instead emits ONE honest event describing what is actually known.
//
// Not in the book: the TS type for the migration event in 11-05.json.

export interface MigratedFromLegacy {
  'lead-id': number;
  'event-id': number;
  'event-type': 'migrated-from-legacy';
  'first-name': string;
  'last-name': string;
  'phone-number': string;
  status: 'new-lead' | 'followup-set' | 'pending-payment' | 'converted' | 'closed' | (string & {});
  /** ISO-8601 timestamps; `null` when the legacy system had no value. */
  'last-contacted-on': string | null;
  'order-placed-on': string | null;
  'converted-on': string | null;
  'followup-on': string | null;
}
