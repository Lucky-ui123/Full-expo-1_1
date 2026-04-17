import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TextInput, TouchableOpacity, SafeAreaView, ActivityIndicator, Modal, Platform, StatusBar } from 'react-native';
import client from '../api/client';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../design-system/colors';
import { spacing } from '../../design-system/spacing';
import { radius } from '../../design-system/radius';
import { shadows } from '../../design-system/shadows';
import { PremiumHeader } from '../components/PremiumHeader';
import { Button } from '../components/Button';

const Card = ({ children, style }) => (
  <View style={[styles.card, style]}>{children}</View>
);

export default function BrowseHotelsScreen({ navigation }) {
  const [hotels, setHotels] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // Search & Filters
  const [search, setSearch] = useState('');
  const [city, setCity] = useState('');
  const [sort, setSort] = useState('rating');
  const [showFilters, setShowFilters] = useState(false);
  const [showSort, setShowSort] = useState(false);

  const fetchHotels = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await client.get('/browse/hotels', {
        params: {
          search: search || undefined,
          city: city || undefined,
          sort: sort || undefined
        }
      });
      if (res.data?.status === 'success') {
        setHotels(res.data.data.hotels);
      }

    } catch (err) {
      console.error('Failed to fetch hotels:', err);
    } finally {
      setIsLoading(false);
    }
  }, [search, city, sort]);

  useEffect(() => {
    fetchHotels();
  }, [fetchHotels]);

  const renderHotelCard = ({ item }) => (
    <TouchableOpacity 
      activeOpacity={0.9}
      onPress={() => navigation.navigate('HotelDetails', { hotelId: item.id })}
    >
      <Card style={styles.hotelCard}>
        <View style={styles.cardHeader}>
          <View style={styles.avatarBox}>
            <Text style={styles.avatarText}>{(item.name || 'H').charAt(0).toUpperCase()}</Text>
          </View>
          <View style={styles.hotelInfo}>
            <Text style={styles.hotelName} numberOfLines={1}>{item.name}</Text>
            <View style={styles.locationRow}>
              <Ionicons name="location-outline" size={14} color={colors.text.secondary} />
              <Text style={styles.locationText}>{item.city || 'Location not set'}</Text>
            </View>
          </View>
          <View style={styles.ratingBadge}>
            <Ionicons name="star" size={12} color={colors.status.ratingStar} />
            <Text style={styles.ratingText}>{item.rating?.toFixed(1) || '--'}</Text>
          </View>
        </View>

        <View style={styles.cardDivider} />

        <View style={styles.cardFooter}>
           <View style={styles.statsBadge}>
             <Ionicons name="briefcase-outline" size={14} color={colors.primary.base} />
             <Text style={styles.statsText}>{item._count?.jobs || 0} Openings</Text>
           </View>
           <View style={styles.viewLink}>
             <Text style={styles.viewLinkText}>View Profile</Text>
             <Ionicons name="arrow-forward" size={14} color={colors.primary.base} />
           </View>
        </View>
      </Card>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      <PremiumHeader>
        <Text style={styles.premiumHeaderTitle}>Find Work</Text>
        <Text style={styles.headerSubtitle}>Discover opportunities at top venues</Text>
        
        <View style={styles.searchBarWrapper}>
          <View style={styles.searchInner}>
            <Ionicons name="search" size={20} color={colors.text.light} style={styles.searchIcon} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search hotels, organizers..."
              placeholderTextColor={colors.text.light}
              value={search}
              onChangeText={setSearch}
              onSubmitEditing={fetchHotels}
            />
          </View>
          <TouchableOpacity style={styles.filterBtn} onPress={() => setShowFilters(true)}>
            <Ionicons name="options-outline" size={20} color="#FFF" />
          </TouchableOpacity>
        </View>
      </PremiumHeader>

      <View style={styles.listHeaderRow}>
        <Text style={styles.resultsText}>{hotels.length} partners matching criteria</Text>
        <TouchableOpacity style={styles.sortToggle} onPress={() => setShowSort(true)}>
          <Text style={styles.sortToggleText}>Sort: {sort.charAt(0).toUpperCase() + sort.slice(1)}</Text>
          <Ionicons name="chevron-down" size={14} color={colors.primary.base} />
        </TouchableOpacity>
      </View>

      {isLoading ? (
        <View style={styles.loaderContainer}>
          <ActivityIndicator size="large" color={colors.primary.base} />
          <Text style={styles.loaderText}>Loading opportunities...</Text>
        </View>
      ) : (
        <FlatList
          data={hotels}
          renderItem={renderHotelCard}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Ionicons name="search-outline" size={64} color={colors.neutral.divider} />
              <Text style={styles.emptyTitle}>No Results Found</Text>
              <Text style={styles.emptySubtitle}>Try adjusting your filters or search terms.</Text>
            </View>
          }
        />
      )}

      {/* Sort Modal */}
      <Modal visible={showSort} transparent animationType="slide">
        <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={() => setShowSort(false)}>
          <View style={styles.bottomSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Sort By</Text>
              <TouchableOpacity onPress={() => setShowSort(false)}>
                <Ionicons name="close" size={24} color={colors.text.primary} />
              </TouchableOpacity>
            </View>
            {['rating', 'active', 'jobs'].map(s => (
              <TouchableOpacity key={s} style={styles.sortOption} onPress={() => { setSort(s); setShowSort(false); }}>
                <Text style={[styles.sortOptionText, sort === s && styles.activeSortText]}>
                  {s === 'rating' ? 'Highest Rating' : s === 'active' ? 'Recently Active' : 'Most Open Openings'}
                </Text>
                {sort === s && <Ionicons name="checkmark-circle" size={22} color={colors.primary.base} />}
              </TouchableOpacity>
            ))}
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Filter Modal */}
      <Modal visible={showFilters} transparent animationType="slide">
        <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={() => setShowFilters(false)}>
          <View style={styles.bottomSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Filter Opportunities</Text>
              <TouchableOpacity onPress={() => setShowFilters(false)}>
                <Ionicons name="close" size={24} color={colors.text.primary} />
              </TouchableOpacity>
            </View>
            
            <View style={styles.filterGroup}>
              <Text style={styles.filterLabel}>City Location</Text>
              <View style={styles.inputWrapper}>
                <Ionicons name="map-outline" size={18} color={colors.text.light} style={styles.inputIcon} />
                <TextInput 
                    style={styles.filterInput} 
                    value={city} 
                    onChangeText={setCity} 
                    placeholder="e.g. Chennai, Delhi..." 
                    placeholderTextColor={colors.text.light}
                />
              </View>
            </View>
            
            <Button 
              title="Show Results" 
              onPress={() => { setShowFilters(false); fetchHotels(); }}
              style={{ marginTop: 10 }}
            />
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.neutral.background },
  premiumHeaderTitle: { fontSize: 24, fontWeight: '900', color: '#FFF' },
  headerSubtitle: { fontSize: 13, fontWeight: '800', color: 'rgba(255,255,255,0.7)', letterSpacing: 0.5, marginTop: 4 },

  searchBarWrapper: { flexDirection: 'row', gap: 16, alignItems: 'center' },
  searchInner: { flex: 1, height: 48, backgroundColor: '#FFF', borderRadius: 16, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, ...shadows.md },
  searchIcon: { marginRight: 12 },
  searchInput: { flex: 1, fontSize: 15, fontWeight: '600', color: colors.text.primary },
  filterBtn: { width: 48, height: 48, backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: 16, justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)' },
  listHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 24, paddingVertical: 16, marginTop: 4 },
  resultsText: { fontSize: 13, color: colors.text.secondary, fontWeight: '700' },
  sortToggle: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  sortToggleText: { fontSize: 14, fontWeight: '700', color: colors.primary.base },
  listContent: { padding: 24, paddingTop: 0 },
  card: { backgroundColor: '#FFF', borderRadius: radius.card, padding: 16, ...shadows.card, marginBottom: 20 },
  hotelCard: { padding: 16, marginBottom: 16 },
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  avatarBox: { width: 50, height: 50, borderRadius: 12, backgroundColor: colors.primary.base + '08', justifyContent: 'center', alignItems: 'center', marginRight: 16, borderWidth: 1, borderColor: colors.primary.base + '15' },
  avatarText: { color: colors.primary.base, fontSize: 20, fontWeight: '800' },
  hotelInfo: { flex: 1 },
  hotelName: { fontSize: 18, fontWeight: '800', color: colors.text.primary, marginBottom: 4 },
  locationRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  locationText: { fontSize: 13, color: colors.text.secondary, fontWeight: '600' },
  ratingBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: colors.status.ratingStar + '15', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 100 },
  ratingText: { color: colors.status.ratingStar, fontWeight: '800', fontSize: 12 },
  cardDivider: { height: 1, backgroundColor: colors.neutral.divider, marginVertical: 0 },
  cardFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 12 },
  statsBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: colors.neutral.background, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8 },
  statsText: { fontSize: 12, fontWeight: '700', color: colors.text.secondary },
  viewLink: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  viewLinkText: { fontSize: 13, fontWeight: '800', color: colors.primary.base },
  loaderContainer: { marginTop: 60, alignItems: 'center' },
  loaderText: { marginTop: 12, fontSize: 15, color: colors.text.light, fontWeight: '600' },
  emptyState: { alignItems: 'center', paddingVertical: 80 },
  emptyTitle: { fontSize: 20, fontWeight: '800', color: colors.text.primary, marginTop: 20, marginBottom: 8 },
  emptySubtitle: { fontSize: 15, color: colors.text.light, textAlign: 'center', paddingHorizontal: 40, lineHeight: 22 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  bottomSheet: { backgroundColor: '#FFF', borderTopLeftRadius: 32, borderTopRightRadius: 32, padding: 24, paddingBottom: Platform.OS === 'ios' ? 40 : 30 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  modalTitle: { fontSize: 22, fontWeight: '900', color: colors.text.primary },
  sortOption: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 18, borderBottomWidth: 1, borderBottomColor: colors.neutral.divider },
  sortOptionText: { fontSize: 16, fontWeight: '600', color: colors.text.secondary },
  activeSortText: { color: colors.text.primary, fontWeight: '800' },
  filterGroup: { marginBottom: 24 },
  filterLabel: { fontSize: 14, fontWeight: '800', color: colors.text.secondary, letterSpacing: 0.5, marginBottom: 12 },
  inputWrapper: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.neutral.background, borderRadius: 16, paddingHorizontal: 16, height: 56, borderWidth: 1, borderColor: colors.neutral.divider },
  inputIcon: { marginRight: 12 },
  filterInput: { flex: 1, fontSize: 16, fontWeight: '600', color: colors.text.primary },
  applyButton: { backgroundColor: colors.primary.base, height: 56, borderRadius: 18, justifyContent: 'center', alignItems: 'center', ...shadows.md },
  applyButtonText: { color: '#FFF', fontSize: 17, fontWeight: '800' }
});
