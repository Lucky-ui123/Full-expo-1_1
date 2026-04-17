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
import AsyncStorage from '@react-native-async-storage/async-storage';
import client from '../../api/client';
import { colors } from '../../design-system/colors';
import { shadows } from '../../design-system/shadows';
import { radius } from '../../design-system/radius';
import { spacing } from '../../design-system/spacing';
import { Ionicons } from '@expo/vector-icons';

export default function OtpVerifyScreen({ route, navigation }) {
  const { confirmation } = route.params || {};

  const [otp, setOtp] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);

  const handleVerifyOTP = async () => {
    if (!otp || otp.length < 6) {
      Alert.alert('Invalid OTP', 'Please enter a valid 6-digit code.');
      return;
    }

    if (!confirmation) {
      Alert.alert('Error', 'Missing confirmation data. Please go back and resend OTP.');
      return;
    }

    setIsVerifying(true);

    try {
      const userCredential = await confirmation.confirm(otp);
      const firebaseUser = userCredential.user;

      const response = await client.post('/auth/firebase-login', {
        firebaseUid: firebaseUser.uid,
        phone: firebaseUser.phoneNumber,
        role: 'WORKER'
      });

      if (response.data && response.data.token) {
        await AsyncStorage.setItem('workerToken', response.data.token);
        navigation.replace('Main');
      } else {
        Alert.alert('Login Failed', 'Unable to retrieve access token from the server.');
      }
    } catch (err) {
      console.error(err);
      Alert.alert(
        'Verification Failed',
        err.message || 'Incorrect OTP or the code has expired. Please try again.'
      );
    } finally {
      setIsVerifying(false);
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
              <Text style={styles.premiumHeaderTitle}>Account Security</Text>
              <Text style={styles.headerSubtitle}>Almost there, just verify it's you</Text>
            </View>
          </View>
        </SafeAreaView>
      </View>

      <View style={styles.formContainer}>
        <View style={styles.card}>
          <View style={styles.headerContainer}>
            <Text style={styles.title}>Enter OTP</Text>
            <Text style={styles.subtitle}>
              We've sent a 6-digit code to your phone.{'\n'}Please enter it below.
            </Text>
          </View>

          <View style={styles.inputContainer}>
            <TextInput
              style={styles.otpInput}
              placeholder="000000"
              placeholderTextColor={colors.text.light}
              keyboardType="number-pad"
              maxLength={6}
              value={otp}
              onChangeText={setOtp}
              autoFocus={true}
              textAlign="center"
            />
          </View>

          <TouchableOpacity 
            style={[styles.btn, (otp.length < 6 || isVerifying) && styles.btnDisabled]} 
            onPress={handleVerifyOTP}
            disabled={otp.length < 6 || isVerifying}
            activeOpacity={0.8}
          >
            {isVerifying ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <>
                <Text style={styles.btnText}>Verify Account</Text>
                <Ionicons name="shield-checkmark" size={18} color="#FFF" />
              </>
            )}
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.resendBtn} 
            onPress={() => navigation.goBack()}
            disabled={isVerifying}
          >
            <Text style={styles.resendText}>Didn't receive the code? Resend OTP</Text>
          </TouchableOpacity>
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
  headerContainer: { marginBottom: 32, alignItems: 'center' },
  title: { fontSize: 22, fontWeight: '800', color: colors.text.primary, marginBottom: 8 },
  subtitle: { fontSize: 14, color: colors.text.secondary, lineHeight: 22, fontWeight: '500', textAlign: 'center' },
  inputContainer: { marginBottom: 32 },
  otpInput: { backgroundColor: colors.neutral.background, borderRadius: 20, padding: 20, fontSize: 32, fontWeight: '900', letterSpacing: 8, color: colors.text.primary, borderWidth: 1, borderColor: colors.neutral.divider, ...shadows.sm },
  btn: { backgroundColor: colors.primary.base, height: 60, borderRadius: 20, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 10, ...shadows.md },
  btnDisabled: { backgroundColor: colors.neutral.background, elevation: 0, opacity: 1, borderWidth: 1.5, borderColor: colors.neutral.divider },
  btnText: { color: '#FFFFFF', fontSize: 17, fontWeight: '800', letterSpacing: 0.5 },
  resendBtn: { marginTop: 24, padding: 12, alignItems: 'center' },
  resendText: { color: colors.primary.base, fontSize: 14, fontWeight: '800' }
});
