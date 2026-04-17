import React, { useState, useContext, useCallback } from 'react';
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

const PAYMENT_METHODS = [
  { id: 'UPI', label: 'UPI (GPay / PhonePe)', icon: 'flash' },
  { id: 'Card', label: 'Credit / Debit Card', icon: 'card' },
  { id: 'Netbanking', label: 'Net Banking', icon: 'globe' },
  { id: 'Wallet', label: 'Digital Wallets', icon: 'wallet' }
];

const Card = ({ children, style }: { children: React.ReactNode, style?: any }) => (
  <View style={[styles.card, style]}>{children}</View>
);

export default function PaymentScreen() {
  const router = useRouter();
  const { jobId } = useLocalSearchParams();
  const { createPaymentOrder } = useContext(JobContext);
  
  const [selectedMethod, setSelectedMethod] = useState(PAYMENT_METHODS[0].id);
  const [isProcessing, setIsProcessing] = useState(false);

  const handlePay = async () => {
    setIsProcessing(true);
    try {
      // Amount would ideally come from the previous screen or job data
      const amount = 2200;
      await createPaymentOrder(jobId as string, amount);
      
      Alert.alert('Success', 'Payment processed successfully (Test Mode)', [
        { text: 'OK', onPress: () => router.push('/booking-confirmation') }
      ]);
    } catch (err) {
      console.error(err);
      // Demo fallback
      Alert.alert('Demo Mode', 'Payment order creation failed (Simulation Mode). Proceeding to confirmation.', [
        { text: 'Continue', onPress: () => router.push('/booking-confirmation') }
      ]);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <Stack.Screen options={{ headerShown: false }} />
      
      <PremiumHeader title="Payment" subtitle="Secure checkout experience" showBackButton={true} />
      
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        <View style={styles.amountBanner}>
           <Text style={styles.amountLabel}>PAYABLE AMOUNT</Text>
           <Text style={styles.amountValue}>₹2,200</Text>
        </View>

        <View style={styles.sectionHeader}>
           <Ionicons name="shield-checkmark" size={18} color={colors.primary.base} />
           <Text style={styles.sectionTitle}>Select Payment Method</Text>
        </View>

        {PAYMENT_METHODS.map((method) => {
          const isSelected = selectedMethod === method.id;
          return (
            <TouchableOpacity 
              key={method.id} 
              onPress={() => setSelectedMethod(method.id)}
              activeOpacity={0.8}
            >
              <Card style={[styles.methodCard, isSelected && styles.selectedMethodCard]}>
                 <View style={[styles.methodIconBox, isSelected && styles.selectedIconBox]}>
                    <Ionicons name={method.icon as any} size={22} color={isSelected ? '#FFF' : colors.text.light} />
                 </View>
                 <Text style={[styles.methodLabel, isSelected && styles.selectedMethodLabel]}>{method.label}</Text>
                 <View style={[styles.radio, isSelected && styles.radioActive]}>
                    {isSelected && <View style={styles.radioInner} />}
                 </View>
              </Card>
            </TouchableOpacity>
          );
        })}

        <View style={styles.sectionHeader}>
           <Ionicons name="list" size={18} color={colors.primary.base} />
           <Text style={styles.sectionTitle}>Summary</Text>
        </View>

        <Card style={styles.breakdownCard}>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Subtotal</Text>
            <Text style={styles.detailValue}>₹2,000</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Fees & Taxes</Text>
            <Text style={styles.detailValue}>₹200</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.totalRow}>
             <Text style={styles.totalLabel}>Total</Text>
             <Text style={styles.totalValue}>₹2,200</Text>
          </View>
        </Card>

        <View style={styles.pciBox}>
           <Ionicons name="lock-closed" size={14} color={colors.text.light} />
           <Text style={styles.pciText}>256-bit SSL Secure Payment</Text>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>

      <View style={styles.bottomBar}>
        <Button 
          title="Pay & Securely Confirm"
          onPress={handlePay}
          isLoading={isProcessing}
          disabled={isProcessing}
          icon={<Ionicons name="lock-closed" size={18} color="#FFF" />}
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
  scrollContent: { padding: 20, paddingTop: 10 },
  amountBanner: { backgroundColor: '#FFF', borderRadius: 24, padding: 24, alignItems: 'center', marginBottom: 24, ...shadows.card, borderWidth: 1, borderColor: colors.neutral.divider },
  amountLabel: { fontSize: 11, fontWeight: '800', color: colors.text.light, letterSpacing: 2, marginBottom: 8 },
  amountValue: { fontSize: 36, fontWeight: '900', color: colors.primary.base },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 16, marginTop: 10, marginLeft: 4 },
  sectionTitle: { fontSize: 16, fontWeight: '800', color: colors.text.primary },
  card: { backgroundColor: '#FFF', borderRadius: radius.card, padding: 18, ...shadows.card, marginBottom: 12 },
  methodCard: { flexDirection: 'row', alignItems: 'center', borderWidth: 2, borderColor: 'transparent' },
  selectedMethodCard: { borderColor: colors.primary.base, backgroundColor: colors.primary.base + '02' },
  methodIconBox: { width: 44, height: 44, borderRadius: 12, backgroundColor: colors.neutral.background, justifyContent: 'center', alignItems: 'center', marginRight: 16 },
  selectedIconBox: { backgroundColor: colors.primary.base },
  methodLabel: { flex: 1, fontSize: 15, fontWeight: '700', color: colors.text.secondary },
  selectedMethodLabel: { color: colors.text.primary, fontWeight: '800' },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: colors.neutral.divider, justifyContent: 'center', alignItems: 'center' },
  radioActive: { borderColor: colors.primary.base },
  radioInner: { width: 12, height: 12, borderRadius: 6, backgroundColor: colors.primary.base },
  breakdownCard: { paddingVertical: 12 },
  detailRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 10 },
  detailLabel: { fontSize: 14, color: colors.text.secondary, fontWeight: '600' },
  detailValue: { fontSize: 14, fontWeight: '800', color: colors.text.primary },
  divider: { height: 1, backgroundColor: colors.neutral.divider, marginVertical: 10 },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 },
  totalLabel: { fontSize: 17, fontWeight: '800', color: colors.text.primary },
  totalValue: { fontSize: 20, fontWeight: '900', color: colors.text.primary },
  pciBox: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, marginTop: 24, opacity: 0.6 },
  pciText: { fontSize: 12, color: colors.text.light, fontWeight: '600' },
  bottomBar: { position: 'absolute', bottom: 0, left: 0, right: 0, paddingHorizontal: 20, paddingBottom: Platform.OS === 'ios' ? 40 : 24, backgroundColor: colors.neutral.background },
  payBtnText: { color: '#FFF', fontSize: 16, fontWeight: '800' },
  loaderArea: { flex: 1, justifyContent: 'center', alignItems: 'center' },
});
