import React, { useState, useEffect, useContext, useCallback } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, FlatList, ActivityIndicator, StatusBar, Platform } from 'react-native';
import { useRouter, useLocalSearchParams, Stack } from 'expo-router';
import { JobContext } from '../contexts/JobContext';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../design-system/colors';
import { spacing } from '../design-system/spacing';
import { radius } from '../design-system/radius';
import { shadows } from '../design-system/shadows';
import { PremiumHeader } from '../components/PremiumHeader';
import { Button } from '../components/Button';

const Card = ({ children, style }: { children: React.ReactNode, style?: any }) => (
  <View style={[styles.card, style]}>{children}</View>
);

export default function WorkerAvailabilityScreen() {
  const router = useRouter();
  const { jobId, skill } = useLocalSearchParams();
  const { searchWorkers } = useContext(JobContext);

  const [workers, setWorkers] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedWorkers, setSelectedWorkers] = useState<string[]>([]);

  const fetchWorkers = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await searchWorkers(skill as string);
      setWorkers(data);
    } catch (err) {
      console.error('Failed to fetch workers', err);
    } finally {
      setIsLoading(false);
    }
  }, [skill]);

  useEffect(() => {
    fetchWorkers();
  }, [fetchWorkers]);

  const toggleSelection = (id: string) => {
    // Current backend supports only 1 worker per job restricted selection to 1
    if (selectedWorkers.includes(id)) {
      setSelectedWorkers([]);
    } else {
      setSelectedWorkers([id]);
    }
  };

  const renderWorker = ({ item }: { item: any }) => {
    const isSelected = selectedWorkers.includes(item.id);
    
    return (
      <TouchableOpacity 
        activeOpacity={0.9} 
        onPress={() => toggleSelection(item.id)}
      >
        <Card style={[styles.workerCard, isSelected && styles.selectedCard]}>
          <View style={styles.cardHeader}>
            <View style={styles.avatar}>
               <Text style={styles.avatarText}>{(item.name || item.phone)?.charAt(0) || 'W'}</Text>
               <View style={[styles.statusDot, { backgroundColor: item.isAvailable ? colors.status.success : colors.status.error }]} />
            </View>
            <View style={styles.info}>
              <Text style={styles.name}>{item.name || item.phone || 'Anonymous Worker'}</Text>
              <View style={styles.ratingRow}>
                <Ionicons name="star" size={14} color="#FFB800" />
                <Text style={styles.ratingText}>{item.rating?.toFixed(1) || '0.0'}</Text>
                <Text style={styles.totalRatings}>({item.totalRatings || 0} reviews)</Text>
              </View>
            </View>
            <View style={[styles.checkCircle, isSelected && styles.checkCircleActive]}>
               {isSelected && <Ionicons name="checkmark" size={16} color="#FFF" />}
            </View>
          </View>
          
          <View style={styles.statsRow}>
            <View style={styles.statBox}>
              <Text style={styles.statLabel}>Expertise</Text>
              <Text style={styles.statValue}>{skill || 'General'}</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statBox}>
              <Text style={styles.statLabel}>Status</Text>
              <Text style={[styles.statValue, { color: item.isAvailable ? colors.status.success : colors.status.error }]}>
                {item.isAvailable ? 'Ready' : 'Busy'}
              </Text>
            </View>
          </View>
        </Card>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <Stack.Screen options={{ headerShown: false }} />
      
      <PremiumHeader 
        title={`Available ${skill}s`}
        subtitle="Pick the best talent for your event"
        showBackButton={true}
        onBack={() => router.replace('/(tabs)/')}
      />
      
      {isLoading ? (
        <View style={styles.loaderArea}>
          <ActivityIndicator size="large" color={colors.primary.base} />
          <Text style={styles.loaderText}>Finding best staff...</Text>
        </View>
      ) : workers.length === 0 ? (
        <View style={styles.emptyState}>
          <View style={styles.emptyIconContainer}>
            <Ionicons name="people-outline" size={64} color={colors.primary.base} />
          </View>
          <Text style={styles.emptyTitle}>No Staff Found</Text>
          <Text style={styles.emptySubtitle}>
            Sorry, there are no {skill}s available at the moment.
          </Text>
          <Button 
            title="Go Back"
            onPress={() => router.back()}
          />
        </View>
      ) : (
        <FlatList
          data={workers}
          keyExtractor={item => item.id}
          renderItem={renderWorker}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}

      {!isLoading && workers.length > 0 && (
        <View style={styles.bottomBar}>
           <Card style={styles.actionCard}>
              <View style={styles.selectionInfo}>
                 <Text style={styles.selectionLabel}>SELECTED STAFF</Text>
                 <Text style={styles.selectionValue}>{selectedWorkers.length} Worker</Text>
              </View>
              <View style={{ width: 140 }}>
                <Button 
                  title="Continue"
                  onPress={() => router.push({
                     pathname: '/booking-summary',
                     params: { jobId, workerId: selectedWorkers[0] }
                  })}
                  disabled={selectedWorkers.length === 0}
                  icon={<Ionicons name="arrow-forward" size={18} color="#FFF" />}
                />
              </View>
           </Card>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.neutral.background },
  redHeader: { 
    backgroundColor: colors.primary.base, 
    paddingTop: Platform.OS === 'ios' ? 60 : (StatusBar.currentHeight || 24) + 10,
    paddingBottom: 25,
    borderBottomLeftRadius: 30, 
    borderBottomRightRadius: 30,
    ...shadows.md
  },
  headerContent: { paddingHorizontal: 24 },
  backBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
  titleArea: { marginBottom: 10 },
  premiumHeaderTitle: { fontSize: 26, fontWeight: '900', color: '#FFF' },
  headerSubtitle: { fontSize: 14, color: 'rgba(255,255,255,0.8)', fontWeight: '600' },
  loaderArea: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loaderText: { marginTop: 12, fontSize: 16, color: colors.text.light, fontWeight: '600' },
  listContent: { padding: 20, paddingTop: 10, paddingBottom: 120 },
  card: { backgroundColor: '#FFF', borderRadius: radius.card, padding: 16, ...shadows.card, marginBottom: 16 },
  workerCard: { borderWidth: 2, borderColor: 'transparent' },
  selectedCard: { borderColor: colors.primary.base, backgroundColor: colors.primary.base + '05' },
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  avatar: { width: 60, height: 60, borderRadius: 30, backgroundColor: colors.neutral.divider, justifyContent: 'center', alignItems: 'center', marginRight: 16, position: 'relative' },
  avatarText: { fontSize: 24, fontWeight: '800', color: colors.text.secondary },
  statusDot: { position: 'absolute', bottom: 2, right: 2, width: 14, height: 14, borderRadius: 7, borderWidth: 2, borderColor: '#FFF' },
  info: { flex: 1 },
  name: { fontSize: 18, fontWeight: '800', color: colors.text.primary, marginBottom: 4 },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  ratingText: { fontSize: 14, fontWeight: '800', color: '#FFA000' },
  totalRatings: { fontSize: 12, color: colors.text.light, fontWeight: '600' },
  checkCircle: { width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: colors.neutral.divider, justifyContent: 'center', alignItems: 'center' },
  checkCircleActive: { backgroundColor: colors.primary.base, borderColor: colors.primary.base },
  statsRow: { flexDirection: 'row', backgroundColor: colors.neutral.background, borderRadius: 12, padding: 12 },
  statBox: { flex: 1, alignItems: 'center' },
  statDivider: { width: 1, backgroundColor: colors.neutral.divider, height: '80%' },
  statLabel: { fontSize: 11, color: colors.text.light, fontWeight: '700', textTransform: 'uppercase', marginBottom: 4 },
  statValue: { fontSize: 14, fontWeight: '800', color: colors.text.primary },
  bottomBar: { position: 'absolute', bottom: 0, left: 0, right: 0, paddingHorizontal: 20, paddingBottom: Platform.OS === 'ios' ? 30 : 20 },
  actionCard: { flexDirection: 'row', alignItems: 'center', padding: 12, borderRadius: 20, marginBottom: 0 },
  selectionInfo: { flex: 1, paddingLeft: 8 },
  selectionLabel: { fontSize: 10, fontWeight: '800', color: colors.text.light, letterSpacing: 1 },
  selectionValue: { fontSize: 16, fontWeight: '800', color: colors.text.primary },
  continueBtn: { backgroundColor: colors.primary.base, paddingHorizontal: 20, paddingVertical: 14, borderRadius: 12, flexDirection: 'row', alignItems: 'center', gap: 8, ...shadows.card },
  continueBtnDisabled: { backgroundColor: colors.neutral.divider },
  continueBtnText: { color: '#FFF', fontSize: 15, fontWeight: '800' },
  emptyState: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
  emptyIconContainer: { width: 120, height: 120, borderRadius: 60, backgroundColor: colors.primary.base + '10', justifyContent: 'center', alignItems: 'center', marginBottom: 24 },
  emptyTitle: { fontSize: 24, fontWeight: '800', color: colors.text.primary, marginBottom: 12 },
  emptySubtitle: { fontSize: 16, color: colors.text.secondary, textAlign: 'center', lineHeight: 24, marginBottom: 32 },
  backToHomeBtn: { paddingVertical: 14, paddingHorizontal: 32, borderRadius: 12, backgroundColor: '#FFF', borderWidth: 1, borderColor: colors.neutral.divider, ...shadows.card },
  backToHomeBtnText: { fontSize: 16, fontWeight: '800', color: colors.text.primary },
});
