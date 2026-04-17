import React, { useState, useContext } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, SafeAreaView, Platform, StatusBar, Alert } from 'react-native';
import { FileText, Camera, ShieldCheck, CheckCircle2, ArrowRight } from 'lucide-react-native';
import { AuthContext } from '../../context/AuthContext';
import { colors } from '../../../design-system/colors';
import { shadows } from '../../../design-system/shadows';
import { PremiumHeader } from '../../components/PremiumHeader';
import { Button } from '../../components/Button';
import { Ionicons } from '@expo/vector-icons';

const ID_TYPES = ['Aadhaar', 'PAN Card', 'Driving License'];

export default function OnboardingKYCScreen({ route, navigation }) {
  const { profileData } = route.params || {};
  const [idType, setIdType] = useState('');
  const [idNumber, setIdNumber] = useState('');
  const [docUploaded, setDocUploaded] = useState(false);
  const [selfieUploaded, setSelfieUploaded] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isFormValid = idType !== '' && idNumber.trim().length > 2 && docUploaded && selfieUploaded;

  const handleSubmit = async () => {
    if (isFormValid) {
      const onboardingData = {
        ...profileData,
        idType,
        idNumber: idNumber.trim(),
        idDocumentUrl: 'https://dummyimage.com/600x400/000/fff&text=ID+Document',
        selfieUrl: 'https://dummyimage.com/400x400/000/fff&text=Selfie',
      };

      navigation.navigate('OnboardingAvailability', { profileData: onboardingData });
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <PremiumHeader 
        title="Identity Verification" 
        subtitle="Trust & security"
        showBackButton={true}
      />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.subtitle}>Secure your account and build trust with clients by verifying your identity.</Text>

        <View style={styles.section}>
          <Text style={styles.label}>Select ID Type</Text>
          <View style={styles.typeGrid}>
            {ID_TYPES.map((type) => (
              <TouchableOpacity
                key={type}
                style={[styles.typeChip, idType === type && styles.typeChipActive]}
                onPress={() => setIdType(type)}
              >
                <Text style={[styles.typeText, idType === type && styles.typeTextActive]}>
                  {type}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>ID Number</Text>
          <View style={styles.inputBox}>
            <FileText size={20} color={colors.text.light} />
            <TextInput
              style={styles.input}
              placeholder={`Enter your ${idType || 'ID'} number`}
              placeholderTextColor={colors.text.light}
              value={idNumber}
              onChangeText={setIdNumber}
              autoCapitalize="characters"
            />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>Upload Documents</Text>
          
          <TouchableOpacity 
            activeOpacity={0.8}
            style={[styles.uploadCard, docUploaded && styles.uploadCardSuccess]} 
            onPress={() => setDocUploaded(!docUploaded)}
          >
            <View style={[styles.uploadIconBox, docUploaded && styles.uploadIconBoxSuccess]}>
               {docUploaded ? (
                 <CheckCircle2 size={24} color="#FFF" />
               ) : (
                 <ShieldCheck size={24} color={colors.primary.base} />
               )}
            </View>
            <View style={styles.uploadInfo}>
              <Text style={styles.uploadTitle}>{docUploaded ? 'Identity Uploaded' : 'Identity Document'}</Text>
              <Text style={styles.uploadSubtitle}>{docUploaded ? 'Click to re-upload' : 'Front and back photo'}</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity 
            activeOpacity={0.8}
            style={[styles.uploadCard, selfieUploaded && styles.uploadCardSuccess]} 
            onPress={() => setSelfieUploaded(!selfieUploaded)}
          >
            <View style={[styles.uploadIconBox, selfieUploaded && styles.uploadIconBoxSuccess]}>
               {selfieUploaded ? (
                 <CheckCircle2 size={24} color="#FFF" />
               ) : (
                 <Camera size={24} color={colors.primary.base} />
               )}
            </View>
            <View style={styles.uploadInfo}>
              <Text style={styles.uploadTitle}>{selfieUploaded ? 'Selfie Recorded' : 'Face Verification'}</Text>
              <Text style={styles.uploadSubtitle}>{selfieUploaded ? 'Click to re-take' : 'Clear facial photo'}</Text>
            </View>
          </TouchableOpacity>
        </View>

        <Button 
          title="Next Step"
          onPress={handleSubmit}
          disabled={!isFormValid || isSubmitting}
          isLoading={isSubmitting}
          icon={<Ionicons name="arrow-forward" size={18} color="#FFF" />}
          style={{ marginTop: 20 }}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.neutral.background },
  content: { padding: 24, paddingBottom: 60 },
  headerArea: { marginBottom: 40, marginTop: Platform.OS === 'ios' ? 0 : 20 },
  stepTitle: { fontSize: 10, fontWeight: '900', color: colors.text.light, letterSpacing: 2, marginBottom: 12 },
  progressBar: { height: 6, backgroundColor: colors.neutral.divider, borderRadius: 3, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: colors.primary.base, borderRadius: 3 },
  title: { fontSize: 32, fontWeight: '900', color: colors.text.primary, marginBottom: 12 },
  subtitle: { fontSize: 16, color: colors.text.secondary, lineHeight: 24, marginBottom: 32, fontWeight: '500' },
  section: { marginBottom: 28 },
  label: { fontSize: 13, fontWeight: '700', color: colors.text.secondary, letterSpacing: 0.5, marginBottom: 16 },
  typeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  typeChip: { paddingHorizontal: 20, paddingVertical: 12, borderRadius: 16, borderWidth: 1.5, borderColor: colors.neutral.divider, backgroundColor: '#FFF' },
  typeChipActive: { backgroundColor: colors.primary.base + '08', borderColor: colors.primary.base },
  typeText: { color: colors.text.secondary, fontWeight: '700', fontSize: 13 },
  typeTextActive: { color: colors.primary.base, fontWeight: '800' },
  inputBox: { flexDirection: 'row', alignItems: 'center', borderWidth: 1.5, borderColor: colors.neutral.divider, borderRadius: 20, backgroundColor: '#FFF', paddingHorizontal: 20, height: 60 },
  input: { flex: 1, height: '100%', fontSize: 16, fontWeight: '700', color: colors.text.primary, marginLeft: 12 },
  uploadCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF', padding: 20, borderRadius: 24, marginBottom: 16, borderWidth: 1.5, borderColor: colors.neutral.divider, ...shadows.card },
  uploadCardSuccess: { borderColor: colors.status.success + '40', backgroundColor: colors.status.success + '05' },
  uploadIconBox: { width: 52, height: 52, borderRadius: 16, backgroundColor: colors.primary.base + '10', justifyContent: 'center', alignItems: 'center', marginRight: 16 },
  uploadIconBoxSuccess: { backgroundColor: colors.status.success },
  uploadInfo: { flex: 1 },
  uploadTitle: { fontSize: 16, fontWeight: '800', color: colors.text.primary, marginBottom: 2 },
  uploadSubtitle: { fontSize: 12, color: colors.text.light, fontWeight: '600' },
});
