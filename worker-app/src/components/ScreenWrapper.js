import React from 'react';
import { SafeAreaView, StyleSheet, KeyboardAvoidingView, Platform, View, StatusBar } from 'react-native';

export default function ScreenWrapper({ children, style }) {
  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView 
        style={styles.keyboard}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <View style={[styles.inner, style]}>
          {children}
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAFAFA',
    paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight || 0) : 0,
  },
  keyboard: {
    flex: 1,
  },
  inner: {
    flex: 1,
  }
});
