// Listing 6-5 — Implementing a value object: immutable, compared by value.
//
// TS notes:
//  - C# overrides `Equals`, `==`, `!=` and `GetHashCode`. TypeScript can't
//    overload operators, and `===` always compares references, so value
//    equality is an explicit `equals()` method.
//  - Likewise, `Set<Color>` / `Map<Color, …>` use reference identity. If you
//    need value-keyed collections, key them by `color.toString()`.
//  - C# `byte` has no TS equivalent; the constructor enforces 0–255 instead.
//  - The members after `// ...` in the book (fromRGB, Green, toString) are
//    filled in here because listing 6-4 uses them.

export class Color {
  readonly red: number;
  readonly green: number;
  readonly blue: number;

  constructor(r: number, g: number, b: number) {
    for (const v of [r, g, b]) {
      if (!Number.isInteger(v) || v < 0 || v > 255) {
        throw new RangeError(`Color components must be bytes (0–255), got ${v}`);
      }
    }
    this.red = r;
    this.green = g;
    this.blue = b;
  }

  mixWith(other: Color): Color {
    return new Color(
      Math.min(this.red + other.red, 255),
      Math.min(this.green + other.green, 255),
      Math.min(this.blue + other.blue, 255),
    );
  }

  equals(other: Color | null | undefined): boolean {
    return other != null &&
      this.red === other.red &&
      this.green === other.green &&
      this.blue === other.blue;
  }

  // ...

  static fromRGB(r: number, g: number, b: number): Color {
    return new Color(r, g, b);
  }

  static readonly Red = new Color(255, 0, 0);
  static readonly Green = new Color(0, 255, 0);
  static readonly Blue = new Color(0, 0, 255);

  toString(): string {
    const hex = (v: number) => v.toString(16).toUpperCase().padStart(2, '0');
    return `#${hex(this.red)}${hex(this.green)}${hex(this.blue)}`;
  }
}
