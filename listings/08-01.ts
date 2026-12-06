// Listing 8-1 — Layered architecture WITHOUT a service layer: the
// presentation layer (a controller) talks to the database and the
// business-logic objects directly.
//
// TS note: the ASP.NET MVC controller becomes an Express-style route handler,
// e.g. `app.post('/users', (req, res) => userController.create(req, res))`.

import type { Database } from './shared/infrastructure.js';
import {
  OperationResult, type ContactDetails, type Request, type Response,
} from './shared/web.js';

export class UserController {
  constructor(private readonly db: Database) {}
  // ...

  // POST /users
  async create(req: Request<ContactDetails>, res: Response): Promise<void> {
    let result: OperationResult;

    try {
      await this.db.startTransaction();

      const user = new User();
      user.setContactDetails(req.body);
      await user.save();

      await this.db.commit();
      result = OperationResult.Success;
    } catch (ex) {
      await this.db.rollback();
      result = OperationResult.exception(ex);
    }

    res.json(result);
  }
}

// ---------------------------------------------------------------------------
// Supporting declarations (not in the book)

declare class User {
  setContactDetails(details: ContactDetails): void;
  save(): Promise<void>;
}
