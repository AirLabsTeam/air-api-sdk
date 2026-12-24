# Air API SDK

Typed JavaScript/TypeScript SDK for the [Air](https://air.inc) API. See the [developer docs](https://developer.air.inc/) for API reference and guides.

## Installation

```bash
npm install @air/api-sdk
# or
yarn add @air/api-sdk
# or
bun add @air/api-sdk
```

## Quick start

```ts
import { AirApi } from "@air/api-sdk";

const air = new AirApi({
  apiKey: "your-api-key",
  workspaceId: "your-workspace-id",
});

// List boards
const page = await air.boards.list();
console.log(page.data);
```

### Environment variables

Instead of passing options directly, you can set environment variables:

```bash
export AIR_API_KEY=your-api-key
export AIR_WORKSPACE_ID=your-workspace-id
```

```ts
const air = new AirApi(); // reads from env
```

## Configuration

```ts
const air = new AirApi({
  apiKey: "your-api-key", // or AIR_API_KEY env var
  accessToken: "your-oauth-token", // or AIR_ACCESS_TOKEN env var (mutually exclusive with apiKey)
  workspaceId: "your-workspace-id", // or AIR_WORKSPACE_ID env var
  baseURL: "https://api.air.inc/v1", // default
  maxRetries: 3, // default, with exponential backoff
  timeout: 60_000, // default, in milliseconds
  defaultHeaders: {
    // optional, sent with every request
    "user-agent": "my-app/1.0",
    "x-custom-header": "value",
  },
});
```

## Authentication

The SDK supports two authentication modes; choose exactly one per client.

### API key (workspace-scoped)

The classic mode. The key is tied to a single workspace, so `workspaceId` is required.

```ts
const air = new AirApi({ apiKey: "...", workspaceId: "..." });
```

The SDK sends `x-api-key` and `x-air-workspace-id` on every request.

### OAuth 2.0 bearer token

For integrations that need cross-workspace access or for endpoints that don't accept API keys (notably the discovery endpoint `GET /v1/workspaces`):

```ts
const air = new AirApi({ accessToken: "..." });

// workspaceId is optional in bearer mode — required only for workspace-scoped calls
const air = new AirApi({ accessToken: "...", workspaceId: "..." });
```

When `accessToken` is set the SDK sends `Authorization: Bearer …` and only includes `x-air-workspace-id` if a `workspaceId` is configured. Explicit constructor options always win over env vars, so an unrelated `AIR_ACCESS_TOKEN` in your shell won't conflict with an `apiKey` you pass directly.

See [OAuth helpers](#oauth-helpers) below for acquiring tokens.

### Custom headers

Use `defaultHeaders` to attach headers to every request. This is useful for overriding the default `user-agent` (`air-api-sdk/<version>`) or passing tracking headers so the backend can identify your integration:

```ts
const air = new AirApi({
  apiKey: "your-api-key",
  workspaceId: "your-workspace-id",
  defaultHeaders: {
    "user-agent": "my-app/1.0",
    "x-air-client-source": "my-integration",
  },
});
```

Headers are merged in order of precedence (last wins):

1. SDK defaults (`x-api-key` or `Authorization: Bearer …`, plus `x-air-workspace-id` when configured, and `user-agent: air-api-sdk/<version>`)
2. `defaultHeaders` from the constructor
3. Per-request `headers` on individual API calls

## Resources

### Boards

```ts
// List boards
const page = await air.boards.list({ limit: 10 });

// Filter by name or parent
const filtered = await air.boards.list({ name: "My Board", parentBoardId: "board-id" });

// Boards added to a showcase. Cannot be combined with parentBoardId,
// libraryId, or inGeneralLibrary. Boards on the showcase's sub-pages
// are not returned.
const showcaseBoards = await air.boards.list({ showcaseId: "showcase-id" });

// CRUD
const board = await air.boards.create({ title: "New Board", description: "Optional" });
const fetched = await air.boards.get(board.id);
await air.boards.update(board.id, { title: "Renamed" });
await air.boards.delete(board.id);

// Sub-boards
const child = await air.boards.create({ title: "Child", parentBoardId: board.id });

// Board assets
await air.boards.addAssets(board.id, { assetIds: ["asset-id-1", "asset-id-2"] });
await air.boards.removeAsset(board.id, "asset-id-1");

// Board custom fields
await air.boards.setCustomField(board.id, "custom-field-id", { value: "hello" });
await air.boards.setCustomField(board.id, "custom-field-id", { value: null }); // clear

// Share links. A board has zero or one. `url` is the public share link.
// Disabled links are included (`active: false`). The password is never returned.
// A 409 whose type is not NO_MORE_CREDITS means a link already exists,
// including a disabled one. type NO_MORE_CREDITS is OutOfCreditsError.
const { data: boardShareLinks } = await air.boards.listShareLinks(board.id);

// Omitted settings follow the workspace Share Link Defaults. A parent board
// can pass a password down, so `hasPassword` can be true without sending one.
// `password` is write only. `null` clears `password` and `expiresAt`.
// `expiresAt` must be an ISO 8601 date-time in the future.
// `comments: "allowed"` lets anyone with the link post comments.
// `customFields: "editable"` lets them change custom field values.
// Turning password, expiration, require-account, comments, or custom fields
// on needs the workspace shareLinks add-on. Otherwise the API returns 422
// ADDON_DISABLED and applies nothing. Raising comments from `read_only` to
// `allowed`, or custom fields from `read_only` to `editable`, also counts
// as turning it on, so a link that already shows them can still get that
// 422. `extra.settings` uses `expiration` for `expiresAt`. Re-sending a
// value the link already has, or turning one off, is accepted.
const boardShareLink = await air.boards.createShareLink(board.id, {
  allowDownload: false,
  password: "a-secret",
  expiresAt: "2027-01-01T00:00:00.000Z",
  requireAccount: true,
  comments: "read_only",
  customFields: "hidden",
});
await air.boards.updateShareLink(board.id, boardShareLink.id, { active: false });
await air.boards.updateShareLink(board.id, boardShareLink.id, {
  password: null,
  expiresAt: null,
});

// Content collection forms. A board has zero or one. Creating the form
// does not create its share link. A second form is 409 FORM_ALREADY_EXISTS.
// A 409 with type NO_MORE_CREDITS is OutOfCreditsError, not that conflict.
// `description` is omitted when it is null, and `null` clears it.
// `type: "customField"` requires `customFieldId`. Sending `fields` replaces
// the set. Omitting `fields` on create applies the workspace default, and
// `fields: []` stores none. Omitting `fields` on update leaves them.
const form = await air.boards.createForm(board.id, {
  title: "Spring deliveries",
  description: "Upload finals by Friday.",
  fields: [
    { type: "title", required: true },
    { type: "customField", customFieldId: "custom-field-id", required: true },
  ],
});
await air.boards.updateForm(board.id, form.id, { autoSubmit: true });
const { data: forms } = await air.boards.listForms(board.id);

// The form's share link is the same shape as a board share link, including
// `expiresAt: null` when the link does not expire. `url` uses `/d/<id>`.
// List and create stay on the collection. Update and delete take the id
// those calls return. A disabled link still counts as existing, so a second
// create is 409, unless the type is NO_MORE_CREDITS (OutOfCreditsError).
// Delete removes the link. `active: false` disables it.
// `allowDownload`, `comments`, and `customFields` come from the Content
// Collection role. Sending them does not change that role. Password,
// expiration, and requireAccount are stored on every plan.
const formShareLink = await air.boards.createFormShareLink(board.id, form.id);
// formShareLink.expiresAt is null when the link does not expire
await air.boards.updateFormShareLink(board.id, form.id, formShareLink.id, { active: false });
await air.boards.deleteFormShareLink(board.id, form.id, formShareLink.id);

// Guest management
const guest = await air.boards.addGuest(board.id, {
  email: "guest@example.com",
  roleId: "role-id",
});
const guests = await air.boards.listGuests(board.id);
const filtered = await air.boards.listGuests(board.id, { email: "guest@example.com" });
await air.boards.updateGuest(board.id, guest.id, { roleId: "new-role-id" });
await air.boards.removeGuest(board.id, guest.id);
```

### Showcases

```ts
// A showcase is a collection with one share link. Create makes both, and
// the result includes the link. It does not take items; add them after.
// List returns the showcases you can see: every showcase when your role
// can view them all, otherwise only the ones you own. Showcases without a
// share link are left out; read one by id and `shareLink` is null.
// Sub-pages are not listed, and a sub-page id is not found. A showcase
// that has sub-pages comes back with only its top-level items.
// `limit` defaults to 12 and values above 200 are treated as 200.
const page = await air.showcases.list({
  search: "campaign",
  status: "active", // "active" | "inactive" | "expired"
  limit: 12,
});

const showcase = await air.showcases.create({
  name: "Fall campaign",
  description: "Selects for the retail team",
  // Omitted share link settings follow the workspace Share Link Defaults.
  // The same paid settings as a board link apply, including the 422 when
  // the plan does not include a setting the request turns on.
  shareLink: { allowDownload: false, comments: "read_only" },
});

// Adding an item that is already in the showcase succeeds. An unknown,
// trashed, or other-workspace id is not found. An item you cannot view is
// forbidden. The showcase itself follows the same rule.
await air.showcases.addAssets(showcase.id, { assetIds: ["asset-id-1", "asset-id-2"] });
await air.showcases.addBoards(showcase.id, { boardIds: ["board-id-1"] });

// Removing an item that is not in the showcase succeeds. The item is not deleted.
await air.showcases.removeAsset(showcase.id, "asset-id-1");
await air.showcases.removeBoard(showcase.id, "board-id-1");

// List the items. On assets, includeNestedAssets also returns assets inside
// the boards on the showcase. showcaseId cannot be combined with
// parentBoardId or semantic search. On boards it cannot be combined with
// parentBoardId, libraryId, or inGeneralLibrary.
const assets = await air.assets.list({
  showcaseId: showcase.id,
  includeNestedAssets: true,
});
const boards = await air.boards.list({ showcaseId: showcase.id });

const fetched = await air.showcases.get(showcase.id);
await air.showcases.update(showcase.id, {
  name: "Fall campaign, final selects",
  description: null, // clear
});

// `password` is write only. `null` clears `password` and `expiresAt`.
if (showcase.shareLink) {
  await air.showcases.updateShareLink(showcase.id, showcase.shareLink.id, { active: false });
  await air.showcases.updateShareLink(showcase.id, showcase.shareLink.id, {
    password: null,
    expiresAt: null,
  });
}
```

### Assets

```ts
// List assets (supports filtering by board, showcase, tags, custom fields, search, date range)
const page = await air.assets.list({ parentBoardId: "board-id", limit: 20 });
// Assets added to a showcase. With includeNestedAssets, also returns assets
// inside the boards on the showcase. Cannot be combined with parentBoardId
// or semantic search. Items on the showcase's sub-pages are not returned.
const showcaseAssets = await air.assets.list({ showcaseId: "showcase-id" });
const searched = await air.assets.list({ search: "logo" });
const semantic = await air.assets.list({ search: "sunset over water", semantic: true });

// Custom field filters. Repeats of one field are OR for select and `text`.
// Different fields are AND. A plain-text field takes one of `text`,
// `textPrefix`, or `textNot`. A date field takes one `dateGte` and one
// `dateLte`. `semantic: true` rejects `customField`. `boards.list` still
// accepts only `fieldId:valueId` strings.
const selected = await air.assets.list({
  customField: { id: "field-id", valueId: "value-id" },
});
const titled = await air.assets.list({
  customField: [
    { id: "title-field-id", operator: "text", value: "Launch film" },
    { id: "title-field-id", operator: "text", value: "Teaser" },
    { id: "notes-field-id", operator: "textNot", value: "archive" },
  ],
});
const prefixed = await air.assets.list({
  customField: { id: "title-field-id", operator: "textPrefix", value: "Launch" },
});
// A calendar date is that UTC day. A date picked in the app is stored as the
// viewer's local midnight converted to UTC, so pass an ISO-8601 instant to
// match the day shown in the app. `+` in an offset is encoded for you.
const due = await air.assets.list({
  customField: [
    { id: "due-field-id", operator: "dateGte", value: "2026-06-01" },
    { id: "due-field-id", operator: "dateLte", value: "2026-06-30T16:00:00.000Z" },
  ],
});

// Get and delete
const asset = await air.assets.get("asset-id");
await air.assets.delete("asset-id");

// Custom fields on assets
await air.assets.setCustomField("asset-id", "cf-id", { value: "text value" });
await air.assets.setCustomField("asset-id", "cf-id", { values: [{ id: "value-id" }] }); // select fields

// List boards an asset belongs to
const boards = await air.assets.listBoards("asset-id");

// CDN links
const { data: cdnLinks } = await air.assets.listCdnLinks("asset-id");

const evergreenLink = await air.assets.createCdnLink("asset-id", {
  followsDefaultVersion: true,
});

const versionPinnedLink = await air.assets.createCdnLink("asset-id", {
  versionId: "version-id",
});

await air.assets.updateCdnLink("asset-id", evergreenLink.id, { active: false });
await air.assets.updateCdnLink("asset-id", evergreenLink.id, { active: true });

// If create returns a 409 whose type is not NO_MORE_CREDITS, list existing
// CDN links to recover the URL. type NO_MORE_CREDITS is OutOfCreditsError.
const existingLink = cdnLinks.find((link) => link.followsDefaultVersion);

// Share links. `url` is the public share link, separate from CDN links.
// An asset can have one link that follows the current version and one per pinned version.
// Disabled links are included (`active: false`). The password is never returned.
const shareLinks = await air.assets.listShareLinks("asset-id", { limit: 12 });
// If create returns a 409 whose type is not NO_MORE_CREDITS, that link
// already exists (including a disabled one). Use the listed link, then
// update it. type NO_MORE_CREDITS is OutOfCreditsError.
const current = shareLinks.data.find((link) => link.followsDefaultVersion);

// Exactly one of `followsDefaultVersion: true` or `versionId`. A pinned link
// follows the file, not the version number. `allowDownload` is single-file
// download only. Omitted settings follow the workspace Share Link Defaults.
// Create and update accept the same paid settings as board share links.
const currentShareLink = await air.assets.createShareLink("asset-id", {
  followsDefaultVersion: true,
  showAllVersions: true,
  password: "a-secret",
  comments: "read_only",
});

const pinnedShareLink = await air.assets.createShareLink("asset-id", {
  versionId: "version-id",
  allowDownload: false,
});

await air.assets.updateShareLink("asset-id", pinnedShareLink.id, { showAllVersions: true });
await air.assets.updateShareLink("asset-id", currentShareLink.id, { active: false });
```

### Asset versions

```ts
const { data: versions } = await air.assets.listVersions("asset-id");
const version = await air.assets.getVersion("asset-id", "version-id");
await air.assets.updateVersion("asset-id", "version-id", { title: "New title" });

// Download URL
const { url } = await air.assets.getVersionDownloadUrl("asset-id", "version-id");

// Version tags
await air.assets.addVersionTag("asset-id", "version-id", { id: "tag-id" });
await air.assets.removeVersionTag("asset-id", "version-id", "tag-id");
```

### Tags

```ts
const page = await air.tags.list();
const tag = await air.tags.create({ name: "My Tag" });
const fetched = await air.tags.get(tag.id);
await air.tags.update(tag.id, { name: "Renamed Tag" });
await air.tags.delete(tag.id);
```

### Custom fields

```ts
// List and CRUD
const page = await air.customFields.list();
const cf = await air.customFields.create({
  name: "Status",
  type: "single-select", // 'single-select' | 'multi-select' | 'plain-text' | 'date'
  values: [{ name: "Active" }, { name: "Archived" }],
});
await air.customFields.update(cf.id, { name: "Project Status" });
await air.customFields.delete(cf.id);

// Manage select field values
const value = await air.customFields.createValue(cf.id, { name: "In Review" });
await air.customFields.updateValue(cf.id, value.id, { name: "Under Review" });
await air.customFields.deleteValue(cf.id, value.id);
```

### Roles

```ts
const roles = await air.roles.list({ type: "guest" });
// Returns: [{ id, name, description, billable, type }]
```

### Discussions

Reads require `comments.read`. Writes require `comments.write`.

```ts
// One of assetId or boardId. They cannot be combined.
// Pages don't overlap. With the default lastCommentedAt sort, a reply between
// pages can move a discussion, so it may repeat or be skipped. For a stable
// walk, use sortBy: "createdAt" and sortDirection: "asc".
const page = await air.discussions.list({
  assetId: "asset-id",
  sortBy: "createdAt",
  sortDirection: "asc",
});

const discussion = await air.discussions.get(page.data[0].id);

// discussion.comments holds the first 10 comments. Its cursor is accepted here.
const comments = await air.discussions.listComments(discussion.id, {
  cursor: discussion.comments.pagination.cursor,
});

// assetVersionId is required. There is no board on create.
// Mention someone with {{mention:N}} and mentions[N].accountId.
// That accountId is members.list id, and mentions[].id on the response.
const created = await air.discussions.create({
  assetId: "asset-id",
  assetVersionId: "version-id",
  body: "Please review {{mention:0}}",
  mentions: [{ accountId: "account-id" }],
});

const reply = await air.discussions.createComment(created.id, { body: "Looks good" });

// Resolve, edit, and delete return an empty body.
await air.discussions.update(created.id, { resolved: true });
// Omitting mentions (or sending null) when the comment has them is a 409
// whose type is not NO_MORE_CREDITS. type NO_MORE_CREDITS is OutOfCreditsError.
// [] removes them.
await air.discussions.updateComment(created.id, reply.id, {
  body: "Updated",
  mentions: [],
});
await air.discussions.deleteComment(created.id, reply.id);
```

`boardId` on a discussion is present only when the stored board is active and the caller can view it. In a workspace that does not scope comments to boards, `boardId` on the list returns discussions on assets currently on that board, including ones started on another board. Comment `body` is user-generated. `updatedAt` equals `createdAt` until the comment is edited. Deleting the last comment deletes the discussion.

### Members

Requires `members.read`. `workspace.read` does not grant it. Any workspace member can list every type. Board guests and library-only members cannot.

```ts
const members = await air.members.list({ type: "member", search: "ada", limit: 50 });

// email without type searches member, guest, and libraryMember.
// An unknown email is an empty list.
const byEmail = await air.members.list({ email: "ada@example.com" });
```

`id` is the account id used as `mentions[].accountId` when writing a comment. `firstJoinedAt` is the first time that person joined. It is the stored Postgres timestamp text (`2024-03-01 12:00:00.123456+00`), not ISO 8601, with up to 6 fraction digits and a UTC offset, so don't parse a fixed width. Sort is fixed: `firstJoinedAt` ascending, then `id`. `email` and `search` cannot be combined. The cursor must be sent with the same filters.

### Uploads

```ts
// High-level upload — from file path
const result = await air.uploads.uploadFile(
  { filePath: "./photo.png" },
  { parentBoardId: "board-id" },
);
console.log(result.assetId, result.versionId);

// From buffer
const result = await air.uploads.uploadFile(
  { buffer: myBuffer, fileName: "photo", ext: "png", mime: "image/png" },
  { parentBoardId: "board-id" },
);

// With progress tracking
await air.uploads.uploadFile(
  { filePath: "./video.mp4" },
  {
    parentBoardId: "board-id",
    onProgress: ({ percentage, uploadedBytes, totalBytes }) => {
      console.log(`${percentage}% (${uploadedBytes}/${totalBytes})`);
    },
  },
);

// With tags and custom fields
await air.uploads.uploadFile(
  { filePath: "./doc.pdf" },
  {
    parentBoardId: "board-id",
    tags: [{ id: "tag-id" }],
    customFields: [{ id: "cf-id", value: "some value" }],
  },
);
```

Files over 5 GB are automatically uploaded using multipart upload.

For low-level control, use `air.uploads.create()` directly to get a presigned URL.

### Imports

```ts
// Import from URL
const imp = await air.imports.create({
  sourceUrl: "https://example.com/image.png",
  parentBoardId: "board-id",
  title: "Imported Image",
});
console.log(imp.id, imp.assetId);

// Check import status
const status = await air.imports.getStatus(imp.id);
console.log(status.status); // 'pending' | 'inProgress' | 'succeeded' | 'failed'
```

### Workspaces

Discovery endpoint that lists the workspaces the authenticated principal can access. **Requires OAuth bearer auth** — API keys are bound to a single workspace and so cannot be used here. The `x-air-workspace-id` header must not be sent for this call, which is why the client supports being constructed without a `workspaceId` when using `accessToken`.

```ts
const air = new AirApi({ accessToken: "..." });
const workspaces = await air.workspaces.list();
// [{ id, name }, ...]
```

Requires the `workspace.read` OAuth scope.

## OAuth helpers

The SDK exposes helpers for the authorization_code + PKCE flow so consumers don't need a separate library. They return `{ accessToken, tokenType, expiresIn, scope?, refreshToken? }` suitable for passing into `new AirApi({ accessToken })`.

### Authorization code + PKCE (user-facing)

The Air Public API uses authorization_code + PKCE for both user-facing tools (CLIs, desktop apps) and confidential server integrations. The three pieces compose:

```ts
import {
  generatePKCEChallenge,
  buildAuthorizationUrl,
  exchangeAuthorizationCode,
} from "@air/api-sdk";

// 1. Generate the PKCE pair and keep the verifier around.
const { codeVerifier, codeChallenge } = generatePKCEChallenge();
const state = crypto.randomBytes(16).toString("hex");

// 2. Send the user to Air's consent URL (NOT directly to the authorization
//    server — the Air consent flow records the per-account scope grant and
//    then completes the OAuth handoff).
const url = buildAuthorizationUrl({
  authorizeUrl: "https://app.air.inc/oauth/consent",
  clientId: "...",
  redirectUri: "https://example.com/oauth/air/callback",
  codeChallenge,
  state,
  scopes: ["assets.read", "boards.read"], // bare names; Air adds the prefix
});

// 3. After the redirect arrives at your callback URL, exchange the code:
const { accessToken } = await exchangeAuthorizationCode({
  tokenUrl: "https://auth.air.inc/oauth2/token",
  clientId: "...",
  clientSecret: "...", // omit for public clients
  code, // from the callback query string
  codeVerifier,
  redirectUri: "https://example.com/oauth/air/callback",
});
```

Scope handling differs by entry point: Air's `/oauth/consent` page expects bare names (`assets.read`) and applies the resource-server prefix itself; the authorization server's `/oauth2/authorize` (and `/oauth2/token`) expect the fully-qualified form (`public-api/assets.read`).

### Client authentication

For confidential clients (those with a `clientSecret`), `exchangeAuthorizationCode` accepts a `clientAuthMethod` option:

| Value               | Behavior                                                                                                                |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `"basic"` (default) | Sends `Authorization: Basic base64(client_id:client_secret)`. Preferred per RFC 6749 §2.3.1.                            |
| `"body"`            | Sends `client_id` and `client_secret` in the form body. Use this when an upstream proxy strips `Authorization` headers. |

Public clients (no `clientSecret`) always send `client_id` in the body and never set an `Authorization` header.

```ts
await exchangeAuthorizationCode({
  tokenUrl: "https://auth.air.inc/oauth2/token",
  clientId: "...",
  clientSecret: "...",
  code,
  codeVerifier,
  redirectUri: "https://example.com/oauth/air/callback",
  clientAuthMethod: "body", // override the default
});
```

Errors from these helpers surface as the standard `APIError` subclasses (`AuthenticationError`, `BadRequestError`, etc.) and `ConnectionError` on network failures.

## Pagination

List methods return a `PagePromise` that supports two patterns:

### Auto-pagination

```ts
for await (const asset of air.assets.list({ limit: 50 })) {
  console.log(asset.id);
  // automatically fetches subsequent pages
}
```

### Manual pagination

```ts
const page = await air.assets.list({ limit: 50 });
console.log(page.data); // current page items
console.log(page.total); // total count (when available)
console.log(page.pagination); // { hasMore: boolean, cursor: string | null }

if (page.hasNextPage()) {
  const next = await page.getNextPage();
}
```

## Error handling

All API errors extend `APIError` with `status`, `body`, and `headers` properties. Specific error classes are thrown based on HTTP status:

| Status                             | Error class           |
| ---------------------------------- | --------------------- |
| 400                                | `BadRequestError`     |
| 401                                | `AuthenticationError` |
| 403                                | `PermissionError`     |
| 404                                | `NotFoundError`       |
| 409 with `type: "NO_MORE_CREDITS"` | `OutOfCreditsError`   |
| 429                                | `RateLimitError`      |
| 500+                               | `InternalServerError` |

A 409 with any other `type` stays `APIError`. That includes a link or form that already exists. `OutOfCreditsError` is the workspace credit cap: `message` is `"Workspace credits are exhausted"`. Credit-charging writes throw it, including uploads and imports. Their return type is `CreditChargingCall<T>`.

Network failures throw `ConnectionError`, and timeouts throw `TimeoutError`.

```ts
import { NotFoundError, OutOfCreditsError, RateLimitError, APIError } from "@air/api-sdk";

try {
  await air.boards.create({ title: "New Board" });
} catch (err) {
  if (err instanceof OutOfCreditsError) {
    console.log(err.type, err.message);
  } else if (err instanceof NotFoundError) {
    console.log("Not found");
  } else if (err instanceof RateLimitError) {
    console.log(`Rate limited, retry after ${err.retryAfter}s`);
  } else if (err instanceof APIError) {
    console.log(err.status, err.message);
  }
}
```

Retryable errors (408, 429, 500, 502, 503, 504) are automatically retried with exponential backoff up to `maxRetries` times.

### Invalid request paths

A request whose path would reach another route throws `InvalidRequestPathError` before anything is sent: an empty or missing id, or an id that is `.` or `..`. It does not extend `APIError` and is never retried. When you call `request` with your own path, build it with `encodePath` so each id stays one segment, even one that contains `/`, `?` or `#`:

```ts
import { encodePath } from "@air/api-sdk";

await air.request({ method: "GET", path: encodePath`/assets/${assetId}` });
```

## Development

### Prerequisites

- Node.js >= 18 (or Bun, or any npm-compatible package manager)

### Setup

```bash
npm install
# or: yarn install / bun install
```

### Build

```bash
npm run build
# or: yarn build / bun run build
```

### Tests

Unit tests:

```bash
npm test
# or: yarn test / bun run test
```

End-to-end tests (requires real API credentials in `.env.test`):

```bash
cp .env.example .env.test
# fill in credentials, then:
npm run test:e2e
```

The suite can run against either auth mode, selected via `AIR_E2E_AUTH_MODE`:

| Mode               | Required env vars                                   | What it exercises                                                                                  |
| ------------------ | --------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| `apikey` (default) | `AIR_API_KEY`, `AIR_WORKSPACE_ID`                   | All existing resources via `x-api-key`. `tests/e2e/workspaces.test.ts` is skipped.                 |
| `oauth`            | `AIR_WORKSPACE_ID`, plus a cached token (see below) | Same resources via `Authorization: Bearer …`, **plus** the discovery test in `workspaces.test.ts`. |

CI typically runs both passes to catch divergence between the two auth paths.

#### Acquiring a token for `oauth` mode

`tests/e2e/helpers/global-setup.ts` reads a pre-acquired token from `.oauth-token-cache.json` (gitignored). Run the helper script to populate that file via the authorization_code + PKCE flow:

```bash
npm run e2e:get-token
```

The script reads OAuth config from `.env.test`:

| Env var                   | Required                  | Notes                                                                                                                                                       |
| ------------------------- | ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `AIR_OAUTH_CLIENT_ID`     | yes                       | OAuth client ID provisioned by Air                                                                                                                          |
| `AIR_OAUTH_CLIENT_SECRET` | yes (confidential client) | OAuth client secret                                                                                                                                         |
| `AIR_OAUTH_TOKEN_URL`     | yes                       | e.g. `https://auth.air.inc/oauth2/token` (use your environment's value)                                                                                     |
| `AIR_OAUTH_AUTHORIZE_URL` | yes                       | Air's consent URL, e.g. `https://app.air.inc/oauth/consent` — **not** the authorization server's `/authorize` (see [OAuth helpers](#oauth-helpers) for why) |
| `AIR_OAUTH_REDIRECT_URI`  | no                        | Defaults to `http://localhost:3000/oauth/callback`; must be registered for the OAuth client                                                                 |
| `AIR_OAUTH_SCOPES`        | no                        | Space- or newline-separated bare scope names; defaults to the full set the SDK exercises                                                                    |

The script binds a local HTTP server to the redirect_uri's port, prints the URL to open in a browser, and writes the resulting token (and expiry) to `.oauth-token-cache.json`. If the port is already in use the script fails fast with instructions for finding and killing the offending process; it does not silently fall back to a different port because the OAuth client would reject the resulting redirect_uri. Tokens typically expire after ~60 minutes — re-run the script when expired.

### Type checking

```bash
npm run typecheck
```

### Packages

| Package         | Description                                  |
| --------------- | -------------------------------------------- |
| `@air/api-core` | HTTP client, pagination, errors, retry logic |
| `@air/api-rest` | Resource classes and types                   |
| `@air/api-sdk`  | Unified entry point (re-exports core + rest) |

## Releasing

This project uses [Changesets](https://github.com/changesets/changesets) to manage versioning and publishing.

### 1. Add a changeset

When you make a change that should be published, add a changeset describing it:

```bash
npm run changeset:add
```

This launches an interactive prompt where you select the affected packages and bump type (`patch`, `minor`, or `major`), then write a short summary. It creates a markdown file in `.changeset/` — commit this with your PR.

### 2. Merge to main

When your PR (with the changeset file) merges to `main`, the CI workflow automatically creates or updates a **"chore: version packages"** PR that bumps versions and updates changelogs.

### 3. Publish

Merge the "chore: version packages" PR. CI will publish the new versions to npm and create GitHub releases.

### Scripts

| Script                  | Description                                                           |
| ----------------------- | --------------------------------------------------------------------- |
| `npm run changeset:add` | Add a new changeset (interactive)                                     |
| `npm run version`       | Apply changesets — bump versions and update changelogs (CI does this) |
| `npm run release`       | Publish packages to npm (CI does this)                                |

## Requirements

- Node.js >= 18
- TypeScript >= 5.7 (if using TypeScript)
