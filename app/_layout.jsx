import { QueryClientProvider } from '@tanstack/react-query';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import React, { useEffect } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { KeyboardProvider } from 'react-native-keyboard-controller';
import { StatusBar } from 'expo-status-bar';
import { useFonts, Poppins_400Regular, Poppins_500Medium, Poppins_600SemiBold, Poppins_700Bold, } from '@expo-google-fonts/poppins';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { queryClient } from '@/lib/query-client';
import { AuthProvider } from '@/contexts/AuthContext';
import { CartProvider } from '@/contexts/CartContext';
import { WishlistProvider } from '@/contexts/WishlistContext';
import { ToastProvider } from '@/contexts/ToastContext';
import { AddressProvider } from '@/contexts/AddressContext';
import { PaymentProvider } from '@/contexts/PaymentContext';
SplashScreen.preventAutoHideAsync();
function RootLayoutNav() {
    return (<Stack screenOptions={{ headerShown: false, headerBackTitle: 'Back' }}>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }}/>
      <Stack.Screen name="product/[id]" options={{ headerShown: false, animation: 'slide_from_right' }}/>
      <Stack.Screen name="search" options={{ headerShown: false, animation: 'fade' }}/>
      <Stack.Screen name="onboarding" options={{ headerShown: false, animation: 'fade' }}/>
      <Stack.Screen name="auth" options={{ headerShown: false, animation: 'slide_from_bottom' }}/>
    </Stack>);
}
export default function RootLayout() {
    const [fontsLoaded] = useFonts({
        Poppins_400Regular,
        Poppins_500Medium,
        Poppins_600SemiBold,
        Poppins_700Bold,
    });
    useEffect(() => {
        if (fontsLoaded) {
            SplashScreen.hideAsync();
        }
    }, [fontsLoaded]);
    if (!fontsLoaded)
        return null;
    return (<ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <AddressProvider>
            <CartProvider>
              <PaymentProvider>
                <WishlistProvider>
                  <ToastProvider>
                    <GestureHandlerRootView style={{ flex: 1 }}>
                      <KeyboardProvider>
                        <StatusBar style="dark"/>
                        <RootLayoutNav />
                      </KeyboardProvider>
                    </GestureHandlerRootView>
                  </ToastProvider>
                </WishlistProvider>
              </PaymentProvider>
            </CartProvider>
          </AddressProvider>
        </AuthProvider>
      </QueryClientProvider>
    </ErrorBoundary>);
}
