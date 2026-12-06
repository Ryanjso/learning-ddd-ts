// Listing 7-3 — A different projection of the SAME events, this time for
// analysis. Event sourcing lets you derive as many models as you need.
//
// TS note: C# `enum LeadStatus` → a const object + string-literal union
// (the most common modern TS idiom; a TS `enum` would work too).

import { assertNever, type LeadEvent, type LeadId } from './07-01.js';

export const LeadStatus = {
  NEW_LEAD: 'NEW_LEAD',
  FOLLOWUP_SET: 'FOLLOWUP_SET',
  PENDING_PAYMENT: 'PENDING_PAYMENT',
  CONVERTED: 'CONVERTED',
  CLOSED: 'CLOSED',
} as const;
export type LeadStatus = (typeof LeadStatus)[keyof typeof LeadStatus];

export class AnalysisModelProjection {
  private _leadId: LeadId = 0;
  private _followups = 0;
  private _status: LeadStatus = LeadStatus.NEW_LEAD;
  private _version = 0;

  get leadId(): LeadId { return this._leadId; }
  get followups(): number { return this._followups; }
  get status(): LeadStatus { return this._status; }
  get version(): number { return this._version; }

  apply(event: LeadEvent): void {
    switch (event.type) {
      case 'lead-initialized':
        this._leadId = event.leadId;
        this._followups = 0;
        this._status = LeadStatus.NEW_LEAD;
        this._version = 0;
        return;

      case 'contacted':
        this._version += 1;
        return;

      case 'followup-set':
        this._status = LeadStatus.FOLLOWUP_SET;
        this._followups += 1;
        this._version += 1;
        return;

      case 'contact-details-updated':
        this._version += 1;
        return;

      case 'order-submitted':
        this._status = LeadStatus.PENDING_PAYMENT;
        this._version += 1;
        return;

      case 'payment-confirmed':
        this._status = LeadStatus.CONVERTED;
        this._version += 1;
        return;

      default:
        assertNever(event);
    }
  }
}
