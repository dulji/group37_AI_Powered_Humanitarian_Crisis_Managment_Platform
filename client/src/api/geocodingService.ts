import { apiClient } from "./apiClient";

export interface GeocodeResult {
  address: string;
  latitude: number;
  longitude: number;
  provider: string;
}

export const geocodingService = {
  async geocode(address: string, requestId?: string): Promise<GeocodeResult> {
    const res = await apiClient.get<GeocodeResult>("/geocode", {
      params: {
        address: address.trim(),
        ...(requestId ? { requestId } : {}),
      },
    });
    return res.data;
  },
};
