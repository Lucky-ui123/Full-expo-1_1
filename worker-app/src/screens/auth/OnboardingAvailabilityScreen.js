import React, { useState, useContext } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, SafeAreaView, Platform, StatusBar, Alert, ActivityIndicator, Switch } from 'react-native';
import { AuthContext } from '../../context/AuthContext';
import { colors } from '../../../design-system/colors';
import { shadows } from '../../../design-system/shadows';
import { SuccessModal } from '../../../design-system/components/SuccessModal';
import { PremiumHeader } from '../../components/PremiumHeader';
import { Button } from '../../components/Button';
import { Clock, Navigation, Bell, CheckCircle2 } from 'lucide-react-native';
import { Ionicons } from '@expo/vector-icons';

const SHIFTS = ['Morning', 'Afternoon', 'Evening', 'Night'];
const DISTANCES = ['Up to 5 km', 'Up to 10 km', 'Up to 20 km', 'Up to 50 km'];

export default function OnboardingAvailabilityScreen({ route, navigation }) {
  const { profileData } = route.params || {};
  const { completeOnboarding, finalizeOnboarding } = useContext(AuthContext);

  const [roles, setRoles] = useState(profileData?.roles || []);
  const [availability, setAvailability] = useState([]);
  const [travelDistance, setTravelDistance] = useState(DISTANCES[0]);
  const [jobAlertsEnabled, setJobAlertsEnabled] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccessModalVisible, setSuccessModalVisible] = useState(false);
  const [updatedUserPayload, setUpdatedUserPayload] = useState(null);

  const isFormValid = availability.length > 0 && roles.length > 0;

  const toggleRole = (role) => {
    if (roles.includes(role)) {
      setRoles(roles.filter(r => r !== role));
    } else {
      setRoles([...roles, role]);
    }
  };

  const toggleShift = (shift) => {
    if (availability.includes(shift)) {
      setAvailability(availability.filter(s => s !== shift));
    } else {
      setAvailability([...availability, shift]);
    }
  };

  const handleSubmit = async () => {
    if (isFormValid) {
      setIsSubmitting(true);
      try {
        const onboardingData = {
          ...profileData,
          roles,
          availability,
          travelDistance,
          jobAlertsEnabled
        };

        const updatedUser = await completeOnboarding(onboardingData);
        
        if (updatedUser) {
          setUpdatedUserPayload(updatedUser);
          setSuccessModalVisible(true);
        }
      } catch (error) {
        Alert.alert('Error', error.response?.data?.message || 'Failed to finish setup. Please try again.');
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <PremiumHeader 
        title="Work Preferences" 
        subtitle="Customize your experience"
        showBackButton={true}
      />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>

        <Text style={styles.title}>Work Preferences</Text>
        <Text style={styles.subtitle}>Choose your roles and tell us when you're willing to work.</Text>

        <View style={styles.section}>
          <View style={styles.labelRow}>
            <Ionicons name="briefcase-outline" size={16} color={colors.primary.base} />
            <Text style={styles.label}>Your Expertise ({roles.length})</Text>
          </View>
          <View style={styles.chipGrid}>
            {['Waiter', 'Chef', 'Bartender', 'Host', 'Cleaner', 'Security'].map((role) => (
              <TouchableOpacity
                key={role}
                style={[styles.chip, roles.includes(role) && styles.chipActive]}
                onPress={() => toggleRole(role)}
              >
                <Text style={[styles.chipText, roles.includes(role) && styles.chipTextActive]}>
                  {role}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.labelRow}>
            <Clock size={16} color={colors.primary.base} />
            <Text style={styles.label}>Which Shifts Suit You?</Text>
          </View>
          <View style={styles.chipGrid}>
            {SHIFTS.map((shift) => (
              <TouchableOpacity
                key={shift}
                style={[styles.chip, availability.includes(shift) && styles.chipActive]}
                onPress={() => toggleShift(shift)}
              >
                <Text style={[styles.chipText, availability.includes(shift) && styles.chipTextActive]}>
                  {shift}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.labelRow}>
            <Navigation size={16} color={colors.primary.base} />
            <Text style={styles.label}>Max Travel Distance</Text>
          </View>
          <View style={styles.chipGrid}>
            {DISTANCES.map((distance) => (
              <TouchableOpacity
                key={distance}
                style={[styles.chip, travelDistance === distance && styles.chipActive]}
                onPress={() => setTravelDistance(distance)}
              >
                <Text style={[styles.chipText, travelDistance === distance && styles.chipTextActive]}>
                  {distance}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.toggleCard}>
          <View style={styles.toggleInfo}>
            <View style={styles.labelRow}>
              <Bell size={16} color={colors.primary.base} />
              <Text style={styles.label}>Job Alerts</Text>
            </View>
            <Text style={styles.toggleDesc}>Notify me of nearby opportunities instantly.</Text>
          </View>
          <Switch
            value={jobAlertsEnabled}
            onValueChange={setJobAlertsEnabled}
            trackColor={{ false: colors.neutral.divider, true: colors.primary.base }}
            thumbColor={'#FFFFFF'}
          />
        </View>

        <Button 
          title="Finish Setup"
          onPress={handleSubmit}
          disabled={!isFormValid || isSubmitting}
          isLoading={isSubmitting}
          icon={<Ionicons name="checkmark-circle" size={20} color="#FFF" />}
          style={{ marginTop: 10 }}
        />
        
        <View style={{ height: 40 }} />
      </ScrollView>
      
      <SuccessModal
        visible={isSuccessModalVisible}
        onContinue={() => {
          setSuccessModalVisible(false);
          finalizeOnboarding(updatedUserPayload);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.neutral.background },
  content: { padding: 24, paddingBottom: 60 },
  headerArea: { marginBottom: 32, marginTop: Platform.OS === 'ios' ? 0 : 10 },
  headerTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 },
  backBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.neutral.divider + '30', justifyContent: 'center', alignItems: 'center' },
  stepTitle: { fontSize: 11, fontWeight: '900', color: colors.text.light, letterSpacing: 2 },
  progressBar: { height: 6, backgroundColor: colors.neutral.divider, borderRadius: 3, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: colors.primary.base, borderRadius: 3 },
  title: { fontSize: 32, fontWeight: '900', color: colors.text.primary, marginBottom: 12 },
  subtitle: { fontSize: 16, color: colors.text.secondary, lineHeight: 24, marginBottom: 40, fontWeight: '500' },
  section: { marginBottom: 36 },
  labelRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 16 },
  label: { fontSize: 13, fontWeight: '700', color: colors.text.secondary, letterSpacing: 0.5 },
  chipGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  chip: { paddingHorizontal: 20, paddingVertical: 12, borderRadius: 16, borderWidth: 1.5, borderColor: colors.neutral.divider, backgroundColor: '#FFF' },
  chipActive: { backgroundColor: colors.primary.base + '08', borderColor: colors.primary.base },
  chipText: { color: colors.text.secondary, fontWeight: '700', fontSize: 14 },
  chipTextActive: { color: colors.primary.base, fontWeight: '800' },
  toggleCard: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#FFF', padding: 24, borderRadius: 24, marginBottom: 40, borderWidth: 1.5, borderColor: colors.neutral.divider, ...shadows.card },
  toggleInfo: { flex: 1, paddingRight: 16 },
  toggleDesc: { fontSize: 13, color: colors.text.secondary, fontWeight: '500', marginTop: 4 },
});
