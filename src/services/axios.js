import axios from "axios";
import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

// Base URL for API - handle different environments
const getBaseUrl = () => {
  if (process.env.EXPO_PUBLIC_API_URL) {
    return process.env.EXPO_PUBLIC_API_URL;
  }
  
  if (Platform.OS === "android") {
    return "http://10.0.2.2:3000/api";
  }
  
  return "http://localhost:3000/api";
};

const BASE_URL = getBaseUrl();

console.log("API Base URL:", BASE_URL);

// Token storage keys
export const TOKEN_KEY = "auth_token";
export const REFRESH_TOKEN_KEY = "refresh_token";
export const USER_KEY = "auth_user";
export const ROLE_KEY = "auth_role";

// Create axios instance
const axiosInstance = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
  },
});

// Token management helpers
export const tokenManager = {
  getToken: async () => {
    try {
      return await SecureStore.getItemAsync(TOKEN_KEY);
    } catch (error) {
      console.error("Error getting token:", error);
      return null;
    }
  },

  setToken: async (token) => {
    try {
      await SecureStore.setItemAsync(TOKEN_KEY, token);
    } catch (error) {
      console.error("Error setting token:", error);
    }
  },

  getRefreshToken: async () => {
    try {
      return await SecureStore.getItemAsync(REFRESH_TOKEN_KEY);
    } catch (error) {
      console.error("Error getting refresh token:", error);
      return null;
    }
  },

  setRefreshToken: async (token) => {
    try {
      await SecureStore.setItemAsync(REFRESH_TOKEN_KEY, token);
    } catch (error) {
      console.error("Error setting refresh token:", error);
    }
  },

  // Add user storage
  getUser: async () => {
    try {
      const userString = await SecureStore.getItemAsync(USER_KEY);
      return userString ? JSON.parse(userString) : null;
    } catch (error) {
      console.error("Error getting user:", error);
      return null;
    }
  },

  setUser: async (user) => {
    try {
      await SecureStore.setItemAsync(USER_KEY, JSON.stringify(user));
    } catch (error) {
      console.error("Error setting user:", error);
    }
  },

  // Add role storage
  getRole: async () => {
    try {
      return await SecureStore.getItemAsync(ROLE_KEY);
    } catch (error) {
      console.error("Error getting role:", error);
      return null;
    }
  },

  setRole: async (role) => {
    try {
      await SecureStore.setItemAsync(ROLE_KEY, role || "");
    } catch (error) {
      console.error("Error setting role:", error);
    }
  },

  // Get all auth data at once
  getAuthData: async () => {
    try {
      const [token, user, roleName] = await Promise.all([
        SecureStore.getItemAsync(TOKEN_KEY),
        SecureStore.getItemAsync(USER_KEY),
        SecureStore.getItemAsync(ROLE_KEY),
      ]);

      return {
        token,
        user: user ? JSON.parse(user) : null,
        roleName: roleName || null,
      };
    } catch (error) {
      console.error("Error getting auth data:", error);
      return { token: null, user: null, roleName: null };
    }
  },

  // Save all auth data at once
  saveAuthData: async (token, user, roleName) => {
    try {
      await Promise.all([
        SecureStore.setItemAsync(TOKEN_KEY, token || ""),
        SecureStore.setItemAsync(USER_KEY, JSON.stringify(user)),
        SecureStore.setItemAsync(ROLE_KEY, roleName || ""),
      ]);
    } catch (error) {
      console.error("Error saving auth data:", error);
    }
  },

  clearTokens: async () => {
    try {
      await Promise.all([
        SecureStore.deleteItemAsync(TOKEN_KEY),
        SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY),
        SecureStore.deleteItemAsync(USER_KEY),
        SecureStore.deleteItemAsync(ROLE_KEY),
      ]);
    } catch (error) {
      console.error("Error clearing tokens:", error);
    }
  },
};

// Request interceptor
axiosInstance.interceptors.request.use(
  async (config) => {
    const token = await tokenManager.getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);

// Response interceptor
axiosInstance.interceptors.response.use(
  (response) => {
    return response;
  },
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = await tokenManager.getRefreshToken();

        if (refreshToken) {
          const response = await axios.post(`${BASE_URL}/auth/refresh`, {
            refreshToken,
          });

          const { token, refreshToken: newRefreshToken } = response.data;

          await tokenManager.setToken(token);
          if (newRefreshToken) {
            await tokenManager.setRefreshToken(newRefreshToken);
          }

          originalRequest.headers.Authorization = `Bearer ${token}`;
          return axiosInstance(originalRequest);
        }
      } catch (refreshError) {
        await tokenManager.clearTokens();
        return Promise.reject(refreshError);
      }
    }

    const errorResponse = {
      status: error.response?.status || 500,
      message:
        error.response?.data?.message ||
        error.message ||
        "An unexpected error occurred",
      errors: error.response?.data?.errors || null,
      originalError: error,
    };

    return Promise.reject(errorResponse);
  },
);

export default axiosInstance;