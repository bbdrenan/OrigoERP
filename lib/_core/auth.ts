import { Platform } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { SESSION_TOKEN_KEY, USER_INFO_KEY } from "@/constants/oauth";

/**
 * Armazenamento de Autenticação
 * 
 * Usa AsyncStorage em vez de SecureStore para evitar erros de módulo nativo
 * em ambiente Expo/React Native
 */

export type User = {
  id: number;
  openId: string;
  name: string | null;
  email: string | null;
  loginMethod: string | null;
  lastSignedIn: Date;
};

export async function getSessionToken(): Promise<string | null> {
  try {
    console.log("[Auth] Getting session token...");
    const token = await AsyncStorage.getItem(SESSION_TOKEN_KEY);
    console.log(
      "[Auth] Session token retrieved:",
      token ? `present (${token.substring(0, 20)}...)` : "missing",
    );
    return token;
  } catch (error) {
    console.error("[Auth] Failed to get session token:", error);
    return null;
  }
}

export async function setSessionToken(token: string): Promise<void> {
  try {
    console.log("[Auth] Setting session token...", token.substring(0, 20) + "...");
    await AsyncStorage.setItem(SESSION_TOKEN_KEY, token);
    console.log("[Auth] Session token stored successfully");
  } catch (error) {
    console.error("[Auth] Failed to set session token:", error);
    throw error;
  }
}

export async function removeSessionToken(): Promise<void> {
  try {
    console.log("[Auth] Removing session token...");
    await AsyncStorage.removeItem(SESSION_TOKEN_KEY);
    console.log("[Auth] Session token removed successfully");
  } catch (error) {
    console.error("[Auth] Failed to remove session token:", error);
  }
}

export async function getUserInfo(): Promise<User | null> {
  try {
    console.log("[Auth] Getting user info...");

    const info = await AsyncStorage.getItem(USER_INFO_KEY);

    if (!info) {
      console.log("[Auth] No user info found");
      return null;
    }
    const user = JSON.parse(info);
    console.log("[Auth] User info retrieved:", user);
    return user;
  } catch (error) {
    console.error("[Auth] Failed to get user info:", error);
    return null;
  }
}

export async function setUserInfo(user: User): Promise<void> {
  try {
    console.log("[Auth] Setting user info...", user);
    await AsyncStorage.setItem(USER_INFO_KEY, JSON.stringify(user));
    console.log("[Auth] User info stored successfully");
  } catch (error) {
    console.error("[Auth] Failed to set user info:", error);
  }
}

export async function clearUserInfo(): Promise<void> {
  try {
    console.log("[Auth] Clearing user info...");
    await AsyncStorage.removeItem(USER_INFO_KEY);
    console.log("[Auth] User info cleared successfully");
  } catch (error) {
    console.error("[Auth] Failed to clear user info:", error);
  }
}
