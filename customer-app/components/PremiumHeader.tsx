import React from 'react';
import { View, Text, StyleSheet, SafeAreaView, Platform, StatusBar, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../design-system/colors';
import { shadows } from '../design-system/shadows';
import { typography } from '../design-system/typography';

interface PremiumHeaderProps {
  title?: string;
  subtitle?: string;
  rightComponent?: React.ReactNode;
  children?: React.ReactNode;
  showBackButton?: boolean;
  onBack?: () => void;
  style?: any;
}

export const PremiumHeader = ({ title, subtitle, rightComponent, children, showBackButton, onBack, style }: PremiumHeaderProps) => {
  const router = useRouter();

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else {
      router.back();
    }
  };

  return (
    <View style={[styles.premiumHeader, style]}>
      <View style={styles.curvedHeader} />
      <SafeAreaView style={styles.headerSafe}>
        <View style={styles.headerContent}>
          {children ? children : (
            <View style={styles.titleArea}>
              <View style={styles.headerLeft}>
                {showBackButton && (
                  <TouchableOpacity onPress={handleBack} style={styles.backBtn} activeOpacity={0.7}>
                    <Ionicons name="arrow-back" size={24} color="#FFF" />
                  </TouchableOpacity>
                )}
                <View>
                  {title && <Text style={styles.premiumHeaderTitle}>{title}</Text>}
                  {subtitle && <Text style={styles.headerSubtitle}>{subtitle}</Text>}
                </View>
              </View>
              {rightComponent}
            </View>
          )}
        </View>
      </SafeAreaView>
    </View>
  );
};

const styles = StyleSheet.create({
  premiumHeader: { 
    position: 'relative', 
    zIndex: 10 
  },
  curvedHeader: { 
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.primary.base, 
    borderBottomLeftRadius: 40, 
    borderBottomRightRadius: 40,
    ...shadows.md
  },
  headerSafe: { },
  headerContent: { 
    paddingHorizontal: 24, 
    paddingBottom: 24,
    paddingTop: Platform.OS === 'ios' ? 20 : (StatusBar.currentHeight || 24) + 12 
  },
  titleArea: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  backBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center' },
  premiumHeaderTitle: { 
    ...typography.h2,
    color: '#FFF' 
  },
  headerSubtitle: { 
    ...typography.caption,
    color: 'rgba(255,255,255,0.7)', 
    marginTop: 4 
  }
});
