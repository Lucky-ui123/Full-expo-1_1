import React, { useState, useContext } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, SafeAreaView, KeyboardAvoidingView, Platform, Alert, ActivityIndicator, StatusBar } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { AuthContext } from '../../contexts/AuthContext';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../design-system/colors';
import { radius } from '../../design-system/radius';
import { shadows } from '../../design-system/shadows';
import { Button } from '../../components/Button';

export default function OtpScreen() {
  const [otp, setOtp] = useState('');
  const { verifyOtp, login, isLoading } = useContext(AuthContext);
  const router = useRouter();
  const params = useLocalSearchParams();
  const phone = params.phone as string;

  const handleVerify = async () => {
    if (otp.length === 6) {
      try {
        await verifyOtp(phone, otp);
      } catch (error) {
        Alert.alert('Verification Failed', 'The code you entered is incorrect. Please try again.');
      }
    }
  };

  const handleResend = async () => {
    try {
      await login(phone);
      Alert.alert('Success', 'A new verification code has been sent.');
    } catch (error) {
      Alert.alert('Error', 'Failed to resend code. Please try again later.');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'} 
        style={styles.content}
      >
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={colors.text.primary} />
        </TouchableOpacity>

        <View style={styles.header}>
          <View style={styles.iconCircle}>
            <Ionicons name="shield-checkmark" size={40} color={colors.primary.base} />
          </View>
          <Text style={styles.title}>Secure Verification</Text>
          <Text style={styles.subtitle}>Enter the 6-digit security code sent to your mobile ending in {phone ? phone.slice(-4) : '****'}</Text>
        </View>

        <View style={styles.form}>
          <View style={styles.otpInputBox}>
            <TextInput
              style={styles.input}
              placeholder="0 0 0 0 0 0"
              placeholderTextColor={colors.text.light}
              keyboardType="number-pad"
              value={otp}
              onChangeText={setOtp}
              maxLength={6}
              autoFocus
            />
          </View>

          <Button
            title="Verify & Continue"
            onPress={handleVerify}
            disabled={otp.length < 6}
            isLoading={isLoading}
            icon={<Ionicons name="checkmark-circle" size={18} color="#FFF" />}
            style={{ marginBottom: 24 }}
          />

          <TouchableOpacity style={styles.resendBtn} onPress={handleResend}>
            <Text style={styles.resendText}>Didn't receive the code? </Text>
            <Text style={styles.resendAction}>Resend Now</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.neutral.background },
  content: { flex: 1, padding: 32 },
  backBtn: { width: 44, height: 44, borderRadius: 12, backgroundColor: '#FFF', justifyContent: 'center', alignItems: 'center', marginBottom: 24, ...shadows.sm },
  header: { marginBottom: 48, alignItems: 'center' },
  iconCircle: { width: 80, height: 80, borderRadius: 28, backgroundColor: colors.primary.base + '10', justifyContent: 'center', alignItems: 'center', marginBottom: 20 },
  title: { fontSize: 32, fontWeight: '900', color: colors.text.primary, marginBottom: 12 },
  subtitle: { fontSize: 16, color: colors.text.secondary, textAlign: 'center', fontWeight: '500', lineHeight: 24, paddingHorizontal: 10 },
  form: { width: '100%' },
  otpInputBox: { 
    backgroundColor: '#FFF', 
    borderRadius: 20, 
    borderWidth: 1.5,
    borderColor: colors.neutral.divider,
    height: 72, 
    marginBottom: 40,
    justifyContent: 'center',
    ...shadows.sm
  },
  input: { 
    fontSize: 32, 
    fontWeight: '800', 
    textAlign: 'center', 
    letterSpacing: 10, 
    color: colors.text.primary 
  },
  resendBtn: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: 8 },
  resendText: { fontSize: 15, color: colors.text.light, fontWeight: '600' },
  resendAction: { color: colors.primary.base, fontSize: 15, fontWeight: '800' }
});
