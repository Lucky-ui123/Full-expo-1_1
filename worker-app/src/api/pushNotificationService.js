import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { Platform } from 'react-native';
import axios from 'axios';
import { BASE_URL } from '../api/config';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';
export async function registerForPushNotificationsAsync(userId) {
  let token;

  if (Platform.OS === 'web') {
    return null;
  }

  if (Device.isDevice) {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }
    if (finalStatus !== 'granted') {
      console.log('Failed to get push token for push notification!');
      return null;
    }
    
    // Get the token specifically for Expo
    try {
        const projectId = Constants.expoConfig?.extra?.eas?.projectId;
        
        if (!projectId) {
            console.log('[PUSH] No eas.projectId found in app.json. Please run `eas init` to enable push notifications.');
            return null;
        }

        token = (await Notifications.getExpoPushTokenAsync({
            projectId,
        })).data;
        console.log('[PUSH] Token generated:', token);
    } catch (e) {
        console.error('[PUSH] Error getting expo push token:', e);
        return null;
    }
  } else {
    console.log('Must use physical device for Push Notifications');
    return null;
  }

  if (Platform.OS === 'android') {
    Notifications.setNotificationChannelAsync('default', {
      name: 'default',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#FF231F7C',
    });
  }

  // Save the token to the backend
  if (token && userId) {
    try {
      const userToken = await AsyncStorage.getItem('token');
      await axios.patch(`${BASE_URL}/users/${userId}`, 
        { pushToken: token },
        { headers: { Authorization: `Bearer ${userToken}` } }
      );
      console.log('[PUSH] Token saved to server successfully');
    } catch (err) {
      console.error('[PUSH] Failed to save token to server:', err.message);
    }
  }

  return token;
}

// Configure how non-foreground notifications are handled
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});
