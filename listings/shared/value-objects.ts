/**
 * NOT FROM THE BOOK.
 *
 * Listings 6-3 and 6-4 use value objects the book never shows the code for.
 * These are small, working implementations so those listings can run.
 *
 * Value-object rules followed throughout:
 *   - immutable (`readonly` fields, no setters)
 *   - validated on construction (invalid instances can't exist)
 *   - compared by value (`equals`), not by reference
 *   - created via intention-revealing factories (`parse`, `metric`, ...)
 */

export class PersonId {
  constructor(readonly value: number) {
    if (!Number.isInteger(value) || value <= 0) {
      throw new RangeError(`Invalid person id: ${value}`);
    }
  }

  equals(other: PersonId): boolean {
    return this.value === other.value;
  }
}

export class Name {
  constructor(readonly first: string, readonly last: string) {
    if (!first.trim() || !last.trim()) throw new RangeError('Name parts are required');
  }

  equals(other: Name): boolean {
    return this.first === other.first && this.last === other.last;
  }

  toString(): string {
    return `${this.first} ${this.last}`;
  }
}

export class EmailAddress {
  private constructor(readonly value: string) {}

  static parse(raw: string): EmailAddress {
    const value = raw.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      throw new RangeError(`Invalid email address: ${raw}`);
    }
    return new EmailAddress(value);
  }

  equals(other: EmailAddress): boolean {
    return this.value === other.value;
  }

  toString(): string {
    return this.value;
  }
}

export class CountryCode {
  private constructor(readonly value: string) {}

  static parse(raw: string): CountryCode {
    const value = raw.trim().toUpperCase();
    if (!/^[A-Z]{2}$/.test(value)) throw new RangeError(`Invalid country code: ${raw}`);
    return new CountryCode(value);
  }

  equals(other: CountryCode): boolean {
    return this.value === other.value;
  }

  toString(): string {
    return this.value;
  }
}

// ---------------------------------------------------------------------------

type HeightUnit = 'metric' | 'imperial';

const CM_PER_INCH = 2.54;

export class Height {
  /** Canonical value used for comparison; the unit only affects display. */
  private constructor(readonly centimeters: number, readonly unit: HeightUnit) {
    if (!(centimeters > 0)) throw new RangeError(`Invalid height: ${centimeters}cm`);
  }

  static metric(centimeters: number): Height {
    return new Height(centimeters, 'metric');
  }

  /** The book's listing 6-3 calls this `FromMetric`; 6-4 calls it `Metric`. */
  static fromMetric(centimeters: number): Height {
    return Height.metric(centimeters);
  }

  static imperial(feet: number, inches: number): Height {
    return new Height((feet * 12 + inches) * CM_PER_INCH, 'imperial');
  }

  toMetric(): Height {
    return new Height(this.centimeters, 'metric');
  }

  toImperial(): Height {
    return new Height(this.centimeters, 'imperial');
  }

  /** TS has no operator overloading, so `a > b` becomes `a.isHigherThan(b)`. */
  isHigherThan(other: Height): boolean {
    return this.centimeters > other.centimeters;
  }

  equals(other: Height): boolean {
    return this.centimeters === other.centimeters;
  }

  toString(): string {
    if (this.unit === 'metric') return `${Math.round(this.centimeters)}cm`;
    const totalInches = Math.round(this.centimeters / CM_PER_INCH);
    return `${Math.floor(totalInches / 12)} feet ${totalInches % 12} inches`;
  }
}

// ---------------------------------------------------------------------------

export type PhoneType = 'MOBILE' | 'LANDLINE';

/**
 * A deliberately tiny phone-number model, enough for the book's examples.
 * In real code, wrap a library like `libphonenumber-js` inside the value object.
 */
const COUNTRIES: Record<string, { iso: string; classify(national: string): PhoneType | null }> = {
  '359': {
    iso: 'BG',
    classify: (n) =>
      /^(87|88|89|98)\d{7}$/.test(n) ? 'MOBILE'
      : /^[2-9]\d{6,8}$/.test(n) ? 'LANDLINE'
      : null,
  },
  '972': {
    iso: 'IL',
    classify: (n) =>
      /^5\d{8}$/.test(n) ? 'MOBILE'
      : /^[2-489]\d{7}$/.test(n) ? 'LANDLINE'
      : null,
  },
};

const DIAL_CODE_BY_ISO = Object.fromEntries(
  Object.entries(COUNTRIES).map(([dial, c]) => [c.iso, dial]),
);

export class PhoneNumber {
  private constructor(
    readonly countryDialCode: string,
    readonly nationalNumber: string,
    readonly phoneType: PhoneType,
  ) {}

  /** ISO country code, e.g. "BG". */
  get country(): string {
    return COUNTRIES[this.countryDialCode]!.iso;
  }

  /**
   * Accepts international ("+359877123503") or national ("0877123503") format.
   * National numbers are interpreted in `defaultCountry`.
   */
  static parse(raw: string, defaultCountry = 'BG'): PhoneNumber {
    const result = PhoneNumber.tryParse(raw, defaultCountry);
    if (!result) throw new RangeError(`Invalid phone number: ${raw}`);
    return result;
  }

  static isValid(raw: string, defaultCountry = 'BG'): boolean {
    return PhoneNumber.tryParse(raw, defaultCountry) !== null;
  }

  private static tryParse(raw: string, defaultCountry: string): PhoneNumber | null {
    const digits = raw.replace(/[\s\-()]/g, '');
    let dial: string | undefined;
    let national: string;

    if (digits.startsWith('+')) {
      dial = Object.keys(COUNTRIES).find((code) => digits.startsWith(code, 1));
      if (!dial) return null;
      national = digits.slice(1 + dial.length);
    } else if (digits.startsWith('0')) {
      dial = DIAL_CODE_BY_ISO[defaultCountry];
      national = digits.slice(1);
    } else {
      return null;
    }

    const type = dial ? COUNTRIES[dial]!.classify(national) : null;
    return dial && type ? new PhoneNumber(dial, national, type) : null;
  }

  equals(other: PhoneNumber): boolean {
    return this.countryDialCode === other.countryDialCode
      && this.nationalNumber === other.nationalNumber;
  }

  toString(): string {
    return `+${this.countryDialCode}${this.nationalNumber}`;
  }
}
