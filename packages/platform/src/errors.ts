/**
 * A refusal the caller can act on. The web layer turns the code into an HTTP status; the
 * message is written to be shown to a person.
 */
export class DomainError extends Error {
  readonly code: "not_found" | "conflict" | "invalid";

  constructor(code: "not_found" | "conflict" | "invalid", message: string) {
    super(message);
    this.code = code;
  }
}

export const notFound = (what: string) => new DomainError("not_found", `${what} not found.`);
