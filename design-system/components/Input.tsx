import React from 'react';
import { TextInput, StyleSheet, View, TextInputProps, ViewStyle } from 'react-native';
import { colors } from '../colors';
import { spacing } from '../spacing';
import { radius } from '../radius';
import { typography } from '../typography';

interface InputProps extends TextInputProps {
  containerStyle?: ViewStyle;
  icon?: React.ReactNode;
}

export const Input: React.FC<InputProps> = ({ containerStyle, icon, ...props }) => {
  return (
    <View style={[styles.container, containerStyle]}>
      {icon && <View style={styles.iconContainer}>{icon}</View>}
      <TextInput
        style={styles.input}
        placeholderTextColor={colors.text.light}
        {...props}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.neutral.inputBg,
    borderRadius: radius.input,
    height: 44,
    paddingHorizontal: spacing.md,
  },
  input: {
    flex: 1,
    ...typography.body,
    color: colors.text.primary,
  },
  iconContainer: {
    marginRight: spacing.sm,
  },
});
