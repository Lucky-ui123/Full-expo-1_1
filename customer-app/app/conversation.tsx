import React, { useState, useEffect, useContext, useRef } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, FlatList, TextInput, KeyboardAvoidingView, Platform, ActivityIndicator, StatusBar, Alert, Image } from 'react-native';
import { useRouter, useLocalSearchParams, Stack } from 'expo-router';
import { JobContext } from '../contexts/JobContext';
import { AuthContext } from '../contexts/AuthContext';
import { SocketContext } from '../contexts/SocketContext';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../design-system/colors';
import { radius } from '../design-system/radius';
import { shadows } from '../design-system/shadows';
import { PremiumHeader } from '../components/PremiumHeader';

export default function ConversationScreen() {
  const router = useRouter();
  const { chatId, jobTitle } = useLocalSearchParams();
  const { fetchMessages, sendMessageToChat, deleteMessage, markMessagesAsRead } = useContext(JobContext);
  const { user } = useContext(AuthContext);
  const socket = useContext(SocketContext);

  const [messages, setMessages] = useState<any[]>([]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);
  
  const pollInterval = useRef<any>(null);

  const loadMessages = async () => {
    if (!chatId) return;
    try {
      const data = await fetchMessages(chatId as string);
      setMessages(data.reverse()); // Reverse for inverted FlatList
    } catch (err) {
      console.error('Error loading messages:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadMessages();
    markMessagesAsRead(chatId as string);

    if (socket) {
      socket.emit('joinChat', chatId);

      const handleNewMessage = (message: any) => {
        if (message.chatId === chatId) {
          setMessages((prev: any[]) => {
            const exists = prev.find(m => m.id === message.id);
            if (exists) return prev;
            return [message, ...prev];
          });
          
          if (message.senderId !== user?.id) {
            markMessagesAsRead(chatId as string);
            socket.emit('messageRead', { messageId: message.id, chatId, senderId: user?.id });
          }
        }
      };

      const handleStatusUpdate = ({ messageId, status }: any) => {
        setMessages((prev: any[]) => prev.map(m => m.id === messageId ? { ...m, status } : m));
      };

      const handleDeletedUpdate = ({ messageId }: any) => {
        setMessages((prev: any[]) => prev.map(m => m.id === messageId ? { ...m, isDeleted: true, text: 'This message was deleted' } : m));
      };

      socket.on('newMessage', handleNewMessage);
      socket.on('messageStatusUpdate', handleStatusUpdate);
      socket.on('messageDeleted', handleDeletedUpdate);

      return () => {
        socket.off('newMessage', handleNewMessage);
        socket.off('messageStatusUpdate', handleStatusUpdate);
        socket.off('messageDeleted', handleDeletedUpdate);
      };
    }
  }, [chatId, socket]);

  const handleSend = async () => {
    if (!inputText.trim() || isSending) return;
    
    setIsSending(true);
    const textToSend = inputText;
    setInputText('');
    
    try {
      await sendMessageToChat(chatId as string, textToSend);
    } catch (err) {
      console.error('Failed to send message:', err);
      setInputText(textToSend);
    } finally {
      setIsSending(false);
    }
  };

  const handleDelete = (messageId: string) => {
    Alert.alert(
      "Delete Message",
      "Delete this message for everyone?",
      [
        { text: "Cancel", style: "cancel" },
        { 
          text: "Delete for Everyone", 
          style: "destructive", 
          onPress: async () => {
            try {
              await deleteMessage(messageId);
              if (socket) socket.emit('messageDeleted', { messageId, chatId });
              setMessages((prev: any[]) => prev.map(m => m.id === messageId ? { ...m, isDeleted: true, text: 'This message was deleted' } : m));
            } catch (err) {
              Alert.alert("Error", "Could not delete message.");
            }
          } 
        }
      ]
    );
  };

  const renderMessage = ({ item }: { item: any }) => {
    const isMe = item.senderRole 
      ? (item.senderId === user?.id && item.senderRole === 'CUSTOMER')
      : (item.senderId === user?.id);
    const isDeleted = item.isDeleted;
    
    return (
      <TouchableOpacity 
        onLongPress={() => isMe && !isDeleted && handleDelete(item.id)}
        activeOpacity={0.9}
        style={[styles.messageWrapper, isMe ? styles.myWrapper : styles.theirWrapper]}
      >
        <View style={[styles.bubbleContainer, isMe && { flexDirection: 'row-reverse' }]}>
          {!isMe && (
            <View style={styles.messageAvatar}>
              {item.senderImage ? (
                <Image source={{ uri: item.senderImage }} style={styles.avatarImg} />
              ) : (
                <Ionicons name="person" size={16} color={colors.text.light} />
              )}
            </View>
          )}
          <View style={[styles.messageBubble, isMe ? styles.myBubble : styles.theirBubble]}>
            <Text style={[
              styles.messageText, 
              isMe ? styles.myText : styles.theirText,
              isDeleted && styles.deletedText
            ]}>
              {isDeleted ? '🚫 This message was deleted' : item.text}
            </Text>
            <View style={styles.messageFooter}>
              <Text style={[styles.messageTime, isMe ? styles.myTime : styles.theirTime]}>
                {new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </Text>
              {isMe && !isDeleted && (
                <View style={styles.statusIndicator}>
                  {item.status === 'READ' ? (
                    <Ionicons name="checkmark-done" size={14} color="#34B7F1" />
                  ) : item.status === 'DELIVERED' ? (
                    <Ionicons name="checkmark-done" size={14} color="rgba(255,255,255,0.5)" />
                  ) : (
                    <Ionicons name="checkmark" size={14} color="rgba(255,255,255,0.5)" />
                  )}
                </View>
              )}
            </View>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <Stack.Screen options={{ headerShown: false }} />
      
      <PremiumHeader 
        title={jobTitle as string || 'Team Chat'} 
        subtitle="SECURE CHANNEL" 
        showBackButton={true}
        rightComponent={
          <TouchableOpacity style={styles.headerActionBtn}>
            <Ionicons name="ellipsis-vertical" size={20} color="#FFF" />
          </TouchableOpacity>
        }
      />

      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : undefined} 
        style={{ flex: 1 }}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >
        {isLoading ? (
          <View style={styles.center}>
            <ActivityIndicator size="large" color={colors.primary.base} />
          </View>
        ) : (
          <FlatList
            data={messages}
            keyExtractor={item => item.id}
            renderItem={renderMessage}
            contentContainerStyle={styles.listContent}
            inverted
            showsVerticalScrollIndicator={false}
          />
        )}

        <View style={styles.inputArea}>
          <View style={styles.inputContainer}>
            <TextInput
              style={styles.input}
              placeholder="Message team..."
              placeholderTextColor={colors.text.light}
              value={inputText}
              onChangeText={setInputText}
              multiline
            />
            <TouchableOpacity 
              style={[styles.sendBtn, !inputText.trim() && styles.sendBtnDisabled]} 
              onPress={handleSend}
              disabled={!inputText.trim() || isSending}
            >
              {isSending ? (
                  <ActivityIndicator color="#FFF" size="small" />
              ) : (
                  <Ionicons name="send" size={20} color="#FFF" />
              )}
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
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
  headerContent: { paddingHorizontal: 20 },
  headerActionBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center' },
  premiumHeaderTitle: { fontSize: 18, fontWeight: '900', color: '#FFF' },
  headerSubtitle: { fontSize: 9, color: 'rgba(255,255,255,0.6)', fontWeight: '800', letterSpacing: 1.5, marginBottom: 2 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  listContent: { padding: 20, paddingBottom: 10 },
  messageWrapper: { marginBottom: 16, width: '100%' },
  myWrapper: { alignItems: 'flex-end' },
  theirWrapper: { alignItems: 'flex-start' },
  messageBubble: { maxWidth: '85%', padding: 14, borderRadius: 20, ...shadows.sm },
  myBubble: { backgroundColor: colors.primary.base, borderBottomRightRadius: 4 },
  theirBubble: { backgroundColor: '#FFF', borderBottomLeftRadius: 4 },
  messageText: { fontSize: 15, lineHeight: 22, fontWeight: '500' },
  myText: { color: '#FFF' },
  theirText: { color: colors.text.primary },
  messageTime: { fontSize: 10, marginTop: 4, fontWeight: '600' },
  myTime: { color: 'rgba(255,255,255,0.5)', textAlign: 'right' },
  theirTime: { color: colors.text.light },
  inputArea: { padding: 20, backgroundColor: '#FFF', borderTopWidth: 1.5, borderTopColor: colors.neutral.divider, paddingBottom: Platform.OS === 'ios' ? 40 : 20 },
  inputContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.neutral.background, borderRadius: 24, paddingLeft: 20, paddingRight: 6, paddingVertical: 6, borderWidth: 1.5, borderColor: colors.neutral.divider },
  input: { flex: 1, fontSize: 16, color: colors.text.primary, maxHeight: 100, fontWeight: '500', paddingVertical: 8 },
  sendBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.primary.base, justifyContent: 'center', alignItems: 'center', ...shadows.md },
  sendBtnDisabled: { backgroundColor: colors.neutral.divider, shadowOpacity: 0 },
  bubbleContainer: { flexDirection: 'row', alignItems: 'flex-end', gap: 8 },
  messageAvatar: { width: 32, height: 32, borderRadius: 16, backgroundColor: colors.neutral.divider, justifyContent: 'center', alignItems: 'center', overflow: 'hidden' },
  avatarImg: { width: 32, height: 32 },
  messageFooter: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-end', gap: 4, marginTop: 2 },
  statusIndicator: { marginLeft: 4 },
  deletedText: { fontStyle: 'italic', opacity: 0.7 },
});
