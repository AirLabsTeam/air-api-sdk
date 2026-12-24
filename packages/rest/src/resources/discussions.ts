import { encodePath, type AirBase, type PagePromise, type QueryParam } from "@air/api-core";
import type { CreditChargingCall } from "../credit-charging-call";
import type {
  Discussion,
  DiscussionComment,
  DiscussionCommentCreateParams,
  DiscussionCommentListParams,
  DiscussionCommentUpdateParams,
  DiscussionCreateParams,
  DiscussionListParams,
  DiscussionUpdateParams,
} from "../types/discussions";

export class Discussions {
  constructor(private client: AirBase) {}

  /**
   * List discussions on an asset or on the assets currently in a board.
   * Exactly one of `assetId` or `boardId` is required.
   *
   * Pages don't overlap. With the default `lastCommentedAt` sort, a reply
   * between pages can move a discussion, so it may repeat or be skipped. For
   * a stable walk, use `sortBy: "createdAt"` and `sortDirection: "asc"`.
   */
  list(params: DiscussionListParams): PagePromise<Discussion> {
    const query: Record<string, QueryParam> = {
      assetId: params.assetId,
      assetVersionId: params.assetVersionId,
      boardId: params.boardId,
      resolved: params.resolved,
      sortBy: params.sortBy,
      sortDirection: params.sortDirection,
      limit: params.limit,
      cursor: params.cursor,
    };

    return this.client.requestCursorPage<Discussion>(
      { method: "GET", path: "/discussions", query },
      query,
    );
  }

  /** Get one discussion, including its first 10 comments. A discussion you cannot view is 404. */
  async get(discussionId: string): Promise<Discussion> {
    return this.client.request<Discussion>({
      method: "GET",
      path: encodePath`/discussions/${discussionId}`,
    });
  }

  /**
   * List every comment on a discussion, oldest first.
   * `discussion.comments.pagination.cursor` is accepted as `cursor`.
   */
  listComments(
    discussionId: string,
    params: DiscussionCommentListParams = {},
  ): PagePromise<DiscussionComment> {
    const query: Record<string, QueryParam> = {
      limit: params.limit,
      cursor: params.cursor,
    };

    return this.client.requestCursorPage<DiscussionComment>(
      { method: "GET", path: encodePath`/discussions/${discussionId}/comments`, query },
      query,
    );
  }

  /**
   * Start a discussion on an asset version. `assetVersionId` is required.
   * Mention someone with `{{mention:N}}` and a `mentions` entry at that index.
   * On a document or PDF, every annotation needs a `pageNumber`.
   *
   * The body has no board. In a workspace that scopes comments to boards, a
   * discussion with no board needs `asset.canManageDiscussions` at the
   * workspace level, so a board guest gets 403 even when they can comment in
   * their board. A timeout can create a duplicate: list before retrying.
   * @throws {import("@air/api-core").OutOfCreditsError} when the workspace is out of credits (409, type `NO_MORE_CREDITS`, message "Workspace credits are exhausted")
   */
  async create(params: DiscussionCreateParams): CreditChargingCall<Discussion> {
    return this.client.request<Discussion>({
      method: "POST",
      path: "/discussions",
      body: params,
    });
  }

  /**
   * Add a comment. The body and mention rules match `create`.
   * @throws {import("@air/api-core").OutOfCreditsError} when the workspace is out of credits (409, type `NO_MORE_CREDITS`, message "Workspace credits are exhausted")
   */
  async createComment(
    discussionId: string,
    params: DiscussionCommentCreateParams,
  ): CreditChargingCall<DiscussionComment> {
    return this.client.request<DiscussionComment>({
      method: "POST",
      path: encodePath`/discussions/${discussionId}/comments`,
      body: params,
    });
  }

  /**
   * Resolve or reopen a discussion. The response is empty, including when the
   * discussion was already in the requested state.
   * @throws {import("@air/api-core").OutOfCreditsError} when the workspace is out of credits (409, type `NO_MORE_CREDITS`, message "Workspace credits are exhausted")
   */
  async update(discussionId: string, params: DiscussionUpdateParams): CreditChargingCall<void> {
    return this.client.request<void>({
      method: "PATCH",
      path: encodePath`/discussions/${discussionId}`,
      body: params,
    });
  }

  /**
   * Replace a comment's text and mentions. Only the author can edit.
   * The response is empty, and the edit notifies no one. An edit that leaves
   * the text and mentions as they are changes nothing and keeps `updatedAt`.
   * Omitting `mentions`, or sending `null`, when the comment has them is a 409
   * whose `type` is not `NO_MORE_CREDITS`. `[]` removes them.
   * @throws {import("@air/api-core").OutOfCreditsError} when the workspace is out of credits (409, type `NO_MORE_CREDITS`, message "Workspace credits are exhausted")
   */
  async updateComment(
    discussionId: string,
    commentId: string,
    params: DiscussionCommentUpdateParams,
  ): CreditChargingCall<void> {
    return this.client.request<void>({
      method: "PATCH",
      path: encodePath`/discussions/${discussionId}/comments/${commentId}`,
      body: params,
    });
  }

  /**
   * Delete a comment. Only the author can delete. The response is empty.
   * Deleting the last comment deletes the discussion.
   * @throws {import("@air/api-core").OutOfCreditsError} when the workspace is out of credits (409, type `NO_MORE_CREDITS`, message "Workspace credits are exhausted")
   */
  async deleteComment(discussionId: string, commentId: string): CreditChargingCall<void> {
    return this.client.request<void>({
      method: "DELETE",
      path: encodePath`/discussions/${discussionId}/comments/${commentId}`,
    });
  }
}
