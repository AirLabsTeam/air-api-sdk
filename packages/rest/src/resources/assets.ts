import { encodePath, type AirBase, type PagePromise, type QueryParam } from "@air/api-core";
import type { CreditChargingCall } from "../credit-charging-call";
import type { Board } from "../types/boards";
import type {
  AddVersionTagParams,
  Asset,
  AssetBoardListParams,
  AssetCdnLinkCreateParams,
  AssetCdnLinkListResponse,
  AssetCdnLinkUpdateParams,
  AssetListParams,
  AssetVersion,
  AssetVersionDownloadUrl,
  AssetVersionListResponse,
  AssetVersionUpdateParams,
  CdnLink,
  SetCustomFieldParams,
} from "../types/assets";
import type {
  AssetShareLink,
  AssetShareLinkCreateParams,
  AssetShareLinkListParams,
  AssetShareLinkUpdateParams,
} from "../types/share-links";
import { serializeAssetCustomFieldFilter } from "./serialize-asset-custom-field-filter";

export class Assets {
  constructor(private client: AirBase) {}

  list(params: AssetListParams = {}): PagePromise<Asset> {
    const query: Record<string, QueryParam> = {
      limit: params.limit,
      cursor: params.cursor,
      parentBoardId: params.parentBoardId,
      showcaseId: params.showcaseId,
      search: params.search,
    };

    if (params.includeNestedAssets !== undefined) {
      query.includeNestedAssets = params.includeNestedAssets;
    }

    if (params.semantic !== undefined) {
      query.semantic = params.semantic;
    }

    if (params.tag) {
      query.tag = params.tag;
    }

    if (params.customField) {
      query.customField = Array.isArray(params.customField)
        ? params.customField.map(serializeAssetCustomFieldFilter)
        : serializeAssetCustomFieldFilter(params.customField);
    }

    if (params["createdAt[gte]"]) {
      query["createdAt[gte]"] = params["createdAt[gte]"];
    }

    if (params["createdAt[lte]"]) {
      query["createdAt[lte]"] = params["createdAt[lte]"];
    }

    return this.client.requestCursorPage<Asset>({ method: "GET", path: "/assets", query }, query);
  }

  async get(assetId: string): Promise<Asset> {
    return this.client.request<Asset>({
      method: "GET",
      path: encodePath`/assets/${assetId}`,
    });
  }

  async delete(assetId: string): Promise<void> {
    return this.client.request<void>({
      method: "DELETE",
      path: encodePath`/assets/${assetId}`,
    });
  }

  async listCdnLinks(assetId: string): Promise<AssetCdnLinkListResponse> {
    return this.client.request<AssetCdnLinkListResponse>({
      method: "GET",
      path: encodePath`/assets/${assetId}/cdnLinks`,
    });
  }

  /**
   * A 409 with any other `type` means the link already exists.
   * @throws {import("@air/api-core").OutOfCreditsError} when the workspace is out of credits (409, type `NO_MORE_CREDITS`, message "Workspace credits are exhausted")
   */
  async createCdnLink(
    assetId: string,
    params: AssetCdnLinkCreateParams,
  ): CreditChargingCall<CdnLink> {
    return this.client.request<CdnLink>({
      method: "POST",
      path: encodePath`/assets/${assetId}/cdnLinks`,
      body: params,
    });
  }

  /** @throws {import("@air/api-core").OutOfCreditsError} when the workspace is out of credits (409, type `NO_MORE_CREDITS`, message "Workspace credits are exhausted") */
  async updateCdnLink(
    assetId: string,
    cdnLinkId: string,
    params: AssetCdnLinkUpdateParams,
  ): CreditChargingCall<void> {
    return this.client.request<void>({
      method: "PATCH",
      path: encodePath`/assets/${assetId}/cdnLinks/${cdnLinkId}`,
      body: params,
    });
  }

  /** @throws {import("@air/api-core").OutOfCreditsError} when the workspace is out of credits (409, type `NO_MORE_CREDITS`, message "Workspace credits are exhausted") */
  async setCustomField(
    assetId: string,
    customFieldId: string,
    params: SetCustomFieldParams,
  ): CreditChargingCall<void> {
    return this.client.request<void>({
      method: "PUT",
      path: encodePath`/assets/${assetId}/customfields/${customFieldId}`,
      body: params,
    });
  }

  async listVersions(assetId: string): Promise<AssetVersionListResponse> {
    return this.client.request<AssetVersionListResponse>({
      method: "GET",
      path: encodePath`/assets/${assetId}/versions`,
    });
  }

  async getVersion(assetId: string, versionId: string): Promise<AssetVersion> {
    return this.client.request<AssetVersion>({
      method: "GET",
      path: encodePath`/assets/${assetId}/versions/${versionId}`,
    });
  }

  /** @throws {import("@air/api-core").OutOfCreditsError} when the workspace is out of credits (409, type `NO_MORE_CREDITS`, message "Workspace credits are exhausted") */
  async updateVersion(
    assetId: string,
    versionId: string,
    params: AssetVersionUpdateParams,
  ): CreditChargingCall<void> {
    return this.client.request<void>({
      method: "PATCH",
      path: encodePath`/assets/${assetId}/versions/${versionId}`,
      body: params,
    });
  }

  async getVersionDownloadUrl(
    assetId: string,
    versionId: string,
  ): Promise<AssetVersionDownloadUrl> {
    return this.client.request<AssetVersionDownloadUrl>({
      method: "GET",
      path: encodePath`/assets/${assetId}/versions/${versionId}/download`,
    });
  }

  /** @throws {import("@air/api-core").OutOfCreditsError} when the workspace is out of credits (409, type `NO_MORE_CREDITS`, message "Workspace credits are exhausted") */
  async addVersionTag(
    assetId: string,
    versionId: string,
    params: AddVersionTagParams,
  ): CreditChargingCall<AssetVersion> {
    return this.client.request<AssetVersion>({
      method: "POST",
      path: encodePath`/assets/${assetId}/versions/${versionId}/tags`,
      body: params,
    });
  }

  /** @throws {import("@air/api-core").OutOfCreditsError} when the workspace is out of credits (409, type `NO_MORE_CREDITS`, message "Workspace credits are exhausted") */
  async removeVersionTag(
    assetId: string,
    versionId: string,
    tagId: string,
  ): CreditChargingCall<void> {
    return this.client.request<void>({
      method: "DELETE",
      path: encodePath`/assets/${assetId}/versions/${versionId}/tags/${tagId}`,
    });
  }

  listShareLinks(
    assetId: string,
    params: AssetShareLinkListParams = {},
  ): PagePromise<AssetShareLink> {
    const query: Record<string, QueryParam> = {
      limit: params.limit,
      cursor: params.cursor,
    };

    return this.client.requestCursorPage<AssetShareLink>(
      { method: "GET", path: encodePath`/assets/${assetId}/share-links`, query },
      query,
    );
  }

  /**
   * A 409 with any other `type` means that link already exists, including a disabled one.
   * @throws {import("@air/api-core").OutOfCreditsError} when the workspace is out of credits (409, type `NO_MORE_CREDITS`, message "Workspace credits are exhausted")
   */
  async createShareLink(
    assetId: string,
    params: AssetShareLinkCreateParams,
  ): CreditChargingCall<AssetShareLink> {
    return this.client.request<AssetShareLink>({
      method: "POST",
      path: encodePath`/assets/${assetId}/share-links`,
      body: params,
    });
  }

  /** @throws {import("@air/api-core").OutOfCreditsError} when the workspace is out of credits (409, type `NO_MORE_CREDITS`, message "Workspace credits are exhausted") */
  async updateShareLink(
    assetId: string,
    shareLinkId: string,
    params: AssetShareLinkUpdateParams,
  ): CreditChargingCall<void> {
    return this.client.request<void>({
      method: "PATCH",
      path: encodePath`/assets/${assetId}/share-links/${shareLinkId}`,
      body: params,
    });
  }

  listBoards(assetId: string, params: AssetBoardListParams = {}): PagePromise<Board> {
    const query: Record<string, QueryParam> = {
      limit: params.limit,
      cursor: params.cursor,
    };

    if (params.includeCustomFields !== undefined) {
      query.includeCustomFields = params.includeCustomFields;
    }

    return this.client.requestCursorPage<Board>(
      { method: "GET", path: encodePath`/assets/${assetId}/boards`, query },
      query,
    );
  }
}
