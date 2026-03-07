import React, { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Colors from '@/constants/colors';

const ToastContext = createContext(null);

const toastTheme = {
  success: {
    bg: '#065f46',
    border: '#10b981',
    icon: '✓',
  },
  error: {
    bg: '#7f1d1d',
    border: '#ef4444',
    icon: '!',
  },
  info: {
    bg: '#1e3a8a',
    border: '#60a5fa',
    icon: 'i',
  },
};

export function ToastProvider({ children }) {
  const insets = useSafeAreaInsets();
  const [toast, setToast] = useState(null);
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(-24)).current;
  const timeoutRef = useRef(null);

  const hideToast = useCallback(() => {
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 0,
        duration: 180,
        useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: -24,
        duration: 180,
        useNativeDriver: true,
      }),
    ]).start(() => {
      setToast(null);
    });
  }, [opacity, translateY]);

  const showToast = useCallback(
    ({ type = 'info', title, message, duration = 2600 }) => {
      const safeType = toastTheme[type] ? type : 'info';
      if (timeoutRef.current) clearTimeout(timeoutRef.current);

      setToast({
        type: safeType,
        title: title || '',
        message: message || '',
      });

      opacity.setValue(0);
      translateY.setValue(-24);

      Animated.parallel([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 180,
          useNativeDriver: true,
        }),
        Animated.spring(translateY, {
          toValue: 0,
          damping: 16,
          stiffness: 180,
          useNativeDriver: true,
        }),
      ]).start();

      timeoutRef.current = setTimeout(() => {
        hideToast();
      }, duration);
    },
    [hideToast, opacity, translateY]
  );

  const value = useMemo(
    () => ({
      showToast,
      hideToast,
    }),
    [showToast, hideToast]
  );

  const typeStyle = toast ? toastTheme[toast.type] : null;

  return (
    <ToastContext.Provider value={value}>
      {children}
      {toast && typeStyle ? (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.container,
            {
              top: insets.top + 12,
              opacity,
              transform: [{ translateY }],
            },
          ]}
        >
          <View
            style={[
              styles.toast,
              {
                backgroundColor: typeStyle.bg,
                borderColor: typeStyle.border,
              },
            ]}
          >
            <View
              style={[
                styles.iconWrap,
                {
                  borderColor: typeStyle.border,
                },
              ]}
            >
              <Text style={styles.iconText}>{typeStyle.icon}</Text>
            </View>
            <View style={styles.content}>
              {toast.title ? <Text style={styles.title}>{toast.title}</Text> : null}
              {toast.message ? <Text style={styles.message}>{toast.message}</Text> : null}
            </View>
          </View>
        </Animated.View>
      ) : null}
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: 14,
    right: 14,
    zIndex: 9999,
  },
  toast: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.18,
    shadowRadius: 12,
    elevation: 8,
  },
  iconWrap: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  iconText: {
    color: Colors.white,
    fontSize: 12,
    fontFamily: 'Poppins_700Bold',
  },
  content: {
    flex: 1,
  },
  title: {
    color: Colors.white,
    fontSize: 13,
    fontFamily: 'Poppins_600SemiBold',
  },
  message: {
    color: 'rgba(255,255,255,0.95)',
    fontSize: 12,
    fontFamily: 'Poppins_400Regular',
    marginTop: 1,
  },
});
