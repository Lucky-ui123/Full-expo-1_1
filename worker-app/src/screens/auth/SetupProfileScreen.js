import React, { useContext, useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  StyleSheet, 
  ScrollView, 
  SafeAreaView, 
  Platform, 
  StatusBar, 
  ActivityIndicator,
  Image,
  Alert
} from 'react-native';
import { AuthContext } from '../../context/AuthContext';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { colors } from '../../../design-system/colors';
import { shadows } from '../../../design-system/shadows';
import { PremiumHeader } from '../../components/PremiumHeader';
import { Button } from '../../components/Button';

export default function SetupProfileScreen({ navigation }) {
  const { user, updateProfile } = useContext(AuthContext);
  const [name, setName] = useState(user?.name || '');
  const [city, setCity] = useState(user?.city || '');
  const [roles, setRoles] = useState(user?.skills || user?.roles || []);
  const [profileImage, setProfileImage] = useState(user?.profileImage || null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (user) {
      if (user.name) setName(user.name);
      if (user.city) setCity(user.city);
      if (user.skills) setRoles(user.skills);
      else if (user.roles) setRoles(user.roles);
      if (user.profileImage) setProfileImage(user.profileImage);
    }
  }, [user]);

  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Denied', 'Camera access is required to take a profile photo.');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 1,
    });

    if (!result.canceled) {
      setProfileImage(result.assets[0].uri);
    }
  };

  const toggleRole = (role) => {
    if (roles.includes(role)) {
      setRoles(roles.filter(r => r !== role));
    } else {
      setRoles([...roles, role]);
    }
  };

  const handleContinue = async () => {
    if (name && city && profileImage) {
      if (!user?.profileCompleted) {
        // ONBOARDING MODE: Just pass through to next step
        navigation.navigate('OnboardingAvailability', { 
          profileData: { name, city, profileImage } 
        });
      } else {
        // EDIT MODE: Save changes directly to DB
        setIsSaving(true);
        try {
          await updateProfile({ name, city, profileImage });
          Alert.alert('Success', 'Profile updated successfully.');
          navigation.goBack();
        } catch (err) {
          Alert.alert('Error', 'Failed to update profile. Please try again.');
        } finally {
          setIsSaving(false);
        }
      }
    } else if (!profileImage) {
      Alert.alert('Photo Required', 'Please capture a live profile photo using your camera to continue.');
    } else {
      Alert.alert('Incomplete Form', 'Please fill in all fields before continuing.');
    }
  };

  const isFormValid = name.trim() && city.trim() && profileImage;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      <PremiumHeader 
        title="Pro Profile" 
        subtitle="Set your workspace identity"
        showBackButton={true}
      />

      <ScrollView 
        style={styles.scroll} 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.card}>
          <View style={styles.photoContainer}>
            <TouchableOpacity 
              style={[styles.photoFrame, !profileImage && styles.photoFrameEmpty]} 
              onPress={takePhoto}
              activeOpacity={0.7}
            >
              {profileImage ? (
                <Image source={{ uri: profileImage }} style={styles.photo} />
              ) : (
                <View style={styles.photoPlaceholder}>
                  <View style={styles.cameraCircle}>
                    <Ionicons name="camera" size={32} color={colors.primary.base} />
                  </View>
                  <Text style={styles.photoInstruction}>Tap to Capture Live Photo</Text>
                </View>
              )}
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.editBadge} onPress={takePhoto}>
              <Ionicons name={profileImage ? "refresh" : "camera"} size={20} color="#FFF" />
            </TouchableOpacity>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Full Legal Name</Text>
            <View style={styles.inputBox}>
              <Ionicons name="person-outline" size={20} color={colors.text.light} />
              <TextInput
                style={styles.input}
                placeholder="Rahul Sharma"
                placeholderTextColor={colors.text.light}
                value={name}
                onChangeText={setName}
              />
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Base City</Text>
            <View style={styles.inputBox}>
              <Ionicons name="location-outline" size={20} color={colors.text.light} />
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
            title="Continue to Preferences"
            onPress={handleContinue}
            disabled={!isFormValid || isSaving}
            isLoading={isSaving}
            icon={<Ionicons name="chevron-forward" size={20} color="#FFF" />}
            style={{ marginTop: 12 }}
          />
          
          <Text style={styles.safetyHint}>* Live photo required for identity verification</Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.neutral.background },
  scroll: { flex: 1 },
  scrollContent: { paddingHorizontal: 24, paddingBottom: 40, paddingTop: 10 },
  card: { backgroundColor: '#FFF', borderRadius: 32, padding: 28, ...shadows.card },
  photoContainer: { width: 140, height: 140, alignSelf: 'center', marginBottom: 32, position: 'relative' },
  photoFrame: { width: 140, height: 140, borderRadius: 52, backgroundColor: colors.neutral.background, overflow: 'hidden', borderWidth: 2, borderColor: colors.primary.base, borderStyle: 'dashed' },
  photoFrameEmpty: { borderColor: colors.neutral.divider, backgroundColor: colors.neutral.background },
  photo: { width: '100%', height: '100%' },
  photoPlaceholder: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 10 },
  cameraCircle: { width: 64, height: 64, borderRadius: 24, backgroundColor: colors.primary.base + '10', justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
  photoInstruction: { fontSize: 10, fontWeight: '800', color: colors.primary.base, textAlign: 'center', textTransform: 'uppercase', letterSpacing: 1 },
  editBadge: { position: 'absolute', bottom: -5, right: -5, width: 44, height: 44, borderRadius: 16, backgroundColor: colors.primary.base, justifyContent: 'center', alignItems: 'center', borderWidth: 4, borderColor: '#FFF', ...shadows.md },
  inputGroup: { marginBottom: 24 },
  label: { fontSize: 13, fontWeight: '700', color: colors.text.secondary, marginBottom: 10, marginLeft: 4 },
  inputBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.neutral.background, borderRadius: 20, paddingHorizontal: 16, height: 64, borderWidth: 1.5, borderColor: colors.neutral.divider, gap: 12 },
  input: { flex: 1, fontSize: 16, fontWeight: '700', color: colors.text.primary },
  safetyHint: { fontSize: 11, color: colors.text.light, textAlign: 'center', marginTop: 20, fontWeight: '600', fontStyle: 'italic' }
});
