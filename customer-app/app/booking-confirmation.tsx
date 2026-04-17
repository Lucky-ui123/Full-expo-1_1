import React from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, ScrollView, StatusBar, Platform } from 'react-native';
import { useRouter, Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../design-system/colors';
import { spacing } from '../design-system/spacing';
import { radius } from '../design-system/radius';
import { shadows } from '../design-system/shadows';
import { Button } from '../components/Button';

const Card = ({ children, style }: { children: React.ReactNode, style?: any }) => (
  <View style={[styles.card, style]}>{children}</View>
);

export default function BookingConfirmationScreen() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <Stack.Screen options={{ headerShown: false }} />
      
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        <View style={styles.successHeader}>
           <View style={styles.outerCircle}>
              <View style={styles.innerCircle}>
                 <Ionicons name="checkmark" size={60} color="#FFF" />
              </View>
           </View>
           <Text style={styles.successTitle}>Booking Verified!</Text>
           <Text style={styles.successSubtitle}>Your event staff is secured and ready to serve.</Text>
        </View>

        <View style={styles.sectionHeader}>
           <Ionicons name="calendar-outline" size={18} color={colors.primary.base} />
           <Text style={styles.sectionTitle}>Booking Details</Text>
        </View>

        <Card style={styles.infoCard}>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Order ID</Text>
            <Text style={styles.infoValue}>#EVT-102394</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Service</Text>
            <Text style={styles.infoValue}>Event Catering Staff</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Scheduled For</Text>
            <Text style={styles.infoValue}>April 15, 2026 • 5:30 PM</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Location</Text>
            <Text style={styles.infoValue}>The Grand Taj, New Delhi</Text>
          </View>
        </Card>

        <View style={styles.actionPrompt}>
           <View style={styles.promptIcon}>
              <Ionicons name="notifications" size={24} color={colors.primary.base} />
           </View>
           <View style={styles.promptTextContainer}>
              <Text style={styles.promptTitle}>Stay Notified</Text>
              <Text style={styles.promptSubtitle}>We'll alert you when your staff arrives at the venue.</Text>
           </View>
        </View>

        <View style={styles.buttonStack}>
          <Button 
            title="Track My Team"
            onPress={() => router.push('/track-workers')}
            icon={<Ionicons name="location-sharp" size={18} color="#FFF" />}
          />
          
          <View style={{ height: 16 }} />
          
          <Button 
            title="Back to Home"
            onPress={() => router.push('/')}
            variant="secondary"
          />
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.neutral.background },
  scrollContent: { padding: 24, paddingTop: Platform.OS === 'ios' ? 60 : 40 },
  successHeader: { alignItems: 'center', marginBottom: 40 },
  outerCircle: { width: 140, height: 140, borderRadius: 70, backgroundColor: colors.primary.base + '10', justifyContent: 'center', alignItems: 'center', marginBottom: 24 },
  innerCircle: { width: 100, height: 100, borderRadius: 50, backgroundColor: colors.primary.base, justifyContent: 'center', alignItems: 'center', ...shadows.md },
  successTitle: { fontSize: 28, fontWeight: '900', color: colors.text.primary, marginBottom: 12, textAlign: 'center' },
  successSubtitle: { fontSize: 16, color: colors.text.secondary, textAlign: 'center', lineHeight: 24, paddingHorizontal: 20 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 16, marginLeft: 4 },
  sectionTitle: { fontSize: 16, fontWeight: '800', color: colors.text.primary },
  card: { backgroundColor: '#FFF', borderRadius: radius.card, padding: 20, ...shadows.card, marginBottom: 24 },
  infoCard: { paddingVertical: 10 },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 14, alignItems: 'center' },
  infoLabel: { fontSize: 14, color: colors.text.light, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5 },
  infoValue: { fontSize: 15, fontWeight: '800', color: colors.text.primary, textAlign: 'right', flex: 1, marginLeft: 20 },
  divider: { height: 1, backgroundColor: colors.neutral.divider },
  actionPrompt: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.primary.base + '08', padding: 20, borderRadius: 24, marginBottom: 32, borderWidth: 1, borderColor: colors.primary.base + '15' },
  promptIcon: { width: 48, height: 48, borderRadius: 14, backgroundColor: '#FFF', justifyContent: 'center', alignItems: 'center', marginRight: 16, ...shadows.sm },
  promptTextContainer: { flex: 1 },
  promptTitle: { fontSize: 16, fontWeight: '800', color: colors.text.primary, marginBottom: 4 },
  promptSubtitle: { fontSize: 13, color: colors.text.secondary, fontWeight: '600', lineHeight: 18 },
  buttonStack: { gap: 16 },
  primaryBtn: { backgroundColor: colors.primary.base, padding: 20, borderRadius: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, ...shadows.card },
  primaryBtnText: { color: '#FFF', fontSize: 17, fontWeight: '800' },
  secondaryBtn: { backgroundColor: colors.neutral.background, borderWidth: 1, borderColor: colors.neutral.divider, padding: 18, borderRadius: 20, alignItems: 'center' },
  secondaryBtnText: { color: colors.text.secondary, fontSize: 16, fontWeight: '800' },
});
