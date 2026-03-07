import React, { createContext, useContext, useReducer, useEffect, useMemo, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const SEND_OTP_API_URL =
  'https://api-hamsini.easybizcart.com/public/api/auth/send-otp';
const VERIFY_OTP_API_URL =
  'https://api-hamsini.easybizcart.com/public/api/auth/verify-login-otp';

function authReducer(state, action) {
  switch (action.type) {
    case 'SET_STATE':
      return { ...state, ...action.payload, isLoaded: true };
    case 'LOGIN':
      return {
        ...state,
        user: action.payload.user,
        token: action.payload.token ?? null,
        isLoggedIn: true,
      };
    case 'LOGOUT':
      return { ...state, user: null, token: null, isLoggedIn: false };
    case 'SET_ONBOARDING_SEEN':
      return { ...state, hasSeenOnboarding: true };
    default:
      return state;
  }
}

const AuthContext = createContext(null);

async function postJson(url, payload) {
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  let json = null;
  try {
    json = await response.json();
  } catch {
    json = null;
  }

  if (!response.ok) {
    throw new Error(json?.message || `Request failed (${response.status})`);
  }

  return json;
}

export function AuthProvider({ children }) {
  const [state, dispatch] = useReducer(authReducer, {
    user: null,
    token: null,
    isLoggedIn: false,
    hasSeenOnboarding: false,
    isLoaded: false,
  });

  useEffect(() => {
    Promise.all([
      AsyncStorage.getItem('user'),
      AsyncStorage.getItem('auth_token'),
      AsyncStorage.getItem('hasSeenOnboarding'),
    ]).then(([userData, tokenData, onboarding]) => {
      let parsedUser = null;

      if (userData) {
        try {
          parsedUser = JSON.parse(userData);
        } catch {
          parsedUser = null;
        }
      }

      dispatch({
        type: 'SET_STATE',
        payload: {
          user: parsedUser,
          token: tokenData || null,
          isLoggedIn: Boolean(parsedUser),
          hasSeenOnboarding: onboarding === 'true',
        },
      });
    });
  }, []);

  const login = useCallback((name, email) => {
    const user = { name, email, phone: '' };
    AsyncStorage.setItem('user', JSON.stringify(user));
    AsyncStorage.removeItem('auth_token');
    dispatch({ type: 'LOGIN', payload: { user, token: null } });
  }, []);

  const signup = useCallback((name, email) => {
    const user = { name, email, phone: '' };
    AsyncStorage.setItem('user', JSON.stringify(user));
    AsyncStorage.removeItem('auth_token');
    dispatch({ type: 'LOGIN', payload: { user, token: null } });
  }, []);

  const sendOtp = useCallback(async (identifier) => {
    const data = await postJson(SEND_OTP_API_URL, { identifier });
    if (!data?.status) {
      throw new Error(data?.message || 'Failed to send OTP');
    }
    return data;
  }, []);

  const verifyLoginOtp = useCallback(async (identifier, otp) => {
    const data = await postJson(VERIFY_OTP_API_URL, { identifier, otp });

    if (!data?.status || !data?.user) {
      throw new Error(data?.message || 'OTP verification failed');
    }

    const token = data?.token || null;
    await AsyncStorage.setItem('user', JSON.stringify(data.user));

    if (token) {
      await AsyncStorage.setItem('auth_token', token);
    } else {
      await AsyncStorage.removeItem('auth_token');
    }

    dispatch({
      type: 'LOGIN',
      payload: {
        user: data.user,
        token,
      },
    });

    return data;
  }, []);

  const logout = useCallback(() => {
    AsyncStorage.multiRemove(['user', 'auth_token']);
    dispatch({ type: 'LOGOUT' });
  }, []);

  const setOnboardingSeen = useCallback(() => {
    AsyncStorage.setItem('hasSeenOnboarding', 'true');
    dispatch({ type: 'SET_ONBOARDING_SEEN' });
  }, []);

  const value = useMemo(
    () => ({
      user: state.user,
      token: state.token,
      isLoggedIn: state.isLoggedIn,
      hasSeenOnboarding: state.hasSeenOnboarding,
      isLoaded: state.isLoaded,
      login,
      signup,
      sendOtp,
      verifyLoginOtp,
      logout,
      setOnboardingSeen,
    }),
    [state, login, signup, sendOtp, verifyLoginOtp, logout, setOnboardingSeen]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
