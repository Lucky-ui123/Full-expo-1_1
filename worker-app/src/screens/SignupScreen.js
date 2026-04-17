import React, { useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, Platform, StatusBar, TouchableOpacity } from 'react-native';
import Input from '../components/Input';
import { Button } from '../components/Button';
import { colors } from '../../design-system/colors';
import { shadows } from '../../design-system/shadows';
import { Ionicons } from '@expo/vector-icons';
import { PremiumHeader } from '../components/PremiumHeader';

export default function SignupScreen({ navigation }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      <PremiumHeader 
        title="Create Account" 
        subtitle="Start your journey here"
        showBackButton={true}
      />

      <View style={styles.formContainer}>
        <View style={styles.card}>
          <View style={styles.inputSection}>
            <Input 
              label="FullName" 
              placeholder="e.g. John Doe" 
              value={name}
              onChangeText={setName}
            />
            <Input 
              label="Email Address" 
              placeholder="john@example.com" 
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />
            <Input 
              label="Password" 
              placeholder="Create a strong password" 
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />
          </View>

          <Button 
            title="Create Account" 
            onPress={() => navigation.replace('SetupProfile')} 
            style={styles.signupButton}
          />

          <View style={styles.footer}>
            <Text style={styles.footerText}>Already have an account? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Login')}>
              <Text style={styles.loginText}>Login</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.neutral.background },
  formContainer: { flex: 1, paddingHorizontal: 24, marginTop: -40 },
  card: { backgroundColor: '#FFF', borderRadius: 32, padding: 32, ...shadows.lg },
  inputSection: { marginBottom: 10 },
  signupButton: { width: '100%', marginTop: 24 },
  footer: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: 32 },
  footerText: { color: colors.text.light, fontSize: 14, fontWeight: '600' },
  loginText: { color: colors.primary.base, fontSize: 14, fontWeight: '800' }
});
