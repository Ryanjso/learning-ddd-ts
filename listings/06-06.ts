// Listing 6-6 — A Person entity with only a name. Two people can share a
// name, so this class has no way to tell them apart: it needs an identity.

import type { Name } from './shared/value-objects.js';

export class Person {
  name: Name;

  constructor(name: Name) {
    this.name = name;
  }
}
