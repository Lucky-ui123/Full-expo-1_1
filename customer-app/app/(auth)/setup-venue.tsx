import React, { useState, useContext } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, SafeAreaView, ActivityIndicator, ScrollView, Platform, StatusBar } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { AuthContext } from '../../contexts/AuthContext';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../design-system/colors';
import { shadows } from '../../design-system/shadows';
import { typography } from '../../design-system/typography';
import { SuccessModal } from '../../design-system/components/SuccessModal';
import { Button } from '../../components/Button';
import { Alert } from 'react-native';
import { PremiumHeader } from '../../components/PremiumHeader';

const VENUE_TYPES = ['Hotel', 'Restaurant', 'Bar', 'Event Space', 'Club', 'Other'];

export default function SetupVenueScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { updateProfile, finalizeOnboarding, isLoading } = useContext(AuthContext);

  const [venueName, setVenueName] = useState('');
  const [venueType, setVenueType] = useState('');
  const [city, setCity] = useState('');
  const [isSuccessModalVisible, setSuccessModalVisible] = useState(false);
  const [updatedUserPayload, setUpdatedUserPayload] = useState(null);

  const handleFinish = async () => {
    if (!venueName.trim() || !venueType || !city.trim()) {
      Alert.alert('Required Fields', 'Please fill in all venue details to finish setup.');
      return;
    }

    try {
      const updatedUser = await updateProfile({
        name: params.name,
        email: params.email,
        profileImage: params.profileImage,
        venueName: venueName.trim(),
        venueType,
        city: city.trim(),
        profileCompleted: true
      }, true); // pass preventAutoNavigate=true

      if (updatedUser) {
        setUpdatedUserPayload(updatedUser);
        setSuccessModalVisible(true);
      }
    } catch (err: any) {
      console.error('[DEBUG-CUSTOMER] Profile Update Error:', err.response?.data || err.message);
      const backendMsg = err.response?.data?.message || err.response?.data?.error || 'Failed to complete profile.';
      Alert.alert('Error', backendMsg);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <PremiumHeader showBackButton={true}>
        <Text style={styles.stepIndicator}>STEP 2 OF 2</Text>
        <Text style={styles.premiumHeaderTitle}>Venue Details</Text>
        <Text style={styles.premiumHeaderSubtitle}>
          Tell us about your venue. This helps staff understand where they'll be working.
        </Text>
      </PremiumHeader>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>

        <View style={styles.form}>
          <View style={styles.inputSection}>
            <Text style={styles.label}>VENUE NAME *</Text>
            <View style={styles.inputWrapper}>
              <Ionicons name="business-outline" size={20} color={colors.text.light} style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="e.g. Grand Plaza Hotel"
                placeholderTextColor={colors.text.light}
                value={venueName}
                onChangeText={setVenueName}
              />
            </View>
          </View>

          <View style={styles.inputSection}>
            <Text style={styles.label}>VENUE TYPE *</Text>
            <View style={styles.chipGrid}>
              {VENUE_TYPES.map((type) => (
                <TouchableOpacity
                  key={type}
                  style={[styles.chip, venueType === type && styles.chipActive]}
                  onPress={() => setVenueType(type)}
                >
                  <Text style={[styles.chipText, venueType === type && styles.chipTextActive]}>
                    {type}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.inputSection}>
            <Text style={styles.label}>VENUE LOCATION (CITY) *</Text>
            <View style={styles.inputWrapper}>
              <Ionicons name="location-outline" size={20} color={colors.text.light} style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="e.g. Mumbai"
                placeholderTextColor={colors.text.light}
                value={city}
                onChangeText={setCity}
              />
            </View>
          </View>

          <Button 
            title="FINISH SETUP"
            onPress={handleFinish}
            disabled={!venueName.trim() || !venueType || !city.trim()}
            isLoading={isLoading}
            icon={<Ionicons name="checkmark-circle" size={20} color="#FFF" />}
            style={styles.btn}
          />
        </View>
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
  container: { 
    flex: 1, 
    backgroundColor: colors.neutral.background 
  },
  scroll: { 
    padding: 32 
  },
  premiumHeaderTitle: { 
    ...typography.h1, 
    color: '#FFF', 
    marginBottom: 8 
  },
  premiumHeaderSubtitle: { 
    ...typography.body, 
    color: 'rgba(255,255,255,0.8)', 
    lineHeight: 22 
  },
  stepIndicator: { 
    ...typography.caption, 
    color: 'rgba(255,255,255,0.6)', 
    letterSpacing: 2, 
    marginBottom: 12 
  },
  form: { 
    flex: 1 
  },
  inputSection: { 
    marginBottom: 24 
  },
  label: { 
    ...typography.small,
    color: colors.text.primary, 
    marginBottom: 10, 
    letterSpacing: 1 
  },
  inputWrapper: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    backgroundColor: '#FFF', 
    borderRadius: 20, 
    paddingHorizontal: 16, 
    height: 64, 
    borderWidth: 1.5, 
    borderColor: colors.neutral.divider, 
    ...shadows.sm 
  },
  inputIcon: { 
    marginRight: 12 
  },
  input: { 
    flex: 1, 
    fontSize: 16, 
    color: colors.text.primary, 
    fontWeight: '600' 
  },
  chipGrid: { 
    flexDirection: 'row', 
    flexWrap: 'wrap', 
    gap: 10 
  },
  chip: { 
    paddingHorizontal: 16, 
    paddingVertical: 10, 
    borderRadius: 14, 
    backgroundColor: '#FFF', 
    borderWidth: 1.5, 
    borderColor: colors.neutral.divider 
  },
  chipActive: { 
    backgroundColor: colors.primary.base + '08', 
    borderColor: colors.primary.base 
  },
  chipText: { 
    color: colors.text.secondary, 
    fontWeight: '700', 
    fontSize: 13 
  },
  chipTextActive: { 
    color: colors.primary.base, 
    fontWeight: '800' 
  },
  btn: { 
    height: 64, 
    borderRadius: 20, 
    flexDirection: 'row', 
    justifyContent: 'center', 
    alignItems: 'center', 
    gap: 12, 
    ...shadows.md, 
    marginTop: 12 
  },
  btnDisabled: { 
    backgroundColor: colors.neutral.divider 
  },
  btnText: { 
    ...typography.button,
    color: '#FFFFFF', 
    letterSpacing: 1 
  }
});
