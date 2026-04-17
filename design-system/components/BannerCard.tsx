import React from 'react';
import { View, Text, StyleSheet, Image, ViewStyle } from 'react-native';
import { colors } from '../colors';
import { radius } from '../radius';
import { spacing } from '../spacing';
import { typography } from '../typography';

interface BannerCardProps {
  title: string;
  subtitle?: string;
  imageSource?: any;
  style?: ViewStyle;
}

export const BannerCard: React.FC<BannerCardProps> = ({ title, subtitle, imageSource, style }) => {
  return (
    <View style={[styles.container, style]}>
      <View style={styles.content}>
        <Text style={styles.title}>{title}</Text>
        {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
      </View>
      {imageSource && (
        <Image source={imageSource} style={styles.image} />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.primary.base, // Fallback for gradient
    borderRadius: radius.card,
    height: 140,
    overflow: 'hidden',
    flexDirection: 'row',
  },
  content: {
    flex: 1,
    padding: spacing.md,
    justifyContent: 'center',
    zIndex: 1,
  },
  title: {
    ...typography.screenTitle,
    color: colors.text.white,
    marginBottom: spacing.xs,
  },
  subtitle: {
    ...typography.secondary,
    color: 'rgba(255, 255, 255, 0.9)',
  },
  image: {
    position: 'absolute',
    right: -20,
    bottom: -20,
    width: 150,
    height: 150,
    resizeMode: 'contain',
    opacity: 0.8,
  },
});
