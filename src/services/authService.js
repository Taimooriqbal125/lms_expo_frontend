import axiosInstance, { tokenManager } from "./axios";

/**
 * Authentication Service
 * Aligned with backend routes:
 * - POST /signup (multipart/form-data)
 * - POST /login
 * - POST /verify-email
 * - POST /resend-otp
 * - POST /forgot-password
 * - POST /reset-password
 */
const authService = {
  /**
   * Signup new user (Public)
   * Supports FormData for optional profileImageUrl
   * @param {Object|FormData} data 
   */
  signup: async (data) => {
    let payload = data;
    
    // Automatically convert to FormData if not already and if file upload is needed
    if (!(data instanceof FormData)) {
      const form = new FormData();
      Object.entries(data || {}).forEach(([key, value]) => {
         form.append(key, value);
      });
      payload = form;
    }

    // specific endpoint based on your router path
    const response = await axiosInstance.post("/auth/signup", payload, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    console.log("Signup response:", response.data);
    return response.data;
  },

  /**
   * Login user
   * @param {Object} credentials - { email, password }
   */
  login: async (credentials) => {
    const response = await axiosInstance.post("/auth/login", credentials);
    const { token, refreshToken, user } = response.data;

    if (token) await tokenManager.setToken(token);
    if (refreshToken) await tokenManager.setRefreshToken(refreshToken);

    return response.data;
  },

  /**
   * Verify Email Address with OTP
   * Route: /verify-email
   * @param {Object} data - { email, otp }
   */
  verifyOTP: async (data) => {
    const response = await axiosInstance.post("/auth/verify-email", data);
    // If your backend returns tokens on verification, store them:
    const { token, refreshToken } = response.data;
    if (token) await tokenManager.setToken(token);
    if (refreshToken) await tokenManager.setRefreshToken(refreshToken);

    return response.data;
  },

  /**
   * Resend OTP
   * Route: /resend-otp
   * @param {Object} data - { email }
   */
  resendOTP: async (data) => {
    const response = await axiosInstance.post("/auth/resend-otp", data);
    return response.data;
  },

  /**
   * Forgot password - Request OTP
   * Route: /forgot-password
   * @param {Object} data - { email }
   */
  forgotPassword: async (data) => {
    const response = await axiosInstance.post("/auth/forgot-password", data);
    return response.data;
  },

  /**
   * Reset password with OTP
   * Route: /reset-password
   * @param {Object} data - { email, otp, newPassword }
   */
  resetPassword: async (data) => {
    const response = await axiosInstance.post("/auth/reset-password", data);
    return response.data;
  },

  /**
   * Logout user (Local only, as no server logout route was provided)
   */
  logout: async () => {
    await tokenManager.clearTokens();
  },

  /**
   * Check if user is authenticated (has valid token)
   */
  isAuthenticated: async () => {
    const token = await tokenManager.getToken();
    return !!token;
  },

};

export default authService;