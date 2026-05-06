import React, { createContext, useReducer, useCallback, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { authService } from './auth-service';
import {
  AuthState,
  AuthContextType,
  AuthCredentials,
  AuthError,
  User,
  OAuthProvider,
} from '@/shared/auth-types';

const STORAGE_KEYS = {
  ACCESS_TOKEN: 'reluiz_access_token',
  REFRESH_TOKEN: 'reluiz_refresh_token',
  USER: 'reluiz_user',
};

const initialState: AuthState = {
  user: null,
  accessToken: null,
  refreshToken: null,
  isLoading: true,
  isAuthenticated: false,
  error: null,
};

type AuthAction =
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'LOGIN_SUCCESS'; payload: { user: User; accessToken: string; refreshToken: string } }
  | { type: 'LOGOUT' }
  | { type: 'RESTORE_TOKEN'; payload: { user: User | null; accessToken: string | null; refreshToken: string | null } }
  | { type: 'UPDATE_USER'; payload: User };

function authReducer(state: AuthState, action: AuthAction): AuthState {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload };
    case 'LOGIN_SUCCESS':
      return {
        ...state,
        user: action.payload.user,
        accessToken: action.payload.accessToken,
        refreshToken: action.payload.refreshToken,
        isAuthenticated: true,
        error: null,
        isLoading: false,
      };
    case 'LOGOUT':
      return {
        ...state,
        user: null,
        accessToken: null,
        refreshToken: null,
        isAuthenticated: false,
        error: null,
        isLoading: false,
      };
    case 'RESTORE_TOKEN':
      return {
        ...state,
        user: action.payload.user,
        accessToken: action.payload.accessToken,
        refreshToken: action.payload.refreshToken,
        isAuthenticated: !!action.payload.accessToken,
        isLoading: false,
      };
    case 'UPDATE_USER':
      return {
        ...state,
        user: action.payload,
      };
    default:
      return state;
  }
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(authReducer, initialState);

  // Restaurar tokens do storage ao iniciar
  useEffect(() => {
    const bootstrapAsync = async () => {
      try {
        const [accessToken, refreshToken, userJson] = await Promise.all([
          AsyncStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN),
          AsyncStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN),
          AsyncStorage.getItem(STORAGE_KEYS.USER),
        ]);

        let user: User | null = null;
        if (userJson) {
          user = JSON.parse(userJson);
        }

        if (accessToken && refreshToken) {
          authService.setTokens(accessToken, refreshToken);
          dispatch({
            type: 'RESTORE_TOKEN',
            payload: { user, accessToken, refreshToken },
          });
        } else {
          dispatch({
            type: 'RESTORE_TOKEN',
            payload: { user: null, accessToken: null, refreshToken: null },
          });
        }
      } catch (error) {
        console.error('Erro ao restaurar tokens:', error);
        dispatch({
          type: 'RESTORE_TOKEN',
          payload: { user: null, accessToken: null, refreshToken: null },
        });
      }
    };

    bootstrapAsync();
  }, []);

  // Salvar tokens no storage quando mudarem
  useEffect(() => {
    const saveTokens = async () => {
      try {
        if (state.accessToken && state.refreshToken) {
          await Promise.all([
            AsyncStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, state.accessToken),
            AsyncStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, state.refreshToken),
            state.user
              ? AsyncStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(state.user))
              : AsyncStorage.removeItem(STORAGE_KEYS.USER),
          ]);
        } else {
          await Promise.all([
            AsyncStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN),
            AsyncStorage.removeItem(STORAGE_KEYS.REFRESH_TOKEN),
            AsyncStorage.removeItem(STORAGE_KEYS.USER),
          ]);
        }
      } catch (error) {
        console.error('Erro ao salvar tokens:', error);
      }
    };

    saveTokens();
  }, [state.accessToken, state.refreshToken, state.user]);

  const login = useCallback(async (credentials: AuthCredentials | OAuthProvider) => {
    dispatch({ type: 'SET_LOADING', payload: true });
    dispatch({ type: 'SET_ERROR', payload: null });

    try {
      // Se for OAuth
      if ('type' in credentials && credentials.type) {
        const user: User = {
          id: credentials.id,
          email: credentials.email,
          name: credentials.name,
          avatar: credentials.avatar,
          createdAt: new Date(),
          updatedAt: new Date(),
        };
        dispatch({
          type: 'LOGIN_SUCCESS',
          payload: {
            user,
            accessToken: credentials.accessToken,
            refreshToken: credentials.accessToken,
          },
        });
        return;
      }
      // Se for email/senha
      const response = await authService.login(credentials as AuthCredentials);
      dispatch({
        type: 'LOGIN_SUCCESS',
        payload: {
          user: response.user,
          accessToken: response.accessToken,
          refreshToken: response.refreshToken,
        },
      });
    } catch (error) {
      const message = error instanceof AuthError ? error.message : 'Erro ao fazer login';
      dispatch({ type: 'SET_ERROR', payload: message });
      dispatch({ type: 'SET_LOADING', payload: false });
      throw error;
    }
  }, []);

  const register = useCallback(
    async (credentials: AuthCredentials & { name: string }) => {
      dispatch({ type: 'SET_LOADING', payload: true });
      dispatch({ type: 'SET_ERROR', payload: null });

      try {
        const response = await authService.register(credentials);
        dispatch({
          type: 'LOGIN_SUCCESS',
          payload: {
            user: response.user,
            accessToken: response.accessToken,
            refreshToken: response.refreshToken,
          },
        });
      } catch (error) {
        const message = error instanceof AuthError ? error.message : 'Erro ao registrar';
        dispatch({ type: 'SET_ERROR', payload: message });
        dispatch({ type: 'SET_LOADING', payload: false });
        throw error;
      }
    },
    []
  );

  const loginWithGoogle = useCallback(async (idToken: string) => {
    dispatch({ type: 'SET_LOADING', payload: true });
    dispatch({ type: 'SET_ERROR', payload: null });

    try {
      const response = await authService.loginWithGoogle(idToken);
      dispatch({
        type: 'LOGIN_SUCCESS',
        payload: {
          user: response.user,
          accessToken: response.accessToken,
          refreshToken: response.refreshToken,
        },
      });
    } catch (error) {
      const message = error instanceof AuthError ? error.message : 'Erro ao fazer login com Google';
      dispatch({ type: 'SET_ERROR', payload: message });
      dispatch({ type: 'SET_LOADING', payload: false });
      throw error;
    }
  }, []);

  const loginWithApple = useCallback(async (identityToken: string) => {
    dispatch({ type: 'SET_LOADING', payload: true });
    dispatch({ type: 'SET_ERROR', payload: null });

    try {
      const response = await authService.loginWithApple(identityToken);
      dispatch({
        type: 'LOGIN_SUCCESS',
        payload: {
          user: response.user,
          accessToken: response.accessToken,
          refreshToken: response.refreshToken,
        },
      });
    } catch (error) {
      const message = error instanceof AuthError ? error.message : 'Erro ao fazer login com Apple';
      dispatch({ type: 'SET_ERROR', payload: message });
      dispatch({ type: 'SET_LOADING', payload: false });
      throw error;
    }
  }, []);

  const logout = useCallback(async () => {
    dispatch({ type: 'SET_LOADING', payload: true });

    try {
      await authService.logout();
      dispatch({ type: 'LOGOUT' });
    } catch (error) {
      console.error('Erro ao fazer logout:', error);
      dispatch({ type: 'LOGOUT' });
    }
  }, []);

  const requestPasswordReset = useCallback(async (email: string) => {
    dispatch({ type: 'SET_LOADING', payload: true });
    dispatch({ type: 'SET_ERROR', payload: null });

    try {
      await authService.requestPasswordReset(email);
      dispatch({ type: 'SET_LOADING', payload: false });
    } catch (error) {
      const message = error instanceof AuthError ? error.message : 'Erro ao solicitar reset';
      dispatch({ type: 'SET_ERROR', payload: message });
      dispatch({ type: 'SET_LOADING', payload: false });
      throw error;
    }
  }, []);

  const resetPassword = useCallback(async (token: string, newPassword: string) => {
    dispatch({ type: 'SET_LOADING', payload: true });
    dispatch({ type: 'SET_ERROR', payload: null });

    try {
      await authService.resetPassword(token, newPassword);
      dispatch({ type: 'SET_LOADING', payload: false });
    } catch (error) {
      const message = error instanceof AuthError ? error.message : 'Erro ao resetar senha';
      dispatch({ type: 'SET_ERROR', payload: message });
      dispatch({ type: 'SET_LOADING', payload: false });
      throw error;
    }
  }, []);

  const refreshAccessToken = useCallback(async () => {
    try {
      const response = await authService.refreshAccessToken();
      dispatch({
        type: 'LOGIN_SUCCESS',
        payload: {
          user: response.user,
          accessToken: response.accessToken,
          refreshToken: response.refreshToken,
        },
      });
    } catch (error) {
      dispatch({ type: 'LOGOUT' });
      throw error;
    }
  }, []);

  const updateProfile = useCallback(async (data: Partial<User>) => {
    try {
      const updatedUser = await authService.updateProfile(data);
      dispatch({ type: 'UPDATE_USER', payload: updatedUser });
    } catch (error) {
      const message = error instanceof AuthError ? error.message : 'Erro ao atualizar perfil';
      dispatch({ type: 'SET_ERROR', payload: message });
      throw error;
    }
  }, []);

  const value: AuthContextType = {
    ...state,
    login,
    register,
    loginWithGoogle,
    loginWithApple,
    logout,
    requestPasswordReset,
    resetPassword,
    refreshAccessToken,
    updateProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextType {
  const context = React.useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth deve ser usado dentro de um AuthProvider');
  }
  return context;
}
