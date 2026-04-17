import React, { useState, useContext, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, SafeAreaView, TouchableOpacity, ActivityIndicator, RefreshControl, StatusBar, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { JobContext } from '../../contexts/JobContext';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../design-system/colors';
import { spacing } from '../../design-system/spacing';
import { radius } from '../../design-system/radius';
import { shadows } from '../../design-system/shadows';
import { PremiumHeader } from '../../components/PremiumHeader';

const Card = ({ children, style }: { children: React.ReactNode, style?: any }) => (
  <View style={[styles.card, style]}>{children}</View>
);

const TABS = ['Upcoming', 'Completed', 'Cancelled'];

export default function BookingsScreen() {
  const router = useRouter();
  const { activeJobs, fetchMyJobs, isLoadingJobs } = useContext(JobContext);

  const [activeTab, setActiveTab] = useState('Upcoming');

  useEffect(() => {
    fetchMyJobs();
  }, []);

  const getFilteredJobs = () => {
    if (!activeJobs) return [];
    
    return activeJobs.filter((job: any) => {
      const status = job.status.toUpperCase();
      if (activeTab === 'Upcoming') {
        return ['OPEN', 'ASSIGNED', 'IN_PROGRESS', 'STARTED'].includes(status);
      }
      if (activeTab === 'Completed') {
        return status === 'COMPLETED';
      }
      if (activeTab === 'Cancelled') {
        return status === 'CANCELLED';
      }
      return false;
    });
  };

  const filteredBookings = getFilteredJobs();

  const getStatusColor = (status: string) => {
    const s = status.toUpperCase();
    if (['OPEN', 'ASSIGNED'].includes(s)) return colors.primary.base;
    if (s === 'IN_PROGRESS' || s === 'STARTED') return colors.status.warning;
    if (s === 'COMPLETED') return colors.status.success;
    if (s === 'CANCELLED') return colors.status.error;
    return colors.text.light;
  };

  const renderBooking = ({ item }: { item: any }) => (
    <TouchableOpacity 
      activeOpacity={0.8}
      onPress={() => router.push({
        pathname: '/booking-details',
        params: { jobId: item.id }
      })}
    >
      <Card style={styles.bookingCard}>
        <View style={styles.cardHeader}>
          <View style={styles.titleArea}>
            <Text style={styles.location}>{item.title}</Text>
            <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) + '15' }]}>
              <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>{item.status}</Text>
            </View>
          </View>
          <Text style={styles.price}>₹{item.price}</Text>
        </View>

        <View style={styles.cardBody}>
          <View style={styles.detailItem}>
            <Ionicons name="location-outline" size={16} color={colors.text.secondary} />
            <Text style={styles.detailValue} numberOfLines={1}>{item.location}</Text>
          </View>
          <View style={styles.detailItem}>
            <Ionicons name="time-outline" size={16} color={colors.text.secondary} />
            <Text style={styles.detailValue}>Scheduled</Text>
          </View>
        </View>

        <View style={styles.cardFooter}>
           <Text style={styles.viewDetails}>View Details</Text>
           <Ionicons name="arrow-forward" size={16} color={colors.primary.base} />
        </View>
      </Card>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <PremiumHeader>
        <Text style={styles.premiumHeaderTitle}>My Bookings</Text>
        <View style={styles.tabPills}>
          {TABS.map(tab => (
            <TouchableOpacity 
              key={tab} 
              style={[styles.tabPill, activeTab === tab && styles.activeTabPill]} 
              onPress={() => setActiveTab(tab)}
            >
              <Text style={[styles.tabPillText, activeTab === tab && styles.activeTabPillText]}>
                {tab}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </PremiumHeader>

      <FlatList
        data={filteredBookings}
        keyExtractor={item => item.id}
        renderItem={renderBooking}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl 
            refreshing={isLoadingJobs} 
            onRefresh={fetchMyJobs} 
            tintColor={colors.primary.base}
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            {isLoadingJobs ? (
              <ActivityIndicator size="large" color={colors.primary.base} />
            ) : (
              <>
                <Ionicons name="calendar-outline" size={64} color={colors.text.light} />
                <Text style={styles.emptyText}>No {activeTab.toLowerCase()} bookings found.</Text>
              </>
            )}
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.neutral.background },
  headerContent: { paddingHorizontal: 24 },
  tabPills: { flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.15)', padding: 4, borderRadius: 100, alignSelf: 'flex-start', gap: 4 },
  tabPill: { paddingHorizontal: 18, paddingVertical: 8, borderRadius: 100 },
  activeTabPill: { backgroundColor: '#FFF', ...shadows.sm },
  tabPillText: { fontSize: 13, fontWeight: '700', color: 'rgba(255,255,255,0.8)' },
  activeTabPillText: { color: colors.primary.base },
  listContent: { paddingHorizontal: 20, paddingTop: 10, paddingBottom: 40 },
  card: { backgroundColor: '#FFF', borderRadius: radius.card, padding: 20, ...shadows.card, marginBottom: 16 },
  bookingCard: {},
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 },
  titleArea: { flex: 1 },
  location: { fontSize: 18, fontWeight: '800', color: colors.text.primary, marginBottom: 6 },
  statusBadge: { alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 100 },
  statusText: { fontSize: 11, fontWeight: '800', textTransform: 'uppercase' },
  price: { fontSize: 20, fontWeight: '800', color: colors.primary.base },
  cardBody: { gap: 10, marginBottom: 16 },
  detailItem: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  detailValue: { fontSize: 14, color: colors.text.secondary, fontWeight: '500' },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 12, borderTopWidth: 1, borderTopColor: colors.neutral.divider },
  viewDetails: { fontSize: 14, fontWeight: '700', color: colors.primary.base },
  emptyContainer: { padding: 60, alignItems: 'center', gap: 16 },
  emptyText: { fontSize: 16, color: colors.text.secondary, textAlign: 'center', fontWeight: '500' },
});
