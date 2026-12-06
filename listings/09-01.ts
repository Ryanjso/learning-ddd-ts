// Listing 9-1 — ANTI-PATTERN: the aggregate publishes its event directly.
// The event goes out before the state change is committed, so if the commit
// fails, subscribers have been told about something that never happened.
//
// TS note: the C# publishes synchronously from inside the aggregate. With an
// async bus in TS the call would be fire-and-forget (`void ...`), which makes
// the problem even more visible.

import type { CampaignDeactivated, CampaignId, DomainEvent, MessageBus } from './shared/campaigns.js';

export class Campaign {
  // ...
  private readonly events: DomainEvent[] = [];
  private isActive = true;
  // ...

  constructor(
    private readonly id: CampaignId,
    private readonly locations: Map<string, AdLocation>,
    private readonly messageBus: MessageBus,
  ) {}

  deactivate(reason: string): void {
    for (const l of this.locations.values()) {
      l.deactivate();
    }

    this.isActive = false;

    const newEvent: CampaignDeactivated = { type: 'campaign-deactivated', campaignId: this.id, reason };
    this.events.push(newEvent);
    void this.messageBus.publish(newEvent);
  }
}

// ---------------------------------------------------------------------------
// Supporting declarations (not in the book)

interface AdLocation {
  deactivate(): void;
}
