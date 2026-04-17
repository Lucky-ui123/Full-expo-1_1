import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TextInput, TouchableOpacity, SafeAreaView, ActivityIndicator, Modal, StatusBar, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import client from '../../api/client';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../design-system/colors';
import { spacing } from '../../design-system/spacing';
import { radius } from '../../design-system/radius';
import { shadows } from '../../design-system/shadows';

const Card = ({ children, style }: { children: React.ReactNode, style?: any }) => (
  <View style={[styles.card, style]}>{children}</View>
);

export default function BrowseWorkersScreen() {
  const router = useRouter();
  const [workers, setWorkers] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // Search & Filters
  const [search, setSearch] = useState('');
  const [skill, setSkill] = useState('');
  const [city, setCity] = useState('');
  const [sort, setSort] = useState('rating');
  const [showFilters, setShowFilters] = useState(false);
  const [showSort, setShowSort] = useState(false);

  const fetchWorkers = useCallback(async () => {
    setIsLoading(true);
    try {
      const queryParams = new URLSearchParams();
      if (search) queryParams.append('search', search);
      if (skill) queryParams.append('skill', skill);
      if (city) queryParams.append('city', city);
      if (sort) queryParams.append('sort', sort);

      const res = await client.get(`/browse/workers?${queryParams.toString()}`);
      if (res.data?.status === 'success') {
        setWorkers(res.data.data.workers);
      }
    } catch (err) {
      console.error('Failed to fetch workers:', err);
    } finally {
      setIsLoading(false);
    }
  }, [search, skill, city, sort]);

  useEffect(() => {
    fetchWorkers();
  }, [fetchWorkers]);

  const renderWorkerCard = ({ item }: { item: any }) => (
    <TouchableOpacity 
      activeOpacity={0.8}
      onPress={() => router.push(`/worker-profile?workerId=${item.id}`)}
    >
      <Card style={styles.workerCard}>
        <View style={styles.cardHeader}>
          <View style={styles.avatarBox}>
            <Text style={styles.avatarText}>{(item.name || 'W').charAt(0)}</Text>
            <View style={[styles.statusDot, { backgroundColor: item.isAvailable ? colors.status.success : colors.status.error }]} />
          </View>
          <View style={styles.infoArea}>
            <Text style={styles.workerName}>{item.name}</Text>
            <View style={styles.locationRow}>
               <Ionicons name="location" size={14} color={colors.primary.base} />
               <Text style={styles.locationText}>{item.city || 'Available'}</Text>
            </View>
          </View>
          <View style={styles.ratingBox}>
            <Ionicons name="star" size={12} color="#FFB800" />
            <Text style={styles.ratingText}>{item.rating?.toFixed(1) || '0.0'}</Text>
          </View>
        </View>

        <View style={styles.skillsContainer}>
          {item.skills?.slice(0, 3).map((s: string, idx: number) => (
            <View key={idx} style={styles.skillBadge}>
              <Text style={styles.skillText}>{s}</Text>
            </View>
          ))}
          {item.skills?.length > 3 && (
            <Text style={styles.moreCount}>+{item.skills.length - 3}</Text>
          )}
        </View>

        <View style={styles.cardFooter}>
           <View style={styles.statItem}>
             <Ionicons name="checkmark-circle-outline" size={14} color={colors.text.light} />
             <Text style={styles.statLabel}>{item._count?.applications || 0} Finished Jobs</Text>
           </View>
           <View style={styles.viewLink}>
              <Text style={styles.viewLinkText}>View Profile</Text>
              <Ionicons name="chevron-forward" size={14} color={colors.primary.base} />
           </View>
        </View>
      </Card>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <View style={styles.redHeader}>
        <View style={styles.headerContent}>
          <Text style={styles.premiumHeaderTitle}>Browse Talent</Text>
          
          <View style={styles.searchBarBox}>
              <Ionicons name="search" size={20} color={colors.text.light} style={styles.searchIcon} />
              <TextInput 
                style={styles.searchInput}
                placeholder="Search and find staff..."
                placeholderTextColor={colors.text.light}
                value={search}
                onChangeText={setSearch}
                onSubmitEditing={fetchWorkers}
              />
              <TouchableOpacity style={styles.filterBtn} onPress={() => setShowFilters(true)}>
                <Ionicons name="options-outline" size={20} color={colors.primary.base} />
              </TouchableOpacity>
          </View>

          <View style={styles.pillActionRow}>
              <TouchableOpacity style={styles.sortPill} onPress={() => setShowSort(true)}>
                <Ionicons name="swap-vertical" size={14} color="#FFF" />
                <Text style={styles.sortPillText}>{sort === 'rating' ? 'Top Rated' : 'Sort: ' + sort}</Text>
              </TouchableOpacity>
              {city && (
                <View style={styles.filterPill}>
                  <Text style={styles.filterPillText}>{city}</Text>
                  <TouchableOpacity onPress={() => {setCity(''); fetchWorkers();}}>
                      <Ionicons name="close-circle" size={14} color="#FFF" />
                  </TouchableOpacity>
                </View>
              )}
          </View>
        </View>
      </View>

      {isLoading ? (
        <View style={styles.loaderArea}>
           <ActivityIndicator size="large" color={colors.primary.base} />
           <Text style={styles.loaderText}>Searching for staff...</Text>
        </View>
      ) : (
        <FlatList
          data={workers}
          renderItem={renderWorkerCard}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshing={isLoading}
          onRefresh={fetchWorkers}
          ListEmptyComponent={
            <View style={styles.emptyBox}>
               <Ionicons name="person-outline" size={60} color={colors.neutral.divider} />
               <Text style={styles.emptyTitle}>No Workers Found</Text>
               <Text style={styles.emptySubtitle}>Try adjusting your search filters or city criteria.</Text>
            </View>
          }
        />
      )}

      {/* Sort Modal */}
      <Modal visible={showSort} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Sort Talent By</Text>
              <TouchableOpacity onPress={() => setShowSort(false)} style={styles.closeBtn}>
                <Ionicons name="close" size={24} color={colors.text.primary} />
              </TouchableOpacity>
            </View>
            {[
              { id: 'rating', label: 'Highest Rated', icon: 'star' },
              { id: 'active', label: 'Recently Active', icon: 'pulse' },
              { id: 'jobs', label: 'Experienced (Most Jobs)', icon: 'briefcase' }
            ].map(s => (
              <TouchableOpacity key={s.id} style={[styles.modalOption, sort === s.id && styles.modalOptionActive]} onPress={() => { setSort(s.id); setShowSort(false); }}>
                <Ionicons name={s.icon as any} size={20} color={sort === s.id ? colors.primary.base : colors.text.light} />
                <Text style={[styles.modalOptionText, sort === s.id && styles.modalOptionTextActive]}>{s.label}</Text>
                {sort === s.id && <Ionicons name="checkmark-circle" size={24} color={colors.primary.base} />}
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </Modal>

      {/* Filter Modal */}
      <Modal visible={showFilters} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Refine Search</Text>
              <TouchableOpacity onPress={() => setShowFilters(false)} style={styles.closeBtn}>
                <Ionicons name="close" size={24} color={colors.text.primary} />
              </TouchableOpacity>
            </View>
            
            <Text style={styles.inputLabel}>Event City</Text>
            <TextInput 
              style={styles.modalInput} 
              value={city} 
              onChangeText={setCity} 
              placeholder="e.g. New Delhi" 
              placeholderTextColor={colors.text.light} 
            />
            
            <Text style={styles.inputLabel}>Specific Skill/Role</Text>
            <TextInput 
              style={styles.modalInput} 
              value={skill} 
              onChangeText={setSkill} 
              placeholder="e.g. Catering Staff" 
              placeholderTextColor={colors.text.light} 
            />
            
            <TouchableOpacity style={styles.applyBtn} onPress={() => { setShowFilters(false); fetchWorkers(); }}>
              <Text style={styles.applyBtnText}>Apply & Filter</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.resetBtn} onPress={() => { setCity(''); setSkill(''); setShowFilters(false); fetchWorkers(); }}>
              <Text style={styles.resetBtnText}>Reset All</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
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
  headerContent: { paddingHorizontal: 20 },
  premiumHeaderTitle: { fontSize: 26, fontWeight: '900', color: '#FFF', marginBottom: 16 },
  searchBarBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF', borderRadius: 16, paddingHorizontal: 12, height: 54, ...shadows.card },
  searchIcon: { marginRight: 10 },
  searchInput: { flex: 1, fontSize: 15, color: colors.text.primary, height: '100%' },
  filterBtn: { width: 40, height: 40, borderRadius: 10, backgroundColor: colors.primary.base + '10', justifyContent: 'center', alignItems: 'center' },
  pillActionRow: { flexDirection: 'row', gap: 8, marginTop: 12 },
  sortPill: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 100 },
  sortPillText: { fontSize: 11, fontWeight: '700', color: '#FFF' },
  filterPill: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: colors.primary.base, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 100 },
  filterPillText: { fontSize: 11, fontWeight: '700', color: '#FFF' },
  listContent: { padding: 20, paddingTop: 10 },
  loaderArea: { marginTop: 80, alignItems: 'center' },
  loaderText: { marginTop: 16, fontSize: 14, color: colors.text.light, fontWeight: '600' },
  workerCard: { padding: 16, marginBottom: 16 },
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  avatarBox: { width: 54, height: 54, borderRadius: 27, backgroundColor: colors.neutral.divider, justifyContent: 'center', alignItems: 'center', marginRight: 16, position: 'relative' },
  avatarText: { fontSize: 22, fontWeight: '800', color: colors.text.secondary },
  statusDot: { position: 'absolute', bottom: 2, right: 2, width: 12, height: 12, borderRadius: 6, borderWidth: 2, borderColor: '#FFF' },
  infoArea: { flex: 1 },
  workerName: { fontSize: 18, fontWeight: '800', color: colors.text.primary },
  locationRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 },
  locationText: { fontSize: 12, color: colors.text.light, fontWeight: '600' },
  ratingBox: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#FFF9E6', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  ratingText: { color: '#FFA000', fontWeight: '800', fontSize: 12 },
  skillsContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 16 },
  skillBadge: { backgroundColor: colors.primary.base + '0A', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8 },
  skillText: { fontSize: 11, fontWeight: '700', color: colors.primary.base },
  moreCount: { fontSize: 11, color: colors.text.light, fontWeight: '700', alignSelf: 'center' },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 12, borderTopWidth: 1, borderTopColor: colors.neutral.divider },
  statItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  statLabel: { fontSize: 12, color: colors.text.light, fontWeight: '600' },
  viewLink: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  viewLinkText: { fontSize: 13, fontWeight: '800', color: colors.primary.base },
  emptyBox: { padding: 60, alignItems: 'center' },
  emptyTitle: { fontSize: 20, fontWeight: '800', color: colors.text.primary, marginTop: 20, marginBottom: 8 },
  emptySubtitle: { fontSize: 14, color: colors.text.secondary, textAlign: 'center', lineHeight: 20 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: '#FFF', borderTopLeftRadius: 30, borderTopRightRadius: 30, padding: 24, paddingBottom: 40 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  modalTitle: { fontSize: 20, fontWeight: '800', color: colors.text.primary },
  closeBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.neutral.background, justifyContent: 'center', alignItems: 'center' },
  modalOption: { flexDirection: 'row', alignItems: 'center', gap: 16, padding: 18, borderRadius: 16, marginBottom: 12, borderWidth: 1, borderColor: colors.neutral.divider },
  modalOptionActive: { borderColor: colors.primary.base, backgroundColor: colors.primary.base + '05' },
  modalOptionText: { flex: 1, fontSize: 16, fontWeight: '700', color: colors.text.secondary },
  modalOptionTextActive: { color: colors.primary.base },
  inputLabel: { fontSize: 14, fontWeight: '800', color: colors.text.secondary, marginBottom: 8, marginTop: 12 },
  modalInput: { backgroundColor: colors.neutral.background, borderRadius: 16, padding: 16, fontSize: 15, color: colors.text.primary, borderWidth: 1, borderColor: colors.neutral.divider, marginBottom: 16 },
  applyBtn: { backgroundColor: colors.primary.base, padding: 18, borderRadius: 16, alignItems: 'center', marginTop: 10, ...shadows.card },
  applyBtnText: { color: '#FFF', fontSize: 16, fontWeight: '800' },
  resetBtn: { padding: 16, alignItems: 'center' },
  resetBtnText: { fontSize: 14, fontWeight: '700', color: colors.text.light },
});
