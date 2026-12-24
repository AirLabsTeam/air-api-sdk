import { encodePath, type AirBase, type PagePromise, type QueryParam } from "@air/api-core";
import type { CreditChargingCall } from "../credit-charging-call";
import type {
  CustomField,
  CustomFieldCreateParams,
  CustomFieldListParams,
  CustomFieldUpdateParams,
  CustomFieldValue,
  CustomFieldValueCreateParams,
  CustomFieldValueUpdateParams,
} from "../types/custom-fields";

export class CustomFields {
  constructor(private client: AirBase) {}

  list(params: CustomFieldListParams = {}): PagePromise<CustomField> {
    return this.client.requestCursorPage<CustomField>(
      {
        method: "GET",
        path: "/customfields",
        query: params as Record<string, QueryParam>,
      },
      params as Record<string, QueryParam>,
    );
  }

  async get(customFieldId: string): Promise<CustomField> {
    return this.client.request<CustomField>({
      method: "GET",
      path: encodePath`/customfields/${customFieldId}`,
    });
  }

  /** @throws {import("@air/api-core").OutOfCreditsError} when the workspace is out of credits (409, type `NO_MORE_CREDITS`, message "Workspace credits are exhausted") */
  async create(params: CustomFieldCreateParams): CreditChargingCall<CustomField> {
    return this.client.request<CustomField>({
      method: "POST",
      path: "/customfields",
      body: params,
    });
  }

  /** @throws {import("@air/api-core").OutOfCreditsError} when the workspace is out of credits (409, type `NO_MORE_CREDITS`, message "Workspace credits are exhausted") */
  async update(customFieldId: string, params: CustomFieldUpdateParams): CreditChargingCall<void> {
    return this.client.request<void>({
      method: "PATCH",
      path: encodePath`/customfields/${customFieldId}`,
      body: params,
    });
  }

  async delete(customFieldId: string): Promise<void> {
    return this.client.request<void>({
      method: "DELETE",
      path: encodePath`/customfields/${customFieldId}`,
    });
  }

  /** @throws {import("@air/api-core").OutOfCreditsError} when the workspace is out of credits (409, type `NO_MORE_CREDITS`, message "Workspace credits are exhausted") */
  async createValue(
    customFieldId: string,
    params: CustomFieldValueCreateParams,
  ): CreditChargingCall<CustomFieldValue> {
    return this.client.request<CustomFieldValue>({
      method: "POST",
      path: encodePath`/customfields/${customFieldId}/values`,
      body: params,
    });
  }

  /** @throws {import("@air/api-core").OutOfCreditsError} when the workspace is out of credits (409, type `NO_MORE_CREDITS`, message "Workspace credits are exhausted") */
  async updateValue(
    customFieldId: string,
    valueId: string,
    params: CustomFieldValueUpdateParams,
  ): CreditChargingCall<void> {
    return this.client.request<void>({
      method: "PATCH",
      path: encodePath`/customfields/${customFieldId}/values/${valueId}`,
      body: params,
    });
  }

  async deleteValue(customFieldId: string, valueId: string): Promise<void> {
    return this.client.request<void>({
      method: "DELETE",
      path: encodePath`/customfields/${customFieldId}/values/${valueId}`,
    });
  }
}
