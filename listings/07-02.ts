// Listing 7-2 — A projection: folding the event stream into a search model.
//
// TS notes:
//  - The six `Apply(...)` overloads become one `apply(event)` with a `switch`
//    on the discriminant. `assertNever` makes the compiler fail if a new
//    event type is added and not handled here.
//  - `HashSet<PhoneNumber>` → `Set<string>`. JS Sets compare objects by
//    reference, so a Set of value *objects* would NOT de-duplicate; that's
//    why phone numbers are kept as strings here.
//  - `{ get; private set; }` → private field + public getter.

import { assertNever, type LeadEvent, type LeadId, type PhoneNumber } from './07-01.js';

export class LeadSearchModelProjection {
  private _leadId: LeadId = 0;
  private _firstNames = new Set<string>();
  private _lastNames = new Set<string>();
  private _phoneNumbers = new Set<PhoneNumber>();
  private _version = 0;

  get leadId(): LeadId { return this._leadId; }
  get firstNames(): ReadonlySet<string> { return this._firstNames; }
  get lastNames(): ReadonlySet<string> { return this._lastNames; }
  get phoneNumbers(): ReadonlySet<PhoneNumber> { return this._phoneNumbers; }
  get version(): number { return this._version; }

  apply(event: LeadEvent): void {
    switch (event.type) {
      case 'lead-initialized':
        this._leadId = event.leadId;
        this._firstNames = new Set<string>();
        this._lastNames = new Set<string>();
        this._phoneNumbers = new Set<PhoneNumber>();
        this._firstNames.add(event.firstName);
        this._lastNames.add(event.lastName);
        this._phoneNumbers.add(event.phoneNumber);
        this._version = 0;
        return;

      case 'contact-details-updated':
        this._firstNames.add(event.firstName);
        this._lastNames.add(event.lastName);
        this._phoneNumbers.add(event.phoneNumber);
        this._version += 1;
        return;

      case 'contacted':
      case 'followup-set':
      case 'order-submitted':
      case 'payment-confirmed':
        this._version += 1;
        return;

      default:
        assertNever(event);
    }
  }
}
