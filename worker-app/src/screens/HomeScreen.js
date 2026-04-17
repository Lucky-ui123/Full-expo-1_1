import React, { useState, useContext, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Platform, StatusBar, RefreshControl, Dimensions } from 'react-native';
import { AuthContext } from '../context/AuthContext';
import { JobContext } from '../context/JobContext';
import { Ionicons } from '@expo/vector-icons';
import { Zap } from 'lucide-react-native';
import { colors } from '../../design-system/colors';
import { spacing } from '../../design-system/spacing';
import { radius } from '../../design-system/radius';
import { shadows } from '../../design-system/shadows';
import { typography } from '../../design-system/typography';
import { PremiumHeader } from '../components/PremiumHeader';
import { Button } from '../components/Button';

const { width } = Dimensions.get('window');

// Premium Components based on Reference UI
const Card = ({ children, style }) => (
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

const SectionHeader = ({ title, onSeeAll }) => (
  <View style={styles.sectionHeader}>
    <Text style={styles.sectionTitle}>{title}</Text>
    {onSeeAll && (
      <TouchableOpacity onPress={onSeeAll} style={styles.seeAllBtn}>
        <Text style={styles.seeAllText}>See All</Text>
        <Ionicons name="chevron-forward" size={14} color={colors.primary.base} />
      </TouchableOpacity>
    )}
  </View>
);

const HomeScreen = ({ navigation }) => {
  const { user } = useContext(AuthContext);
  const { 
    availableJobs, 
    assignedJobs, 
    fetchJobs, 
    earnings 
  } = useContext(JobContext);
  
  const [refreshing, setRefreshing] = useState(false);

  // Calculate earnings locally
  const todaysEarnings = (earnings || []).reduce((acc, curr) => 
    curr.date === 'Today' ? acc + (curr.amount || 0) : acc, 0
  );

  useEffect(() => {
    fetchJobs();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchJobs();
    setRefreshing(false);
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      {/* Red Header - Inspired by Reference */}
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
            onPress={() => navigation.navigate('Notifications')}
          >
            <Ionicons name="notifications-outline" size={20} color={colors.text.white} />
            <View style={styles.badge} />
          </TouchableOpacity>
        </View>

        <TouchableOpacity 
          style={styles.searchContainer}
          activeOpacity={0.9}
          onPress={() => navigation.navigate('Search')}
        >
          <View style={styles.searchBar}>
            <Ionicons name="search-outline" size={20} color={colors.text.light} />
            <Text style={styles.searchPlaceholder}>Search for available jobs...</Text>
          </View>
          <View style={styles.filterButton}>
            <Ionicons name="options-outline" size={20} color={colors.primary.base} />
          </View>
        </TouchableOpacity>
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
            <Text style={styles.bannerTitle}>Get Special Bonus</Text>
            <View style={styles.bannerPrizeRow}>
               <Text style={styles.bannerPrizeLabel}>Up to</Text>
               <Text style={styles.bannerPrizeValue}>₹1,000</Text>
            </View>
            <Button 
                title="Claim"
                onPress={() => {}} 
                size="small"
                style={styles.bannerButton}
                textStyle={styles.bannerButtonText}
            />
          </View>
          <View style={styles.bannerImagePlaceholder}>
             <Zap size={60} color="rgba(255,255,255,0.2)" />
          </View>
        </TouchableOpacity>

        <SectionHeader title="Categories" />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoriesScroll}>
          {[
            { id: 1, name: 'Waiter', icon: 'restaurant-outline' },
            { id: 2, name: 'Catering', icon: 'fast-food-outline' },
            { id: 3, name: 'Cleaning', icon: 'sparkles-outline' },
            { id: 4, name: 'Bartender', icon: 'wine-outline' },
            { id: 5, name: 'Security', icon: 'shield-checkmark-outline' },
          ].map(cat => (
            <View key={cat.id} style={styles.categoryItem}>
              <View style={styles.categoryCircle}>
                <Ionicons name={cat.icon} size={28} color={colors.primary.base} />
              </View>
              <Text style={styles.categoryName}>{cat.name}</Text>
            </View>
          ))}
        </ScrollView>

        <SectionHeader title="Today's Earnings" onSeeAll={() => navigation.navigate('Earnings')} />
        <Card style={styles.earningsCard}>
          <TouchableOpacity 
            style={styles.earningsContent}
            onPress={() => navigation.navigate('Earnings')}
          >
            <View>
              <Text style={styles.earningsTitle}>Total for Today</Text>
              <Text style={styles.earningsValue}>₹{(todaysEarnings || 0).toFixed(2)}</Text>
            </View>
            <View style={styles.earningsIcon}>
               <Ionicons name="wallet-outline" size={24} color={colors.primary.base} />
            </View>
          </TouchableOpacity>
        </Card>

        <SectionHeader title="Assigned Tasks" onSeeAll={() => navigation.navigate('Jobs')} />
        {assignedJobs.length === 0 ? (
          <Text style={styles.emptyText}>No assigned tasks for today.</Text>
        ) : (
          assignedJobs.map(job => (
            <TouchableOpacity 
              key={job.id} 
              onPress={() => navigation.navigate('JobDetails', { jobId: job.id })}
              activeOpacity={0.8}
            >
              <Card style={styles.jobCard}>
                <View style={styles.jobHeader}>
                  <Text style={styles.jobRole}>{job.role || job.requiredSkill}</Text>
                  <Text style={styles.jobPrice}>₹{job.pay || job.budget || 0}</Text>
                </View>
                <View style={styles.jobMeta}>
                  <View style={styles.jobMetaItem}>
                    <Ionicons name="location-outline" size={14} color={colors.text.secondary} />
                    <Text style={styles.jobMetaText}>{job.location}</Text>
                  </View>
                  <View style={styles.jobMetaItem}>
                    <Ionicons name="time-outline" size={14} color={colors.text.secondary} />
                    <Text style={styles.jobMetaText}>{job.time || 'Flexible'}</Text>
                  </View>
                </View>
                <View style={styles.jobFooter}>
                   <View style={styles.statusBadge}>
                      <Text style={styles.statusText}>{job.status}</Text>
                   </View>
                   <Ionicons name="arrow-forward" size={18} color={colors.primary.base} />
                </View>
              </Card>
            </TouchableOpacity>
          ))
        )}

        <SectionHeader title="Marketplace" onSeeAll={() => {}} />
        {availableJobs.map(job => (
          <TouchableOpacity 
            key={job.id} 
            onPress={() => navigation.navigate('JobDetails', { jobId: job.id })}
          >
            <Card style={styles.jobCard}>
              <View style={styles.jobHeader}>
                <Text style={styles.jobRole}>{job.role || job.requiredSkill}</Text>
                <Text style={styles.jobPrice}>₹{job.pay || job.budget || 0}</Text>
              </View>
              <Text style={styles.jobMetaText}>{job.location || 'Unknown Location'}</Text>
            </Card>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.neutral.background },
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  locationLabel: { color: 'rgba(255,255,255,0.7)', fontSize: 12, marginBottom: 4 },
  locationSelector: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  locationText: { color: colors.text.white, fontWeight: 'bold', fontSize: 16 },
  notificationIcon: { backgroundColor: 'rgba(255,255,255,0.2)', width: 40, height: 40, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  badge: { position: 'absolute', top: 8, right: 8, width: 8, height: 8, backgroundColor: '#FFF', borderRadius: 4, borderWidth: 1.5, borderColor: colors.primary.base },
  searchContainer: { flexDirection: 'row', gap: 16 },
  searchBar: { flex: 1, backgroundColor: colors.neutral.card, height: 48, borderRadius: 12, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, gap: 12 },
  searchPlaceholder: { color: colors.text.light, fontSize: 14 },
  filterButton: { backgroundColor: colors.neutral.card, width: 48, height: 48, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  scrollContent: { padding: spacing.screenPadding, paddingBottom: 100 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15, marginTop: 10 },
  sectionTitle: { ...typography.sectionTitle, color: colors.text.primary, fontWeight: '800' },
  seeAllBtn: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  seeAllText: { color: colors.primary.base, fontSize: 13, fontWeight: '700' },
  bannerContainer: { backgroundColor: '#1F1F1F', borderRadius: 24, height: 160, flexDirection: 'row', overflow: 'hidden', marginBottom: 20, ...shadows.card },
  bannerContent: { flex: 1, padding: 20, justifyContent: 'center' },
  bannerBadge: { backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12, alignSelf: 'flex-start', marginBottom: 8 },
  bannerBadgeText: { color: '#FFF', fontSize: 10, fontWeight: 'bold' },
  bannerTitle: { color: '#FFF', fontSize: 18, fontWeight: 'bold', marginBottom: 4 },
  bannerPrizeRow: { flexDirection: 'row', alignItems: 'baseline', gap: 6, marginBottom: 15 },
  bannerPrizeLabel: { color: 'rgba(255,255,255,0.7)', fontSize: 14 },
  bannerPrizeValue: { color: colors.primary.base, fontSize: 24, fontWeight: 'bold' },
  bannerButton: { backgroundColor: colors.primary.base, paddingHorizontal: 20, paddingVertical: 10, borderRadius: 20, alignSelf: 'flex-start' },
  bannerButtonText: { color: '#FFF', fontSize: 12, fontWeight: 'bold' },
  bannerImagePlaceholder: { width: 100, backgroundColor: 'rgba(255,255,255,0.05)', justifyContent: 'center', alignItems: 'center' },
  categoriesScroll: { marginBottom: 20 },
  categoryItem: { alignItems: 'center', marginRight: 24 },
  categoryCircle: { width: 72, height: 72, borderRadius: 36, backgroundColor: '#FFF', justifyContent: 'center', alignItems: 'center', ...shadows.card, marginBottom: 8, borderWidth: 1, borderColor: colors.neutral.divider },
  categoryName: { fontSize: 13, color: colors.text.secondary, fontWeight: '600' },
  earningsCard: { marginBottom: 20 },
  earningsContent: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  earningsTitle: { fontSize: 14, color: colors.text.secondary, marginBottom: 4 },
  earningsValue: { fontSize: 24, fontWeight: 'bold', color: colors.text.primary },
  earningsIcon: { width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(255,75,75,0.1)', justifyContent: 'center', alignItems: 'center' },
  jobCard: { marginBottom: 15 },
  jobHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  jobRole: { fontSize: 16, fontWeight: 'bold', color: colors.text.primary },
  jobPrice: { fontSize: 16, fontWeight: 'bold', color: colors.status.success },
  jobMeta: { gap: 4, marginBottom: 12 },
  jobMetaItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  jobMetaText: { fontSize: 12, color: colors.text.secondary },
  jobFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderTopWidth: 1, borderTopColor: colors.neutral.divider, paddingTop: 10 },
  statusBadge: { backgroundColor: 'rgba(34,197,94,0.1)', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
  statusText: { fontSize: 10, color: colors.status.success, fontWeight: 'bold' },
  emptyText: { color: colors.text.light, textAlign: 'center', marginVertical: 20 },
});

export default HomeScreen;
