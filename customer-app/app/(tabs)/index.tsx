import React, { useContext, useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, StatusBar, ActivityIndicator, RefreshControl, Dimensions, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { JobContext } from '../../contexts/JobContext';
import { AuthContext } from '../../contexts/AuthContext';
import { NotificationContext } from '../../contexts/NotificationContext';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { colors } from '../../design-system/colors';
import { spacing } from '../../design-system/spacing';
import { radius } from '../../design-system/radius';
import { shadows } from '../../design-system/shadows';
import { typography } from '../../design-system/typography';
import { PremiumHeader } from '../../components/PremiumHeader';

const { width } = Dimensions.get('window');

// Premium Components based on Reference UI
const Card = ({ children, style }: any) => (
  <View style={[
    {
      backgroundColor: colors.neutral.card,
      borderRadius: radius.card,
      padding: spacing.md,
      ...shadows.card,
      borderWidth: 1,
      borderColor: colors.neutral.border,
    },
    style
  ]}>
    {children}
  </View>
);

const SectionHeader = ({ title, onSeeAll }: any) => (
  <View style={styles.sectionHeader}>
    <Text style={styles.sectionTitle}>{title}</Text>
    {onSeeAll && (
      <TouchableOpacity onPress={onSeeAll}>
        <Text style={styles.seeAllText}>See All</Text>
      </TouchableOpacity>
    )}
  </View>
);

const CATEGORIES = [
  { id: '1', name: 'Clothes', icon: 'shirt-outline' as const },
  { id: '2', name: 'Electronics', icon: 'laptop-outline' as const },
  { id: '3', name: 'Shoes', icon: 'footsteps-outline' as const },
  { id: '4', name: 'Watch', icon: 'watch-outline' as const },
  { id: '5', name: 'Gadgets', icon: 'battery-charging-outline' as const },
];

export default function HomeScreen() {
  const router = useRouter();
  const { activeJobs, fetchMyJobs, isLoadingJobs } = useContext(JobContext);
  const { isAuthenticated, user, isLoading: isLoadingAuth } = useContext(AuthContext);
  const notificationContext = useContext(NotificationContext);
  const unreadCount = notificationContext?.unreadCount || 0;
  
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      fetchMyJobs();
    }
  }, [isAuthenticated]);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchMyJobs();
    setRefreshing(false);
  };

  if (isLoadingAuth) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator color={colors.primary.base} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      <PremiumHeader>
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.locationLabel}>Location</Text>
            <TouchableOpacity style={styles.locationSelector}>
              <Ionicons name="location-sharp" size={14} color={colors.text.white} />
              <Text style={styles.locationText}>New York, USA</Text>
              <Ionicons name="chevron-down" size={14} color={colors.text.white} />
            </TouchableOpacity>
          </View>
          <TouchableOpacity 
            style={styles.notificationIcon}
            onPress={() => router.push('/notifications')}
          >
            <Ionicons name="notifications-outline" size={20} color={colors.text.white} />
            {unreadCount > 0 && <View style={styles.badge} />}
          </TouchableOpacity>
        </View>

        <View style={styles.searchContainer}>
          <TouchableOpacity 
            style={styles.searchBar}
            onPress={() => router.push('/browse')}
            activeOpacity={0.9}
          >
            <Ionicons name="search-outline" size={20} color={colors.text.light} />
            <Text style={styles.searchPlaceholder}>Search for staff, services...</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.filterButton}>
            <Ionicons name="options-outline" size={20} color={colors.primary.base} />
          </TouchableOpacity>
        </View>
      </PremiumHeader>

      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary.base} />
        }
      >
        <SectionHeader title="#SpecialForYou" onSeeAll={() => {}} />
        
        {/* Banner Card - Inspired by Reference */}
        <TouchableOpacity style={styles.bannerContainer} activeOpacity={0.9}>
          <View style={styles.bannerContent}>
            <View style={styles.bannerBadge}>
              <Text style={styles.bannerBadgeText}>Limited time!</Text>
            </View>
            <Text style={styles.bannerTitle}>Get Special Offer</Text>
            <View style={styles.bannerPrizeRow}>
               <Text style={styles.bannerPrizeLabel}>Up to</Text>
               <Text style={styles.bannerPrizeValue}>40%</Text>
            </View>
            <TouchableOpacity style={styles.bannerButton} onPress={() => router.push('/post-job')}>
               <Text style={styles.bannerButtonText}>Claim</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.bannerImagePlaceholder}>
             <Ionicons name="star" size={60} color="rgba(255,255,255,0.2)" />
          </View>
        </TouchableOpacity>

        <SectionHeader title="Category" onSeeAll={() => {}} />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoriesScroll}>
          {CATEGORIES.map(cat => (
            <TouchableOpacity 
              key={cat.id} 
              style={styles.categoryItem}
              onPress={() => router.push({ pathname: '/post-job', params: { skill: cat.name } })}
            >
              <View style={styles.categoryCircle}>
                <Ionicons name={cat.icon} size={24} color={colors.primary.base} />
              </View>
              <Text style={styles.categoryName}>{cat.name}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <SectionHeader title="Current Bookings" onSeeAll={() => router.push('/(tabs)/bookings')} />
        {activeJobs?.filter((j: any) => ['OPEN', 'ASSIGNED', 'STARTED', 'COMPLETED'].includes(j.status)).length === 0 ? (
          <Text style={styles.emptyText}>No active bookings. Start by hiring staff!</Text>
        ) : (
          activeJobs?.filter((j: any) => ['OPEN', 'ASSIGNED', 'STARTED', 'COMPLETED'].includes(j.status)).slice(0, 3).map((job: any) => (
            <TouchableOpacity 
              key={job.id} 
              onPress={() => router.push({ pathname: '/booking-details', params: { jobId: job.id } })}
              activeOpacity={0.8}
            >
              <Card style={styles.jobCard}>
                <View style={styles.jobHeader}>
                  <Text style={styles.jobRole}>{job.title || job.requiredSkill}</Text>
                  <Text style={styles.jobPrice}>
                    {(job.budget || job.totalPrice) > 0 ? `₹${job.budget || job.totalPrice}` : 'Pricing Pending'}
                  </Text>
                </View>
                <View style={styles.jobMeta}>
                  <View style={styles.jobMetaItem}>
                    <Ionicons name="location-outline" size={14} color={colors.text.secondary} />
                    <Text style={styles.jobMetaText}>{job.location}</Text>
                  </View>
                  <View style={styles.jobMetaItem}>
                    <Ionicons name="people-outline" size={14} color={colors.text.secondary} />
                    <Text style={styles.jobMetaText}>{job.assignments?.length || 0} / {job.workersRequired || 1} Hired</Text>
                  </View>
                </View>
                <View style={styles.jobFooter}>
                   <View style={[styles.statusBadge, { backgroundColor: job.status === 'STARTED' ? colors.status.success + '15' : colors.neutral.divider }]}>
                      <Text style={[styles.statusText, { color: job.status === 'STARTED' ? colors.status.success : colors.text.secondary }]}>
                        {job.status}
                      </Text>
                   </View>
                   <Ionicons name="arrow-forward" size={18} color={colors.primary.base} />
                </View>
              </Card>
            </TouchableOpacity>
          ))
        )}

        {/* Floating Action Button Replacement as a Banner */}
        <TouchableOpacity 
          style={styles.postJobBanner}
          onPress={() => router.push('/post-job')}
        >
          <View>
            <Text style={styles.postJobTitle}>Need more staff?</Text>
            <Text style={styles.postJobSubtitle}>Post a new request in seconds</Text>
          </View>
          <View style={styles.postJobIcon}>
             <Ionicons name="flash" size={20} color={colors.text.white} />
          </View>
        </TouchableOpacity>

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.neutral.background },
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  locationLabel: { color: 'rgba(255,255,255,0.7)', fontSize: 12, marginBottom: 2 },
  locationSelector: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  locationText: { color: colors.text.white, fontWeight: 'bold', fontSize: 14 },
  notificationIcon: { backgroundColor: 'rgba(255,255,255,0.2)', width: 40, height: 40, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  badge: { position: 'absolute', top: 10, right: 10, width: 8, height: 8, backgroundColor: '#FFF', borderRadius: 4, borderWidth: 1.5, borderColor: colors.primary.base },
  searchContainer: { flexDirection: 'row', gap: 12 },
  searchBar: { flex: 1, backgroundColor: colors.neutral.card, height: 50, borderRadius: 12, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 15, gap: 10 },
  searchPlaceholder: { color: colors.text.light, fontSize: 14 },
  filterButton: { backgroundColor: colors.neutral.card, width: 50, height: 50, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  scrollContent: { padding: spacing.screenPadding, paddingBottom: 100 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15, marginTop: 10 },
  sectionTitle: { ...typography.sectionTitle, color: colors.text.primary, fontWeight: 'bold' },
  seeAllText: { color: colors.primary.base, fontSize: 12, fontWeight: '600' },
  bannerContainer: { backgroundColor: colors.primary.base, borderRadius: 24, height: 160, flexDirection: 'row', overflow: 'hidden', marginBottom: 20 },
  bannerContent: { flex: 1, padding: 20, justifyContent: 'center' },
  bannerBadge: { backgroundColor: 'rgba(200,200,200,0.3)', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12, alignSelf: 'flex-start', marginBottom: 8 },
  bannerBadgeText: { color: '#FFF', fontSize: 10, fontWeight: 'bold' },
  bannerTitle: { color: '#FFF', fontSize: 18, fontWeight: 'bold', marginBottom: 4 },
  bannerPrizeRow: { flexDirection: 'row', alignItems: 'baseline', gap: 6, marginBottom: 15 },
  bannerPrizeLabel: { color: 'rgba(255,255,255,0.7)', fontSize: 14 },
  bannerPrizeValue: { color: colors.primary.base, fontSize: 32, fontWeight: 'bold' },
  bannerButton: { backgroundColor: colors.primary.base, paddingHorizontal: 24, paddingVertical: 10, borderRadius: 20, alignSelf: 'flex-start' },
  bannerButtonText: { color: '#FFF', fontSize: 12, fontWeight: 'bold' },
  bannerImagePlaceholder: { width: 120, backgroundColor: 'rgba(255,255,255,0.05)', justifyContent: 'center', alignItems: 'center' },
  categoriesScroll: { marginBottom: 20 },
  categoryItem: { alignItems: 'center', marginRight: 24 },
  categoryCircle: { width: 68, height: 68, borderRadius: 34, backgroundColor: '#FFF', justifyContent: 'center', alignItems: 'center', ...shadows.card, marginBottom: 8 },
  categoryName: { fontSize: 12, color: colors.text.secondary, fontWeight: '500' },
  jobCard: { marginBottom: 15 },
  jobHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  jobRole: { fontSize: 16, fontWeight: 'bold', color: colors.text.primary },
  jobPrice: { fontSize: 16, fontWeight: 'bold', color: colors.primary.base },
  jobMeta: { gap: 4, marginBottom: 12 },
  jobMetaItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  jobMetaText: { fontSize: 12, color: colors.text.secondary },
  jobFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderTopWidth: 1, borderTopColor: colors.neutral.divider, paddingTop: 10 },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
  statusText: { fontSize: 10, fontWeight: 'bold', textTransform: 'uppercase' },
  emptyText: { color: colors.text.light, textAlign: 'center', marginVertical: 20 },
  postJobBanner: { backgroundColor: colors.primary.base, borderRadius: 20, padding: 20, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 10 },
  postJobTitle: { color: '#FFF', fontSize: 18, fontWeight: 'bold' },
  postJobSubtitle: { color: 'rgba(255,255,255,0.6)', fontSize: 12, marginTop: 4 },
  postJobIcon: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.primary.base, justifyContent: 'center', alignItems: 'center' },
});
