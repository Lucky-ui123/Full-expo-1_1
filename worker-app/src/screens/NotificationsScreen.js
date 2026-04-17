import React, { useContext, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl, SafeAreaView, Platform, StatusBar } from 'react-native';
import { NotificationContext } from '../context/NotificationContext';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../design-system/colors';
import { spacing } from '../../design-system/spacing';
import { radius } from '../../design-system/radius';
import { shadows } from '../../design-system/shadows';
import EmptyState from '../components/EmptyState';
import { PremiumHeader } from '../components/PremiumHeader';

export default function NotificationsScreen({ navigation }) {
  const { notifications, markAsRead, refreshNotifications } = useContext(NotificationContext);
  const [refreshing, setRefreshing] = React.useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    await refreshNotifications();
    setRefreshing(false);
  };

  const getIcon = (type) => {
    switch (type) {
      case 'JOB_APPLIED': return <Ionicons name="briefcase" size={20} color={colors.primary.base} />;
      case 'HIRED': return <Ionicons name="card" size={20} color={colors.status.success} />;
      case 'MESSAGE': return <Ionicons name="chatbubble" size={20} color={colors.status.warning} />;
      default: return <Ionicons name="notifications" size={20} color={colors.primary.base} />;
    }
  };

  const getBgColor = (type) => {
    switch (type) {
      case 'HIRED': return { backgroundColor: 'rgba(34,197,94,0.1)' };
      case 'MESSAGE': return { backgroundColor: 'rgba(255,149,0,0.1)' };
      default: return { backgroundColor: 'rgba(255,75,75,0.1)' };
    }
  };

  const formatTime = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMs = now - date;
    const diffInMins = Math.floor(diffInMs / (1000 * 60));
    const diffInHours = Math.floor(diffInMs / (1000 * 60 * 60));
    
    if (diffInMins < 1) return 'Just now';
    if (diffInMins < 60) return `${diffInMins}m ago`;
    if (diffInHours < 24) return `${diffInHours}h ago`;
    return date.toLocaleDateString();
  };

  const handleNotificationPress = (notif) => {
    if (!notif.read) {
      markAsRead(notif.id);
    }
    // Logic for navigation based on type could be added here
    if (notif.type === 'MESSAGE' && notif.relatedId) {
      // navigation.navigate('Chat', { chatId: notif.relatedId });
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <PremiumHeader 
        title="Notifications" 
        showBackButton={true}
      />

      <ScrollView 
        contentContainerStyle={[styles.content, notifications.length === 0 && { flex: 1, justifyContent: 'center' }]}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary.base} />}
        showsVerticalScrollIndicator={false}
      >
        {notifications.length === 0 ? (
          <EmptyState 
            Icon={() => <Ionicons name="notifications-off-outline" size={48} color={colors.text.light} />}
            title="All Set!"
            message="You don't have any notifications right now."
          />
        ) : (
          notifications.map((notif) => (
            <TouchableOpacity 
              key={notif.id} 
              style={[styles.card, !notif.read && styles.unreadCard]}
              onPress={() => handleNotificationPress(notif)}
              activeOpacity={0.8}
            >
              <View style={[styles.iconContainer, getBgColor(notif.type)]}>
                {getIcon(notif.type)}
              </View>
              <View style={styles.textContainer}>
                <View style={styles.titleRow}>
                  <Text style={[styles.title, !notif.read && styles.unreadTitle]}>{notif.title}</Text>
                  <Text style={styles.time}>{formatTime(notif.createdAt)}</Text>
                </View>
                <Text style={styles.message} numberOfLines={2}>{notif.message}</Text>
              </View>
              {!notif.read && <View style={styles.unreadDot} />}
            </TouchableOpacity>
          ))
        )}
        <View style={{ height: spacing.xl }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.neutral.background },

  content: { padding: 20 },
  card: { flexDirection: 'row', backgroundColor: '#FFF', padding: 18, borderRadius: 20, marginBottom: 12, ...shadows.sm, borderWidth: 1, borderColor: colors.neutral.divider },
  unreadCard: { backgroundColor: 'rgba(255,75,75,0.02)', borderColor: 'rgba(255,75,75,0.1)' },
  iconContainer: { width: 48, height: 48, borderRadius: 24, justifyContent: 'center', alignItems: 'center', marginRight: 16 },
  textContainer: { flex: 1 },
  titleRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  title: { fontSize: 15, fontWeight: '700', color: colors.text.primary },
  unreadTitle: { color: colors.primary.base },
  time: { fontSize: 11, color: colors.text.light, fontWeight: '600' },
  message: { fontSize: 14, color: colors.text.secondary, lineHeight: 20 },
  unreadDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.primary.base, marginTop: 4, marginLeft: 8 }
});
