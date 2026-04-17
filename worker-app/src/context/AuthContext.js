import React, { createContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import client from '../api/client';
import { registerForPushNotificationsAsync } from '../api/pushNotificationService';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(false); // Action-specific loading
  const [isAuthCheckLoading, setIsAuthCheckLoading] = useState(true); // Initial token check loading
  const [hasSeenOnboarding, setHasSeenOnboarding] = useState(false); // Initial app onboarding flag

  useEffect(() => {
    let isMounted = true;
    let fallbackTimer;
    const loadUser = async () => {
      fallbackTimer = setTimeout(() => {
        if (isMounted) {
          console.log('[DEBUG] Auth: Fallback timer triggered. Force stopping load.');
          setIsAuthCheckLoading(false);
        }
      }, 5000);

      try {
        console.log('[DEBUG] Auth: Checking stored data...');
        // Wrap AsyncStorage calls in races to prevent infinite hanging
        const seenOnboardingPromise = AsyncStorage.getItem('hasSeenOnboarding');
        const seenOnboarding = await Promise.race([
          seenOnboardingPromise,
          new Promise(resolve => setTimeout(() => resolve(null), 2000))
        ]);

        if (seenOnboarding === 'true') {
          if (isMounted) setHasSeenOnboarding(true);
        }
        
        const tokenPromise = AsyncStorage.getItem('workerToken');
        const token = await Promise.race([
          tokenPromise,
          new Promise(resolve => setTimeout(() => resolve(null), 2000))
        ]);
        if (token) {
          console.log('[DEBUG] Auth: Token found, calling /auth/me...');
          // Race the API call against a 4-second timeout so the app never gets stuck loading
          let timeoutId;
          const timeoutPromise = new Promise((_, reject) => {
            timeoutId = setTimeout(() => reject(new Error('AUTH_TIMEOUT')), 4000);
          });
          
          try {
            const res = await Promise.race([client.get('/auth/me'), timeoutPromise]);
            clearTimeout(timeoutId);
            if (res.data?.success && isMounted) {
              setUser(res.data.user);
              setIsAuthenticated(true);
              // Register for push notifications
              registerForPushNotificationsAsync(res.data.user.id).catch(console.error);
            }
          } catch (apiErr) {
            clearTimeout(timeoutId);
            throw apiErr;
          }
        } else {
          console.log('[DEBUG] Auth: No token found.');
        }
      } catch (err) {
        console.log('[DEBUG] Auth: Error during initialization:', err.message);
        // Only clear token if it was a real auth failure, not a network timeout
        if (err.message !== 'AUTH_TIMEOUT') {
          AsyncStorage.removeItem('workerToken').catch(e => console.log('Remove token err', e)); // fire-and-forget, no await
        }
      } finally {
        if (isMounted) {
          clearTimeout(fallbackTimer);
          console.log('[DEBUG] Auth: Loading complete.');
          setIsAuthCheckLoading(false);
        }
      }
    };

    loadUser();

    return () => {
      isMounted = false;
      clearTimeout(fallbackTimer);
    };
  }, []);

  const login = async (phone) => {
    setIsLoading(true);
    try {
      await client.post('/auth/send-otp', { phone, role: 'WORKER' });
      // OTP sent successfully
    } catch (err) {
      console.error('Failed to send OTP:', err.response?.data || err.message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const verifyOtp = async (phone, otp) => {
    setIsLoading(true);
    try {
      const res = await client.post('/auth/verify-otp', { phone, otp, role: 'WORKER' });
      if (res.data?.success) {
        const { token, user } = res.data;
        await AsyncStorage.setItem('workerToken', token);
        setUser(user);
        setIsAuthenticated(true);
        // Register for push notifications after first login
        registerForPushNotificationsAsync(user.id).catch(console.error);
      }
    } catch (err) {
      console.error('Failed to verify OTP:', err.response?.data || err.message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const updateProfile = async (profileData) => {
    try {
      if (!user) return;
      console.log('[AuthContext] updateProfile called with:', profileData);
      setIsLoading(true);

      // Update name, city, and skills on the Worker model in one go
      const updateData = {};
      if (profileData.name) updateData.name = profileData.name;
      if (profileData.city) updateData.city = profileData.city;
      if (profileData.roles || profileData.skills) {
        updateData.skills = profileData.roles || profileData.skills;
      }
      if (profileData.profileImage) updateData.profileImage = profileData.profileImage;
      
      if (Object.keys(updateData).length > 0) {
        console.log('[AuthContext] Patching worker with data:', updateData);
        const patchRes = await client.patch(`/workers/${user.id}`, updateData);
        console.log('[AuthContext] Patch response status:', patchRes.status);
      }

      // Re-fetch user to get the latest state including any DB-side changes
      console.log('[AuthContext] Re-fetching account data...');
      const res = await client.get('/auth/me');
      if (res.data?.success) {
        const updatedUser = res.data.user;
        console.log('[AuthContext] Re-fetch successful. profileCompleted status:', updatedUser.profileCompleted);
        setUser({ 
          ...updatedUser, 
          ...profileData, // Prioritize updated data from client
          city: profileData.city || updatedUser.city, 
          roles: profileData.roles || updatedUser.roles || [] 
        });
      } else {
        console.log('[AuthContext] Re-fetch failed or returned non-success, using optimistic update.');
        setUser(prev => ({ ...prev, ...profileData }));
      }
    } catch (err) {
      console.error('[AuthContext] updateProfile error:', err.response?.data || err.message);
      setUser(prev => ({ ...prev, ...profileData }));
    } finally {
      setIsLoading(false);
    }
  };

  const completeOnboarding = async (onboardingData) => {
    try {
      if (!user) return;
      console.log('[AuthContext] completeOnboarding called with:', onboardingData);
      setIsLoading(true);

      const res = await client.put('/auth/onboarding', {
        ...onboardingData,
        skills: onboardingData.roles || onboardingData.skills || []
      });
      
      if (res.data?.success) {
        console.log('[AuthContext] completeOnboarding API success');
        // Return user to caller instead of setting it immediately, avoiding premature navigation
        return res.data.user;
      }
      console.log('[AuthContext] completeOnboarding API failure');
      return null;
    } catch (err) {
      console.error('[AuthContext] completeOnboarding error:', err.response?.data || err.message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const finalizeOnboarding = (updatedUser) => {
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

  const logout = async () => {
    setIsLoading(true);
    try {
      await AsyncStorage.removeItem('workerToken');
      setUser(null);
      setIsAuthenticated(false);
    } catch (err) {
      console.error('Failed to logout', err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthContext.Provider value={{
      user,
      isAuthenticated,
      isLoading,
      isAuthCheckLoading,
      hasSeenOnboarding,
      login, // accepts phone
      verifyOtp, // accepts phone, otp
      updateProfile,
      finalizeOnboarding,
      completeAppOnboarding,
      completeOnboarding,
      logout
    }}>
      {children}
    </AuthContext.Provider>
  );
};
