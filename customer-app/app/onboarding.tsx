import React, { useState, useRef, useContext } from 'react';
import { View, Text, StyleSheet, Dimensions, FlatList, TouchableOpacity, SafeAreaView, Platform, StatusBar } from 'react-native';
import { AuthContext } from '../contexts/AuthContext';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../design-system/colors';
import { radius } from '../design-system/radius';
import { shadows } from '../design-system/shadows';
import { Button } from '../components/Button';

const { width } = Dimensions.get('window');

const SLIDES = [
  {
    id: '1',
    header: 'SOURCE TALENT',
    title: 'Hire Event Staff Easily',
    description: 'Quickly find skilled workers for weddings, parties, catering events, hotels, and corporate functions.',
    icon: 'people-circle-outline',
  },
  {
    id: '2',
    header: 'QUALITY MATCH',
    title: 'Choose the Right Workers',
    description: 'Browse and hire waiters, catering staff, cleaners, and helpers based on your event requirements.',
    icon: 'shield-checkmark-outline',
  },
  {
    id: '3',
    header: 'INSTANT BOOKING',
    title: 'Book Staff in Minutes',
    description: 'Post your job, get workers instantly, and manage your event staff easily from your phone.',
    icon: 'flash-outline',
  }
];

export default function AppOnboardingScreen() {
  const { completeAppOnboarding } = useContext(AuthContext);
  const [currentIndex, setCurrentIndex] = useState(0);
  const flatListRef = useRef<FlatList>(null);

  const viewableItemsChanged = useRef(({ viewableItems }: any) => {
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

  const renderItem = ({ item }: { item: typeof SLIDES[0] }) => {
    return (
      <View style={styles.slide}>
        <View style={styles.iconCircle}>
          <Ionicons name={item.icon as any} size={100} color={colors.primary.base} />
          <View style={styles.iconBadge}>
            <Ionicons name="sparkles" size={20} color="#FFF" />
          </View>
        </View>
        <View style={styles.textContainer}>
          <Text style={styles.slideHeader}>{item.header}</Text>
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
          <Text style={styles.skipText}>SKIP</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={SLIDES}
        renderItem={renderItem}
        horizontal
        showsHorizontalScrollIndicator={false}
        pagingEnabled
        bounces={false}
        keyExtractor={(item) => item.id}
        onViewableItemsChanged={viewableItemsChanged}
        viewabilityConfig={viewConfig}
        ref={flatListRef}
      />

      <View style={styles.footer}>
        <View style={styles.pagination}>
          {SLIDES.map((_, index) => (
            <View 
              key={index} 
              style={[
                styles.dot, 
                currentIndex === index ? styles.activeDot : styles.inactiveDot
              ]} 
            />
          ))}
        </View>
        
        <Button 
          title={currentIndex === SLIDES.length - 1 ? 'GET STARTED' : 'CONTINUE'}
          onPress={goNext}
          icon={
            <Ionicons 
              name={currentIndex === SLIDES.length - 1 ? 'checkmark-circle' : 'arrow-forward'} 
              size={20} 
              color="#FFF" 
            />
          }
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.neutral.background },
  header: { flexDirection: 'row', justifyContent: 'flex-end', paddingHorizontal: 32, paddingTop: 16, height: 60 },
  skipButton: { paddingVertical: 10, paddingHorizontal: 20, borderRadius: 12, backgroundColor: colors.neutral.divider + '40' },
  skipText: { color: colors.text.light, fontWeight: '900', fontSize: 10, letterSpacing: 1.5 },
  slide: { width, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 40 },
  iconCircle: { width: 240, height: 240, borderRadius: 120, backgroundColor: colors.primary.base + '08', alignItems: 'center', justifyContent: 'center', marginBottom: 60, position: 'relative' },
  iconBadge: { position: 'absolute', bottom: 30, right: 30, width: 44, height: 44, borderRadius: 22, backgroundColor: colors.primary.base, justifyContent: 'center', alignItems: 'center', borderWidth: 4, borderColor: '#FFF', ...shadows.sm },
  textContainer: { alignItems: 'center' },
  slideHeader: { fontSize: 12, fontWeight: '900', color: colors.primary.base, letterSpacing: 3, marginBottom: 16 },
  title: { fontSize: 32, fontWeight: '900', color: colors.text.primary, textAlign: 'center', marginBottom: 20, lineHeight: 40 },
  description: { fontSize: 16, color: colors.text.secondary, textAlign: 'center', lineHeight: 26, fontWeight: '500' },
  footer: { paddingHorizontal: 32, paddingBottom: Platform.OS === 'ios' ? 40 : 32 },
  pagination: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginBottom: 40 },
  dot: { height: 8, borderRadius: 4, marginHorizontal: 4 },
  activeDot: { backgroundColor: colors.primary.base, width: 32 },
  inactiveDot: { backgroundColor: colors.neutral.divider, width: 8 },
});
