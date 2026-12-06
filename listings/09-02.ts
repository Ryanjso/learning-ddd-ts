// Listing 9-2 — STILL WRONG: publishing after the commit. If the process
// crashes between `commitChanges` and `publish`, the events are lost.
// The outbox pattern (09-03.json) fixes this by storing events in the same
// transaction as the aggregate.
//
// Fixes vs. the book: `repository.Load` → `this.repository.load`; the method
// is declared to return `ExecutionResult` but never returned one.

import type { CampaignId, DomainEvent, MessageBus } from './shared/campaigns.js';

export class ManagementAPI {
  // ...
  constructor(
    private readonly messageBus: MessageBus,
    private readonly repository: CampaignRepository,
  ) {}
  // ...

  async deactivateCampaign(id: CampaignId, reason: string): Promise<ExecutionResult> {
    try {
      const campaign = await this.repository.load(id);
      campaign.deactivate(reason);
      await this.repository.commitChanges(campaign);

      const events = campaign.getUnpublishedEvents();
      for (const e of events) {
        await this.messageBus.publish(e);
      }
      campaign.clearUnpublishedEvents();
      return { ok: true };
    } catch (ex) {
      // ...
      return { ok: false, error: ex };
    }
  }
}

// ---------------------------------------------------------------------------
// Supporting declarations (not in the book)

type ExecutionResult = { ok: true } | { ok: false; error: unknown };

interface Campaign {
  deactivate(reason: string): void;
  getUnpublishedEvents(): readonly DomainEvent[];
  clearUnpublishedEvents(): void;
}

interface CampaignRepository {
  load(id: CampaignId): Promise<Campaign>;
  commitChanges(campaign: Campaign): Promise<void>;
}
