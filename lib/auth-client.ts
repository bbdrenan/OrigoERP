/**
 * Authentication client for REST API
 * Handles login, signup, token refresh, and session management
 */

import * as SecureStore from "expo-secure-store";
import { getApiBaseUrl } from "@/constants/oauth";

const API_URL = `${getApiBaseUrl()}/api/auth`;

export interface AuthResponse {
  user: {
    id: number;
    email: string;
    name: string;
  };
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export interface AuthError {
  error: string;
}

/**
 * Register a new user
 */
export async function register(
  name: string,
  email: string,
  password: string
): Promise<AuthResponse> {
  const response = await fetch(`${API_URL}/register`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ name, email, password }),
    credentials: "include",
  });

  const data = await response.json();

  if (!response.ok || data.error) {
    throw new Error(data.error || "Registration failed");
  }

  return data;
}

/**
 * Login with email and password
 */
export async function login(
  email: string,
  password: string
): Promise<AuthResponse> {
  const response = await fetch(`${API_URL}/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email, password }),
    credentials: "include",
  });

  const data = await response.json();

  if (!response.ok || data.error) {
    throw new Error(data.error || "Login failed");
  }

  return data;
}

/**
 * Logout user
 */
export async function logout(): Promise<void> {
  try {
    await fetch(`${API_URL}/logout`, {
      method: "POST",
      credentials: "include",
    });
  } catch (error) {
    console.error("Logout error:", error);
  }

  // Clear tokens from secure storage
  await SecureStore.deleteItemAsync("accessToken");
  await SecureStore.deleteItemAsync("refreshToken");
  await SecureStore.deleteItemAsync("user");
}

/**
 * Store tokens securely
 */
export async function storeTokens(auth: AuthResponse): Promise<void> {
  await SecureStore.setItemAsync("accessToken", auth.accessToken);
  await SecureStore.setItemAsync("refreshToken", auth.refreshToken);
  await SecureStore.setItemAsync("user", JSON.stringify(auth.user));
  await SecureStore.setItemAsync(
    "tokenExpiresAt",
    (Date.now() + auth.expiresIn * 1000).toString()
  );
}

/**
 * Get stored access token
 */
export async function getAccessToken(): Promise<string | null> {
  try {
    return await SecureStore.getItemAsync("accessToken");
  } catch (error) {
    console.error("Error getting access token:", error);
    return null;
  }
}

/**
 * Get stored refresh token
 */
export async function getRefreshToken(): Promise<string | null> {
  try {
    return await SecureStore.getItemAsync("refreshToken");
  } catch (error) {
    console.error("Error getting refresh token:", error);
    return null;
  }
}

/**
 * Get stored user info
 */
export async function getStoredUser(): Promise<AuthResponse["user"] | null> {
  try {
    const userJson = await SecureStore.getItemAsync("user");
    return userJson ? JSON.parse(userJson) : null;
  } catch (error) {
    console.error("Error getting stored user:", error);
    return null;
  }
}

/**
 * Check if token is expired
 */
export async function isTokenExpired(): Promise<boolean> {
  try {
    const expiresAtStr = await SecureStore.getItemAsync("tokenExpiresAt");
    if (!expiresAtStr) return true;

    const expiresAt = parseInt(expiresAtStr, 10);
    return Date.now() >= expiresAt;
  } catch (error) {
    console.error("Error checking token expiration:", error);
    return true;
  }
}

/**
 * Refresh access token using refresh token
 */
export async function refreshAccessToken(): Promise<AuthResponse | null> {
  try {
    const refreshToken = await getRefreshToken();
    if (!refreshToken) {
      return null;
    }

    const response = await fetch(`${API_URL}/refresh`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ refreshToken }),
      credentials: "include",
    });

    const data = await response.json();

    if (!response.ok || data.error) {
      // Refresh failed, clear tokens
      await logout();
      return null;
    }

    // Store new tokens
    await storeTokens(data);
    return data;
  } catch (error) {
    console.error("Token refresh error:", error);
    return null;
  }
}

/**
 * Get valid access token (refresh if needed)
 */
export async function getValidAccessToken(): Promise<string | null> {
  const token = await getAccessToken();
  if (!token) return null;

  const expired = await isTokenExpired();
  if (expired) {
    const newAuth = await refreshAccessToken();
    return newAuth?.accessToken || null;
  }

  return token;
}

/**
 * Clear all auth data
 */
export async function clearAuthData(): Promise<void> {
  await SecureStore.deleteItemAsync("accessToken");
  await SecureStore.deleteItemAsync("refreshToken");
  await SecureStore.deleteItemAsync("user");
  await SecureStore.deleteItemAsync("tokenExpiresAt");
}
