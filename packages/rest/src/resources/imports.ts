import { encodePath, type AirBase } from "@air/api-core";
import type { CreditChargingCall } from "../credit-charging-call";
import type {
  ImportCreateParams,
  ImportCreateResponse,
  ImportStatusResponse,
} from "../types/imports";

export class Imports {
  constructor(private client: AirBase) {}

  /** @throws {import("@air/api-core").OutOfCreditsError} when the workspace is out of credits (409, type `NO_MORE_CREDITS`, message "Workspace credits are exhausted") */
  async create(params: ImportCreateParams): CreditChargingCall<ImportCreateResponse> {
    return this.client.request<ImportCreateResponse>({
      method: "POST",
      path: "/imports",
      body: params,
    });
  }

  async getStatus(importId: string): Promise<ImportStatusResponse> {
    return this.client.request<ImportStatusResponse>({
      method: "GET",
      path: encodePath`/imports/${importId}/status`,
    });
  }
}
