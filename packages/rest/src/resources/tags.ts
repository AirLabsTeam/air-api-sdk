import { encodePath, type AirBase, type PagePromise, type QueryParam } from "@air/api-core";
import type { CreditChargingCall } from "../credit-charging-call";
import type { Tag, TagCreateParams, TagListParams, TagUpdateParams } from "../types/tags";

export class Tags {
  constructor(private client: AirBase) {}

  list(params: TagListParams = {}): PagePromise<Tag> {
    return this.client.requestCursorPage<Tag>(
      {
        method: "GET",
        path: "/tags",
        query: params as Record<string, QueryParam>,
      },
      params as Record<string, QueryParam>,
    );
  }

  async get(tagId: string): Promise<Tag> {
    return this.client.request<Tag>({
      method: "GET",
      path: encodePath`/tags/${tagId}`,
    });
  }

  /** @throws {import("@air/api-core").OutOfCreditsError} when the workspace is out of credits (409, type `NO_MORE_CREDITS`, message "Workspace credits are exhausted") */
  async create(params: TagCreateParams): CreditChargingCall<Tag> {
    return this.client.request<Tag>({
      method: "POST",
      path: "/tags",
      body: params,
    });
  }

  async update(tagId: string, params: TagUpdateParams): Promise<void> {
    return this.client.request<void>({
      method: "PATCH",
      path: encodePath`/tags/${tagId}`,
      body: params,
    });
  }

  async delete(tagId: string): Promise<void> {
    return this.client.request<void>({
      method: "DELETE",
      path: encodePath`/tags/${tagId}`,
    });
  }
}
