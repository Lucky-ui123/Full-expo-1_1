import React, { useState, useContext } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, SafeAreaView, KeyboardAvoidingView, Platform, Alert, ActivityIndicator, StatusBar } from 'react-native';
import { useRouter } from 'expo-router';
import { AuthContext } from '../../contexts/AuthContext';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../design-system/colors';
import { radius } from '../../design-system/radius';
import { shadows } from '../../design-system/shadows';
import { Button } from '../../components/Button';

export default function LoginScreen() {
  const [phone, setPhone] = useState('');
  const { login, isLoading } = useContext(AuthContext);
  const router = useRouter();

  const handleContinue = async () => {
    if (phone.length >= 10) {
      try {
        await login(phone);
        router.push({ pathname: '/otp', params: { phone } });
      } catch (error: any) {
        console.error('Login error', error);
        Alert.alert('Error', error.response?.data?.message || 'Failed to send OTP. Please try again.');
      }
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'} 
        style={styles.content}
      >
        <View style={styles.topSection}>
          <View style={styles.logoCircle}>
            <Ionicons name="briefcase" size={40} color={colors.primary.base} />
          </View>
          <Text style={styles.title}>Client Portal</Text>
          <Text style={styles.subtitle}>Enter your details to manage your event staff</Text>
        </View>

        <View style={styles.form}>
          <Text style={styles.inputLabel}>Mobile Number</Text>
          <View style={[styles.inputContainer, phone.length === 10 && styles.inputContainerActive]}>
            <View style={styles.countryCodeBadge}>
              <Text style={styles.prefix}>+91</Text>
            </View>
            <View style={styles.inputDivider} />
            <TextInput
              style={styles.input}
              placeholder="000 000 0000"
              placeholderTextColor={colors.text.light}
              keyboardType="phone-pad"
              value={phone}
              onChangeText={setPhone}
              maxLength={10}
            />
          </View>

          <Button
            title="Get Verification Code"
            onPress={handleContinue}
            disabled={phone.length < 10}
            isLoading={isLoading}
            icon={<Ionicons name="arrow-forward" size={18} color="#FFF" />}
          />

          <View style={styles.dividerContainer}>
            <View style={styles.divider} />
            <Text style={styles.dividerText}>SECURE LOGIN</Text>
            <View style={styles.divider} />
          </View>

          <Button 
            title="Continue with Google"
            onPress={() => Alert.alert('Coming Soon', 'Social login will be enabled in the next update.')}
            variant="secondary"
            icon={<Ionicons name="logo-google" size={20} color={colors.primary.base} />}
            style={{ marginTop: 12 }}
          />
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            By continuing, you agree to our{' '}
            <Text style={styles.link}>Terms of Service</Text> and{' '}
            <Text style={styles.link}>Privacy Policy</Text>
          </Text>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.neutral.background },
  content: { flex: 1, padding: 32 },
  topSection: { marginTop: 40, marginBottom: 48, alignItems: 'center' },
  logoCircle: { width: 80, height: 80, borderRadius: 28, backgroundColor: colors.primary.base + '10', justifyContent: 'center', alignItems: 'center', marginBottom: 20 },
  title: { fontSize: 32, fontWeight: '900', color: colors.text.primary, marginBottom: 8 },
  subtitle: { fontSize: 16, color: colors.text.secondary, textAlign: 'center', fontWeight: '500', paddingHorizontal: 20 },
  form: { flex: 1 },
  inputLabel: { fontSize: 14, fontWeight: '800', color: colors.text.primary, marginBottom: 12, letterSpacing: 0.5 },
  inputContainer: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    backgroundColor: '#FFF', 
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: colors.neutral.divider,
    height: 64, 
    marginBottom: 24,
    ...shadows.sm
  },
  inputContainerActive: { borderColor: colors.primary.base, ...shadows.md },
  countryCodeBadge: {
    paddingHorizontal: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  prefix: { fontSize: 18, fontWeight: '800', color: colors.text.primary },
  inputDivider: {
    width: 1.5,
    height: 24,
    backgroundColor: colors.neutral.divider,
  },
  input: { flex: 1, fontSize: 18, color: colors.text.primary, paddingHorizontal: 20, fontWeight: '700', letterSpacing: 2 },
  buttonText: { color: '#FFFFFF', fontSize: 17, fontWeight: '900', letterSpacing: 0.5 },
  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 40,
  },
  divider: {
    flex: 1,
    height: 1,
    backgroundColor: colors.neutral.divider,
  },
  dividerText: {
    marginHorizontal: 16,
    color: colors.text.light,
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 2
  },
  footer: {
    marginTop: 'auto',
    paddingBottom: 20,
    alignItems: 'center',
  },
  footerText: {
    textAlign: 'center',
    color: colors.text.light,
    fontSize: 12,
    lineHeight: 18,
    fontWeight: '600'
  },
  link: {
    color: colors.primary.base,
    fontWeight: '800',
  }
});
