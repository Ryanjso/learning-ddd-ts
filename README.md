# Learning Domain-Driven Design — TypeScript edition

A TypeScript port of the code listings from Vlad Khononov's **Learning Domain-Driven Design** (O'Reilly, 2021).
The original C# listings are at [vladikk/learning-ddd](https://github.com/vladikk/learning-ddd).

> **Note:** This port was generated with AI assistance (Claude) and hasn't been reviewed by a human. It type-checks and its tests pass, but it may still contain mistakes. When in doubt, the book is the authority.

Each file in `listings/` matches a listing in the book: `06-05.ts` is chapter 6, listing 5. The code stays close to the book's structure and names so you can read the two side by side. Where C# and TypeScript differ, it uses the TypeScript idiom and explains the change in a comment at the top of the file.

```bash
npm install
npm run typecheck   # every listing compiles under `strict`
npm test            # runs the listings that do something
```

## How the snippets compile

In the book, most listings are fragments (`// ...`) that lean on things the book never shows (`_db`, `_messageBus`, `Guid`, …). To make every file type-check:

- **`listings/shared/`** holds small interfaces for that missing infrastructure, plus working value objects (`Height`, `PhoneNumber`, …) for listings 6-3 and 6-4. None of it is from the book.
- Some files end with a **"Supporting declarations (not in the book)"** section. These are the minimum stubs the listing needs, usually `interface` or `declare`, so they generate no runtime code.

Fragments still say `// ...` where the book does.

## Listings you can run

| Listing | What it does | Test |
|---|---|---|
| 6-4, 6-5 | `Height`, `PhoneNumber`, `Color` value objects, giving the exact outputs in the book's comments | `tests/chapter-06.test.ts` |
| 6-19 | Encapsulation with getters and setters | `tests/chapter-06.test.ts` |
| 7-1 → 7-3 | Parses `07-01.json` into typed events and builds both projections from it | `tests/chapter-07.test.ts` |
| 7-4 → 7-7 | Event-sourced `Ticket` with an in-memory event store and optimistic concurrency | `tests/chapter-07.test.ts` |
| 9-6 | Booking process manager | `tests/chapter-09-11.test.ts` |
| 11-3 | `Player.applyBonus` after the refactoring | `tests/chapter-09-11.test.ts` |

## C# → TypeScript cheat sheet

These translations come up throughout the book:

| C# in the book | TypeScript here | Where |
|---|---|---|
| Overloaded `Apply(EventA)`, `Apply(EventB)`, … | One `apply(event: Union)` with `switch (event.type)` and `assertNever` for exhaustiveness | 7-2, 7-3, 7-7, 9-4…9-6 |
| `((dynamic)state).Apply((dynamic)e)` | Not needed. The discriminated union does the dispatch, and the compiler checks it | 7-6 |
| `override Equals` / `operator ==` / `GetHashCode` | An explicit `equals()` method. `===` always compares references, and so do `Set` and `Map` | 6-5 |
| `heightA > heightB` (operator overload) | `heightA.isHigherThan(heightB)` | 6-4 |
| `{ get; private set; }` | Private field plus a public `get` accessor | 6-19, 7-2, 11-2 |
| Named arguments `new Person(id: …, name: …)` | A single props object `new Person({ id, name })` | 6-2, 6-3 |
| `IEnumerable<T>`, LINQ `.Where().Count()`, `.First()` | `readonly T[]`, `.filter().length`, `.find()` (returns `undefined`, so the code checks for it) | 6-13, 6-15, 7-4 |
| `Guid` | `string` (`crypto.randomUUID()`) | `shared/infrastructure.ts` |
| `byte`, integer division | `number` plus a validation check, `Math.trunc` | 6-5, 6-19 |
| `TimeSpan` | Milliseconds as a `number` | 6-18 |
| `enum LeadStatus` | `const LeadStatus = {…} as const` plus a union type | 7-3 |
| `IFoo` interfaces | `Foo` (no `I` prefix) | 7-4, 8-4 |
| Synchronous DB and bus calls | `async`/`await` | everywhere |
| ASP.NET MVC controller | An Express-style `(req, res)` handler | 8-1, 8-3 |
| Namespaces in one file | Kept in one file, with a comment showing the folder layout you'd normally use | 8-3, 8-4 |
| Code that doesn't compile on purpose (11-2) | `// @ts-expect-error`. Remove it to see the error the book describes | 11-2 |

## Fixes compared with the original listings

A few of the original listings have typos or don't compile. They're fixed here, and each fix is noted in its file:

- **5-7**: uses `visits`, but the parameter is `expectedVisits`.
- **6-4**: `height1` is undefined. The expected output shows it should be `heightMetric`.
- **6-10**: the `Escalate` command never receives `reason`.
- **6-12 (SQL)**: has a trailing comma before `WHERE`.
- **7-6**: replayed events no longer go into the list of new domain events, so the repository commits only new events.
- **9-2**: `repository.Load` should be `_repository`, and the method never returns its `ExecutionResult`.
- **9-4, 9-5**: `GenerateAdvertisingMaterials)` is missing `(`.
- **9-6**: refers to `route`, `destination` and so on without the `_` field prefix.

## Files kept as-is

The JSON examples (6-16, 7-1, 9-3, 11-4, 11-5, 15-1…15-4) and the Gherkin scenario (2-1) aren't C#, so they're copied unchanged. Where it helps, a `.ts` file with the same number gives the TypeScript type for that JSON. 15-5 was untyped JS and is now typed TS.

## Credit

All examples and domain content are from *Learning Domain-Driven Design* by Vlad Khononov. Based on upstream commit [`147e6fe`](https://github.com/vladikk/learning-ddd/commit/147e6fe8d09464ccb37f04d521caaeb81f7ad1a5). The upstream repo has no license file, so this port is meant for personal study alongside the book.
