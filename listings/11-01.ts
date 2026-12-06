// Listing 11-1 — Starting point: an anemic `Player` with public setters, and
// a transaction script (`ApplyBonus`) that changes its state from outside.
//
// TS notes: C# `byte` → `number`. Points are integers, so the result of the
// multiplication is rounded (C# would require an explicit cast here).

import type { Guid } from './shared/infrastructure.js';

export class Player {
  id!: Guid;
  points = 0;
}

export class ApplyBonus {
  constructor(private readonly repository: PlayerRepository<Player>) {}
  // ...

  async execute(playerId: Guid, percentage: number): Promise<void> {
    const player = await this.repository.load(playerId);
    player.points = Math.round(player.points * (1 + percentage / 100.0));
    await this.repository.save(player);
  }
}

// ---------------------------------------------------------------------------
// Supporting declarations (not in the book)

export interface PlayerRepository<P> {
  load(id: Guid): Promise<P>;
  save(player: P): Promise<void>;
}
