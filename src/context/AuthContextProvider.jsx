import { useState, useEffect } from "react";
import { authAPI } from "../services/api.js";
import { AuthContext } from "./AuthContext.jsx";

const getAvatarInitials = (name) => {
  if (!name) return "U";
  const parts = name.trim().split(" ");
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return parts[0][0].toUpperCase();
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const stored = localStorage.getItem("quickpark_user");
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [loading, setLoading] = useState(true);

  const login = async (email, password) => {
    setLoading(true);
    try {
      console.log("second");

      const response = await authAPI.login({ email, password });
      console.log("3rd");//above line has problem response not comming.

      if (response.success && response.token) {
        const enrichedUser = {
          ...response.user,
          avatar: getAvatarInitials(response.user.name),
        };
        setUser(enrichedUser);
        setToken(response.token);
        return { success: true, user: enrichedUser };
      } else {
        return { success: false, error: response.error || "Login failed" };
      }
    } catch (error) {
      console.error("Login context error:", error);
      return {
        success: false,
        error: error.message || "Network error occurred",
      };
    } finally {
      setLoading(false);
    }
  };

  const register = async (data) => {
    setLoading(true);
    try {
      const response = await authAPI.register(data);
      console.log(response);
      if (response.success && response.token) {
        // Owners require admin approval — don't auto-login them
        if (
          response.user &&
          response.user.role === "owner" &&
          !response.user.verified
        ) {
          return { success: true, pendingApproval: true, user: response.user };
        }
        const enrichedUser = {
          ...response.user,
          avatar: getAvatarInitials(response.user.name),
        };
        setUser(enrichedUser);
        setToken(response.token);
        return { success: true, user: enrichedUser };
      } else {
        return {
          success: false,
          error: response.error || "Registration failed",
        };
      }
    } catch (error) {
      console.error("Registration context error:", error);
      return {
        success: false,
        error: error.message || "Network error occurred",
      };
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem("token");
    localStorage.removeItem("quickpark_user");
  };

  // Sync token and user to localStorage
  useEffect(() => {
    if (token) {
      localStorage.setItem("token", token);
    } else {
      localStorage.removeItem("token");
    }
  }, [token]);

  useEffect(() => {
    if (user) {
      localStorage.setItem("quickpark_user", JSON.stringify(user));
    } else {
      localStorage.removeItem("quickpark_user");
    }
  }, [user]);

  // Load user profile on mount if token exists (run once only)
  useEffect(() => {
    const initAuth = async () => {
      const storedToken = localStorage.getItem("token");
      if (storedToken) {
        try {
          const res = await authAPI.getMe(storedToken);
          if (res.success && res.user) {
            setUser({
              ...res.user,
              avatar: getAvatarInitials(res.user.name),
            });
          } else {
            // Token invalid or expired
            logout();
          }
        } catch (error) {
          console.error("Failed to initialize user session:", error);
          logout();
        }
      }
      setLoading(false);
    };

    initAuth();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <AuthContext.Provider
      value={{ user, token, login, logout, register, loading, setUser }}
    >
      {!loading && children}
    </AuthContext.Provider>
  );
};
