import { describe, expect, it } from 'vitest';
import { demo } from '../listings/06-04.js';
import { Color } from '../listings/06-05.js';
import { main as mainWithValueObjects } from '../listings/06-03.js';
import { ClassB } from '../listings/06-19.js';
import { Height, PhoneNumber } from '../listings/shared/value-objects.js';

describe('Listing 6-4: value objects make code expressive', () => {
  it('produces the values shown in the book comments', () => {
    expect(demo()).toEqual({
      string1: '180cm',
      string2: '5 feet 3 inches',
      string3: '5 feet 11 inches',
      firstIsHigher: true,
      country: 'BG',
      phoneType: 'MOBILE',
      isValid: false,
      yellowString: '#FFFF00',
    });
  });
});

describe('Listing 6-3: Person built from value objects', () => {
  it('constructs the book example', () => {
    expect(() => mainWithValueObjects()).not.toThrow();
  });

  it('rejects invalid values at the boundary', () => {
    expect(() => PhoneNumber.parse('not a phone')).toThrow(RangeError);
    expect(() => Height.metric(-5)).toThrow(RangeError);
  });
});

describe('Listing 6-5: Color value object', () => {
  it('compares by value, not reference', () => {
    const a = new Color(10, 20, 30);
    const b = new Color(10, 20, 30);
    expect(a === b).toBe(false); // JS reference equality
    expect(a.equals(b)).toBe(true); // value-object equality
  });

  it('is immutable: mixing returns a new instance', () => {
    const red = Color.Red;
    const mixed = red.mixWith(Color.Blue);
    expect(mixed.toString()).toBe('#FF00FF');
    expect(red.toString()).toBe('#FF0000');
  });

  it('clamps at 255 and validates bytes', () => {
    expect(new Color(200, 0, 0).mixWith(new Color(200, 0, 0)).red).toBe(255);
    expect(() => new Color(256, 0, 0)).toThrow(RangeError);
  });
});

describe('Listing 6-19: encapsulation', () => {
  it('derives dependent values from the ones you can set', () => {
    const obj = new ClassB();
    obj.a = 7;
    obj.d = 4;
    expect([obj.a, obj.b, obj.c, obj.d, obj.e]).toEqual([7, 3, 2, 4, 8]);
  });
});
