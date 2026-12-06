// Listing 6-3 — The same Person, refactored to use value objects.
// Each field's type now says what it is, and validation lives in one place.
//
// See ./shared/value-objects.ts for the value-object implementations.
// (The book writes `Email.Parse`; the class is `EmailAddress` here, matching the field type.)

import {
  CountryCode, EmailAddress, Height, Name, PersonId, PhoneNumber,
} from './shared/value-objects.js';

export interface PersonProps {
  id: PersonId;
  name: Name;
  landline: PhoneNumber;
  mobile: PhoneNumber;
  email: EmailAddress;
  height: Height;
  country: CountryCode;
}

export class Person {
  private readonly id: PersonId;
  private readonly name: Name;
  private readonly landline: PhoneNumber;
  private readonly mobile: PhoneNumber;
  private readonly email: EmailAddress;
  private readonly height: Height;
  private readonly country: CountryCode;

  constructor(props: PersonProps) {
    this.id = props.id;
    this.name = props.name;
    this.landline = props.landline;
    this.mobile = props.mobile;
    this.email = props.email;
    this.height = props.height;
    this.country = props.country;
  }
}

export function main(): Person {
  const dave = new Person({
    id:       new PersonId(30217),
    name:     new Name('Dave', 'Ancelovici'),
    landline: PhoneNumber.parse('023745001'),
    mobile:   PhoneNumber.parse('0873712503'),
    email:    EmailAddress.parse('dave@learning-ddd.com'),
    height:   Height.fromMetric(180),
    country:  CountryCode.parse('BG'),
  });
  return dave;
}
