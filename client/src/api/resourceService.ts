
import { apiClient } from "./apiClient";

export interface Resource {
  id: string;
  name: string;
  category: string;
  unit: string;
  totalQuantity: number;
  availableQuantity: number;
  minimumStockLevel: number;
  isActive: boolean;
  isLowStock: boolean;
}

export interface CreateResourceRequest {
  name: string;
  category: string;
  unit: string;
  totalQuantity: number;
  minimumStockLevel: number;
}

export interface UpdateResourceRequest {
  name: string;
  category: string;
  unit: string;
  minimumStockLevel: number;
}

export interface StockTransactionRequest {
  quantity: number;
  notes: string;
}

export interface InventoryRecord {
  id: string;
  resourceId: string;
  transactionType: string;
  quantity: number;
  notes: string;
  createdAt: string;
}

export const resourceService = {
  getAll: async (): Promise<Resource[]> => {
    const response = await apiClient.get<Resource[]>("/Resources");
    return response.data;
  },

  getLowStock: async (): Promise<Resource[]> => {
    const response = await apiClient.get<Resource[]>("/Resources/low-stock");
    return response.data;
  },

  getById: async (id: string): Promise<Resource> => {
    const response = await apiClient.get<Resource>(`/Resources/${id}`);
    return response.data;
  },

  create: async (data: CreateResourceRequest): Promise<Resource> => {
    const response = await apiClient.post<Resource>("/Resources", data);
    return response.data;
  },

  update: async (
    id: string,
    data: UpdateResourceRequest
  ): Promise<Resource> => {
    const response = await apiClient.put<Resource>(`/Resources/${id}`, data);
    return response.data;
  },

  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/Resources/${id}`);
  },

  addStock: async (
    id: string,
    data: StockTransactionRequest
  ): Promise<Resource> => {
    const response = await apiClient.post<Resource>(
      `/Resources/${id}/stock-in`,
      data
    );
    return response.data;
  },

  dispatchStock: async (
    id: string,
    data: StockTransactionRequest
  ): Promise<Resource> => {
    const response = await apiClient.post<Resource>(
      `/Resources/${id}/dispatch`,
      data
    );
    return response.data;
  },

  getHistory: async (id: string): Promise<InventoryRecord[]> => {
    const response = await apiClient.get<InventoryRecord[]>(
      `/Resources/${id}/history`
    );
    return response.data;
  },

  getAlternatives: async (id: string): Promise<Resource[]> => {
    const response = await apiClient.get<Resource[]>(
      `/Resources/${id}/alternatives`
    );
    return response.data;
  },
};
