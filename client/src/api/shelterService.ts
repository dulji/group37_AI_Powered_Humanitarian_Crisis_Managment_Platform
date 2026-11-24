
import { apiClient } from "./apiClient";
import type {
    Shelter,
    CreateShelterRequest,
    UpdateShelterRequest,
} from "../types/api";

export const shelterService = {
    getAll: async (): Promise<Shelter[]> => {
        const response = await apiClient.get<Shelter[]>("/Shelters");
        return response.data;
    },

    getById: async (id: string): Promise<Shelter> => {
        const response = await apiClient.get<Shelter>(`/Shelters/${id}`);
        return response.data;
    },

    create: async (data: CreateShelterRequest): Promise<Shelter> => {
        const response = await apiClient.post<Shelter>("/Shelters", data);
        return response.data;
    },

    update: async (
        id: string,
        data: UpdateShelterRequest
    ): Promise<Shelter> => {
        const response = await apiClient.put<Shelter>(`/Shelters/${id}`, data);
        return response.data;
    },

    delete: async (id: string): Promise<void> => {
        await apiClient.delete(`/Shelters/${id}`);
    },
};
