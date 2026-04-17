import React, { useState, useRef, useContext } from 'react';
import { View, Text, StyleSheet, Dimensions, FlatList, TouchableOpacity, SafeAreaView, Platform, StatusBar, Animated } from 'react-native';
import { AuthContext } from '../../context/AuthContext';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../../design-system/colors';
import { radius } from '../../../design-system/radius';
import { shadows } from '../../../design-system/shadows';

const { width, height } = Dimensions.get('window');

const SLIDES = [
  {
    id: '1',
    title: 'Elite Event Opportunities',
    description: 'Access high-paying event gigs at premium hotels, weddings, and exclusive corporate gatherings.',
    icon: 'briefcase',
    color: colors.primary.base
  },
  {
    id: '2',
    title: 'Flexible Command Center',
    description: 'Take full control of your schedule. Choose shifts that match your unique skills and lifestyle.',
    icon: 'calendar',
    color: colors.status.info
  },
  {
    id: '3',
    title: 'Instant Professional Payouts',
    description: 'Complete your shift and track your earnings in real-time. Secure, fast, and transparent payments.',
    icon: 'wallet',
    color: colors.status.success
  }
];

export default function AppOnboardingScreen() {
  const { completeAppOnboarding } = useContext(AuthContext);
  const [currentIndex, setCurrentIndex] = useState(0);
  const scrollX = useRef(new Animated.Value(0)).current;
  const flatListRef = useRef(null);

  const viewableItemsChanged = useRef(({ viewableItems }) => {
    if (viewableItems && viewableItems.length > 0) {
      setCurrentIndex(viewableItems[0].index);
    }
  }).current;

  const viewConfig = useRef({ viewAreaCoveragePercentThreshold: 50 }).current;

  const goNext = () => {
    if (currentIndex < SLIDES.length - 1) {
      flatListRef.current?.scrollToIndex({ index: currentIndex + 1 });
    } else {
      completeAppOnboarding();
    }
  };

  const skip = () => {
    completeAppOnboarding();
  };

  const renderItem = ({ item }) => {
    return (
      <View style={styles.slide}>
        <View style={styles.imageContainer}>
          <View style={[styles.iconCircle, { backgroundColor: item.color + '10' }]}>
            <Ionicons name={item.icon} size={80} color={item.color} />
          </View>
          <View style={[styles.decorationCircle, { backgroundColor: item.color + '05', transform: [{ scale: 1.5 }] }]} />
        </View>
        <View style={styles.textContainer}>
          <Text style={styles.title}>{item.title}</Text>
          <Text style={styles.description}>{item.description}</Text>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.header}>
        <TouchableOpacity onPress={skip} style={styles.skipButton}>
          <Text style={styles.skipText}>Skip</Text>
        </TouchableOpacity>
      </View>

      <Animated.FlatList
        data={SLIDES}
        renderItem={renderItem}
        horizontal
        showsHorizontalScrollIndicator={false}
        pagingEnabled
        bounces={false}
        keyExtractor={(item) => item.id}
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { x: scrollX } } }], { useNativeDriver: false })}
        onViewableItemsChanged={viewableItemsChanged}
        viewabilityConfig={viewConfig}
        ref={flatListRef}
      />

      <View style={styles.footer}>
        <View style={styles.pagination}>
          {SLIDES.map((_, index) => {
            const inputRange = [(index - 1) * width, index * width, (index + 1) * width];
            const dotWidth = scrollX.interpolate({
              inputRange,
              outputRange: [10, 24, 10],
              extrapolate: 'clamp',
            });
            const opacity = scrollX.interpolate({
              inputRange,
              outputRange: [0.3, 1, 0.3],
              extrapolate: 'clamp',
            });
            return (
              <Animated.View 
                key={index} 
                style={[
                  styles.dot, 
                  { width: dotWidth, opacity, backgroundColor: colors.primary.base }
                ]} 
              />
            );
          })}
        </View>
        
        <TouchableOpacity style={styles.button} onPress={goNext} activeOpacity={0.8}>
          <Text style={styles.buttonText}>
            {currentIndex === SLIDES.length - 1 ? 'GET STARTED' : 'CONTINUE'}
          </Text>
          <Ionicons name="arrow-forward" size={20} color="#FFF" />
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.neutral.background },
  header: { height: 64, flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center', paddingHorizontal: 24 },
  skipButton: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 12, backgroundColor: colors.neutral.divider },
  skipText: { color: colors.text.secondary, fontWeight: '800', fontSize: 13, letterSpacing: 0.5 },
  slide: { width, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 40 },
  imageContainer: { width: 240, height: 240, justifyContent: 'center', alignItems: 'center', marginBottom: 60 },
  iconCircle: { width: 160, height: 160, borderRadius: 60, justifyContent: 'center', alignItems: 'center', backgroundColor: '#FFF', ...shadows.md, zIndex: 2 },
  decorationCircle: { position: 'absolute', width: 200, height: 200, borderRadius: 100, zIndex: 1 },
  textContainer: { alignItems: 'center' },
  title: { fontSize: 32, fontWeight: '900', color: colors.text.primary, textAlign: 'center', marginBottom: 16, lineHeight: 38 },
  description: { fontSize: 16, color: colors.text.secondary, textAlign: 'center', lineHeight: 24, fontWeight: '500' },
  footer: { paddingHorizontal: 32, paddingBottom: Platform.OS === 'ios' ? 40 : 32, paddingTop: 20 },
  pagination: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginBottom: 40 },
  dot: { height: 10, borderRadius: 5, marginHorizontal: 4 },
  button: { height: 64, backgroundColor: colors.primary.base, borderRadius: 20, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 12, ...shadows.md },
  buttonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '900', letterSpacing: 1 }
});
