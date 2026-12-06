// Listing 6-1 — A Color value object: identified purely by its values.

export class Color {
  constructor(
    private readonly red: number,
    private readonly green: number,
    private readonly blue: number,
  ) {}
}
