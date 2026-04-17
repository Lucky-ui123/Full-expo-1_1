import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { colors } from '../../design-system/colors';
import { shadows } from '../../design-system/shadows';

export default function EmptyState({ Icon, title, message, actionLabel, onAction }) {
  return (
    <View style={styles.container}>
      <View style={styles.iconContainer}>
        {Icon && <Icon size={48} color={colors.text.light} strokeWidth={1.5} />}
      </View>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.subtitle}>{message}</Text>
      
      {actionLabel && onAction && (
        <TouchableOpacity 
          style={styles.actionBtn} 
          onPress={onAction}
          activeOpacity={0.7}
        >
          <Text style={styles.actionBtnText}>{actionLabel}</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 40,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 32,
    marginVertical: 16,
    minHeight: 320,
    borderWidth: 1.5,
    borderColor: colors.neutral.divider,
    ...shadows.card,
  },
  iconContainer: {
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: colors.neutral.background,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
    borderWidth: 1,
    borderColor: colors.neutral.divider,
  },
  title: {
    fontSize: 22,
    fontWeight: '900',
    color: colors.text.primary,
    marginBottom: 10,
    textAlign: 'center',
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 15,
    color: colors.text.secondary,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 32,
    fontWeight: '500',
    paddingHorizontal: 10,
  },
  actionBtn: {
    backgroundColor: colors.text.primary,
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 18,
    ...shadows.sm,
  },
  actionBtnText: {
    fontSize: 15,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
});
