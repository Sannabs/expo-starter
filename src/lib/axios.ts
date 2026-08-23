import axios from "axios";

import { authClient } from "@/lib/auth-client";
import { API_BASE_URL } from "@/lib/env";

export const axiosInstance = axios.create({
  baseURL: `${API_BASE_URL}/api`,
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: false, // We manually add Cookie header; omit to avoid interference
});

// Add auth cookies from Better Auth (SecureStore) to all requests
axiosInstance.interceptors.request.use(
  async (config) => {
    const cookies = authClient.getCookie?.();
    if (cookies) {
      config.headers.Cookie = cookies;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);
