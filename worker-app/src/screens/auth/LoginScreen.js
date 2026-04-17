import React, { useContext, useState } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  StyleSheet, 
  ActivityIndicator, 
  Alert, 
  SafeAreaView, 
  Platform, 
  StatusBar 
} from 'react-native';
import { AuthContext } from '../../context/AuthContext';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../../design-system/colors';
import { shadows } from '../../../design-system/shadows';
import { Button } from '../../components/Button';

export default function LoginScreen({ navigation }) {
  const { login } = useContext(AuthContext);
  const [phone, setPhone] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const handleLogin = async () => {
    if (phone.length < 10) return;

    setIsLoggingIn(true);
    try {
      await login(phone);
      navigation.navigate('Otp', { phone });
    } catch (err) {
      Alert.alert('Error', err.response?.data?.message || 'Failed to send OTP. Please try again.');
    } finally {
      setIsLoggingIn(false);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      <View style={styles.premiumHeader}>
        <View style={styles.curvedHeader} />
        <SafeAreaView style={styles.headerSafe}>
          <View style={styles.headerContent}>
            <View style={styles.titleArea}>
              <Text style={styles.premiumHeaderTitle}>Partner Login</Text>
              <Text style={styles.headerSubtitle}>Ready for your next gig?</Text>
            </View>
          </View>
        </SafeAreaView>
      </View>

      <View style={styles.formContainer}>
        <View style={styles.card}>
          <View style={styles.logoCircle}>
            <Ionicons name="person" size={32} color={colors.primary.base} />
          </View>

          <View style={styles.headerContainer}>
            <Text style={styles.title}>Mobile Login</Text>
            <Text style={styles.subtitle}>Enter your phone number to continue</Text>
          </View>

          <View style={styles.phoneInputContainer}>
            <View style={styles.prefixWrapper}>
              <Text style={styles.phonePrefix}>+91</Text>
            </View>
            <TextInput
              style={styles.input}
              placeholder="000 000 0000"
              placeholderTextColor={colors.text.light}
              keyboardType="phone-pad"
              value={phone}
              onChangeText={setPhone}
              maxLength={10}
              editable={!isLoggingIn}
              autoFocus={true}
            />
          </View>

          <Button 
            title="Get Verification Code"
            onPress={handleLogin}
            disabled={phone.length < 10}
            isLoading={isLoggingIn}
            icon={<Ionicons name="chevron-forward" size={18} color="#FFF" />}
            style={styles.btn}
          />

          <View style={styles.dividerContainer}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>Secure Access</Text>
            <View style={styles.dividerLine} />
          </View>

          <Button 
            title="Continue with Google"
            onPress={() => Alert.alert('Coming Soon', 'Social login is coming in the next update.')}
            variant="secondary"
            disabled={isLoggingIn}
            icon={<Ionicons name="logo-google" size={20} color={colors.text.secondary} />}
            style={styles.googleBtn}
            textStyle={styles.googleBtnText}
          />
        </View>

        <Text style={styles.termsText}>
          By continuing, you agree to our terms and privacy policy. 
          Managed by <Text style={styles.brandText}>Premium Marketplace</Text>
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.neutral.background },
  premiumHeader: { height: 220, position: 'relative' },
  curvedHeader: { position: 'absolute', top: 0, left: 0, right: 0, height: 180, backgroundColor: colors.primary.base, borderBottomLeftRadius: 50, borderBottomRightRadius: 50 },
  headerSafe: { flex: 1 },
  headerContent: { paddingHorizontal: 24, paddingTop: Platform.OS === 'ios' ? 20 : 40 },
  titleArea: { marginBottom: 10 },
  premiumHeaderTitle: { fontSize: 28, fontWeight: '900', color: '#FFF' },
  headerSubtitle: { fontSize: 13, color: 'rgba(255,255,255,0.7)', fontWeight: '800', letterSpacing: 1, marginTop: 4 },
  formContainer: { flex: 1, paddingHorizontal: 24, marginTop: -40 },
  card: { backgroundColor: '#FFF', borderRadius: 32, padding: 32, ...shadows.lg, alignItems: 'center' },
  logoCircle: { width: 64, height: 64, borderRadius: 22, backgroundColor: colors.primary.base + '10', justifyContent: 'center', alignItems: 'center', marginBottom: 20 },
  headerContainer: { marginBottom: 32, alignItems: 'center' },
  title: { fontSize: 22, fontWeight: '800', color: colors.text.primary, marginBottom: 8 },
  subtitle: { fontSize: 14, color: colors.text.secondary, fontWeight: '500', textAlign: 'center' },
  phoneInputContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.neutral.background, borderRadius: 20, paddingHorizontal: 16, marginBottom: 24, height: 64, borderWidth: 1, borderColor: colors.neutral.divider },
  prefixWrapper: { borderRightWidth: 1.5, borderRightColor: colors.neutral.divider, paddingRight: 16, marginRight: 16 },
  phonePrefix: { fontSize: 18, color: colors.text.primary, fontWeight: '800' },
  input: { flex: 1, fontSize: 18, color: colors.text.primary, fontWeight: '800', letterSpacing: 1.5 },
  btn: { width: '100%', backgroundColor: colors.primary.base, height: 60, borderRadius: 20, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 10, ...shadows.md },
  btnDisabled: { backgroundColor: colors.neutral.background, elevation: 0, opacity: 1, borderWidth: 1.5, borderColor: colors.neutral.divider },
  btnText: { color: '#FFFFFF', fontSize: 17, fontWeight: '800', letterSpacing: 0.5 },
  dividerContainer: { flexDirection: 'row', alignItems: 'center', marginVertical: 32, width: '100%' },
  dividerLine: { flex: 1, height: 1, backgroundColor: colors.neutral.divider },
  dividerText: { marginHorizontal: 16, color: colors.text.light, fontSize: 11, fontWeight: '800', letterSpacing: 1 },
  googleBtn: { width: '100%', height: 60, borderWidth: 1.5, borderColor: colors.neutral.divider, backgroundColor: '#FFFFFF', borderRadius: 20, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 12 },
  googleBtnText: { color: colors.text.primary, fontSize: 16, fontWeight: '800' },
  termsText: { textAlign: 'center', color: colors.text.light, fontSize: 11, fontWeight: '600', marginTop: 32, lineHeight: 18, paddingHorizontal: 20 },
  brandText: { color: colors.primary.base, fontWeight: '800' }
});
