import axios from "axios";
import type { AuthResponse } from "../types/api";

const API_BASE_URL = "http://localhost:5089/api";

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request Interceptor: Attach Access Token
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("crisis_access_token");
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: Auto-Refresh Expired Tokens on 401
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      const refreshToken = localStorage.getItem("crisis_refresh_token");

      if (refreshToken) {
        try {
          const res = await axios.post<AuthResponse>(`${API_BASE_URL}/auth/refresh-token`, {
            refreshToken,
          });

          const { accessToken, refreshToken: newRefreshToken } = res.data;
          localStorage.setItem("crisis_access_token", accessToken);
          localStorage.setItem("crisis_refresh_token", newRefreshToken);

          originalRequest.headers.Authorization = `Bearer ${accessToken}`;
          return apiClient(originalRequest);
        } catch (refreshErr) {
          // If refresh token is compromised or expired, clear and force login
          localStorage.removeItem("crisis_access_token");
          localStorage.removeItem("crisis_refresh_token");
          localStorage.removeItem("crisis_user");
          window.location.reload();
        }
      }
    }
    return Promise.reject(error);
  }
);