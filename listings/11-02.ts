// Listing 11-2 — Refactoring step: make the setters private.
// Now the compiler shows every place that modifies the object's state from
// outside: here, `ApplyBonus` no longer compiles. That's the point.
//
// TS note: `{ get; private set; }` → private field + public getter. The
// `@ts-expect-error` line marks the error the book expects you to hit; remove
// the directive and `npm run typecheck` reports it.

import type { Guid } from './shared/infrastructure.js';
import type { PlayerRepository } from './11-01.js';

export class Player {
  private _id!: Guid;
  private _points = 0;

  get id(): Guid { return this._id; }
  get points(): number { return this._points; }
}

export class ApplyBonus {
  constructor(private readonly repository: PlayerRepository<Player>) {}
  // ...

  async execute(playerId: Guid, percentage: number): Promise<void> {
    const player = await this.repository.load(playerId);
    // @ts-expect-error — 'points' is read-only from outside Player (that's the lesson)
    player.points = Math.round(player.points * (1 + percentage / 100.0));
    await this.repository.save(player);
  }
}
