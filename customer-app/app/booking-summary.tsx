import React, { useContext, useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, ScrollView, Alert, ActivityIndicator, StatusBar, Platform } from 'react-native';
import { useRouter, useLocalSearchParams, Stack } from 'expo-router';
import { JobContext } from '../contexts/JobContext';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../design-system/colors';
import { spacing } from '../design-system/spacing';
import { radius } from '../design-system/radius';
import { shadows } from '../design-system/shadows';
import { PremiumHeader } from '../components/PremiumHeader';
import { Button } from '../components/Button';

const Card = ({ children, style }: { children: React.ReactNode, style?: any }) => (
  <View style={[styles.card, style]}>{children}</View>
);

export default function BookingSummaryScreen() {
  const router = useRouter();
  const { jobId, workerId } = useLocalSearchParams();
  const { acceptWorker, fetchJobById } = useContext(JobContext);
  
  const [job, setJob] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isConfirming, setIsConfirming] = useState(false);

  const loadJob = useCallback(async () => {
    if (!jobId) return;
    try {
      const data = await fetchJobById(jobId as string);
      setJob(data);
    } catch (err) {
      console.error('Error loading job for summary:', err);
    } finally {
      setIsLoading(false);
    }
  }, [jobId]);

  useEffect(() => {
    loadJob();
  }, [loadJob]);

  const handleConfirm = async () => {
    setIsConfirming(true);
    try {
      await acceptWorker(jobId as string, workerId as string);
      router.push({
        pathname: '/payment',
        params: { jobId }
      });
    } catch (err) {
      Alert.alert('Error', 'Failed to confirm worker. They might have been picked by someone else.');
    } finally {
      setIsConfirming(false);
    }
  };

  if (isLoading) {
    return (
      <View style={styles.container}>
        <StatusBar barStyle="light-content" />
        <Stack.Screen options={{ headerShown: false }} />
        <View style={styles.loaderArea}>
          <ActivityIndicator size="large" color={colors.primary.base} />
          <Text style={styles.loaderText}>Preparing your summary...</Text>
        </View>
      </View>
    );
  }

  const basePrice = job?.price || 0;
  const platformFee = Math.round(basePrice * 0.1); // 10% platform fee
  const totalPayable = basePrice + platformFee;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <Stack.Screen options={{ headerShown: false }} />
      
      <PremiumHeader>
        <View style={styles.headerContent}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
             <Ionicons name="arrow-back" size={24} color="#FFF" />
          </TouchableOpacity>
          <View style={styles.titleArea}>
             <Text style={styles.premiumHeaderTitle}>Final Summary</Text>
             <Text style={styles.headerSubtitle}>Review and confirm your booking</Text>
          </View>
        </View>
      </PremiumHeader>
      
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        <View style={styles.sectionHeader}>
           <Ionicons name="information-circle" size={18} color={colors.primary.base} />
           <Text style={styles.sectionTitle}>Booking Information</Text>
        </View>

        <Card style={styles.detailsCard}>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Service Role</Text>
            <Text style={styles.detailValue}>{job?.title}</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Assigned Staff</Text>
            <View style={styles.workerBrief}>
               <View style={styles.miniAvatar}>
                  <Text style={styles.miniAvatarText}>{(job?.worker?.name || 'W').charAt(0)}</Text>
               </View>
               <Text style={styles.detailValue}>{job?.worker?.name || 'Staff'}</Text>
            </View>
          </View>
          <View style={styles.divider} />
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Date & Time</Text>
            <Text style={styles.detailValue}>{job?.time || 'Flexible'}</Text>
          </View>
        </Card>

        <View style={styles.sectionHeader}>
           <Ionicons name="calculator" size={18} color={colors.primary.base} />
           <Text style={styles.sectionTitle}>Payment Breakdown</Text>
        </View>

        <Card style={styles.paymentCard}>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Staff Base Charges</Text>
            <Text style={styles.detailValue}>₹{basePrice}</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Platform Protection Fee</Text>
            <Text style={styles.detailValue}>₹{platformFee}</Text>
          </View>
          <View style={styles.totalDivider} />
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Grand Total</Text>
            <Text style={styles.totalValue}>₹{totalPayable}</Text>
          </View>
        </Card>

        <View style={styles.guaranteeBox}>
           <Ionicons name="shield-checkmark" size={20} color={colors.status.success} />
           <Text style={styles.guaranteeText}>Your payment is protected by our Staff Guarantee policy.</Text>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>

      <View style={styles.bottomBar}>
        <Button 
          title={`Confirm & Pay ₹${totalPayable}`}
          onPress={handleConfirm}
          isLoading={isConfirming}
          disabled={isConfirming}
          icon={<Ionicons name="chevron-forward" size={18} color="#FFF" />}
        />
      </View>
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
  backBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
  titleArea: { marginBottom: 10 },
  premiumHeaderTitle: { fontSize: 26, fontWeight: '900', color: '#FFF' },
  headerSubtitle: { fontSize: 14, color: 'rgba(255,255,255,0.8)', fontWeight: '600' },
  loaderArea: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loaderText: { marginTop: 12, fontSize: 16, color: colors.text.light, fontWeight: '600' },
  scrollContent: { padding: 20, paddingTop: 10 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12, marginTop: 10, marginLeft: 4 },
  sectionTitle: { fontSize: 16, fontWeight: '800', color: colors.text.primary, letterSpacing: 0.1 },
  card: { backgroundColor: '#FFF', borderRadius: radius.card, padding: 20, ...shadows.card, marginBottom: 20 },
  detailsCard: { paddingVertical: 10 },
  paymentCard: { borderLeftWidth: 4, borderLeftColor: colors.primary.base },
  detailRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12 },
  detailLabel: { fontSize: 15, color: colors.text.secondary, fontWeight: '600' },
  detailValue: { fontSize: 15, fontWeight: '800', color: colors.text.primary },
  workerBrief: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  miniAvatar: { width: 30, height: 30, borderRadius: 15, backgroundColor: colors.neutral.divider, justifyContent: 'center', alignItems: 'center' },
  miniAvatarText: { fontSize: 12, fontWeight: '800', color: colors.text.secondary },
  divider: { height: 1, backgroundColor: colors.neutral.divider },
  totalDivider: { height: 1, backgroundColor: colors.neutral.divider, marginVertical: 12 },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  totalLabel: { fontSize: 18, fontWeight: '800', color: colors.text.primary },
  totalValue: { fontSize: 22, fontWeight: '900', color: colors.primary.base },
  guaranteeBox: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: 'rgba(34,197,94,0.05)', padding: 16, borderRadius: 16, borderWidth: 1, borderColor: 'rgba(34,197,94,0.1)' },
  guaranteeText: { flex: 1, fontSize: 13, color: colors.status.success, fontWeight: '700', lineHeight: 18 },
  bottomBar: { position: 'absolute', bottom: 0, left: 0, right: 0, paddingHorizontal: 20, paddingBottom: Platform.OS === 'ios' ? 40 : 24, backgroundColor: colors.neutral.background },
  confirmBtn: { backgroundColor: colors.primary.base, padding: 20, borderRadius: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12, ...shadows.card },
  confirmBtnText: { color: '#FFF', fontSize: 17, fontWeight: '800' },
});
