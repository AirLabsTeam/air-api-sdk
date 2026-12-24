/**
 * Return type of a write that spends action credits.
 *
 * Resolves to `T`. Throws {@link import("@air/api-core").OutOfCreditsError} when
 * the workspace cannot consume more credits: HTTP 409, `type` `"NO_MORE_CREDITS"`,
 * message `"Workspace credits are exhausted"`. A 409 with any other `type` stays
 * `APIError`, including a link or form that already exists.
 */
export type CreditChargingCall<T> = Promise<T>;
