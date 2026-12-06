// Listing 5-8 — Active record: a transaction script that manipulates an
// object which knows how to persist itself (`user.save()`).

import type { Database } from './shared/infrastructure.js';

export class CreateUser {
  constructor(private readonly db: Database) {}

  async execute(userDetails: UserDetails): Promise<void> {
    try {
      await this.db.startTransaction();

      const user = new User();
      user.name = userDetails.name;
      user.email = userDetails.email;
      await user.save();

      await this.db.commit();
    } catch (err) {
      await this.db.rollback();
      throw err;
    }
  }
}

// ---------------------------------------------------------------------------
// Supporting declarations (not in the book)

interface UserDetails {
  name: string;
  email: string;
}

/** An active record: plain data + its own persistence. */
declare class User {
  name: string;
  email: string;
  save(): Promise<void>;
}
