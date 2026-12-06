// Listing 6-7 — The entity gets an immutable identity field. Other fields
// (the name) may change over the entity's lifetime; the id never does.

import type { Name, PersonId } from './shared/value-objects.js';

export class Person {
  readonly id: PersonId;
  name: Name;

  constructor(id: PersonId, name: Name) {
    this.id = id;
    this.name = name;
  }
}
