---
"@air/api-core": minor
"@air/api-rest": minor
"@air/api-sdk": minor
---

Add `OutOfCreditsError` for a 409 whose body `type` is `NO_MORE_CREDITS` and whose message is "Workspace credits are exhausted". Credit-charging writes, including uploads and imports, throw it and return `CreditChargingCall<T>`. A 409 with any other type stays `APIError`, so an existing link or form is still distinct.
