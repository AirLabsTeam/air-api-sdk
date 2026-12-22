const MEMBER_CREDIT_LIMIT_REACHED = "MEMBER_CREDIT_LIMIT_REACHED";

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const errorType = (body: unknown): string | null =>
  isRecord(body) && typeof body.type === "string" ? body.type : null;

export class APIError extends Error {
  readonly status: number;
  readonly headers: Headers;
  readonly body: unknown;
  /** The error `type` from the response body, such as `SHARE_LINK_ALREADY_EXISTS`, or `null`. */
  readonly type: string | null;

  constructor(status: number, body: unknown, message: string, headers: Headers) {
    super(message);
    this.name = "APIError";
    this.status = status;
    this.body = body;
    this.headers = headers;
    this.type = errorType(body);
  }

  static async fromResponse(response: Response): Promise<APIError> {
    const headers = response.headers;
    let body: unknown;
    let message: string;

    try {
      body = await response.json();
      message =
        typeof body === "object" && body !== null && "message" in body
          ? String((body as { message: string }).message)
          : `Request failed with status ${response.status}`;
    } catch {
      body = await response.text().catch(() => "");
      message = `Request failed with status ${response.status}`;
    }

    const status = response.status;

    switch (status) {
      case 400:
        return new BadRequestError(status, body, message, headers);
      case 401:
        return new AuthenticationError(status, body, message, headers);
      case 403:
        return new PermissionError(status, body, message, headers);
      case 404:
        return new NotFoundError(status, body, message, headers);
      case 409:
        if (errorType(body) === MEMBER_CREDIT_LIMIT_REACHED) {
          return new MemberCreditLimitReachedError(status, body, message, headers);
        }
        return new ConflictError(status, body, message, headers);
      case 429:
        return new RateLimitError(status, body, message, headers);
      default:
        if (status >= 500) {
          return new InternalServerError(status, body, message, headers);
        }
        return new APIError(status, body, message, headers);
    }
  }
}

export class BadRequestError extends APIError {
  constructor(status: number, body: unknown, message: string, headers: Headers) {
    super(status, body, message, headers);
    this.name = "BadRequestError";
  }
}

export class AuthenticationError extends APIError {
  constructor(status: number, body: unknown, message: string, headers: Headers) {
    super(status, body, message, headers);
    this.name = "AuthenticationError";
  }
}

export class PermissionError extends APIError {
  constructor(status: number, body: unknown, message: string, headers: Headers) {
    super(status, body, message, headers);
    this.name = "PermissionError";
  }
}

export class NotFoundError extends APIError {
  constructor(status: number, body: unknown, message: string, headers: Headers) {
    super(status, body, message, headers);
    this.name = "NotFoundError";
  }
}

/** 409. Several conflicts share this status, so check `type`. */
export class ConflictError extends APIError {
  constructor(status: number, body: unknown, message: string, headers: Headers) {
    super(status, body, message, headers);
    this.name = "ConflictError";
  }
}

/**
 * 409 `MEMBER_CREDIT_LIMIT_REACHED`: the caller has used their whole credit budget for this
 * cycle. Nothing was changed. Don't retry requests that use credits before `resetsAt`.
 */
export class MemberCreditLimitReachedError extends ConflictError {
  readonly usedCredits: number | null;
  readonly creditLimit: number | null;
  /** ISO-8601 time the budget resets, or `null` if the body didn't include it. */
  readonly resetsAt: string | null;

  constructor(status: number, body: unknown, message: string, headers: Headers) {
    super(status, body, message, headers);
    this.name = "MemberCreditLimitReachedError";
    const extra = isRecord(body) && isRecord(body.extra) ? body.extra : {};
    this.usedCredits = typeof extra.usedCredits === "number" ? extra.usedCredits : null;
    this.creditLimit = typeof extra.creditLimit === "number" ? extra.creditLimit : null;
    this.resetsAt = typeof extra.resetsAt === "string" ? extra.resetsAt : null;
  }
}

export class RateLimitError extends APIError {
  readonly retryAfter: number | null;

  constructor(status: number, body: unknown, message: string, headers: Headers) {
    super(status, body, message, headers);
    this.name = "RateLimitError";
    const retryAfterHeader = headers.get("retry-after");
    this.retryAfter = retryAfterHeader ? Number(retryAfterHeader) : null;
  }
}

export class InternalServerError extends APIError {
  constructor(status: number, body: unknown, message: string, headers: Headers) {
    super(status, body, message, headers);
    this.name = "InternalServerError";
  }
}

export class ConnectionError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ConnectionError";
  }
}

export class TimeoutError extends ConnectionError {
  constructor(message = "Request timed out") {
    super(message);
    this.name = "TimeoutError";
  }
}

/** A request path that could reach another route. Thrown before anything is sent. */
export class InvalidRequestPathError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "InvalidRequestPathError";
  }
}
