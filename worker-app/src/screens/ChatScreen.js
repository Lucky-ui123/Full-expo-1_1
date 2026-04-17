import React, { useState, useEffect, useContext, useRef } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, FlatList, TextInput, KeyboardAvoidingView, Platform, ActivityIndicator, StatusBar, Alert, Image } from 'react-native';
import { JobContext } from '../context/JobContext';
import { AuthContext } from '../context/AuthContext';
import { SocketContext } from '../context/SocketContext';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../design-system/colors';
import { spacing } from '../../design-system/spacing';
import { radius } from '../../design-system/radius';
import { shadows } from '../../design-system/shadows';
import { PremiumHeader } from '../components/PremiumHeader';

export default function ChatScreen({ route, navigation }) {
  const { chatId, jobTitle } = route.params;
  const { fetchMessages, sendMessageToChat, deleteMessage, markMessagesAsRead } = useContext(JobContext);
  const { user } = useContext(AuthContext);
  const socket = useContext(SocketContext);
 
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);
  
  const pollInterval = useRef(null);

  const loadMessages = async () => {
    if (!chatId) return;
    try {
      const data = await fetchMessages(chatId);
      setMessages(data.reverse()); // Reverse for inverted FlatList
    } catch (err) {
      console.error('Error loading messages:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadMessages();
    markMessagesAsRead(chatId);

    if (socket) {
      socket.emit('joinChat', chatId);

      const handleNewMessage = (message) => {
        if (message.chatId === chatId) {
          setMessages(prev => {
            const exists = prev.find(m => m.id === message.id);
            if (exists) return prev;
            return [message, ...prev];
          });
          
          // Mark as read if I'm receiving it while chat is open
          if (message.senderId !== user?.id) {
            markMessagesAsRead(chatId);
            socket.emit('messageRead', { messageId: message.id, chatId, senderId: user?.id });
          }
        }
      };

      const handleStatusUpdate = ({ messageId, status }) => {
        setMessages(prev => prev.map(m => m.id === messageId ? { ...m, status } : m));
      };

      const handleDeletedUpdate = ({ messageId }) => {
        setMessages(prev => prev.map(m => m.id === messageId ? { ...m, isDeleted: true, text: 'This message was deleted' } : m));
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
      await sendMessageToChat(chatId, textToSend);
      // loadMessages(); // No need with socket newMessage listener
    } catch (err) {
      console.error('Failed to send message:', err);
      setInputText(textToSend); // Restore on failure
    } finally {
      setIsSending(false);
    }
  };

  const handleDelete = (messageId) => {
    Alert.alert(
      "Delete Message",
      "Are you sure you want to delete this message for everyone?",
      [
        { text: "Cancel", style: "cancel" },
        { 
          text: "Delete for Everyone", 
          style: "destructive", 
          onPress: async () => {
            try {
              await deleteMessage(messageId);
              if (socket) socket.emit('messageDeleted', { messageId, chatId });
              setMessages(prev => prev.map(m => m.id === messageId ? { ...m, isDeleted: true, text: 'This message was deleted' } : m));
            } catch (err) {
              Alert.alert("Error", "Could not delete message.");
            }
          } 
        }
      ]
    );
  };

  const renderMessage = ({ item }) => {
    const isMe = item.senderRole 
      ? (item.senderId === user?.id && item.senderRole === 'WORKER')
      : (item.senderId === user?.id);
    const isDeleted = item.isDeleted;
    
    return (
      <TouchableOpacity 
        onLongPress={() => isMe && !isDeleted && handleDelete(item.id)}
        activeOpacity={0.9}
        style={[styles.messageWrapper, isMe ? { alignSelf: 'flex-end' } : { alignSelf: 'flex-start' }]}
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
          <View style={[styles.messageBubble, isMe ? styles.myMessage : styles.theirMessage]}>
            <Text style={[
              styles.messageText, 
              isMe ? styles.myMessageText : styles.theirMessageText,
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
                    <Ionicons name="checkmark-done" size={14} color="rgba(255,255,255,0.7)" />
                  ) : (
                    <Ionicons name="checkmark" size={14} color="rgba(255,255,255,0.7)" />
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
      <PremiumHeader 
        title={jobTitle || 'Chat'} 
        subtitle="SECURE CHANNEL"
        showBackButton={true}
        rightComponent={
          <TouchableOpacity style={styles.headerActionBtn}>
            <Ionicons name="ellipsis-vertical" size={20} color="#FFF" />
          </TouchableOpacity>
        }
      />

      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'} 
        style={{ flex: 1 }}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 20}
      >
        {isLoading ? (
          <View style={styles.center}>
            <ActivityIndicator size="large" color={colors.primary.base} />
          </View>
        ) : messages.length === 0 ? (
          <View style={styles.emptyState}>
            <View style={styles.emptyIconWrap}>
              <Ionicons name="chatbubbles-outline" size={48} color={colors.primary.base} />
            </View>
            <Text style={styles.emptyTitle}>No messages yet</Text>
            <Text style={styles.emptySubtext}>
              Be the first to say something!{'\n'}Your conversation will appear here.
            </Text>
          </View>
        ) : (
          <FlatList
            data={messages}
            keyExtractor={item => item.id}
            renderItem={renderMessage}
            contentContainerStyle={styles.listContent}
            inverted
          />
        )}

        <View style={styles.inputWrapper}>
          <View style={styles.inputCard}>
            <TextInput
              style={styles.input}
              placeholder="Type a message..."
              placeholderTextColor={colors.text.light}
              value={inputText}
              onChangeText={setInputText}
              multiline
            />
            <TouchableOpacity 
              style={[styles.sendBtn, !inputText.trim() && { opacity: 0.5 }]} 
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
    paddingBottom: 20,
    borderBottomLeftRadius: 30, 
    borderBottomRightRadius: 30,
    ...shadows.md
  },
  headerContent: { paddingHorizontal: 24, paddingVertical: 8 },
  headerActionBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center' },
  premiumHeaderTitle: { fontSize: 18, fontWeight: '900', color: '#FFF' },
  headerSubtitle: { fontSize: 12, color: 'rgba(255,255,255,0.6)', fontWeight: '800', letterSpacing: 1.5, marginBottom: 2 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  listContent: { paddingHorizontal: 16, paddingBottom: 20 },
  messageWrapper: { marginBottom: 12, maxWidth: '80%' },
  senderName: { fontSize: 12, color: colors.text.secondary, marginBottom: 4, marginLeft: 12, fontWeight: '600' },
  messageBubble: { padding: 14, borderRadius: 20 },
  myMessage: { backgroundColor: colors.primary.base, borderBottomRightRadius: 4, ...shadows.sm },
  theirMessage: { backgroundColor: '#FFF', borderBottomLeftRadius: 4, ...shadows.sm, borderWidth: 1, borderColor: colors.neutral.divider },
  messageText: { fontSize: 15, lineHeight: 22 },
  myMessageText: { color: '#FFFFFF', fontWeight: '500' },
  theirMessageText: { color: colors.text.primary, fontWeight: '500' },
  messageTime: { fontSize: 10, marginTop: 4, alignSelf: 'flex-end' },
  myTime: { color: 'rgba(255,255,255,0.7)' },
  theirTime: { color: colors.text.light },
  inputWrapper: { padding: 16, paddingTop: 8, paddingBottom: Platform.OS === 'ios' ? 34 : 16 },
  inputCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF', borderRadius: 30, paddingHorizontal: 16, paddingVertical: 8, ...shadows.md, borderWidth: 1, borderColor: colors.neutral.divider },
  input: { flex: 1, fontSize: 16, maxHeight: 100, color: colors.text.primary, paddingVertical: 8 },
  sendBtn: { marginLeft: 12, backgroundColor: colors.primary.base, width: 44, height: 44, borderRadius: 22, justifyContent: 'center', alignItems: 'center' },
  emptyState: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 40, paddingBottom: 60 },
  emptyIconWrap: { width: 80, height: 80, borderRadius: 40, backgroundColor: 'rgba(255,75,75,0.1)', justifyContent: 'center', alignItems: 'center', marginBottom: 20 },
  emptyTitle: { fontSize: 20, fontWeight: '800', color: colors.text.primary, marginBottom: 10, textAlign: 'center' },
  emptySubtext: { fontSize: 15, color: colors.text.secondary, textAlign: 'center', lineHeight: 22 },
  bubbleContainer: { flexDirection: 'row', alignItems: 'flex-end', gap: 8 },
  messageAvatar: { width: 32, height: 32, borderRadius: 16, backgroundColor: colors.neutral.divider, justifyContent: 'center', alignItems: 'center', overflow: 'hidden' },
  avatarImg: { width: 32, height: 32 },
  messageFooter: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-end', gap: 4, marginTop: 2 },
  statusIndicator: { marginLeft: 4 },
  deletedText: { fontStyle: 'italic', opacity: 0.7 },
});
