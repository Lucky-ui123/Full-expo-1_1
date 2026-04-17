import React, { useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, Platform, StatusBar, TouchableOpacity } from 'react-native';
import Input from '../components/Input';
import { Button } from '../components/Button';
import { PremiumHeader } from '../components/PremiumHeader';
import { colors } from '../../design-system/colors';
import { shadows } from '../../design-system/shadows';
import { Ionicons } from '@expo/vector-icons';

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      <PremiumHeader 
        title="Welcome Back" 
        subtitle="Sign in to your account" 
      />

      <View style={styles.formContainer}>
        <View style={styles.card}>
          <View style={styles.inputArea}>
            <Input 
              label="Email Address" 
              placeholder="e.g. john@example.com" 
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />
            <Input 
              label="Password" 
              placeholder="Enter your password" 
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />
          </View>
          
          <Button 
            title="Sign In" 
            onPress={() => navigation.replace('Home')} 
            style={styles.loginButton}
            icon={<Ionicons name="log-in-outline" size={18} color="#FFF" />}
          />

          <View style={styles.footer}>
            <Text style={styles.footerText}>Don't have an account? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Signup')}>
              <Text style={styles.signupText}>Create Account</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.neutral.background },
  formContainer: { flex: 1, paddingHorizontal: 24, marginTop: -60, zIndex: 20 },
  card: { backgroundColor: '#FFF', borderRadius: 32, padding: 32, ...shadows.lg },
  inputArea: { marginBottom: 10 },
  loginButton: { width: '100%', marginTop: 24 },
  footer: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: 32 },
  footerText: { color: colors.text.light, fontSize: 14, fontWeight: '600' },
  signupText: { color: colors.primary.base, fontSize: 14, fontWeight: '800' }
});
