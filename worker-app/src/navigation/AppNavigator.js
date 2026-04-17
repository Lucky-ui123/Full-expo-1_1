import React, { useContext } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { AuthContext } from '../context/AuthContext';
import { Home, Clock, User, MessageSquare, Search } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '../constants/Theme';
import { colors } from '../../design-system/colors';

// Auth Screens
import LoginScreen from '../screens/auth/LoginScreen';
import OtpScreen from '../screens/auth/OtpScreen';
import AppOnboardingScreen from '../screens/auth/AppOnboardingScreen';
import OnboardingProfileScreen from '../screens/auth/OnboardingProfileScreen';
import OnboardingAvailabilityScreen from '../screens/auth/OnboardingAvailabilityScreen';
import SetupProfileScreen from '../screens/auth/SetupProfileScreen';

// Main Tab Screens
import HomeScreen from '../screens/HomeScreen';
import EarningsScreen from '../screens/EarningsScreen';
import JobsScreen from '../screens/JobsScreen';
import ProfileScreen from '../screens/ProfileScreen';
import BrowseHotelsScreen from '../screens/BrowseHotelsScreen';

// Stack Screens
import JobRequestScreen from '../screens/JobRequestScreen';
import JobDetailsScreen from '../screens/JobDetailsPremium';
import RatingScreen from '../screens/RatingScreen';
import SettingsScreen from '../screens/SettingsScreen';
import HotelDetailsScreen from '../screens/HotelDetailsScreen';
import NotificationsScreen from '../screens/NotificationsScreen';
import MessagesScreen from '../screens/MessagesScreen';
import ChatScreen from '../screens/ChatScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();





const MainTabs = () => {
  const insets = useSafeAreaInsets();
  
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors?.primary?.base || '#FF4B4B',
        tabBarInactiveTintColor: colors?.text?.light || '#9A9A9A',
        tabBarStyle: { 
          paddingBottom: Math.max(insets.bottom, 8), 
          height: 64 + Math.max(insets.bottom, 0),
          borderTopWidth: 1,
          borderTopColor: colors?.neutral?.divider || '#F0F0F0',
        },
        tabBarIcon: ({ color, size }) => {
        const iconSize = 24;
        if (route.name === 'Home') return <Home color={color} size={iconSize} />;
        if (route.name === 'Search') return <Search color={color} size={iconSize} />;
        if (route.name === 'Jobs') return <Clock color={color} size={iconSize} />;
        if (route.name === 'Messages') return <MessageSquare color={color} size={iconSize} />;
        if (route.name === 'Profile') return <User color={color} size={iconSize} />;
      },
    })}
  >
    <Tab.Screen name="Home" component={HomeScreen} />
    <Tab.Screen name="Search" component={BrowseHotelsScreen} />
    <Tab.Screen name="Jobs" component={JobsScreen} />
    <Tab.Screen name="Messages" component={MessagesScreen} />
    <Tab.Screen name="Profile" component={ProfileScreen} />

  </Tab.Navigator>
  );
};





export default function AppNavigator() {
  const { isAuthenticated, user, isAuthCheckLoading, hasSeenOnboarding } = useContext(AuthContext);

  if (isAuthCheckLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors?.neutral?.background || '#F6F7F9' }}>
        <ActivityIndicator size="large" color={colors?.primary?.base || '#FF4B4B'} />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!hasSeenOnboarding ? (
          <Stack.Screen name="AppOnboarding" component={AppOnboardingScreen} />
        ) : !isAuthenticated ? (
          <>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Otp" component={OtpScreen} />
          </>
        ) : !user?.profileCompleted ? (
          <>
            <Stack.Screen name="OnboardingProfile" component={SetupProfileScreen} />
            <Stack.Screen name="OnboardingAvailability" component={OnboardingAvailabilityScreen} />
          </>
        ) : (
          <>
            <Stack.Screen name="MainTabs" component={MainTabs} />
            <Stack.Screen name="JobRequest" component={JobRequestScreen} options={{ presentation: 'modal' }} />
            <Stack.Screen name="JobDetails" component={JobDetailsScreen} />
            <Stack.Screen name="Rating" component={RatingScreen} />
            <Stack.Screen name="Settings" component={SettingsScreen} />
            <Stack.Screen name="Search" component={BrowseHotelsScreen} />
            <Stack.Screen name="HotelDetails" component={HotelDetailsScreen} />
            <Stack.Screen name="Earnings" component={EarningsScreen} />
            <Stack.Screen name="Notifications" component={NotificationsScreen} />
            <Stack.Screen name="DirectChat" component={ChatScreen} />
            <Stack.Screen name="SetupProfile" component={SetupProfileScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
