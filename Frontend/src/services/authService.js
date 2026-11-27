import apiClient from "./apiClient.js";

export const authService = {
  // Register user and send OTP
  register: (userData) => {
    return apiClient.post("/auth/register", userData);
  },

  // Verify signup OTP
  verifySignupOtp: (email, otp) => {
    return apiClient.post("/auth/verify-signup-otp", { email, otp });
  },

  // Login with email and password
  login: (credentials) => {
    return apiClient.post("/auth/login", credentials);
  },

  // Resend OTP
  resendOtp: (email, purpose) => {
    return apiClient.post("/auth/resend-otp", { email, purpose });
  },

  // Get current user profile
  getMe: () => {
    return apiClient.get("/auth/me");
  },
};

