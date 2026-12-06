/**
 * NOT FROM THE BOOK.
 *
 * Chapter 8 uses ASP.NET MVC controllers. The TS listings use an Express-style
 * `(req, res)` handler instead; these minimal types stand in for Express so the
 * repo needs no web framework dependency.
 */

export interface Request<Body = unknown> {
  body: Body;
}

export interface Response {
  status(code: number): Response;
  json(body: unknown): void;
}

export type OperationResult =
  | { kind: 'success' }
  | { kind: 'exception'; error: unknown };

export const OperationResult = {
  Success: { kind: 'success' } as OperationResult,
  exception: (error: unknown): OperationResult => ({ kind: 'exception', error }),
};

export interface ContactDetails {
  name: string;
  email: string;
  phone?: string;
}
