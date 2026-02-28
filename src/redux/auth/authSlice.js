import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import authService from "../../services/authService";
import { tokenManager } from "../../services/axios";
import { handleError } from "../../utils/ErrorHandler";
import { registerInstructor } from "../public/instructorSlice";
import { registerStudent } from "../public/studentSlice";

/**
 * ============================
 * Async Thunks
 * ============================
 */

// Initialize auth from secure storage (call on app start)
export const initializeAuth = createAsyncThunk("auth/initialize", async () => {
  const authData = await tokenManager.getAuthData();
  return authData;
});

// Signup
export const signup = createAsyncThunk(
  "auth/signup",
  async (data, { rejectWithValue }) => {
    try {
      return await authService.signup(data);
    } catch (error) {
      return rejectWithValue(handleError(error));
    }
  },
);

export const login = createAsyncThunk(
  "auth/login",
  async (credentials, { rejectWithValue }) => {
    try {
      const response = await authService.login(credentials);

      // Extract data - token is at response.token, not response.data.token
      const token = response?.token;
      const user = response?.data?.user;
      const roleName = user?.userRoles?.[0]?.role?.roleName;

      // Save to secure storage
      await tokenManager.saveAuthData(token, user, roleName);

      console.log("Logged in user's role:", roleName);

      return response;
    } catch (error) {
      console.error("Login error:", error);
      return rejectWithValue(handleError(error, false));
    }
  },
);

// Verify OTP
export const verifyOTP = createAsyncThunk(
  "auth/verifyOTP",
  async (data, { rejectWithValue }) => {
    try {
      return await authService.verifyOTP(data);
    } catch (error) {
      return rejectWithValue(handleError(error));
    }
  },
);

// Resend OTP
export const resendOTP = createAsyncThunk(
  "auth/resendOTP",
  async (data, { rejectWithValue }) => {
    try {
      return await authService.resendOTP(data);
    } catch (error) {
      return rejectWithValue(handleError(error));
    }
  },
);

// Forgot Password
export const forgotPassword = createAsyncThunk(
  "auth/forgotPassword",
  async (data, { rejectWithValue }) => {
    try {
      return await authService.forgotPassword(data);
    } catch (error) {
      return rejectWithValue(handleError(error));
    }
  },
);

// Reset Password
export const resetPassword = createAsyncThunk(
  "auth/resetPassword",
  async (data, { rejectWithValue }) => {
    try {
      return await authService.resetPassword(data);
    } catch (error) {
      return rejectWithValue(handleError(error));
    }
  },
);

// Logout (local only)
export const logout = createAsyncThunk("auth/logout", async () => {
  await authService.logout();
  await tokenManager.clearTokens(); // Clear secure storage
});

/**
 * ============================
 * Slice
 * ============================
 */

const initialState = {
  user: null,
  isAuthenticated: false,
  loading: false,
  error: null,
  message: null,
  roleName: null,
  isInitialized: false, // Track if auth is loaded from storage
  registrationEmail: null, // Store email for OTP verification
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    resetAuthStatus: (state) => {
      state.error = null;
    },
    clearAuthMessage: (state) => {
      state.message = null;
    },
    setRegistrationEmail: (state, action) => {
      state.registrationEmail = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder

      // ===== Initialize Auth =====
      .addCase(initializeAuth.pending, (state) => {
        state.loading = true;
      })
      .addCase(initializeAuth.fulfilled, (state, action) => {
        state.loading = false;
        state.isInitialized = true;
        if (action.payload.token && action.payload.user) {
          state.user = action.payload.user;
          state.roleName = action.payload.roleName;
          state.isAuthenticated = true;
        }
      })
      .addCase(initializeAuth.rejected, (state) => {
        state.loading = false;
        state.isInitialized = true;
      })

      // ===== Signup =====
      .addCase(signup.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(signup.fulfilled, (state, action) => {
        state.loading = false;
        state.message = action.payload?.message || "Signup successful";
        // action.meta.arg is the data passed to the thunk (registrationData)
        state.registrationEmail = action.meta.arg?.email;
      })
      .addCase(registerStudent.fulfilled, (state, action) => {
        state.registrationEmail = action.meta.arg?.email;
      })
      .addCase(registerInstructor.fulfilled, (state, action) => {
        state.registrationEmail = action.meta.arg?.email;
      })
      .addCase(signup.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // ===== Login =====
      .addCase(login.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload?.data?.user || null;
        state.isAuthenticated = true;
        // Token is at action.payload.token (for reference)
        state.roleName =
          action.payload?.data?.user?.userRoles?.[0]?.role?.roleName || null;
      })
      .addCase(login.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // ===== Verify OTP =====
      .addCase(verifyOTP.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(verifyOTP.fulfilled, (state, action) => {
        state.loading = false;
        state.isAuthenticated = true;
        state.message = action.payload?.message || "Email verified";
      })
      .addCase(verifyOTP.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // ===== Resend OTP =====
      .addCase(resendOTP.fulfilled, (state, action) => {
        state.message = action.payload?.message || "OTP sent";
      })

      // ===== Forgot Password =====
      .addCase(forgotPassword.fulfilled, (state, action) => {
        state.message = action.payload?.message || "OTP sent to email";
      })

      // ===== Reset Password =====
      .addCase(resetPassword.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(resetPassword.fulfilled, (state, action) => {
        state.loading = false;
        state.message = action.payload?.message || "Password reset successful";
      })
      .addCase(resetPassword.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      .addCase(logout.fulfilled, (state) => {
        state.user = null;
        state.isAuthenticated = false;
        state.roleName = null;
        state.registrationEmail = null;
      });
  },
});

export const { resetAuthStatus, clearAuthMessage, setRegistrationEmail } = authSlice.actions;

export default authSlice.reducer;
