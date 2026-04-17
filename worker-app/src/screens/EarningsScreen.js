import React, { useContext, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, SafeAreaView, TouchableOpacity, Platform, StatusBar } from 'react-native';
import { JobContext } from '../context/JobContext';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../design-system/colors';
import { radius } from '../../design-system/radius';
import { shadows } from '../../design-system/shadows';
import { spacing } from '../../design-system/spacing';
import { PremiumHeader } from '../components/PremiumHeader';

const Card = ({ children, style }) => (
  <View style={[styles.card, style]}>{children}</View>
);

export default function EarningsScreen({ navigation }) {
  const { earnings } = useContext(JobContext);
  const [expandedId, setExpandedId] = useState(null);

  const totalEarnings = (earnings || []).reduce((acc, curr) => acc + (curr.amount || 0), 0);

  const formatExpandedTimer = (totalSeconds) => {
    if (!totalSeconds) return "00:00:00";
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      {/* Premium Header */}
      <PremiumHeader 
        title="My Portfolio" 
        subtitle="Financial Overview"
        showBackButton={true}
      />

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        
        {/* Wallet Balance Card */}
        <View style={styles.balanceCard}>
          <View style={styles.balanceInfo}>
            <Text style={styles.balanceLabel}>AVAILABLE BALANCE</Text>
            <Text style={styles.balanceAmount}>₹{totalEarnings.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</Text>
          </View>
          <View style={styles.withdrawRow}>
            <TouchableOpacity style={styles.withdrawBtn} activeOpacity={0.9}>
              <Ionicons name="cash-outline" color={colors.primary.base} size={20} />
              <Text style={styles.withdrawText}>Transfer to Bank</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.historyBtn} activeOpacity={0.8}>
              <Ionicons name="stats-chart" color="#FFF" size={20} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Stats Row */}
        <View style={styles.statsRow}>
           <Card style={styles.statsItem}>
              <Text style={styles.statsLabel}>TOTAL JOBS</Text>
              <Text style={styles.statsValue}>{earnings?.length || 0}</Text>
           </Card>
           <Card style={styles.statsItem}>
              <Text style={styles.statsLabel}>THIS MONTH</Text>
              <Text style={styles.statsValue}>₹{(totalEarnings * 0.8).toFixed(0)}</Text>
           </Card>
        </View>

        {/* Transaction History */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Transaction History</Text>
          <TouchableOpacity style={styles.filterBtn}>
            <Ionicons name="options-outline" size={18} color={colors.text.secondary} />
            <Text style={styles.filterText}>Filter</Text>
          </TouchableOpacity>
        </View>
        
        {(earnings || []).length === 0 ? (
          <View style={styles.emptyContainer}>
            <View style={styles.emptyIconBox}>
               <Ionicons name="card-outline" size={40} color={colors.text.light} />
            </View>
            <Text style={styles.emptyTitle}>No transactions found</Text>
            <Text style={styles.emptyText}>Finish your first shift to see earnings here.</Text>
          </View>
        ) : (
          earnings.map((item) => (
            <TouchableOpacity 
              key={item.id} 
              activeOpacity={0.8}
              onPress={() => setExpandedId(expandedId === item.id ? null : item.id)}
            >
              <Card style={[styles.historyCard, expandedId === item.id && styles.activeHistoryCard]}>
                <View style={styles.historyMain}>
                  <View style={styles.historyLeft}>
                    <View style={[styles.iconCircle, { backgroundColor: colors.status.success + '10' }]}>
                      <Ionicons name="arrow-down-outline" size={20} color={colors.status.success} />
                    </View>
                    <View>
                      <Text style={styles.historyJob}>{item.role || `Shift #${item.jobRef || item.id.slice(0, 5)}`}</Text>
                      <Text style={styles.historyDate}>{item.date}</Text>
                    </View>
                  </View>
                  <View style={styles.historyRight}>
                    <Text style={styles.historyAmount}>+₹{(item.amount || 0).toFixed(0)}</Text>
                    <Ionicons 
                      name={expandedId === item.id ? "chevron-up" : "chevron-down"} 
                      size={16} 
                      color={colors.text.light} 
                    />
                  </View>
                </View>

                {expandedId === item.id && (
                  <View style={styles.expandedContent}>
                    <View style={styles.divider} />
                    <View style={styles.detailGrid}>
                       <View style={styles.detailBlock}>
                          <Text style={styles.detailLabel}>TIME WORKED</Text>
                          <Text style={styles.detailValue}>{formatExpandedTimer(item.secondsWorked)}</Text>
                       </View>
                       <View style={styles.detailBlock}>
                          <Text style={styles.detailLabel}>SHIFT RATE</Text>
                          <Text style={styles.detailValue}>Premium</Text>
                       </View>
                    </View>
                    <View style={styles.locationRow}>
                       <Ionicons name="location-outline" size={14} color={colors.text.light} />
                       <Text style={styles.locationText} numberOfLines={1}>{item.location || 'Reported Venue'}</Text>
                    </View>
                  </View>
                )}
              </Card>
            </TouchableOpacity>
          ))
        )}
        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.neutral.background },
  scroll: { padding: 24, paddingTop: 0 },
  card: { backgroundColor: '#FFF', borderRadius: radius.card, padding: 16, ...shadows.card, marginBottom: 16 },
  balanceCard: { backgroundColor: '#1A1A1C', padding: 24, borderRadius: 28, marginTop: 12, marginBottom: 24, ...shadows.lg },
  balanceInfo: { marginBottom: 24 },
  balanceLabel: { color: 'rgba(255,255,255,0.5)', fontSize: 11, fontWeight: '800', letterSpacing: 1.5, marginBottom: 8 },
  balanceAmount: { color: '#FFFFFF', fontSize: 38, fontWeight: '900', letterSpacing: -1 },
  withdrawRow: { flexDirection: 'row', gap: 12 },
  withdrawBtn: { flex: 1, flexDirection: 'row', backgroundColor: '#FFF', height: 54, borderRadius: 16, alignItems: 'center', justifyContent: 'center', gap: 8, ...shadows.sm },
  withdrawText: { color: colors.text.primary, fontSize: 15, fontWeight: '900' },
  historyBtn: { width: 54, height: 54, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.1)', justifyContent: 'center', alignItems: 'center' },
  statsRow: { flexDirection: 'row', gap: 16, marginBottom: 24 },
  statsItem: { flex: 1, marginBottom: 0, paddingVertical: 18, alignItems: 'center' },
  statsLabel: { fontSize: 10, fontWeight: '800', color: colors.text.light, letterSpacing: 1, marginBottom: 6 },
  statsValue: { fontSize: 20, fontWeight: '900', color: colors.text.primary },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, paddingHorizontal: 4 },
  sectionTitle: { fontSize: 18, fontWeight: '900', color: colors.text.primary },
  filterBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: colors.neutral.divider, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 10 },
  filterText: { fontSize: 13, fontWeight: '700', color: colors.text.secondary },
  historyCard: { marginBottom: 16, padding: 16, borderWidth: 1, borderColor: 'transparent' },
  activeHistoryCard: { borderColor: colors.primary.base + '20', backgroundColor: colors.primary.base + '05' },
  historyMain: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  historyLeft: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  iconCircle: { width: 48, height: 48, borderRadius: 16, justifyContent: 'center', alignItems: 'center' },
  historyJob: { fontSize: 16, fontWeight: '800', color: colors.text.primary },
  historyDate: { fontSize: 13, color: colors.text.light, marginTop: 2, fontWeight: '600' },
  historyRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  historyAmount: { fontSize: 17, fontWeight: '900', color: colors.status.success },
  expandedContent: { marginTop: 4 },
  divider: { height: 1, backgroundColor: colors.neutral.divider, marginVertical: 16 },
  detailGrid: { flexDirection: 'row', marginBottom: 12 },
  detailBlock: { flex: 1 },
  detailLabel: { fontSize: 10, color: colors.text.light, fontWeight: '800', marginBottom: 4 },
  detailValue: { fontSize: 14, color: colors.text.primary, fontWeight: '800' },
  locationRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  locationText: { fontSize: 13, color: colors.text.secondary, fontWeight: '600' },
  emptyContainer: { alignItems: 'center', justifyContent: 'center', paddingVertical: 60 },
  emptyIconBox: { width: 80, height: 80, borderRadius: 40, backgroundColor: colors.neutral.divider, justifyContent: 'center', alignItems: 'center', marginBottom: 20 },
  emptyTitle: { fontSize: 18, fontWeight: '800', color: colors.text.primary },
  emptyText: { fontSize: 14, color: colors.text.light, marginTop: 8, textAlign: 'center', paddingHorizontal: 40 },
});
