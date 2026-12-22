---
"@air/api-core": minor
"@air/api-rest": minor
"@air/api-sdk": minor
---

Add `ConflictError` for 409 responses and `MemberCreditLimitReachedError` for 409 `MEMBER_CREDIT_LIMIT_REACHED`, with `usedCredits`, `creditLimit` and `resetsAt`. `APIError` gains `type`, read from the response body.
