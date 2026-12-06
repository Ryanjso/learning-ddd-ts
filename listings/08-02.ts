// Listing 8-2 — A service layer's public interface: one method per
// business operation the system exposes.

import type { Guid } from './shared/infrastructure.js';
import type { OperationResult } from './shared/web.js';

export interface CampaignManagementService {
  createCampaign(details: CampaignDetails): Promise<OperationResult>;
  publish(id: CampaignId, schedule: PublishingSchedule): Promise<OperationResult>;
  deactivate(id: CampaignId): Promise<OperationResult>;
  addDisplayLocation(id: CampaignId, newLocation: DisplayLocation): Promise<OperationResult>;
  // ...
}

// ---------------------------------------------------------------------------
// Supporting declarations (not in the book)

type CampaignId = Guid;
interface CampaignDetails { name: string; budget: number }
interface PublishingSchedule { startsOn: Date; endsOn: Date }
interface DisplayLocation { url: string }
