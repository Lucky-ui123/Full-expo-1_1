import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, ScrollView, Image, StatusBar, Platform } from 'react-native';
import { useRouter, Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../design-system/colors';
import { radius } from '../design-system/radius';
import { shadows } from '../design-system/shadows';
import { PremiumHeader } from '../components/PremiumHeader';

const WORKERS = [
  { id: '1', name: 'Ramesh Sharma', status: 'Working', image: 'https://randomuser.me/api/portraits/men/32.jpg' },
  { id: '2', name: 'Priya Iyer', status: 'Break', image: 'https://randomuser.me/api/portraits/women/44.jpg' },
  { id: '3', name: 'Suresh Kumar', status: 'Completed', image: 'https://randomuser.me/api/portraits/men/44.jpg' },
  { id: '4', name: 'Amit Singh', status: 'Working', image: 'https://randomuser.me/api/portraits/men/65.jpg' },
  { id: '5', name: 'Alia Bhatt', status: 'Working', image: 'https://randomuser.me/api/portraits/women/65.jpg' },
];

export default function ActiveShiftScreen() {
  const router = useRouter();

  const [seconds, setSeconds] = useState(5722); 

  useEffect(() => {
    const timer = setInterval(() => {
      setSeconds(prev => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (totalSeconds: number) => {
    const hrs = Math.floor(totalSeconds / 3600);
    const mins = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;
    return `${hrs.toString().padStart(2, '0')}h ${mins.toString().padStart(2, '0')}m ${secs.toString().padStart(2, '0')}s`;
  };

  const getStatusConfig = (status: string) => {
    if (status === 'Working') return { color: colors.status.success, icon: 'flash' };
    if (status === 'Break') return { color: colors.status.warning, icon: 'cafe' };
    return { color: colors.text.light, icon: 'checkmark-done' };
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <Stack.Screen options={{ headerShown: false }} />
      
      <PremiumHeader 
        title="Live Shift Monitoring" 
        subtitle="REAL-TIME FEED"
        showBackButton={true}
      />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        
        {/* Shift Timer & Info Card */}
        <View style={styles.timerCard}>
          <View style={styles.badgeRow}>
            <View style={styles.liveBadge}>
              <View style={styles.pulseDot} />
              <Text style={styles.liveText}>RECORDING LIVE</Text>
            </View>
            <Text style={styles.dateLabel}>APR 03, 2026</Text>
          </View>
          
          <Text style={styles.timerValue}>{formatTime(seconds)}</Text>
          <Text style={styles.timerLabel}>TOTAL SHIFT DURATION</Text>
          
          <View style={styles.shiftDetailsRow}>
            <View style={styles.shiftDetail}>
              <Ionicons name="location" size={16} color={colors.primary.base} />
              <View>
                <Text style={styles.detailLabel}>VENUE</Text>
                <Text style={styles.detailValue} numberOfLines={1}>Taj Hotel, Mumbai</Text>
              </View>
            </View>
            <View style={styles.vDivider} />
            <View style={styles.shiftDetail}>
              <Ionicons name="people" size={16} color={colors.primary.base} />
              <View>
                <Text style={styles.detailLabel}>CAPACITY</Text>
                <Text style={styles.detailValue}>5 / 8 Present</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Global Actions */}
        <View style={styles.globalActionsRow}>
          <TouchableOpacity style={styles.actionBtn}>
            <Ionicons name="person-add" size={18} color={colors.text.primary} />
            <Text style={styles.actionBtnText}>Add Staff</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionBtn}>
            <Ionicons name="time" size={18} color={colors.text.primary} />
            <Text style={styles.actionBtnText}>Extend</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.actionBtn, styles.dangerBtn]}>
            <Ionicons name="stop-circle" size={18} color={colors.status.error} />
            <Text style={[styles.actionBtnText, styles.dangerText]}>End Shift</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Deployment Status</Text>
          <View style={styles.countBadge}>
            <Text style={styles.countText}>5 ACTIVE</Text>
          </View>
        </View>

        {WORKERS.map((worker) => {
          const config = getStatusConfig(worker.status);
          return (
            <View key={worker.id} style={styles.workerCard}>
              <View style={styles.avatarContainer}>
                <Image source={{ uri: worker.image }} style={styles.workerImage} />
                <View style={[styles.statusIndicator, { backgroundColor: config.color }]} />
              </View>
              <View style={styles.workerInfo}>
                <Text style={styles.workerName}>{worker.name}</Text>
                <View style={styles.statusRow}>
                  <Ionicons name={config.icon as any} size={12} color={config.color} />
                  <Text style={[styles.workerStatus, { color: config.color }]}>{worker.status.toUpperCase()}</Text>
                </View>
              </View>
              <TouchableOpacity style={styles.contactBtn}>
                <Ionicons name="chatbubble-ellipses" size={20} color={colors.primary.base} />
              </TouchableOpacity>
            </View>
          );
        })}
        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.neutral.background },
  headerContent: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 24 },
  backBtn: { width: 44, height: 44, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center' },
  titleArea: { alignItems: 'center' },
  premiumHeaderTitle: { fontSize: 22, fontWeight: '900', color: '#FFF' },
  headerSubtitle: { fontSize: 10, color: 'rgba(255,255,255,0.7)', fontWeight: '800', letterSpacing: 2, marginBottom: 4 },
  content: { padding: 24, paddingTop: 10 },
  timerCard: { backgroundColor: '#FFFFFF', padding: 24, borderRadius: 24, marginBottom: 24, alignItems: 'center', ...shadows.card },
  badgeRow: { flexDirection: 'row', justifyContent: 'space-between', width: '100%', marginBottom: 20, alignItems: 'center' },
  liveBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.primary.base + '10', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 100, gap: 6 },
  pulseDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.primary.base },
  liveText: { fontSize: 9, fontWeight: '900', color: colors.primary.base, letterSpacing: 1 },
  dateLabel: { fontSize: 11, fontWeight: '800', color: colors.text.light },
  timerValue: { fontSize: 44, fontWeight: '900', color: colors.text.primary, marginBottom: 4, fontVariant: ['tabular-nums'], letterSpacing: -1 },
  timerLabel: { fontSize: 10, color: colors.text.light, fontWeight: '800', letterSpacing: 1.5, marginBottom: 20 },
  shiftDetailsRow: { flexDirection: 'row', width: '100%', borderTopWidth: 1.5, borderTopColor: colors.neutral.divider, paddingTop: 20, gap: 16 },
  shiftDetail: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10 },
  vDivider: { width: 1.5, height: '100%', backgroundColor: colors.neutral.divider },
  detailLabel: { fontSize: 9, color: colors.text.light, fontWeight: '800', letterSpacing: 1, marginBottom: 2 },
  detailValue: { fontSize: 13, fontWeight: '700', color: colors.text.primary },
  globalActionsRow: { flexDirection: 'row', gap: 12, marginBottom: 32 },
  actionBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFFFFF', height: 56, borderRadius: 16, borderWidth: 1.5, borderColor: colors.neutral.divider, gap: 8, ...shadows.sm },
  dangerBtn: { borderColor: colors.status.error + '30' },
  actionBtnText: { fontSize: 13, fontWeight: '800', color: colors.text.primary },
  dangerText: { color: colors.status.error },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, paddingHorizontal: 4 },
  sectionTitle: { fontSize: 18, fontWeight: '900', color: colors.text.primary },
  countBadge: { backgroundColor: colors.primary.base, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  countText: { fontSize: 9, fontWeight: '900', color: '#FFF', letterSpacing: 1 },
  workerCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFFFFF', padding: 16, borderRadius: 20, marginBottom: 12, ...shadows.card },
  avatarContainer: { width: 56, height: 56, borderRadius: 28, marginRight: 16, position: 'relative' },
  workerImage: { width: '100%', height: '100%', borderRadius: 28 },
  statusIndicator: { position: 'absolute', bottom: 0, right: 0, width: 16, height: 16, borderRadius: 8, borderWidth: 3, borderColor: '#FFF' },
  workerInfo: { flex: 1 },
  workerName: { fontSize: 16, fontWeight: '800', color: colors.text.primary, marginBottom: 4 },
  statusRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  workerStatus: { fontSize: 10, fontWeight: '900', letterSpacing: 0.5 },
  contactBtn: { width: 44, height: 44, borderRadius: 12, backgroundColor: colors.primary.base + '08', justifyContent: 'center', alignItems: 'center' },
});
