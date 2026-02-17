import React, { createContext, useContext, useReducer, useEffect, useMemo, useCallback, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface User {
  name: string;
  email: string;
}

interface AuthState {
  user: User | null;
  isLoggedIn: boolean;
  hasSeenOnboarding: boolean;
  isLoaded: boolean;
}

type AuthAction =
  | { type: 'SET_STATE'; payload: Partial<AuthState> }
  | { type: 'LOGIN'; payload: User }
  | { type: 'LOGOUT' }
  | { type: 'SET_ONBOARDING_SEEN' };

function authReducer(state: AuthState, action: AuthAction): AuthState {
  switch (action.type) {
    case 'SET_STATE':
      return { ...state, ...action.payload, isLoaded: true };
    case 'LOGIN':
      return { ...state, user: action.payload, isLoggedIn: true };
    case 'LOGOUT':
      return { ...state, user: null, isLoggedIn: false };
    case 'SET_ONBOARDING_SEEN':
      return { ...state, hasSeenOnboarding: true };
    default:
      return state;
  }
}

interface AuthContextValue {
  user: User | null;
  isLoggedIn: boolean;
  hasSeenOnboarding: boolean;
  isLoaded: boolean;
  login: (name: string, email: string) => void;
  signup: (name: string, email: string) => void;
  logout: () => void;
  setOnboardingSeen: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(authReducer, {
    user: null,
    isLoggedIn: false,
    hasSeenOnboarding: false,
    isLoaded: false,
  });

  useEffect(() => {
    Promise.all([
      AsyncStorage.getItem('user'),
      AsyncStorage.getItem('hasSeenOnboarding'),
    ]).then(([userData, onboarding]) => {
      dispatch({
        type: 'SET_STATE',
        payload: {
          user: userData ? JSON.parse(userData) : null,
          isLoggedIn: !!userData,
          hasSeenOnboarding: onboarding === 'true',
        },
      });
    });
  }, []);

  const login = useCallback((name: string, email: string) => {
    const user = { name, email };
    AsyncStorage.setItem('user', JSON.stringify(user));
    dispatch({ type: 'LOGIN', payload: user });
  }, []);

  const signup = useCallback((name: string, email: string) => {
    const user = { name, email };
    AsyncStorage.setItem('user', JSON.stringify(user));
    dispatch({ type: 'LOGIN', payload: user });
  }, []);

  const logout = useCallback(() => {
    AsyncStorage.removeItem('user');
    dispatch({ type: 'LOGOUT' });
  }, []);

  const setOnboardingSeen = useCallback(() => {
    AsyncStorage.setItem('hasSeenOnboarding', 'true');
    dispatch({ type: 'SET_ONBOARDING_SEEN' });
  }, []);

  const value = useMemo(
    () => ({
      user: state.user,
      isLoggedIn: state.isLoggedIn,
      hasSeenOnboarding: state.hasSeenOnboarding,
      isLoaded: state.isLoaded,
      login,
      signup,
      logout,
      setOnboardingSeen,
    }),
    [state, login, signup, logout, setOnboardingSeen]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
