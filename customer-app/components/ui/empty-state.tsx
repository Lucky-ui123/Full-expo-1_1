import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { IconSymbol } from '@/components/ui/icon-symbol';

interface EmptyStateProps {
  icon: string;
  title: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({ icon, title, message, actionLabel, onAction }: EmptyStateProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  return (
    <View style={styles.container}>
      <View style={[styles.iconContainer, isDark && styles.darkCard]}>
        <IconSymbol name={icon as any} size={60} color={isDark ? '#444' : '#CCC'} />
      </View>
      <Text style={[styles.title, isDark && styles.darkText]}>{title}</Text>
      <Text style={styles.subtitle}>{message}</Text>
      
      {actionLabel && onAction && (
        <TouchableOpacity 
          style={[styles.actionBtn, isDark && styles.darkCard]} 
          onPress={onAction}
        >
          <Text style={[styles.actionBtnText, isDark && styles.darkText]}>{actionLabel}</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    justifyContent: 'center', 
    alignItems: 'center', 
    padding: 40,
    minHeight: 300 
  },
  iconContainer: { 
    width: 120, 
    height: 120, 
    borderRadius: 60, 
    backgroundColor: '#F0F0F0', 
    justifyContent: 'center', 
    alignItems: 'center', 
    marginBottom: 24 
  },
  darkCard: { backgroundColor: '#1E1E1E' },
  title: { 
    fontSize: 24, 
    fontWeight: 'bold', 
    color: '#1A1A1A', 
    marginBottom: 12,
    textAlign: 'center' 
  },
  darkText: { color: '#FFFFFF' },
  subtitle: { 
    fontSize: 16, 
    color: '#666', 
    textAlign: 'center', 
    lineHeight: 24, 
    marginBottom: 32 
  },
  actionBtn: { 
    paddingVertical: 14, 
    paddingHorizontal: 32, 
    borderRadius: 12, 
    backgroundColor: '#FFFFFF', 
    borderWidth: 1, 
    borderColor: '#DDD', 
    shadowColor: '#000', 
    shadowOffset: { width: 0, height: 2 }, 
    shadowOpacity: 0.05, 
    shadowRadius: 8, 
    elevation: 2 
  },
  actionBtnText: { 
    fontSize: 16, 
    fontWeight: '600', 
    color: '#333' 
  },
});
