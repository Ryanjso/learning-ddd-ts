// Listing 6-19 — Encapsulation reduces complexity.
// ClassA has 5 independently settable properties: a huge state space.
// ClassB derives B, C and E from A and D, so callers can only set 2 things.
//
// TS notes:
//  - C# `{ get; private set; }` → a private backing field + public getter.
//  - C# integer division (`value / 2`) truncates; JS division doesn't, hence
//    `Math.trunc`.

export class ClassA {
  a = 0;
  b = 0;
  c = 0;
  d = 0;
  e = 0;
}

export class ClassB {
  private _a = 0;
  private _b = 0;
  private _c = 0;
  private _d = 0;
  private _e = 0;

  get a(): number {
    return this._a;
  }
  set a(value: number) {
    this._a = value;
    this._b = Math.trunc(value / 2);
    this._c = Math.trunc(value / 3);
  }

  get b(): number { return this._b; }

  get c(): number { return this._c; }

  get d(): number {
    return this._d;
  }
  set d(value: number) {
    this._d = value;
    this._e = value * 2;
  }

  get e(): number { return this._e; }
}
