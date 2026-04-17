import React, { useEffect, useContext } from 'react';
import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { View, ActivityIndicator } from 'react-native';
import * as SplashScreen from 'expo-splash-screen';
import 'react-native-reanimated';
import { 
  useFonts,
  PlusJakartaSans_700Bold
} from '@expo-google-fonts/plus-jakarta-sans';
import { PlusJakartaSans_600SemiBold } from '@expo-google-fonts/plus-jakarta-sans/600SemiBold';
import { PlusJakartaSans_500Medium } from '@expo-google-fonts/plus-jakarta-sans/500Medium';
import { PlusJakartaSans_400Regular } from '@expo-google-fonts/plus-jakarta-sans/400Regular';
import { DMSans_400Regular } from '@expo-google-fonts/dm-sans/400Regular';
import { DMSans_500Medium } from '@expo-google-fonts/dm-sans/500Medium';
import { DMSans_700Bold } from '@expo-google-fonts/dm-sans/700Bold';

import { useColorScheme } from '@/hooks/use-color-scheme';
import { AuthProvider, AuthContext } from '../contexts/AuthContext';
import { JobProvider } from '../contexts/JobContext';
import { NotificationProvider } from '../contexts/NotificationContext';
import { SocketProvider } from '../contexts/SocketContext';

// Prevent the splash screen from auto-hiding before we're ready
SplashScreen.preventAutoHideAsync();

export const unstable_settings = {
  anchor: '(tabs)',
};

function RootLayoutNav() {
  const colorScheme = useColorScheme();
  const { user, isAuthenticated, isAuthCheckLoading, hasSeenOnboarding } = useContext(AuthContext);
  const segments = useSegments();
  const router = useRouter();

  const [fontsLoaded, fontError] = useFonts({
    PlusJakartaSans_700Bold,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_400Regular,
    DMSans_400Regular,
    DMSans_500Medium,
    DMSans_700Bold,
  });

  // Hide the splash screen as soon as auth loading is done and fonts are loaded
  useEffect(() => {
    if (!isAuthCheckLoading && (fontsLoaded || fontError)) {
      SplashScreen.hideAsync();
    }
  }, [isAuthCheckLoading, fontsLoaded, fontError]);

  // Handle navigation redirects
  useEffect(() => {
    if (isAuthCheckLoading) return;

    const inAuthGroup = segments[0] === '(auth)';
    const inOnboarding = segments[0] === 'onboarding';
    const screenName = segments[segments.length - 1];

    console.log('[DEBUG-AUTH] Segments:', segments, 'Authenticated:', isAuthenticated, 'hasSeenOnboarding:', hasSeenOnboarding);

    // 1. Check Onboarding First
    if (!hasSeenOnboarding) {
      if (!inOnboarding) {
        router.replace('/onboarding');
      }
      return;
    }

    // 2. Then check Authentication
    if (!isAuthenticated) {
      if (!inAuthGroup) {
        router.replace('/(auth)/login');
      }
    } else {
      // Authenticated flow
      if (!user?.profileCompleted && screenName !== 'setup-profile' && screenName !== 'setup-venue') {
        router.replace('/(auth)/setup-profile');
      } else if (user?.profileCompleted && (inAuthGroup || inOnboarding)) {
        router.replace('/(tabs)');
      }
    }
  }, [isAuthenticated, isAuthCheckLoading, hasSeenOnboarding, segments, user]);

  // Show a native loading state while auth is initializing or fonts are loading
  if (isAuthCheckLoading || (!fontsLoaded && !fontError)) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#FFFFFF' }}>
        <ActivityIndicator size="large" color="#FF4B4B" />
      </View>
    );
  }

  return (
    <ThemeProvider value={DefaultTheme}>
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="(auth)" options={{ headerShown: false }} />
        <Stack.Screen name="onboarding" options={{ headerShown: false }} />
        <Stack.Screen name="modal" options={{ presentation: 'modal', title: 'Modal' }} />
        <Stack.Screen name="worker-profile" options={{ title: 'Worker Profile' }} />
      </Stack>
      <StatusBar style="auto" />
    </ThemeProvider>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <SocketProvider>
        <JobProvider>
          <NotificationProvider>
            <RootLayoutNav />
          </NotificationProvider>
        </JobProvider>
      </SocketProvider>
    </AuthProvider>
  );
}
