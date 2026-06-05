import axios from "axios";

import { getAdminApiBaseUrl } from "../config/runtime";

const baseURL = getAdminApiBaseUrl();

const api = axios.create({
  baseURL,
});

let logoutHandler = null;

export function registerAdminSessionHandlers({ onLogout }) {
  logoutHandler = onLogout;
}

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("nexus_admin_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const refreshToken = localStorage.getItem("nexus_admin_refresh_token");

    if (
      error.response?.status === 401 &&
      refreshToken &&
      originalRequest &&
      !originalRequest._retry &&
      !originalRequest.url?.includes("/auth/refresh")
    ) {
      originalRequest._retry = true;

      try {
        const { data } = await axios.post(
          `${baseURL}/auth/refresh`,
          { refreshToken },
        );
        localStorage.setItem("nexus_admin_token", data.accessToken);
        originalRequest.headers.Authorization = `Bearer ${data.accessToken}`;
        return api(originalRequest);
      } catch (refreshError) {
        localStorage.removeItem("nexus_admin_token");
        localStorage.removeItem("nexus_admin_refresh_token");
        localStorage.removeItem("nexus_admin_profile");
        if (logoutHandler) {
          logoutHandler();
        }
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  },
);

export default api;
