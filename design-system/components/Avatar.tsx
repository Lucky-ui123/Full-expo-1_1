import React from 'react';
import { View, Image, StyleSheet, ViewStyle } from 'react-native';
import { colors } from '../colors';
import { radius } from '../radius';

export type AvatarSize = 'sm' | 'md' | 'lg' | 'xl';

interface AvatarProps {
  source?: any;
  size?: AvatarSize;
  style?: ViewStyle;
}

const getAvatarDimensions = (size: AvatarSize) => {
  switch (size) {
    case 'sm': return 32;
    case 'md': return 40;
    case 'lg': return 56;
    case 'xl': return 80;
    default: return 40;
  }
};

export const Avatar: React.FC<AvatarProps> = ({ source, size = 'md', style }) => {
  const dimension = getAvatarDimensions(size);

  return (
    <View style={[
      styles.container,
      { width: dimension, height: dimension, borderRadius: dimension / 2 },
      style
    ]}>
      {source ? (
        <Image style={styles.image} source={source} />
      ) : (
        <View style={styles.placeholder} />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
    backgroundColor: colors.neutral.divider,
  },
  image: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  placeholder: {
    width: '100%',
    height: '100%',
    backgroundColor: colors.neutral.divider,
  },
});
