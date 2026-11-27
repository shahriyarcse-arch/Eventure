import React, { createContext, useContext, useState, useEffect } from "react";
import { authService } from "../services/authService.js";
import { useToast } from "./ToastContext.jsx";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem("eventure_user");
    return savedUser ? JSON.parse(savedUser) : null;
  });
  const [token, setToken] = useState(() => {
    return localStorage.getItem("eventure_token") || null;
  });
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  // Validate session on mount
  useEffect(() => {
    const checkAuth = async () => {
      const storedToken = localStorage.getItem("eventure_token");
      if (storedToken) {
        try {
          const res = await authService.getMe();
          if (res?.success && res.user) {
            setUser(res.user);
            localStorage.setItem("eventure_user", JSON.stringify(res.user));
          }
        } catch (error) {
          console.error("Session verification failed:", error);
          logout(false);
        }
      }
      setLoading(false);
    };

    checkAuth();

    // Listen to custom 401 logout event from apiClient
    const handleRemoteLogout = () => {
      logout(false);
      toast.error("Session expired. Please log in again.");
    };

    window.addEventListener("eventure_auth_logout", handleRemoteLogout);
    return () => {
      window.removeEventListener("eventure_auth_logout", handleRemoteLogout);
    };
  }, []);

  // Save session state
  const handleAuthSuccess = (newToken, newUser) => {
    setToken(newToken);
    setUser(newUser);
    localStorage.setItem("eventure_token", newToken);
    localStorage.setItem("eventure_user", JSON.stringify(newUser));
  };

  // Login handler
  const login = async (credentials) => {
    const res = await authService.login(credentials);
    if (res?.success && res.token && res.user) {
      handleAuthSuccess(res.token, res.user);
      toast.success(res.message || "Logged in successfully!");
      return res;
    }
    return res;
  };

  // Register handler (dispatches OTP)
  const register = async (userData) => {
    const res = await authService.register(userData);
    if (res?.success) {
      toast.info(res.message || "Verification code sent to your email.");
    }
    return res;
  };

  // Verify OTP handler (activates account and logs in)
  const verifySignup = async (email, otp) => {
    const res = await authService.verifySignupOtp(email, otp);
    if (res?.success && res.token && res.user) {
      handleAuthSuccess(res.token, res.user);
      toast.success(res.message || "Account verified successfully!");
      return res;
    }
    return res;
  };

  // Logout handler
  const logout = (notify = true) => {
    setToken(null);
    setUser(null);
    localStorage.removeItem("eventure_token");
    localStorage.removeItem("eventure_user");
    if (notify) {
      toast.info("Logged out successfully.");
    }
  };

  const value = {
    user,
    token,
    loading,
    isAuthenticated: !!token && !!user,
    isAdmin: user?.role === "admin",
    login,
    register,
    verifySignup,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

