import React, { createContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import client from '../api/client';
import { registerForPushNotificationsAsync } from '../api/pushNotificationService';

export const AuthContext = createContext<any>(null);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<any>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isAuthCheckLoading, setIsAuthCheckLoading] = useState(true);
  const [hasSeenOnboarding, setHasSeenOnboarding] = useState(false);

  useEffect(() => {
    const loadUser = async () => {
      try {
        console.log('[DEBUG-USER] Auth: Checking token...');
        const seenOnboarding = await AsyncStorage.getItem('hasSeenOnboarding');
        if (seenOnboarding === 'true') {
          setHasSeenOnboarding(true);
        }

        const token = await AsyncStorage.getItem('userToken');
        if (token) {
          console.log('[DEBUG-USER] Auth: Token found, calling /auth/me...');
          const res = await client.get('/auth/me');
          console.log('[DEBUG-USER] Auth: Response success:', res.data?.success);
          if (res.data?.success) {
            setUser(res.data.user);
            setIsAuthenticated(true);
            // Register for push notifications
            registerForPushNotificationsAsync(res.data.user.id).catch(console.error);
          }
        } else {
          console.log('[DEBUG-USER] Auth: No token, redirecting to login.');
        }
      } catch (err: any) {
        console.log('[DEBUG-USER] Auth: Error:', err.message);
        await AsyncStorage.removeItem('userToken');
      } finally {
        // This ALWAYS runs — even if we enter the else branch
        console.log('[DEBUG-USER] Auth: Loading complete.');
        setIsAuthCheckLoading(false);
      }
    };
    loadUser();
  }, []);

  const login = async (phone: string) => {
    setIsLoading(true);
    try {
      await client.post('/auth/send-otp', { phone, role: 'CUSTOMER' });
    } catch (err) {
      console.error('Failed to send OTP:', err);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const verifyOtp = async (phone: string, otp: string) => {
    setIsLoading(true);
    try {
      const res = await client.post('/auth/verify-otp', { phone, otp, role: 'CUSTOMER' });
      if (res.data?.success) {
        const { token, user } = res.data;
        await AsyncStorage.setItem('userToken', token);
        setUser(user);
        setIsAuthenticated(true);
        // Register for push notifications after first login
        registerForPushNotificationsAsync(user.id).catch(console.error);
      }
    } catch (err) {
      console.error('Failed to verify OTP:', err);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const updateProfile = async (profileData: any, preventAutoNavigate: boolean = false) => {
    if (!user) return;
    setIsLoading(true);
    try {
      const res = await client.patch(`/users/${user.id}`, profileData);
      if (res.data?.status === 'success') {
        const updatedUser = res.data.data.user;
        if (!preventAutoNavigate) {
          setUser(updatedUser);
        }
        return updatedUser;
      }
      return null;
    } catch (err) {
      console.error('Failed to update profile:', err);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    setIsLoading(true);
    try {
      await AsyncStorage.removeItem('userToken');
      setUser(null);
      setIsAuthenticated(false);
    } catch (err) {
      console.error('Failed to logout', err);
    } finally {
      setIsLoading(false);
    }
  };

  const finalizeOnboarding = (updatedUser: any) => {
    setUser(updatedUser);
  };

  const completeAppOnboarding = async () => {
    try {
      await AsyncStorage.setItem('hasSeenOnboarding', 'true');
      setHasSeenOnboarding(true);
    } catch (err) {
      console.error('Failed to save app onboarding state:', err);
    }
  };

  return (
    <AuthContext.Provider value={{
      user,
      isAuthenticated,
      isLoading,
      isAuthCheckLoading,
      hasSeenOnboarding,
      login,
      verifyOtp,
      updateProfile,
      finalizeOnboarding,
      completeAppOnboarding,
      logout
    }}>
      {children}
    </AuthContext.Provider>
  );
};
