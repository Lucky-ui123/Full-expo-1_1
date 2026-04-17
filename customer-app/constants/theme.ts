import { colors } from '../design-system/colors';
import { spacing } from '../design-system/spacing';

export const Colors = {
  primary: '#1F1F1F',      // Text Primary
  accent: '#FF4B4B',        // Red (Primary Brand Color)
  secondary: '#E53935',
  background: colors?.neutral?.background || '#F6F7F9',
  surface: colors?.neutral?.card || '#FFFFFF',
  
  text: colors?.text?.primary || '#1F1F1F',
  textSecondary: colors?.text?.secondary || '#6B6B6B',
  textLight: colors?.text?.light || '#9A9A9A',
  
  success: colors?.status?.success || '#22C55E',
  warning: colors?.status?.warning || '#F59E0B',
  danger: colors?.status?.error || '#EF4444',
  
  border: colors?.neutral?.border || '#E8E8E8',
  inputBg: colors?.neutral?.inputBg || '#F3F3F3',
};

export const Spacing = spacing;

export const Typography = {
  h1: {
    fontSize: 28,
    fontWeight: '700',
    letterSpacing: -0.5,
  } as const,
  h2: {
    fontSize: 22,
    fontWeight: '600',
    letterSpacing: -0.3,
  } as const,
  h3: {
    fontSize: 18,
    fontWeight: '600',
  } as const,
  body: {
    fontSize: 16,
    fontWeight: '400',
  } as const,
  caption: {
    fontSize: 12,
    fontWeight: '500',
  } as const,
  label: {
    fontSize: 14,
    fontWeight: '600',
    textTransform: 'uppercase' as const,
  } as const
};
