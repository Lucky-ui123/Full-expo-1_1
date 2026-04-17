import React, { useState, useContext } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, SafeAreaView, Platform, StatusBar, Alert } from 'react-native';
import { User, Briefcase, MapPin, ArrowRight, Camera, Plus } from 'lucide-react-native';
import * as ImagePicker from 'expo-image-picker';
import { AuthContext } from '../../context/AuthContext';
import { Image } from 'react-native';
import { colors } from '../../../design-system/colors';
import { shadows } from '../../../design-system/shadows';
import { PremiumHeader } from '../../components/PremiumHeader';
import { Button } from '../../components/Button';
import { Ionicons } from '@expo/vector-icons';

const ROLES = ['Waiter', 'Catering Staff', 'Helper', 'Cleaner', 'Security'];

export default function OnboardingProfileScreen({ navigation }) {
  const [fullName, setFullName] = useState('');
  const [selectedRole, setSelectedRole] = useState('');
  const [city, setCity] = useState('');
  const [profileImage, setProfileImage] = useState(null);

  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Denied', 'Camera access is required to take a profile photo.');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled) {
      setProfileImage(result.assets[0].uri);
    }
  };

  const isFormValid = fullName.trim() !== '' && selectedRole !== '' && city.trim() !== '';

  const handleNext = () => {
    if (isFormValid) {
      const profileData = {
        fullName: fullName.trim(),
        role: selectedRole,
        city: city.trim(),
        profileImage: profileImage,
      };
      navigation.navigate('OnboardingKYC', { profileData });
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <PremiumHeader 
        title="Complete Your Profile" 
        subtitle="Tell us about yourself"
        showBackButton={true}
      />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.subtitle}>Help us match you with the best event jobs in your area.</Text>

        <View style={styles.photoSection}>
          <TouchableOpacity 
            style={[styles.photoContainer, !profileImage && styles.photoContainerEmpty]} 
            onPress={takePhoto}
            activeOpacity={0.8}
          >
            {profileImage ? (
              <Image source={{ uri: profileImage }} style={styles.photoPreview} />
            ) : (
              <View style={styles.photoPlaceholder}>
                <Camera size={32} color={colors.text.light} />
                <Text style={styles.photoHint}>Tap to Capture</Text>
              </View>
            )}
            <View style={styles.photoBadge}>
              <Plus size={16} color="#FFF" />
            </View>
          </TouchableOpacity>
          <Text style={styles.cameraRule}>Professional Profile Photo</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>Full Name</Text>
          <View style={styles.inputBox}>
            <User size={20} color={colors.text.light} />
            <TextInput
              style={styles.input}
              placeholder="Enter your full name"
              placeholderTextColor={colors.text.light}
              value={fullName}
              onChangeText={setFullName}
            />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>Primary Role</Text>
          <View style={styles.roleGrid}>
            {ROLES.map((role) => (
              <TouchableOpacity
                key={role}
                style={[styles.roleChip, selectedRole === role && styles.roleChipActive]}
                onPress={() => setSelectedRole(role)}
              >
                <Text style={[styles.roleText, selectedRole === role && styles.roleTextActive]}>
                  {role}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>Current City</Text>
          <View style={styles.inputBox}>
            <MapPin size={20} color={colors.text.light} />
            <TextInput
              style={styles.input}
              placeholder="e.g. Mumbai, Delhi"
              placeholderTextColor={colors.text.light}
              value={city}
              onChangeText={setCity}
            />
          </View>
        </View>

        <Button 
          title="Continue"
          onPress={handleNext}
          disabled={!isFormValid}
          icon={<Ionicons name="arrow-forward" size={18} color="#FFF" />}
          style={{ marginTop: 20 }}
        />
        
        <View style={{ height: 40 }} />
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
  inputBox: { flexDirection: 'row', alignItems: 'center', borderWidth: 1.5, borderColor: colors.neutral.divider, borderRadius: 20, backgroundColor: '#FFF', paddingHorizontal: 20, height: 60 },
  input: { flex: 1, height: '100%', fontSize: 16, fontWeight: '700', color: colors.text.primary, marginLeft: 12 },
  roleGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  roleChip: { paddingHorizontal: 20, paddingVertical: 12, borderRadius: 16, borderWidth: 1.5, borderColor: colors.neutral.divider, backgroundColor: '#FFF' },
  roleChipActive: { backgroundColor: colors.primary.base + '08', borderColor: colors.primary.base },
  roleText: { color: colors.text.secondary, fontWeight: '700', fontSize: 13 },
  roleTextActive: { color: colors.primary.base, fontWeight: '800' },
  photoSection: { 
    alignItems: 'center', 
    marginBottom: 32 
  },
  photoContainer: { 
    width: 110, 
    height: 110, 
    borderRadius: 55, 
    backgroundColor: '#FFF', 
    justifyContent: 'center', 
    alignItems: 'center', 
    borderWidth: 2, 
    borderColor: colors.neutral.divider, 
    position: 'relative', 
    overflow: 'visible', 
    ...shadows.sm 
  },
  photoContainerEmpty: { 
    borderStyle: 'dashed', 
    borderColor: colors.text.light 
  },
  photoBadge: { 
    position: 'absolute', 
    bottom: 0, 
    right: 0, 
    width: 28, 
    height: 28, 
    borderRadius: 14, 
    backgroundColor: colors.primary.base, 
    justifyContent: 'center', 
    alignItems: 'center', 
    borderWidth: 2, 
    borderColor: '#FFF' 
  },
  photoPreview: { 
    width: 106, 
    height: 106, 
    borderRadius: 53 
  },
  photoPlaceholder: { 
    alignItems: 'center' 
  },
  photoHint: { 
    fontSize: 8, 
    fontWeight: '900', 
    color: colors.text.light, 
    marginTop: 4, 
    letterSpacing: 0.5 
  },
  cameraRule: { 
    fontSize: 11, 
    color: colors.text.secondary, 
    fontWeight: '700', 
    marginTop: 10, 
    letterSpacing: 0.5 
  }
});
