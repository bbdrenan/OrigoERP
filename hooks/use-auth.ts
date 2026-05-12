import * as Api from "@/lib/_core/api";
import * as Auth from "@/lib/_core/auth";
import * as authClient from "@/lib/auth-client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Platform } from "react-native";

type UseAuthOptions = {
  autoFetch?: boolean;
};

export function useAuth(options?: UseAuthOptions) {
  const { autoFetch = true } = options ?? {};
  const [user, setUser] = useState<Auth.User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchUser = useCallback(async () => {
    console.log("[useAuth] fetchUser called");
    try {
      setLoading(true);
      setError(null);

      // Web platform: use cookie-based auth, fetch user from API
      if (Platform.OS === "web") {
        console.log("[useAuth] Web platform: fetching user from API...");
        const apiUser = await Api.getMe();
        console.log("[useAuth] API user response:", apiUser);

        if (apiUser) {
          const userInfo: Auth.User = {
            id: apiUser.id,
            openId: apiUser.openId,
            name: apiUser.name,
            email: apiUser.email,
            loginMethod: apiUser.loginMethod,
            lastSignedIn: new Date(apiUser.lastSignedIn),
          };
          setUser(userInfo);
          // Cache user info in localStorage for faster subsequent loads
          await Auth.setUserInfo(userInfo);
          console.log("[useAuth] Web user set from API:", userInfo);
        } else {
          console.log("[useAuth] Web: No authenticated user from API");
          setUser(null);
          await Auth.clearUserInfo();
        }
        return;
      }

      // Native platform: use token-based auth with REST API
      console.log("[useAuth] Native platform: checking for stored user...");
      const storedUser = await authClient.getStoredUser();
      console.log(
        "[useAuth] Stored user:",
        storedUser ? `${storedUser.name} (${storedUser.email})` : "missing",
      );

      if (!storedUser) {
        console.log("[useAuth] No stored user, setting user to null");
        setUser(null);
        return;
      }

      // Check if token is expired and refresh if needed
      const isExpired = await authClient.isTokenExpired();
      if (isExpired) {
        console.log("[useAuth] Token expired, attempting refresh...");
        const newAuth = await authClient.refreshAccessToken();
        if (newAuth) {
          console.log("[useAuth] Token refreshed successfully");
          const userInfo: Auth.User = {
            id: newAuth.user.id,
            openId: `rest_${newAuth.user.id}`,
            name: newAuth.user.name,
            email: newAuth.user.email,
            loginMethod: "email",
            lastSignedIn: new Date(),
          };
          setUser(userInfo);
          return;
        } else {
          console.log("[useAuth] Token refresh failed, clearing auth");
          await authClient.clearAuthData();
          setUser(null);
          return;
        }
      }

      // User is authenticated with valid token
      console.log("[useAuth] User authenticated, setting user info");
      const userInfo: Auth.User = {
        id: storedUser.id,
        openId: `rest_${storedUser.id}`,
        name: storedUser.name,
        email: storedUser.email,
        loginMethod: "email",
        lastSignedIn: new Date(),
      };
      setUser(userInfo);
    } catch (err) {
      const error = err instanceof Error ? err : new Error("Failed to fetch user");
      console.error("[useAuth] fetchUser error:", error);
      setError(error);
      setUser(null);
    } finally {
      setLoading(false);
      console.log("[useAuth] fetchUser completed, loading:", false);
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      console.log("[useAuth] Logging out...");

      if (Platform.OS === "web") {
        // Web: call logout API
        await Api.logout();
      } else {
        // Native: call REST logout endpoint
        await authClient.logout();
      }
    } catch (err) {
      console.error("[Auth] Logout API call failed:", err);
      // Continue with logout even if API call fails
    } finally {
      // Clear all auth data
      if (Platform.OS === "web") {
        await Auth.removeSessionToken();
        await Auth.clearUserInfo();
      } else {
        await authClient.clearAuthData();
      }

      setUser(null);
      setError(null);
      console.log("[useAuth] Logout completed");
    }
  }, []);

  const isAuthenticated = useMemo(() => Boolean(user), [user]);

  useEffect(() => {
    console.log("[useAuth] useEffect triggered, autoFetch:", autoFetch, "platform:", Platform.OS);
    if (autoFetch) {
      fetchUser();
    } else {
      console.log("[useAuth] autoFetch disabled, setting loading to false");
      setLoading(false);
    }
  }, [autoFetch, fetchUser]);

  // Set up token refresh interval for native platform
  useEffect(() => {
    if (Platform.OS === "web" || !user) return;

    console.log("[useAuth] Setting up token refresh interval (every 5 minutes)");
    const interval = setInterval(async () => {
      console.log("[useAuth] Checking if token needs refresh...");
      const isExpired = await authClient.isTokenExpired();
      if (isExpired) {
        console.log("[useAuth] Token expired, refreshing...");
        const newAuth = await authClient.refreshAccessToken();
        if (newAuth) {
          console.log("[useAuth] Token refreshed successfully");
          const userInfo: Auth.User = {
            id: newAuth.user.id,
            openId: `rest_${newAuth.user.id}`,
            name: newAuth.user.name,
            email: newAuth.user.email,
            loginMethod: "email",
            lastSignedIn: new Date(),
          };
          setUser(userInfo);
        } else {
          console.log("[useAuth] Token refresh failed, logging out");
          logout();
        }
      }
    }, 5 * 60 * 1000); // Check every 5 minutes

    return () => {
      console.log("[useAuth] Clearing token refresh interval");
      clearInterval(interval);
    };
  }, [user, logout]);

  useEffect(() => {
    console.log("[useAuth] State updated:", {
      hasUser: !!user,
      loading,
      isAuthenticated,
      error: error?.message,
    });
  }, [user, loading, isAuthenticated, error]);

  return {
    user,
    loading,
    error,
    isAuthenticated,
    refresh: fetchUser,
    logout,
  };
}
