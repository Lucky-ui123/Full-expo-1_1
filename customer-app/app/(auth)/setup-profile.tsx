import React, { useState, useContext } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, SafeAreaView, ActivityIndicator, ScrollView, KeyboardAvoidingView, Platform, StatusBar } from 'react-native';
import { useRouter } from 'expo-router';
import { AuthContext } from '../../contexts/AuthContext';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { colors } from '../../design-system/colors';
import { radius } from '../../design-system/radius';
import { shadows } from '../../design-system/shadows';
import { typography } from '../../design-system/typography';
import { Image, Alert } from 'react-native';
import { Button } from '../../components/Button';
import { PremiumHeader } from '../../components/PremiumHeader';

export default function SetupProfileScreen() {
  const router = useRouter();
  const { updateProfile, isLoading } = useContext(AuthContext);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [error, setError] = useState('');

  const handleContinue = async () => {
    console.log('[DEBUG-CUSTOMER] handleContinue: Name:', name);
    if (!name.trim()) {
      setError('Name is required');
      return;
    }

    try {
      console.log('[DEBUG-CUSTOMER] Navigating to /setup-venue...');
      router.push({
          pathname: '/setup-venue',
          params: { name, email, profileImage }
      });
    } catch (err) {
      console.error('[DEBUG-CUSTOMER] Navigation error:', err);
    }
  };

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
      setError('');
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <PremiumHeader>
        <Text style={styles.stepIndicator}>STEP 1 OF 2</Text>
        <Text style={styles.premiumHeaderTitle}>Partner Profile</Text>
        <Text style={styles.premiumHeaderSubtitle}>
          Set up your profile to start hiring the best event staff for your venue.
        </Text>
      </PremiumHeader>
      
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'} 
        style={styles.content}
      >
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>

          <View style={styles.form}>
            {error ? (
              <View style={styles.errorBox}>
                <Ionicons name="alert-circle" size={18} color={colors.status.error} />
                <Text style={styles.errorText}>{error}</Text>
              </View>
            ) : null}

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
                    <Ionicons name="camera" size={32} color={colors.text.light} />
                    <Text style={styles.photoHint}>Tap to Capture</Text>
                  </View>
                )}
                <View style={styles.photoBadge}>
                  <Ionicons name="add" size={16} color="#FFF" />
                </View>
              </TouchableOpacity>
              <Text style={styles.cameraRule}>Bio-Photo (Optional)</Text>
            </View>

            <View style={styles.inputSection}>
              <Text style={styles.label}>Full Name *</Text>
              <View style={styles.inputWrapper}>
                <Ionicons name="person-outline" size={20} color={colors.text.light} style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="e.g. John Smith"
                  placeholderTextColor={colors.text.light}
                  value={name}
                  onChangeText={(text) => {
                    setName(text);
                    setError('');
                  }}
                />
              </View>
            </View>

            <View style={styles.inputSection}>
              <Text style={styles.label}>Email Address (Optional)</Text>
              <View style={styles.inputWrapper}>
                <Ionicons name="mail-outline" size={20} color={colors.text.light} style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="e.g. john@example.com"
                  placeholderTextColor={colors.text.light}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  value={email}
                  onChangeText={setEmail}
                />
              </View>
            </View>

            <View style={styles.infoBox}>
              <Ionicons name="information-circle-outline" size={18} color={colors.text.light} />
              <Text style={styles.infoText}>This information will be visible to workers when you post a job.</Text>
            </View>

            <Button 
              title="Continue to Venue Setup"
              onPress={handleContinue}
              disabled={!name.trim()}
              isLoading={isLoading}
              icon={<Ionicons name="arrow-forward" size={20} color="#FFF" />}
              style={styles.btn}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: colors.neutral.background 
  },
  content: { 
    flex: 1 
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
  errorBox: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    backgroundColor: colors.status.error + '10', 
    padding: 12, 
    borderRadius: 12, 
    marginBottom: 20, 
    gap: 8 
  },
  errorText: { 
    color: colors.status.error, 
    fontSize: 14, 
    fontWeight: '600' 
  },
  inputSection: { 
    marginBottom: 24 
  },
  label: { 
    ...typography.small, 
    color: colors.text.primary, 
    marginBottom: 10, 
    letterSpacing: 0.5 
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
  infoBox: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    backgroundColor: colors.neutral.divider + '30', 
    padding: 16, 
    borderRadius: 16, 
    marginBottom: 32, 
    gap: 10 
  },
  infoText: { 
    fontSize: 12, 
    color: colors.text.light, 
    fontWeight: '600', 
    flex: 1, 
    lineHeight: 18 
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
  },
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
