import React, { useContext, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, SafeAreaView, TouchableOpacity, RefreshControl, ActivityIndicator, Platform, StatusBar } from 'react-native';
import { JobContext } from '../context/JobContext';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../design-system/colors';
import { spacing } from '../../design-system/spacing';
import { radius } from '../../design-system/radius';
import { shadows } from '../../design-system/shadows';
import { PremiumHeader } from '../components/PremiumHeader';

const Card = ({ children, style }) => (
  <View style={[styles.card, style]}>{children}</View>
);

export default function MessagesScreen({ navigation }) {
  const { conversations, isLoadingMessages, fetchConversations } = useContext(JobContext);

  useEffect(() => {
    fetchConversations();
  }, []);

  const renderChat = ({ item }) => {
    const lastMessage = item.messages?.[0];
    const isGroup = item.type === 'GROUP';
    
    return (
      <TouchableOpacity 
        activeOpacity={0.8}
        onPress={() => navigation.navigate('DirectChat', { 
          chatId: item.id, 
          jobTitle: isGroup ? 'Event Team Chat' : (item.job?.title || 'Private Chat') 
        })}
      >
        <Card style={styles.messageCard}>
          <View style={[styles.avatar, { backgroundColor: isGroup ? 'rgba(34,197,94,0.1)' : 'rgba(255,75,75,0.1)' }]}>
            <Ionicons 
              name={isGroup ? "people" : "chatbubble-ellipses"} 
              size={26} 
              color={isGroup ? colors.status.success : colors.primary.base} 
            />
          </View>
          <View style={styles.messageContent}>
            <View style={styles.messageHeader}>
              <Text style={styles.name} numberOfLines={1}>
                  {isGroup ? `Team: ${item.job?.title || 'Job'}` : (item.job?.title || 'Employer')}
              </Text>
              <Text style={styles.time}>
                {lastMessage ? new Date(lastMessage.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
              </Text>
            </View>
            <View style={styles.messageFooter}>
              <Text style={styles.lastMessage} numberOfLines={1}>
                {lastMessage ? lastMessage.text : 'No messages yet'}
              </Text>
              {item.unreadCount > 0 && (
                <View style={styles.unreadBadge}>
                  <Text style={styles.unreadText}>{item.unreadCount}</Text>
                </View>
              )}
            </View>
          </View>
        </Card>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <PremiumHeader 
        title="Messages" 
        subtitle="COMMUNICATIONS"
        showBackButton={false}
      />

      <FlatList
        data={conversations}
        keyExtractor={item => item.id}
        renderItem={renderChat}
        contentContainerStyle={[styles.listContent, conversations.length === 0 && { flex: 1, justifyContent: 'center' }]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl 
            refreshing={isLoadingMessages} 
            onRefresh={fetchConversations}
            tintColor={colors.primary.base}
          />
        }
        ListEmptyComponent={
          isLoadingMessages ? (
            <ActivityIndicator size="large" color={colors.primary.base} />
          ) : (
            <View style={styles.emptyContainer}>
              <Ionicons name="chatbubbles-outline" size={64} color={colors.text.light} />
              <Text style={styles.emptyTitle}>No messages yet</Text>
              <Text style={styles.emptySubtitle}>When an employer contacts you or a team chat starts, they will appear here.</Text>
            </View>
          )
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.neutral.background },
  listContent: { padding: 20 },
  card: { backgroundColor: '#FFF', borderRadius: 20, padding: 16, ...shadows.sm, borderWidth: 1, borderColor: colors.neutral.divider, flexDirection: 'row', alignItems: 'center' },
  messageCard: { marginBottom: 12 },
  avatar: { width: 60, height: 60, borderRadius: 30, marginRight: 16, justifyContent: 'center', alignItems: 'center' },
  messageContent: { flex: 1 },
  messageHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  name: { fontSize: 17, fontWeight: '700', color: colors.text.primary, flex: 1, marginRight: 8 },
  time: { fontSize: 12, color: colors.text.light, fontWeight: '600' },
  messageFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  lastMessage: { fontSize: 14, color: colors.text.secondary, flex: 1 },
  unreadBadge: { backgroundColor: colors.primary.base, minWidth: 20, height: 20, borderRadius: 10, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 6 },
  unreadText: { color: '#FFF', fontSize: 10, fontWeight: '800' },
  emptyContainer: { alignItems: 'center', padding: 40, gap: 16 },
  emptyTitle: { fontSize: 22, fontWeight: '800', color: colors.text.primary },
  emptySubtitle: { fontSize: 15, color: colors.text.secondary, textAlign: 'center', lineHeight: 22 },
});
