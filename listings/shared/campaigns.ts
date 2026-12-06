/**
 * NOT FROM THE BOOK.
 *
 * Shared types for the advertising-campaign examples in chapter 9.
 */

import type { Guid } from './infrastructure.js';

export type CampaignId = Guid;

export interface DomainEvent {
  readonly type: string;
}

export interface CampaignDeactivated extends DomainEvent {
  type: 'campaign-deactivated';
  campaignId: CampaignId;
  reason: string;
}

export interface CampaignActivated extends DomainEvent {
  type: 'campaign-activated';
  campaignId: CampaignId;
}

export interface PublishingConfirmed extends DomainEvent {
  type: 'publishing-confirmed';
  campaignId: CampaignId;
  confirmationId: string;
}

export interface PublishingRejected extends DomainEvent {
  type: 'publishing-rejected';
  campaignId: CampaignId;
  rejectionReason: string;
}

export interface AdvertisingMaterials {
  headline: string;
  body: string;
  imageUrls: string[];
}

export interface MessageBus {
  publish(event: DomainEvent): Promise<void>;
}
