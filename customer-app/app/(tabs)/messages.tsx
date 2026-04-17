import React, { useContext, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, SafeAreaView, TouchableOpacity, RefreshControl, ActivityIndicator, StatusBar, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { JobContext } from '../../contexts/JobContext';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../design-system/colors';
import { spacing } from '../../design-system/spacing';
import { radius } from '../../design-system/radius';
import { shadows } from '../../design-system/shadows';
import { PremiumHeader } from '../../components/PremiumHeader';

const Card = ({ children, style }: { children: React.ReactNode, style?: any }) => (
  <View style={[styles.card, style]}>{children}</View>
);

const DUMMY_CHATS: any[] = [];

export default function MessagesScreen() {
  const router = useRouter();
  const { conversations, isLoadingMessages, fetchConversations } = useContext(JobContext);

  useEffect(() => {
    fetchConversations();
  }, []);

  const renderChat = ({ item }: { item: any }) => {
    const lastMessage = item.messages?.[0];
    const initial = (item.job?.title || 'J').charAt(0);
    
    return (
      <TouchableOpacity 
        activeOpacity={0.8}
        onPress={() => router.push({
          pathname: '/conversation',
          params: { chatId: item.id, jobTitle: item.job?.title }
        })}
      >
        <Card style={styles.messageCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initial}</Text>
          </View>
          <View style={styles.messageContent}>
            <View style={styles.messageHeader}>
              <Text style={styles.name} numberOfLines={1}>{item.job?.title || 'Job Chat'}</Text>
              <Text style={styles.time}>
                {lastMessage ? new Date(lastMessage.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
              </Text>
            </View>
            <View style={styles.messageFooter}>
              <Text style={styles.lastMessage} numberOfLines={1}>
                {lastMessage ? lastMessage.text : 'No messages yet'}
              </Text>
              <Ionicons name="chevron-forward" size={16} color={colors.text.light} />
            </View>
          </View>
        </Card>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <PremiumHeader title="Messages" />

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
              <View style={styles.emptyIconWrap}>
                 <Ionicons name="chatbubbles-outline" size={64} color={colors.primary.base} />
              </View>
              <Text style={styles.emptyTitle}>No messages yet</Text>
              <Text style={styles.emptySubtitle}>When you start a conversation with a worker, your messages will appear here.</Text>
            </View>
          )
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.neutral.background },
  listContent: { paddingHorizontal: 20, paddingTop: 10, paddingBottom: 40 },
  card: { backgroundColor: '#FFF', borderRadius: radius.card, padding: 16, ...shadows.card, marginBottom: 12 },
  messageCard: { flexDirection: 'row', alignItems: 'center' },
  avatar: { width: 60, height: 60, borderRadius: 30, backgroundColor: colors.primary.base, justifyContent: 'center', alignItems: 'center', marginRight: 16 },
  avatarText: { color: '#FFF', fontSize: 24, fontWeight: '800' },
  messageContent: { flex: 1 },
  messageHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  name: { fontSize: 17, fontWeight: '800', color: colors.text.primary, flex: 1, marginRight: 8 },
  time: { fontSize: 12, color: colors.text.light, fontWeight: '600' },
  messageFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  lastMessage: { fontSize: 14, color: colors.text.secondary, flex: 1, fontWeight: '500' },
  emptyContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 40 },
  emptyIconWrap: { width: 100, height: 100, borderRadius: 50, backgroundColor: 'rgba(255,75,75,0.1)', justifyContent: 'center', alignItems: 'center', marginBottom: 20 },
  emptyTitle: { fontSize: 22, fontWeight: '800', color: colors.text.primary, marginBottom: 12 },
  emptySubtitle: { fontSize: 15, color: colors.text.secondary, textAlign: 'center', lineHeight: 22 },
});
