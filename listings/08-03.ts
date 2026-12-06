// Listing 8-3 — Adding a service layer. The transaction handling moves out of
// the controller into `UserService`; the controller just delegates.
//
// TS note: the book's two C# namespaces would normally be two files in TS
// (e.g. `src/service-layer/user-service.ts` and `src/web/user-controller.ts`).
// They're kept in one file here to match the listing.

import type { Database } from './shared/infrastructure.js';
import {
  OperationResult, type ContactDetails, type Request, type Response,
} from './shared/web.js';

// --- namespace ServiceLayer -------------------------------------------------

export class UserService {
  constructor(private readonly db: Database) {}
  // ...

  async create(contactDetails: ContactDetails): Promise<OperationResult> {
    let result: OperationResult;

    try {
      await this.db.startTransaction();

      const user = new User();
      user.setContactDetails(contactDetails);
      await user.save();

      await this.db.commit();
      result = OperationResult.Success;
    } catch (ex) {
      await this.db.rollback();
      result = OperationResult.exception(ex);
    }

    return result;
  }

  // ...
}

// --- namespace MvcApplication.Controllers -----------------------------------

export class UserController {
  constructor(private readonly userService: UserService) {}
  // ...

  // POST /users
  async create(req: Request<ContactDetails>, res: Response): Promise<void> {
    const result = await this.userService.create(req.body);
    res.json(result);
  }
}

// ---------------------------------------------------------------------------
// Supporting declarations (not in the book)

declare class User {
  setContactDetails(details: ContactDetails): void;
  save(): Promise<void>;
}
