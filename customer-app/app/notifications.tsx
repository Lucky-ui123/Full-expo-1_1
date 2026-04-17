import React, { useContext, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl, SafeAreaView, StatusBar, Platform } from 'react-native';
import { useRouter, Stack } from 'expo-router';
import { NotificationContext } from '../contexts/NotificationContext';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../design-system/colors';
import { radius } from '../design-system/radius';
import { shadows } from '../design-system/shadows';
import { PremiumHeader } from '../components/PremiumHeader';

export default function NotificationsScreen() {
  const context = useContext(NotificationContext);
  const router = useRouter();

  if (!context) return null;
  const { notifications, markAsRead, refreshNotifications } = context;
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    await refreshNotifications();
    setRefreshing(false);
  };

  const getIconConfig = (type: string, read: boolean) => {
    const baseColor = read ? colors.text.light : colors.primary.base;
    switch (type) {
      case 'JOB_APPLIED': return { name: 'person-add', color: baseColor };
      case 'MESSAGE': return { name: 'chatbubble-ellipses', color: baseColor };
      case 'STATUS_CHANGE': return { name: 'analytics', color: baseColor };
      default: return { name: 'notifications', color: baseColor };
    }
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMs = now.getTime() - date.getTime();
    const diffInMins = Math.floor(diffInMs / (1000 * 60));
    const diffInHours = Math.floor(diffInMs / (1000 * 60 * 60));
    
    if (diffInMins < 1) return 'Just now';
    if (diffInMins < 60) return `${diffInMins}m ago`;
    if (diffInHours < 24) return `${diffInHours}h ago`;
    return date.toLocaleDateString();
  };

  const handleNotificationPress = (notif: any) => {
    if (!notif.read) {
      markAsRead(notif.id);
    }
    // Route logic can go here if backends provide deep links
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <Stack.Screen options={{ headerShown: false }} />
      
      <PremiumHeader 
        title="Notifications" 
        subtitle="ACTIVITY LOG" 
        showBackButton={true}
        rightComponent={
          <TouchableOpacity style={styles.headerActionBtn} onPress={refreshNotifications}>
            <Ionicons name="checkmark-done" size={22} color="#FFF" />
          </TouchableOpacity>
        }
      />

      <ScrollView 
        contentContainerStyle={[styles.content, notifications.length === 0 && { flex: 1, justifyContent: 'center' }]}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary.base} />}
        showsVerticalScrollIndicator={false}
      >
        {notifications.length === 0 ? (
          <View style={styles.emptyContainer}>
            <View style={styles.emptyIconCircle}>
              <Ionicons name="notifications-off-outline" size={48} color={colors.text.light} />
            </View>
            <Text style={styles.emptyTitle}>All Caught Up!</Text>
            <Text style={styles.emptySubtitle}>No new notifications. We'll alert you when there's an update on your bookings.</Text>
          </View>
        ) : (
          notifications.map((notif) => {
            const iconConfig = getIconConfig(notif.type, notif.read);
            return (
              <TouchableOpacity 
                key={notif.id} 
                style={[styles.card, !notif.read && styles.unreadCard]}
                onPress={() => handleNotificationPress(notif)}
                activeOpacity={0.7}
              >
                <View style={[styles.iconContainer, { backgroundColor: iconConfig.color + '10' }]}>
                  <Ionicons name={iconConfig.name as any} size={22} color={iconConfig.color} />
                </View>
                <View style={styles.textContainer}>
                  <View style={styles.titleRow}>
                    <Text style={[styles.notifTitle, !notif.read && styles.unreadTitle]}>{notif.title}</Text>
                    <Text style={styles.time}>{formatTime(notif.createdAt)}</Text>
                  </View>
                  <Text style={styles.message} numberOfLines={2}>{notif.message}</Text>
                </View>
                {!notif.read && <View style={styles.unreadDot} />}
              </TouchableOpacity>
            );
          })
        )}
        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.neutral.background },
  redHeader: { 
    backgroundColor: colors.primary.base, 
    paddingTop: Platform.OS === 'ios' ? 60 : (StatusBar.currentHeight || 24) + 10,
    paddingBottom: 25,
    borderBottomLeftRadius: 30, 
    borderBottomRightRadius: 30,
    ...shadows.md
  },
  headerContent: { paddingHorizontal: 24 },
  headerActionBtn: { width: 44, height: 44, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center' },
  premiumHeaderTitle: { fontSize: 24, fontWeight: '900', color: '#FFF' },
  headerSubtitle: { fontSize: 10, color: 'rgba(255,255,255,0.7)', fontWeight: '800', letterSpacing: 2, marginBottom: 4 },
  content: { padding: 24, paddingTop: 10 },
  emptyContainer: { alignItems: 'center', paddingHorizontal: 40 },
  emptyIconCircle: { width: 100, height: 100, borderRadius: 50, backgroundColor: colors.neutral.divider + '40', justifyContent: 'center', alignItems: 'center', marginBottom: 24 },
  emptyTitle: { fontSize: 22, fontWeight: '900', color: colors.text.primary, marginBottom: 12 },
  emptySubtitle: { fontSize: 15, color: colors.text.light, textAlign: 'center', lineHeight: 22, fontWeight: '500' },
  card: { flexDirection: 'row', backgroundColor: '#FFF', padding: 20, borderRadius: 20, marginBottom: 16, ...shadows.card, alignItems: 'center' },
  unreadCard: { borderWidth: 1, borderColor: colors.primary.base + '20' },
  iconContainer: { width: 48, height: 48, borderRadius: 16, justifyContent: 'center', alignItems: 'center', marginRight: 16 },
  textContainer: { flex: 1 },
  titleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 6 },
  notifTitle: { fontSize: 16, fontWeight: '700', color: colors.text.primary, flex: 1, marginRight: 10 },
  unreadTitle: { color: colors.text.primary },
  time: { fontSize: 11, color: colors.text.light, fontWeight: '700' },
  message: { fontSize: 14, color: colors.text.secondary, lineHeight: 20, fontWeight: '500' },
  unreadDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.primary.base, marginLeft: 12, borderWidth: 2, borderColor: '#FFF' },
});
