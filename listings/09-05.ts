// Listing 9-5 — An event-sourced saga. Instead of calling other components
// directly, it records `CommandIssuedEvent`s; a separate process dispatches
// them reliably (the outbox idea again).
//
// TS note: C# named args (`target: ..., command: ...`) → an object literal.
// Fix vs. the book: `campaign.GenerateAdvertisingMaterials)` was missing `(`.

import { assertNever } from './07-01.js';
import type {
  AdvertisingMaterials, CampaignActivated, CampaignId, DomainEvent,
  PublishingConfirmed, PublishingRejected,
} from './shared/campaigns.js';

type SagaEvent = CampaignActivated | PublishingConfirmed | PublishingRejected;

export class CampaignPublishingSaga {
  private readonly _events: DomainEvent[] = [];
  // ...

  constructor(private readonly repository: CampaignRepository) {}

  async process(event: SagaEvent): Promise<void> {
    switch (event.type) {
      case 'campaign-activated': {
        const activated = event;
        const campaign = await this.repository.load(activated.campaignId);
        const advertisingMaterials = campaign.generateAdvertisingMaterials();
        const commandIssuedEvent = new CommandIssuedEvent({
          target: Target.PublishingService,
          command: new SubmitAdvertisementCommand(activated.campaignId,
                                                  advertisingMaterials),
        });

        this._events.push(activated);
        this._events.push(commandIssuedEvent);
        return;
      }

      case 'publishing-confirmed': {
        const confirmed = event;
        const commandIssuedEvent = new CommandIssuedEvent({
          target: Target.CampaignAggregate,
          command: new TrackConfirmation(confirmed.campaignId,
                                         confirmed.confirmationId),
        });

        this._events.push(confirmed);
        this._events.push(commandIssuedEvent);
        return;
      }

      case 'publishing-rejected': {
        const rejected = event;
        const commandIssuedEvent = new CommandIssuedEvent({
          target: Target.CampaignAggregate,
          command: new TrackRejection(rejected.campaignId,
                                      rejected.rejectionReason),
        });

        this._events.push(rejected);
        this._events.push(commandIssuedEvent);
        return;
      }

      default:
        assertNever(event);
    }
  }

  get events(): readonly DomainEvent[] { return this._events; }
}

// ---------------------------------------------------------------------------
// Supporting declarations (not in the book)

export const Target = {
  PublishingService: 'publishing-service',
  CampaignAggregate: 'campaign-aggregate',
} as const;
export type Target = (typeof Target)[keyof typeof Target];

export class CommandIssuedEvent implements DomainEvent {
  readonly type = 'command-issued';
  readonly target: Target;
  readonly command: object;
  constructor(args: { target: Target; command: object }) {
    this.target = args.target;
    this.command = args.command;
  }
}

class SubmitAdvertisementCommand {
  constructor(readonly campaignId: CampaignId, readonly materials: AdvertisingMaterials) {}
}

class TrackConfirmation {
  constructor(readonly campaignId: CampaignId, readonly confirmationId: string) {}
}

class TrackRejection {
  constructor(readonly campaignId: CampaignId, readonly rejectionReason: string) {}
}

interface CampaignRepository {
  load(id: CampaignId): Promise<{ generateAdvertisingMaterials(): AdvertisingMaterials }>;
}
