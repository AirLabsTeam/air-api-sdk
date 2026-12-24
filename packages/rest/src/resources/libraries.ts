import { encodePath, type AirBase, type PagePromise, type QueryParam } from "@air/api-core";
import type { CreditChargingCall } from "../credit-charging-call";
import type {
  Library,
  LibraryCreateParams,
  LibraryListParams,
  LibraryUpdateParams,
} from "../types/libraries";

export class Libraries {
  constructor(private client: AirBase) {}

  list(params: LibraryListParams = {}): PagePromise<Library> {
    const query: Record<string, QueryParam> = {
      limit: params.limit,
      cursor: params.cursor,
      search: params.search,
    };

    return this.client.requestCursorPage<Library>(
      { method: "GET", path: "/libraries", query },
      query,
    );
  }

  async get(libraryId: string): Promise<Library> {
    return this.client.request<Library>({
      method: "GET",
      path: encodePath`/libraries/${libraryId}`,
    });
  }

  /** @throws {import("@air/api-core").OutOfCreditsError} when the workspace is out of credits (409, type `NO_MORE_CREDITS`, message "Workspace credits are exhausted") */
  async create(params: LibraryCreateParams): CreditChargingCall<Library> {
    return this.client.request<Library>({
      method: "POST",
      path: "/libraries",
      body: params,
    });
  }

  /** @throws {import("@air/api-core").OutOfCreditsError} when the workspace is out of credits (409, type `NO_MORE_CREDITS`, message "Workspace credits are exhausted") */
  async update(libraryId: string, params: LibraryUpdateParams): CreditChargingCall<void> {
    return this.client.request<void>({
      method: "PATCH",
      path: encodePath`/libraries/${libraryId}`,
      body: params,
    });
  }

  async delete(libraryId: string): Promise<void> {
    return this.client.request<void>({
      method: "DELETE",
      path: encodePath`/libraries/${libraryId}`,
    });
  }
}
