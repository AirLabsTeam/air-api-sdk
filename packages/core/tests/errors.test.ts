import { describe, expect, test } from "vitest";
import {
  APIError,
  AuthenticationError,
  BadRequestError,
  ConflictError,
  MemberCreditLimitReachedError,
  NotFoundError,
  PermissionError,
  RateLimitError,
  InternalServerError,
  ConnectionError,
  TimeoutError,
} from "../src/errors";

describe("APIError", () => {
  test("fromResponse creates correct error subclass for 400", async () => {
    const response = new Response(JSON.stringify({ message: "Bad input" }), {
      status: 400,
      headers: { "content-type": "application/json" },
    });
    const error = await APIError.fromResponse(response);
    expect(error).toBeInstanceOf(BadRequestError);
    expect(error.status).toBe(400);
    expect(error.message).toBe("Bad input");
  });

  test("fromResponse creates AuthenticationError for 401", async () => {
    const response = new Response(JSON.stringify({ message: "Unauthorized" }), {
      status: 401,
    });
    const error = await APIError.fromResponse(response);
    expect(error).toBeInstanceOf(AuthenticationError);
  });

  test("fromResponse creates PermissionError for 403", async () => {
    const response = new Response(JSON.stringify({ message: "Forbidden" }), {
      status: 403,
    });
    const error = await APIError.fromResponse(response);
    expect(error).toBeInstanceOf(PermissionError);
  });

  test("fromResponse creates NotFoundError for 404", async () => {
    const response = new Response(JSON.stringify({ message: "Not found" }), {
      status: 404,
    });
    const error = await APIError.fromResponse(response);
    expect(error).toBeInstanceOf(NotFoundError);
  });

  test("fromResponse creates RateLimitError for 429 with retryAfter", async () => {
    const response = new Response(JSON.stringify({ message: "Rate limited" }), {
      status: 429,
      headers: { "retry-after": "30" },
    });
    const error = await APIError.fromResponse(response);
    expect(error).toBeInstanceOf(RateLimitError);
    expect((error as RateLimitError).retryAfter).toBe(30);
  });

  test("fromResponse creates InternalServerError for 500", async () => {
    const response = new Response(JSON.stringify({ message: "Server error" }), {
      status: 500,
    });
    const error = await APIError.fromResponse(response);
    expect(error).toBeInstanceOf(InternalServerError);
  });

  test("fromResponse handles non-JSON body", async () => {
    const response = new Response("Something went wrong", { status: 502 });
    const error = await APIError.fromResponse(response);
    expect(error).toBeInstanceOf(InternalServerError);
    expect(error.message).toBe("Request failed with status 502");
    expect(error.type).toBeNull();
  });

  test("fromResponse creates ConflictError for 409 and keeps the type", async () => {
    const response = new Response(
      JSON.stringify({ type: "SHARE_LINK_ALREADY_EXISTS", message: "Share link already exists" }),
      { status: 409 },
    );
    const error = await APIError.fromResponse(response);
    expect(error).toBeInstanceOf(ConflictError);
    expect(error).not.toBeInstanceOf(MemberCreditLimitReachedError);
    expect(error.type).toBe("SHARE_LINK_ALREADY_EXISTS");
  });

  test("fromResponse creates MemberCreditLimitReachedError for 409 MEMBER_CREDIT_LIMIT_REACHED", async () => {
    const response = new Response(
      JSON.stringify({
        type: "MEMBER_CREDIT_LIMIT_REACHED",
        message: "Credit budget reached.",
        statusCode: 409,
        extra: { usedCredits: 120, creditLimit: 100, resetsAt: "2027-01-01T00:00:00.000Z" },
      }),
      { status: 409 },
    );
    const error = await APIError.fromResponse(response);
    expect(error).toBeInstanceOf(MemberCreditLimitReachedError);
    expect(error).toBeInstanceOf(ConflictError);
    expect(error.name).toBe("MemberCreditLimitReachedError");
    expect(error.message).toBe("Credit budget reached.");
    const limitError = error as MemberCreditLimitReachedError;
    expect(limitError.usedCredits).toBe(120);
    expect(limitError.creditLimit).toBe(100);
    expect(limitError.resetsAt).toBe("2027-01-01T00:00:00.000Z");
  });

  test("MemberCreditLimitReachedError fields are null when extra is missing", async () => {
    const response = new Response(JSON.stringify({ type: "MEMBER_CREDIT_LIMIT_REACHED" }), {
      status: 409,
    });
    const error = (await APIError.fromResponse(response)) as MemberCreditLimitReachedError;
    expect(error).toBeInstanceOf(MemberCreditLimitReachedError);
    expect(error.usedCredits).toBeNull();
    expect(error.creditLimit).toBeNull();
    expect(error.resetsAt).toBeNull();
  });
});

describe("ConnectionError", () => {
  test("has correct name", () => {
    const error = new ConnectionError("Failed to connect");
    expect(error.name).toBe("ConnectionError");
    expect(error.message).toBe("Failed to connect");
  });
});

describe("TimeoutError", () => {
  test("extends ConnectionError", () => {
    const error = new TimeoutError();
    expect(error).toBeInstanceOf(ConnectionError);
    expect(error.name).toBe("TimeoutError");
    expect(error.message).toBe("Request timed out");
  });
});
