import React, { useState, useContext } from 'react';
import { View, Text, StyleSheet, ScrollView, SafeAreaView, TouchableOpacity, Platform, StatusBar, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AuthContext } from '../context/AuthContext';
import { colors } from '../../design-system/colors';
import { radius } from '../../design-system/radius';
import { shadows } from '../../design-system/shadows';
import { spacing } from '../../design-system/spacing';
import { PremiumHeader } from '../components/PremiumHeader';

const Card = ({ children, style }) => (
  <View style={[styles.card, style]}>{children}</View>
);

export default function KYCScreen({ navigation }) {
  const [status, setStatus] = useState('pending'); // pending, uploading, uploaded
  const { user, updateProfile } = useContext(AuthContext);

  const handleUpload = () => {
    setStatus('uploading');
    setTimeout(() => {
      setStatus('uploaded');
      setTimeout(() => {
        updateProfile({ kycStatus: 'Completed' });
        if (navigation.canGoBack()) {
          navigation.goBack();
        }
      }, 1000);
    }, 2000);
  };

  const isCompleted = user?.kycStatus === 'Completed';

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      <PremiumHeader 
        title="Identity Check" 
        subtitle="TRUST & VERIFICATION"
        showBackButton={true}
      />

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={styles.description}>
          Verify your identity to unlock premium gigs, instant withdrawals, and high-priority matching.
        </Text>

        <Card style={styles.uploadCard}>
          <View style={[styles.iconCircle, { backgroundColor: colors.primary.base + '10' }]}>
            <Ionicons name="card-outline" size={32} color={colors.primary.base} />
          </View>
          <Text style={styles.cardTitle}>Front of ID Card</Text>
          <Text style={styles.cardSubtitle}>Government issued License or National Passport</Text>
          
          <TouchableOpacity style={styles.uploadAction} onPress={() => {}}>
            <Ionicons name="camera" size={20} color={colors.primary.base} />
            <Text style={styles.uploadActionText}>Scan Document</Text>
          </TouchableOpacity>
        </Card>

        <Card style={styles.uploadCard}>
          <View style={[styles.iconCircle, { backgroundColor: colors.status.info + '10' }]}>
            <Ionicons name="person-outline" size={32} color={colors.status.info} />
          </View>
          <Text style={styles.cardTitle}>Live Selfie</Text>
          <Text style={styles.cardSubtitle}>Hold your ID next to your face in a bright room</Text>
          
          <TouchableOpacity style={styles.uploadAction} onPress={() => {}}>
            <Ionicons name="videocam" size={20} color={colors.status.info} />
            <Text style={[styles.uploadActionText, { color: colors.status.info }]}>Take Selfie</Text>
          </TouchableOpacity>
        </Card>

        <View style={styles.infoBox}>
           <Ionicons name="lock-closed" size={16} color={colors.text.light} />
           <Text style={styles.infoBoxText}>Your documents are encrypted and only used for verification.</Text>
        </View>

        <TouchableOpacity 
          style={[
            styles.submitBtn, 
            status === 'uploaded' && styles.submitSuccess,
            status === 'uploading' && styles.submitDisabled
          ]} 
          onPress={handleUpload}
          disabled={status !== 'pending' || isCompleted}
        >
          {status === 'uploading' ? (
            <ActivityIndicator color="#FFF" />
          ) : (
            <>
              <Text style={styles.submitText}>
                {isCompleted ? 'VERIFIED' : status === 'uploaded' ? 'SUBMITTED' : 'VERIFY IDENTITY'}
              </Text>
              {!isCompleted && status !== 'uploaded' && <Ionicons name="arrow-forward" size={20} color="#FFF" />}
            </>
          )}
        </TouchableOpacity>

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.neutral.background },
  scroll: { padding: 24, paddingTop: 0 },
  description: { fontSize: 15, color: colors.text.secondary, lineHeight: 22, fontWeight: '500', marginBottom: 24, marginTop: -10, paddingHorizontal: 4 },
  card: { backgroundColor: '#FFF', borderRadius: radius.card, padding: 24, ...shadows.card, marginBottom: 20, alignItems: 'center' },
  uploadCard: {},
  iconCircle: { width: 80, height: 80, borderRadius: 28, justifyContent: 'center', alignItems: 'center', marginBottom: 20 },
  cardTitle: { fontSize: 18, fontWeight: '800', color: colors.text.primary, marginBottom: 8 },
  cardSubtitle: { fontSize: 13, color: colors.text.light, textAlign: 'center', fontWeight: '600', marginBottom: 24, paddingHorizontal: 20 },
  uploadAction: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: colors.neutral.background, paddingHorizontal: 24, paddingVertical: 14, borderRadius: 16, borderWidth: 1, borderColor: colors.neutral.divider },
  uploadActionText: { color: colors.primary.base, fontSize: 15, fontWeight: '800' },
  infoBox: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 20, marginBottom: 32 },
  infoBoxText: { fontSize: 12, color: colors.text.light, fontWeight: '600', flex: 1 },
  submitBtn: { height: 64, backgroundColor: colors.primary.base, borderRadius: 20, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 12, ...shadows.md },
  submitSuccess: { backgroundColor: colors.status.success },
  submitDisabled: { backgroundColor: colors.neutral.divider },
  submitText: { color: '#FFFFFF', fontSize: 17, fontWeight: '900', letterSpacing: 1 }
});
