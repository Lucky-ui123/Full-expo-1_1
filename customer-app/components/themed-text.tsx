import { StyleSheet, Text, type TextProps } from 'react-native';

import { useThemeColor } from '@/hooks/use-theme-color';
import { typography } from '../design-system/typography';

export type ThemedTextProps = TextProps & {
  lightColor?: string;
  darkColor?: string;
  type?: 'default' | 'title' | 'defaultSemiBold' | 'subtitle' | 'link';
};

export function ThemedText({
  style,
  lightColor,
  darkColor,
  type = 'default',
  ...rest
}: ThemedTextProps) {
  const color = useThemeColor({ light: lightColor, dark: darkColor }, 'text');

  return (
    <Text
      style={[
        { color },
        type === 'default' ? styles.default : undefined,
        type === 'title' ? styles.title : undefined,
        type === 'defaultSemiBold' ? styles.defaultSemiBold : undefined,
        type === 'subtitle' ? styles.subtitle : undefined,
        type === 'link' ? styles.link : undefined,
        style,
      ]}
      {...rest}
    />
  );
}

const styles = StyleSheet.create({
  default: {
    ...typography.body,
    lineHeight: 24,
  },
  defaultSemiBold: {
    ...typography.bodyMedium, // Using bodyMedium for SemiBold approx if needed, or I'll use the body and override font family if I add it.
    lineHeight: 24,
  },
  title: {
    ...typography.h1,
    lineHeight: 32,
  },
  subtitle: {
    ...typography.h3,
  },
  link: {
    ...typography.body,
    lineHeight: 30,
    color: '#0a7ea4',
  },
});
