import React, { useContext, useState } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  StyleSheet, 
  ActivityIndicator, 
  SafeAreaView, 
  Platform, 
  StatusBar, 
  Alert 
} from 'react-native';
import { AuthContext } from '../../context/AuthContext';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../../design-system/colors';
import { shadows } from '../../../design-system/shadows';

export default function OtpScreen({ navigation, route }) {
  const { verifyOtp } = useContext(AuthContext);
  const { phone } = route.params || {};
  const [otp, setOtp] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);

  const handleVerify = async () => {
    if (otp.length < 6) return;

    setIsVerifying(true);
    try {
      await verifyOtp(phone, otp);
    } catch (err) {
      Alert.alert('Verification Failed', err.response?.data?.message || 'The code you entered is incorrect. Please try again.');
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
              <Text style={styles.premiumHeaderTitle}>Security Check</Text>
              <Text style={styles.headerSubtitle}>Verification in progress</Text>
            </View>
          </View>
        </SafeAreaView>
      </View>

      <View style={styles.formContainer}>
        <View style={styles.card}>
          <View style={styles.logoCircle}>
            <Ionicons name="shield-checkmark" size={32} color={colors.primary.base} />
          </View>

          <View style={styles.headerContainer}>
            <Text style={styles.title}>Enter Code</Text>
            <Text style={styles.subtitle}>
              We've sent a 6-digit code to{'\n'}
              <Text style={styles.phoneHighlight}>{phone ? `+91 ${phone.slice(-10)}` : 'your mobile'}</Text>
            </Text>
          </View>

          <View style={styles.inputContainer}>
            <TextInput
              style={styles.otpInput}
              placeholder="0 0 0 0 0 0"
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
            onPress={handleVerify}
            disabled={otp.length < 6 || isVerifying}
            activeOpacity={0.8}
          >
            {isVerifying ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <>
                <Text style={styles.btnText}>Verify & Continue</Text>
                <Ionicons name="chevron-forward" size={18} color="#FFF" />
              </>
            )}
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.resendBtn} 
            onPress={() => Alert.alert('Resent', 'A new code has been sent.')}
            disabled={isVerifying}
          >
            <Text style={styles.resendText}>Didn't receive the code? </Text>
            <Text style={styles.resendAction}>Resend</Text>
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
  card: { backgroundColor: '#FFF', borderRadius: 32, padding: 32, ...shadows.lg, alignItems: 'center' },
  logoCircle: { width: 64, height: 64, borderRadius: 22, backgroundColor: colors.primary.base + '10', justifyContent: 'center', alignItems: 'center', marginBottom: 20 },
  headerContainer: { marginBottom: 32, alignItems: 'center' },
  title: { fontSize: 22, fontWeight: '800', color: colors.text.primary, marginBottom: 8 },
  subtitle: { fontSize: 14, color: colors.text.secondary, lineHeight: 22, fontWeight: '500', textAlign: 'center' },
  phoneHighlight: { color: colors.text.primary, fontWeight: '700' },
  inputContainer: { marginBottom: 32, width: '100%' },
  otpInput: { backgroundColor: colors.neutral.background, borderRadius: 20, padding: 20, fontSize: 32, fontWeight: '900', letterSpacing: 8, color: colors.text.primary, borderWidth: 1, borderColor: colors.neutral.divider, ...shadows.sm },
  btn: { width: '100%', backgroundColor: colors.primary.base, height: 60, borderRadius: 20, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 10, ...shadows.md },
  btnDisabled: { backgroundColor: colors.neutral.background, elevation: 0, opacity: 1, borderWidth: 1.5, borderColor: colors.neutral.divider },
  btnText: { color: '#FFFFFF', fontSize: 17, fontWeight: '800', letterSpacing: 0.5 },
  resendBtn: { marginTop: 24, flexDirection: 'row', alignItems: 'center' },
  resendText: { color: colors.text.light, fontSize: 14, fontWeight: '600' },
  resendAction: { color: colors.primary.base, fontSize: 14, fontWeight: '800' }
});
