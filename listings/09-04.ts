// Listing 9-4 — A saga: listens to events and issues the matching commands,
// coordinating the Campaign aggregate with an external publishing service.
//
// TS note: one `process(event)` method switching on the event union replaces
// the three C# `Process(...)` overloads.
// Fix vs. the book: `campaign.GenerateAdvertisingMaterials)` was missing `(`.

import { assertNever } from './07-01.js';
import type {
  AdvertisingMaterials, CampaignActivated, CampaignId,
  PublishingConfirmed, PublishingRejected,
} from './shared/campaigns.js';

type SagaEvent = CampaignActivated | PublishingConfirmed | PublishingRejected;

export class CampaignPublishingSaga {
  constructor(
    private readonly repository: CampaignRepository,
    private readonly publishingService: PublishingServiceClient,
  ) {}
  // ...

  async process(event: SagaEvent): Promise<void> {
    switch (event.type) {
      case 'campaign-activated': {
        const campaign = await this.repository.load(event.campaignId);
        const advertisingMaterials = campaign.generateAdvertisingMaterials();
        await this.publishingService.submitAdvertisement(event.campaignId,
                                                         advertisingMaterials);
        return;
      }

      case 'publishing-confirmed': {
        const campaign = await this.repository.load(event.campaignId);
        campaign.trackPublishingConfirmation(event.confirmationId);
        await this.repository.commitChanges(campaign);
        return;
      }

      case 'publishing-rejected': {
        const campaign = await this.repository.load(event.campaignId);
        campaign.trackPublishingRejection(event.rejectionReason);
        await this.repository.commitChanges(campaign);
        return;
      }

      default:
        assertNever(event);
    }
  }
}

// ---------------------------------------------------------------------------
// Supporting declarations (not in the book)

interface Campaign {
  generateAdvertisingMaterials(): AdvertisingMaterials;
  trackPublishingConfirmation(confirmationId: string): void;
  trackPublishingRejection(reason: string): void;
}

interface CampaignRepository {
  load(id: CampaignId): Promise<Campaign>;
  commitChanges(campaign: Campaign): Promise<void>;
}

interface PublishingServiceClient {
  submitAdvertisement(id: CampaignId, materials: AdvertisingMaterials): Promise<void>;
}
