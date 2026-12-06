// Listing 6-4 — Value objects make the code expressive: behavior lives
// next to the data it operates on.
//
// TS notes:
//  - `heightMetric > heightImperial` relies on C# operator overloading;
//    TypeScript has none, so it becomes `heightMetric.isHigherThan(heightImperial)`.
//  - Fix vs. the book: `height1.ToImperial()` refers to an undefined variable;
//    the "5 feet 11 inches" result shows it meant `heightMetric`.
//
// This file is executable — see tests/chapter-06.test.ts.

import { Height, PhoneNumber } from './shared/value-objects.js';
import { Color } from './06-05.js';

export function demo() {
  const heightMetric = Height.metric(180);
  const heightImperial = Height.imperial(5, 3);

  const string1 = heightMetric.toString();               // "180cm"
  const string2 = heightImperial.toString();             // "5 feet 3 inches"
  const string3 = heightMetric.toImperial().toString();  // "5 feet 11 inches"

  const firstIsHigher = heightMetric.isHigherThan(heightImperial); // true

  const phone = PhoneNumber.parse('+359877123503');
  const country = phone.country;                          // "BG"
  const phoneType = phone.phoneType;                      // "MOBILE"
  const isValid = PhoneNumber.isValid('+972120266680');   // false

  const red = Color.fromRGB(255, 0, 0);
  const green = Color.Green;
  const yellow = red.mixWith(green);
  const yellowString = yellow.toString();                 // "#FFFF00"

  return {
    string1, string2, string3, firstIsHigher,
    country, phoneType, isValid, yellowString,
  };
}
