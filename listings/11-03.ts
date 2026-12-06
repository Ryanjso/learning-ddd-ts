// Listing 11-3 — Final step: move the logic INTO the object. `Player` now
// owns the rule for applying a bonus; the application service just loads,
// calls, and saves.

import type { Guid } from './shared/infrastructure.js';
import type { PlayerRepository } from './11-01.js';

export class Player {
  constructor(private _id: Guid, private _points = 0) {}

  get id(): Guid { return this._id; }
  get points(): number { return this._points; }

  applyBonus(percentage: number): void {
    this._points = Math.round(this._points * (1 + percentage / 100.0));
  }
}

export class ApplyBonus {
  constructor(private readonly repository: PlayerRepository<Player>) {}
  // ...

  async execute(playerId: Guid, percentage: number): Promise<void> {
    const player = await this.repository.load(playerId);
    player.applyBonus(percentage);
    await this.repository.save(player);
  }
}
