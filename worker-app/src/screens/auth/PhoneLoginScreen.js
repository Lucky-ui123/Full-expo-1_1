import React, { useState } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  StyleSheet, 
  SafeAreaView, 
  ActivityIndicator,
  Alert,
  Platform,
  StatusBar
} from 'react-native';
import { auth } from '../../config/firebase';
import { signInWithPhoneNumber } from 'firebase/auth';
import { colors } from '../../design-system/colors';
import { shadows } from '../../design-system/shadows';
import { radius } from '../../design-system/radius';
import { spacing } from '../../design-system/spacing';
import { Ionicons } from '@expo/vector-icons';

export default function PhoneLoginScreen({ navigation }) {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSendOTP = async () => {
    if (!phoneNumber) {
      Alert.alert('Error', 'Please enter a valid phone number');
      return;
    }

    setIsLoading(true);
    let formattedPhone = phoneNumber.startsWith('+') ? phoneNumber : `+91${phoneNumber}`;

    try {
      const confirmationResponse = await signInWithPhoneNumber(auth, formattedPhone);
      navigation.navigate('OtpVerifyScreen', { confirmation: confirmationResponse });
    } catch (err) {
      console.error(err);
      Alert.alert('Error', err.message || 'Failed to send OTP. Try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      <View style={styles.premiumHeader}>
        <View style={styles.curvedHeader} />
        <SafeAreaView style={styles.headerSafe}>
          <View style={styles.headerContent}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
              <Ionicons name="arrow-back" size={24} color="#FFF" />
            </TouchableOpacity>
            <View style={styles.titleArea}>
              <Text style={styles.premiumHeaderTitle}>Welcome Area</Text>
              <Text style={styles.headerSubtitle}>Let's get your shift started</Text>
            </View>
          </View>
        </SafeAreaView>
      </View>

      <View style={styles.formContainer}>
        <View style={styles.card}>
          <View style={styles.headerContainer}>
            <Text style={styles.title}>Login with Phone</Text>
            <Text style={styles.subtitle}>
              Enter your mobile number to receive a verification code.
            </Text>
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Phone Number</Text>
            <View style={styles.inputWrapper}>
              <Ionicons name="call-outline" size={20} color={colors.text.light} style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="9876543210"
                placeholderTextColor={colors.text.light}
                keyboardType="phone-pad"
                value={phoneNumber}
                onChangeText={setPhoneNumber}
                autoFocus={true}
              />
            </View>
          </View>

          <TouchableOpacity 
            style={[styles.btn, (!phoneNumber || isLoading) && styles.btnDisabled]} 
            onPress={handleSendOTP}
            disabled={!phoneNumber || isLoading}
            activeOpacity={0.8}
          >
            {isLoading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <>
                <Text style={styles.btnText}>Send OTP</Text>
                <Ionicons name="chevron-forward" size={18} color="#FFF" />
              </>
            )}
          </TouchableOpacity>
        </View>

        <View style={styles.footer}>
           <Text style={styles.footerText}>Secure Login powered by Firebase</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.neutral.background },
  premiumHeader: { height: 220, position: 'relative' },
  curvedHeader: { position: 'absolute', top: 0, left: 0, right: 0, height: 180, backgroundColor: colors.primary.base, borderBottomLeftRadius: 50, borderBottomRightRadius: 50 },
  headerSafe: { flex: 1 },
  headerContent: { paddingHorizontal: 24, paddingTop: Platform.OS === 'ios' ? 0 : 20 },
  backBtn: { width: 44, height: 44, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center', marginBottom: 20 },
  titleArea: { marginBottom: 10 },
  premiumHeaderTitle: { fontSize: 28, fontWeight: '900', color: '#FFF' },
  headerSubtitle: { fontSize: 13, color: 'rgba(255,255,255,0.7)', fontWeight: '800', letterSpacing: 1, marginTop: 4 },
  formContainer: { flex: 1, paddingHorizontal: 24, marginTop: -40 },
  card: { backgroundColor: '#FFF', borderRadius: 32, padding: 32, ...shadows.lg },
  headerContainer: { marginBottom: 32 },
  title: { fontSize: 22, fontWeight: '800', color: colors.text.primary, marginBottom: 8 },
  subtitle: { fontSize: 14, color: colors.text.secondary, lineHeight: 22, fontWeight: '500' },
  inputContainer: { marginBottom: 32 },
  label: { fontSize: 13, fontWeight: '800', color: colors.text.secondary, marginBottom: 12, letterSpacing: 0.5 },
  inputWrapper: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.neutral.background, borderRadius: 16, paddingHorizontal: 16, borderWidth: 1, borderColor: colors.neutral.divider },
  inputIcon: { marginRight: 12 },
  input: { flex: 1, height: 56, fontSize: 18, color: colors.text.primary, fontWeight: '700' },
  btn: { backgroundColor: colors.primary.base, height: 60, borderRadius: 20, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 10, ...shadows.md },
  btnDisabled: { backgroundColor: colors.neutral.background, elevation: 0, opacity: 1, borderWidth: 1.5, borderColor: colors.neutral.divider },
  btnText: { color: '#FFFFFF', fontSize: 17, fontWeight: '800', letterSpacing: 0.5 },
  footer: { marginTop: 32, alignItems: 'center' },
  footerText: { fontSize: 12, color: colors.text.light, fontWeight: '600' }
});
