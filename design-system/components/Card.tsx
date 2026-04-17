import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { colors } from '../colors';
import { spacing } from '../spacing';
import { radius } from '../radius';
import { shadows } from '../shadows';

interface CardProps {
  children: React.ReactNode;
  style?: ViewStyle;
}

export const Card: React.FC<CardProps> = ({ children, style }) => {
  return (
    <View style={[styles.card, style]}>
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.neutral.card,
    borderRadius: radius.card,
    padding: spacing.cardPadding,
    gap: spacing.cardGap,
    ...shadows.card,
  },
});
