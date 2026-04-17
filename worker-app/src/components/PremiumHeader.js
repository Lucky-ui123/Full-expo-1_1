import { View, Text, StyleSheet, SafeAreaView, Platform, StatusBar, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { colors } from '../../design-system/colors';
import { shadows } from '../../design-system/shadows';
import { typography } from '../../design-system/typography';

export const PremiumHeader = ({ title, subtitle, rightComponent, children, showBackButton, onBack, style, height }) => {
  const navigation = useNavigation();

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else if (navigation && navigation.canGoBack()) {
      navigation.goBack();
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
    ...shadows.card
  },
  headerSafe: { },
  headerContent: { 
    paddingHorizontal: 24, 
    paddingBottom: 24,
    paddingTop: Platform.OS === 'ios' ? 24 : (StatusBar.currentHeight || 0) + 12 
  },
  titleArea: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  backBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center' },
  premiumHeaderTitle: { 
    ...typography.h2,
    color: '#FFF' 
  },
  headerSubtitle: { 
    fontSize: 13,
    fontFamily: 'DMSans_400Regular',
    fontWeight: '400',
    color: 'rgba(255,255,255,0.7)', 
    marginTop: 4 
  }
});
