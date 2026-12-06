// Listing 6-2 — "Primitive obsession": every field is a raw string or number.
// Nothing stops you from passing an email where a phone number belongs.
//
// TS note: C# named arguments (`id: 30217, ...`) have no direct equivalent, so
// the idiomatic TypeScript shape is a single options object.

export interface PersonProps {
  id: number;
  firstName: string;
  lastName: string;
  landlinePhone: string;
  mobilePhone: string;
  email: string;
  heightMetric: number;
  countryCode: string;
}

export class Person {
  private readonly id: number;
  private readonly firstName: string;
  private readonly lastName: string;
  private readonly landlinePhone: string;
  private readonly mobilePhone: string;
  private readonly email: string;
  private readonly heightMetric: number;
  private readonly countryCode: string;

  constructor(props: PersonProps) {
    this.id = props.id;
    this.firstName = props.firstName;
    this.lastName = props.lastName;
    this.landlinePhone = props.landlinePhone;
    this.mobilePhone = props.mobilePhone;
    this.email = props.email;
    this.heightMetric = props.heightMetric;
    this.countryCode = props.countryCode;
  }
}

export function main(): Person {
  const dave = new Person({
    id: 30217,
    firstName: 'Dave',
    lastName: 'Ancelovici',
    landlinePhone: '023745001',
    mobilePhone: '0873712503',
    email: 'dave@learning-ddd.com',
    heightMetric: 180,
    countryCode: 'BG',
  });
  return dave;
}
