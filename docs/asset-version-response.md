# Asset version response fields (Readme / OpenAPI sync)

Use this when updating [Air Developer Docs](https://developer.air.inc/) OpenAPI for `AssetVersion` (list/get versions, `coverVersion` on assets).

## `fileCreatedAt`

| | |
| --- | --- |
| **JSON type** | `string` (`format: date-time`) when present |
| **Required** | No — the key may be **omitted** |
| **Description** | ISO-8601 UTC instant for when the **file was originally created** (from upload/import `recordedAt` or file metadata). The API normalizes Postgres timestamp text on read (including years `0001`–`0099`). The field is **omitted** when the stored value is missing or cannot be formatted as ISO-8601; the request still returns `200` with the rest of the version object. |

### OpenAPI fragment

```yaml
fileCreatedAt:
  type: string
  format: date-time
  description: >-
    ISO-8601 UTC when the file was originally created (from recordedAt or
    metadata). Omitted when unknown or when the stored value cannot be
    formatted for the response.
```

Do **not** set `nullable: true` on this property; absence is represented by omitting the key (see Public API PATTERNS in `AirLabsTeam/backend`).

## Related write fields

On `POST /v1/uploads` and `POST /v1/imports`, optional body field `recordedAt` — ISO-8601 instant supplied by the client; maps to response `fileCreatedAt` on read.