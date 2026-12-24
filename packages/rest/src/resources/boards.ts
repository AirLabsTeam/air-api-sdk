import { encodePath, type AirBase, type PagePromise, type QueryParam } from "@air/api-core";
import type { CreditChargingCall } from "../credit-charging-call";
import type {
  AddBoardAssetsParams,
  AddGuestParams,
  Board,
  BoardCreateParams,
  BoardListParams,
  BoardUpdateParams,
  Guest,
  GuestListParams,
  GuestListResponse,
  SetBoardCustomFieldParams,
  UpdateGuestParams,
} from "../types/boards";
import type {
  Form,
  FormCreateParams,
  FormListResponse,
  FormShareLink,
  FormShareLinkCreateParams,
  FormShareLinkListResponse,
  FormShareLinkUpdateParams,
  FormUpdateParams,
} from "../types/forms";
import type {
  BoardShareLink,
  BoardShareLinkCreateParams,
  BoardShareLinkListResponse,
  BoardShareLinkUpdateParams,
} from "../types/share-links";

export class Boards {
  constructor(private client: AirBase) {}

  list(params: BoardListParams = {}): PagePromise<Board> {
    const query: Record<string, QueryParam> = {
      limit: params.limit,
      cursor: params.cursor,
      name: params.name,
      parentBoardId: params.parentBoardId,
      showcaseId: params.showcaseId,
      libraryId: params.libraryId,
      inGeneralLibrary: params.inGeneralLibrary,
    };

    if (params.customField) {
      query.customField = params.customField;
    }

    return this.client.requestCursorPage<Board>({ method: "GET", path: "/boards", query }, query);
  }

  async get(boardId: string): Promise<Board> {
    return this.client.request<Board>({
      method: "GET",
      path: encodePath`/boards/${boardId}`,
    });
  }

  /** @throws {import("@air/api-core").OutOfCreditsError} when the workspace is out of credits (409, type `NO_MORE_CREDITS`, message "Workspace credits are exhausted") */
  async create(params: BoardCreateParams): CreditChargingCall<Board> {
    return this.client.request<Board>({
      method: "POST",
      path: "/boards",
      body: params,
    });
  }

  /** @throws {import("@air/api-core").OutOfCreditsError} when the workspace is out of credits (409, type `NO_MORE_CREDITS`, message "Workspace credits are exhausted") */
  async update(boardId: string, params: BoardUpdateParams): CreditChargingCall<void> {
    return this.client.request<void>({
      method: "PATCH",
      path: encodePath`/boards/${boardId}`,
      body: params,
    });
  }

  async delete(boardId: string): Promise<void> {
    return this.client.request<void>({
      method: "DELETE",
      path: encodePath`/boards/${boardId}`,
    });
  }

  /** @throws {import("@air/api-core").OutOfCreditsError} when the workspace is out of credits (409, type `NO_MORE_CREDITS`, message "Workspace credits are exhausted") */
  async addAssets(boardId: string, params: AddBoardAssetsParams): CreditChargingCall<void> {
    return this.client.request<void>({
      method: "POST",
      path: encodePath`/boards/${boardId}/assets`,
      body: params,
    });
  }

  /** @throws {import("@air/api-core").OutOfCreditsError} when the workspace is out of credits (409, type `NO_MORE_CREDITS`, message "Workspace credits are exhausted") */
  async removeAsset(boardId: string, assetId: string): CreditChargingCall<void> {
    return this.client.request<void>({
      method: "DELETE",
      path: encodePath`/boards/${boardId}/assets/${assetId}`,
    });
  }

  /** @throws {import("@air/api-core").OutOfCreditsError} when the workspace is out of credits (409, type `NO_MORE_CREDITS`, message "Workspace credits are exhausted") */
  async setCustomField(
    boardId: string,
    customFieldId: string,
    params: SetBoardCustomFieldParams,
  ): CreditChargingCall<void> {
    return this.client.request<void>({
      method: "PUT",
      path: encodePath`/boards/${boardId}/customFields/${customFieldId}`,
      body: params,
    });
  }

  async listShareLinks(boardId: string): Promise<BoardShareLinkListResponse> {
    return this.client.request<BoardShareLinkListResponse>({
      method: "GET",
      path: encodePath`/boards/${boardId}/share-links`,
    });
  }

  /**
   * A 409 with any other `type` means a link already exists, including a disabled one.
   * @throws {import("@air/api-core").OutOfCreditsError} when the workspace is out of credits (409, type `NO_MORE_CREDITS`, message "Workspace credits are exhausted")
   */
  async createShareLink(
    boardId: string,
    params: BoardShareLinkCreateParams = {},
  ): CreditChargingCall<BoardShareLink> {
    return this.client.request<BoardShareLink>({
      method: "POST",
      path: encodePath`/boards/${boardId}/share-links`,
      body: params,
    });
  }

  /** @throws {import("@air/api-core").OutOfCreditsError} when the workspace is out of credits (409, type `NO_MORE_CREDITS`, message "Workspace credits are exhausted") */
  async updateShareLink(
    boardId: string,
    shareLinkId: string,
    params: BoardShareLinkUpdateParams,
  ): CreditChargingCall<void> {
    return this.client.request<void>({
      method: "PATCH",
      path: encodePath`/boards/${boardId}/share-links/${shareLinkId}`,
      body: params,
    });
  }

  async listForms(boardId: string): Promise<FormListResponse> {
    return this.client.request<FormListResponse>({
      method: "GET",
      path: encodePath`/boards/${boardId}/forms`,
    });
  }

  /**
   * A 409 with any other `type` is `FORM_ALREADY_EXISTS` when the board already has a form.
   * @throws {import("@air/api-core").OutOfCreditsError} when the workspace is out of credits (409, type `NO_MORE_CREDITS`, message "Workspace credits are exhausted")
   */
  async createForm(boardId: string, params: FormCreateParams): CreditChargingCall<Form> {
    return this.client.request<Form>({
      method: "POST",
      path: encodePath`/boards/${boardId}/forms`,
      body: params,
    });
  }

  /** @throws {import("@air/api-core").OutOfCreditsError} when the workspace is out of credits (409, type `NO_MORE_CREDITS`, message "Workspace credits are exhausted") */
  async updateForm(
    boardId: string,
    formId: string,
    params: FormUpdateParams,
  ): CreditChargingCall<void> {
    return this.client.request<void>({
      method: "PATCH",
      path: encodePath`/boards/${boardId}/forms/${formId}`,
      body: params,
    });
  }

  async listFormShareLinks(boardId: string, formId: string): Promise<FormShareLinkListResponse> {
    return this.client.request<FormShareLinkListResponse>({
      method: "GET",
      path: encodePath`/boards/${boardId}/forms/${formId}/share-links`,
    });
  }

  /**
   * A 409 with any other `type` means a link already exists, including a disabled one.
   * @throws {import("@air/api-core").OutOfCreditsError} when the workspace is out of credits (409, type `NO_MORE_CREDITS`, message "Workspace credits are exhausted")
   */
  async createFormShareLink(
    boardId: string,
    formId: string,
    params: FormShareLinkCreateParams = {},
  ): CreditChargingCall<FormShareLink> {
    return this.client.request<FormShareLink>({
      method: "POST",
      path: encodePath`/boards/${boardId}/forms/${formId}/share-links`,
      body: params,
    });
  }

  /** @throws {import("@air/api-core").OutOfCreditsError} when the workspace is out of credits (409, type `NO_MORE_CREDITS`, message "Workspace credits are exhausted") */
  async updateFormShareLink(
    boardId: string,
    formId: string,
    shareLinkId: string,
    params: FormShareLinkUpdateParams,
  ): CreditChargingCall<void> {
    return this.client.request<void>({
      method: "PATCH",
      path: encodePath`/boards/${boardId}/forms/${formId}/share-links/${shareLinkId}`,
      body: params,
    });
  }

  /** @throws {import("@air/api-core").OutOfCreditsError} when the workspace is out of credits (409, type `NO_MORE_CREDITS`, message "Workspace credits are exhausted") */
  async deleteFormShareLink(
    boardId: string,
    formId: string,
    shareLinkId: string,
  ): CreditChargingCall<void> {
    return this.client.request<void>({
      method: "DELETE",
      path: encodePath`/boards/${boardId}/forms/${formId}/share-links/${shareLinkId}`,
    });
  }

  async addGuest(boardId: string, params: AddGuestParams): Promise<Guest> {
    return this.client.request<Guest>({
      method: "POST",
      path: encodePath`/boards/${boardId}/guests`,
      body: params,
    });
  }

  async listGuests(boardId: string, params: GuestListParams = {}): Promise<Guest[]> {
    const response = await this.client.request<GuestListResponse>({
      method: "GET",
      path: encodePath`/boards/${boardId}/guests`,
      query: params.email ? { email: params.email } : undefined,
    });
    return response.data;
  }

  async updateGuest(boardId: string, guestId: string, params: UpdateGuestParams): Promise<void> {
    return this.client.request<void>({
      method: "PATCH",
      path: encodePath`/boards/${boardId}/guests/${guestId}`,
      body: params,
    });
  }

  async removeGuest(boardId: string, guestId: string): Promise<void> {
    return this.client.request<void>({
      method: "DELETE",
      path: encodePath`/boards/${boardId}/guests/${guestId}`,
    });
  }
}
