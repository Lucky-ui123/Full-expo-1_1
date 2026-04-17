import React, { useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, ScrollView, Image, TextInput, StatusBar, Platform } from 'react-native';
import { useRouter, Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../design-system/colors';
import { radius } from '../design-system/radius';
import { shadows } from '../design-system/shadows';
import { PremiumHeader } from '../components/PremiumHeader';
import { Button } from '../components/Button';

const Star = ({ filled, onPress }: { filled: boolean; onPress: () => void }) => (
  <TouchableOpacity onPress={onPress} activeOpacity={0.7}>
    <Ionicons 
      name={filled ? "star" : "star-outline"} 
      size={36} 
      color={filled ? "#FFD700" : colors.neutral.divider} 
    />
  </TouchableOpacity>
);

const COMPLETED_WORKERS = [
  { id: '1', name: 'Ramesh Sharma', image: 'https://randomuser.me/api/portraits/men/32.jpg', role: 'Waiter' },
  { id: '2', name: 'Priya Iyer', image: 'https://randomuser.me/api/portraits/women/44.jpg', role: 'Catering Staff' },
];

export default function RateWorkersScreen() {
  const router = useRouter();

  const [ratings, setRatings] = useState<Record<string, number>>({});
  const [reviews, setReviews] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);

  const setRating = (workerId: string, rating: number) => {
    setRatings(prev => ({ ...prev, [workerId]: rating }));
  };

  const setReview = (workerId: string, text: string) => {
    setReviews(prev => ({ ...prev, [workerId]: text }));
  };

  const handleSubmit = () => {
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <View style={styles.container}>
        <StatusBar barStyle="light-content" />
        <View style={styles.successContent}>
          <View style={styles.successBadge}>
            <Ionicons name="checkmark-circle" size={100} color={colors.status.success} />
          </View>
          <Text style={styles.successTitle}>Review Submitted!</Text>
          <Text style={styles.successSubtitle}>Thank you for helping us maintain high standards. Your feedback has been recorded.</Text>
          <Button 
            title="Back to Dashboard"
            onPress={() => router.push('/')}
          />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <Stack.Screen options={{ headerShown: false }} />
      
      <PremiumHeader 
        title="Rate Your Team" 
        subtitle="QUALITY ASSURANCE"
        showBackButton={true}
      />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.pageInfo}>
          <Text style={styles.pageTitle}>Job Completed</Text>
          <Text style={styles.pageSubtitle}>Your feedback helps workers improve and helps us show you better talent.</Text>
        </View>

        {COMPLETED_WORKERS.map((worker) => (
          <View key={worker.id} style={styles.workerCard}>
            <View style={styles.workerHeader}>
              <View style={styles.avatarWrapper}>
                <Image source={{ uri: worker.image }} style={styles.workerImage} />
              </View>
              <View style={styles.workerMainInfo}>
                <Text style={styles.workerName}>{worker.name}</Text>
                <Text style={styles.workerRole}>{worker.role.toUpperCase()}</Text>
              </View>
            </View>
            
            <View style={styles.ratingBox}>
              <Text style={styles.ratingLabel}>OVERALL RATING</Text>
              <View style={styles.starRow}>
                {[1, 2, 3, 4, 5].map(star => (
                  <Star 
                    key={star} 
                    filled={star <= (ratings[worker.id] || 0)} 
                    onPress={() => setRating(worker.id, star)} 
                  />
                ))}
              </View>
            </View>

            <View style={styles.inputSection}>
              <Text style={styles.inputLabel}>YOUR FEEDBACK</Text>
              <TextInput
                style={styles.reviewInput}
                placeholder="How was their performance? Any specific praise or concerns?"
                placeholderTextColor={colors.text.light}
                multiline
                textAlignVertical="top"
                value={reviews[worker.id] || ''}
                onChangeText={(text) => setReview(worker.id, text)}
              />
            </View>
          </View>
        ))}

        <Button 
          title="Post Reviews"
          onPress={handleSubmit}
          icon={<Ionicons name="send" size={18} color="#FFF" />}
          style={{ marginTop: 12 }}
        />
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
  headerContent: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 24 },
  backBtn: { width: 44, height: 44, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center' },
  titleArea: { alignItems: 'center' },
  premiumHeaderTitle: { fontSize: 24, fontWeight: '900', color: '#FFF' },
  headerSubtitle: { fontSize: 10, color: 'rgba(255,255,255,0.7)', fontWeight: '800', letterSpacing: 2, marginBottom: 4 },
  content: { padding: 24, paddingTop: 10 },
  pageInfo: { marginBottom: 32, paddingHorizontal: 4 },
  pageTitle: { fontSize: 28, fontWeight: '900', color: colors.text.primary, marginBottom: 8 },
  pageSubtitle: { fontSize: 15, color: colors.text.secondary, lineHeight: 22, fontWeight: '500' },
  workerCard: { backgroundColor: '#FFFFFF', padding: 24, borderRadius: 24, marginBottom: 20, ...shadows.card },
  workerHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 24 },
  avatarWrapper: { width: 64, height: 64, borderRadius: 32, marginRight: 16, borderWidth: 3, borderColor: colors.neutral.divider },
  workerImage: { width: '100%', height: '100%', borderRadius: 32 },
  workerMainInfo: { flex: 1 },
  workerName: { fontSize: 18, fontWeight: '900', color: colors.text.primary, marginBottom: 4 },
  workerRole: { fontSize: 10, fontWeight: '900', color: colors.primary.base, letterSpacing: 1.5 },
  ratingBox: { alignItems: 'center', backgroundColor: colors.neutral.background, padding: 20, borderRadius: 20, marginBottom: 24 },
  ratingLabel: { fontSize: 10, fontWeight: '800', color: colors.text.light, letterSpacing: 1.5, marginBottom: 16 },
  starRow: { flexDirection: 'row', gap: 10 },
  inputSection: { width: '100%' },
  inputLabel: { fontSize: 10, fontWeight: '800', color: colors.text.light, letterSpacing: 1.5, marginBottom: 12 },
  reviewInput: { backgroundColor: '#FFF', borderWidth: 1.5, borderColor: colors.neutral.divider, borderRadius: 16, padding: 16, fontSize: 15, color: colors.text.primary, minHeight: 120, fontWeight: '500' },
});
