import React from 'react';
import { 
  Pressable, 
  Text, 
  StyleSheet, 
  ActivityIndicator, 
  ViewStyle, 
  TextStyle,
  Platform,
  View
} from 'react-native';
import { colors } from '../design-system/colors';
import { typography } from '../design-system/typography';

export type ButtonVariant = 'primary' | 'secondary' | 'tertiary';
export type ButtonSize = 'small' | 'medium' | 'large';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  disabled?: boolean;
  isLoading?: boolean;
  icon?: React.ReactNode;
  style?: ViewStyle;
  textStyle?: TextStyle;
}

export const Button = ({
  title,
  onPress,
  variant = 'primary',
  size = 'large',
  disabled = false,
  isLoading = false,
  icon,
  style,
  textStyle,
}: ButtonProps) => {
  const isPrimary = variant === 'primary';
  const isSecondary = variant === 'secondary';
  const isTertiary = variant === 'tertiary';

  const getContainerStyle = (pressed: boolean) => {
    const baseStyle = [styles.button, styles[size]];

    if (disabled) {
      return [...baseStyle, styles.disabledButton, style];
    }

    if (isPrimary) {
      return [
        ...baseStyle,
        styles.primaryButton,
        pressed && styles.primaryActive,
        style
      ];
    }

    if (isSecondary) {
      return [
        ...baseStyle,
        styles.secondaryButton,
        pressed && styles.secondaryActive,
        style
      ];
    }

    if (isTertiary) {
      return [
        ...baseStyle,
        styles.tertiaryButton,
        pressed && styles.tertiaryActive,
        style
      ];
    }

    return [baseStyle, style];
  };

  const getTextStyle = () => {
    const baseTextStyle = [styles.text, styles[`text${size.charAt(0).toUpperCase() + size.slice(1)}` as keyof typeof styles] as TextStyle];

    if (disabled) {
      return [...baseTextStyle, styles.disabledText, textStyle];
    }

    if (isPrimary) {
      return [...baseTextStyle, styles.primaryText, textStyle];
    }

    if (isSecondary || isTertiary) {
      return [...baseTextStyle, styles.secondaryText, textStyle];
    }

    return [baseTextStyle, textStyle];
  };

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || isLoading}
      style={({ pressed }) => getContainerStyle(pressed)}
    >
      {isLoading ? (
        <ActivityIndicator 
          color={isPrimary ? colors.text.white : colors.primary.base} 
          size="small" 
        />
      ) : (
        <>
          {icon && (
            <View style={styles.iconContainer}>
              {icon}
            </View>
          )}
          <Text style={getTextStyle()}>{title}</Text>
        </>
      )}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    paddingHorizontal: 16,
    width: '100%',
    gap: 8,
  },
  iconContainer: {
    marginRight: 2,
  },
  // Sizes
  small: {
    height: 32,
    paddingHorizontal: 12,
  },
  medium: {
    height: 40,
    paddingHorizontal: 14,
  },
  large: {
    height: 48,
    paddingHorizontal: 16,
  },
  // Variants
  primaryButton: {
    backgroundColor: colors.primary.base,
    borderWidth: 0,
  },
  secondaryButton: {
    backgroundColor: 'transparent',
    borderWidth: 1.5,
    borderColor: colors.primary.base,
  },
  tertiaryButton: {
    backgroundColor: 'transparent',
    borderWidth: 0,
  },
  disabledButton: {
    backgroundColor: colors.button.primaryDisabled,
    borderColor: colors.button.primaryDisabled,
  },
  // Interactive States
  primaryActive: {
    backgroundColor: colors.primary.active,
  },
  secondaryActive: {
    backgroundColor: colors.button.secondaryHover,
  },
  tertiaryActive: {
    backgroundColor: colors.button.tertiaryHover,
    borderRadius: 8,
  },
  // Typography
  text: {
    fontFamily: typography.fonts.bodyMedium,
    fontWeight: '600',
    textAlign: 'center',
  },
  textSmall: {
    fontSize: 12,
  },
  textMedium: {
    fontSize: 14,
  },
  textLarge: {
    fontSize: 16,
  },
  primaryText: {
    color: colors.text.white,
  },
  secondaryText: {
    color: colors.primary.base,
  },
  disabledText: {
    color: colors.text.disabled,
  },
});
