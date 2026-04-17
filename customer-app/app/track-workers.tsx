import React, { useState, useEffect, useContext, useCallback, useRef } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, ScrollView, ActivityIndicator, StatusBar, Platform } from 'react-native';
import { useRouter, useLocalSearchParams, Stack } from 'expo-router';
import { JobContext } from '../contexts/JobContext';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../design-system/colors';
import { spacing } from '../design-system/spacing';
import { radius } from '../design-system/radius';
import { shadows } from '../design-system/shadows';
import { PremiumHeader } from '../components/PremiumHeader';

const Card = ({ children, style }: { children: React.ReactNode, style?: any }) => (
  <View style={[styles.card, style]}>{children}</View>
);

export default function TrackWorkersScreen() {
  const router = useRouter();
  const { jobId } = useLocalSearchParams();
  const { fetchJobById } = useContext(JobContext);

  const [job, setJob] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [currentTime, setCurrentTime] = useState(new Date());

  const loadJob = useCallback(async () => {
    if (!jobId) return;
    try {
      const data = await fetchJobById(jobId as string);
      setJob(data);
    } catch (err) {
      console.error('Error loading job for tracking:', err);
    } finally {
      setIsLoading(false);
    }
  }, [jobId]);

  useEffect(() => {
    loadJob();
    const poll = setInterval(loadJob, 10000); 
    const timer = setInterval(() => setCurrentTime(new Date()), 1000); 
    
    return () => {
      clearInterval(poll);
      clearInterval(timer);
    };
  }, [loadJob]);

  const calculateDuration = (startTime: string) => {
    const start = new Date(startTime).getTime();
    const diff = currentTime.getTime() - start;
    if (diff < 0) return "00h 00m 00s";
    
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((diff % (1000 * 60)) / 1000);
    
    return `${hours.toString().padStart(2, '0')}h ${minutes.toString().padStart(2, '0')}m ${seconds.toString().padStart(2, '0')}s`;
  };

  if (isLoading) {
    return (
      <View style={styles.container}>
        <StatusBar barStyle="light-content" />
        <Stack.Screen options={{ headerShown: false }} />
        <View style={styles.loaderArea}>
           <ActivityIndicator size="large" color={colors.primary.base} />
           <Text style={styles.loaderText}>Connecting to live feed...</Text>
        </View>
      </View>
    );
  }

  if (!job) return null;

  const hiredWorkers = job.applications?.filter((a: any) => ['ACCEPTED', 'STARTED', 'COMPLETED'].includes(a.status)) || [];

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <Stack.Screen options={{ headerShown: false }} />
      
      <PremiumHeader 
        title="Live Tracking" 
        subtitle="Monitoring your event staff in real-time"
        showBackButton={true}
      />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        <Card style={styles.bookingCard}>
           <View style={styles.bookingHeader}>
              <View style={styles.bookingIconBox}>
                 <Ionicons name="briefcase" size={20} color={colors.primary.base} />
              </View>
              <View style={styles.bookingInfo}>
                 <Text style={styles.bookingTitle}>{job.title}</Text>
                 <Text style={styles.bookingLocation}>{job.location}</Text>
              </View>
              <View style={styles.liveBadge}>
                 <View style={styles.pulseDot} />
                 <Text style={styles.liveText}>LIVE</Text>
              </View>
           </View>
           <View style={styles.staffProgressArea}>
              <View style={styles.progressLabelRow}>
                 <Text style={styles.progressLabel}>Check-in Progress</Text>
                 <Text style={styles.progressValue}>{job.currentWorkers} / {job.maxWorkers} present</Text>
              </View>
              <View style={styles.progressBarBg}>
                 <View style={[styles.progressBarFill, { width: `${(job.currentWorkers / job.maxWorkers) * 100}%` }]} />
              </View>
           </View>
        </Card>

        <View style={styles.sectionHeader}>
           <Ionicons name="people" size={18} color={colors.primary.base} />
           <Text style={styles.sectionTitle}>Shift Status</Text>
        </View>
        
        {hiredWorkers.length === 0 ? (
          <View style={styles.emptyCard}>
             <Ionicons name="hourglass-outline" size={48} color={colors.text.light} />
             <Text style={styles.emptyText}>Staff members haven't started their shifts yet.</Text>
          </View>
        ) : (
          hiredWorkers.map((app: any) => {
            const isLive = app.status === 'STARTED';
            return (
              <Card key={app.id} style={styles.workerCard}>
                <View style={styles.workerHeader}>
                  <View style={styles.avatar}>
                     <Text style={styles.avatarText}>{(app.worker.name || 'W').charAt(0)}</Text>
                     {isLive && <View style={styles.liveIndicator} />}
                  </View>
                  <View style={styles.workerMainInfo}>
                    <Text style={styles.workerName}>{app.worker.name}</Text>
                    <View style={styles.statusRow}>
                      <Text style={[styles.statusText, { color: isLive ? colors.status.success : colors.text.light }]}>
                        {app.status === 'STARTED' ? 'ACTIVE NOW' : app.status}
                      </Text>
                    </View>
                  </View>
                  <TouchableOpacity 
                     style={styles.chatIconBtn}
                     onPress={() => {
                        const chat = job.chats?.find((c: any) => c.type === 'INDIVIDUAL' && c.workerId === app.workerId);
                        if (chat) router.push(`/conversation?chatId=${chat.id}&jobTitle=${encodeURIComponent(app.worker.name)}`);
                     }}
                  >
                    <Ionicons name="chatbubble-ellipses" size={22} color={colors.primary.base} />
                  </TouchableOpacity>
                </View>

                <View style={styles.timerGrid}>
                  <View style={styles.timerCell}>
                    <Text style={styles.timerLabel}>SHIFT DURATION</Text>
                    <Text style={[styles.timerValue, isLive && styles.liveTimerColor]}>
                      {isLive ? calculateDuration(app.startTime) : (app.actualHours ? `${app.actualHours} hrs` : '--:--:--')}
                    </Text>
                  </View>
                  <View style={styles.timerCell}>
                    <Text style={styles.timerLabel}>CHECK-IN TIME</Text>
                    <Text style={styles.startTimeText}>
                      {app.startTime ? new Date(app.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Pending'}
                    </Text>
                  </View>
                </View>

                {isLive && (
                  <View style={styles.liveBar}>
                     <Text style={styles.liveBarText}>Staff is currently on venue</Text>
                  </View>
                )}
              </Card>
            );
          })
        )}
        <View style={{ height: 40 }} />
      </ScrollView>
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
  scrollContent: { padding: 20, paddingTop: 10 },
  card: { backgroundColor: '#FFF', borderRadius: radius.card, padding: 20, ...shadows.card, marginBottom: 20 },
  bookingCard: { padding: 18 },
  bookingHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  bookingIconBox: { width: 44, height: 44, borderRadius: 12, backgroundColor: colors.primary.base + '10', justifyContent: 'center', alignItems: 'center', marginRight: 16 },
  bookingInfo: { flex: 1 },
  bookingTitle: { fontSize: 18, fontWeight: '800', color: colors.text.primary, marginBottom: 2 },
  bookingLocation: { fontSize: 13, color: colors.text.secondary, fontWeight: '600' },
  liveBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: colors.primary.base + '15', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 100 },
  pulseDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.primary.base },
  liveText: { fontSize: 10, fontWeight: '900', color: colors.primary.base, letterSpacing: 0.5 },
  staffProgressArea: { marginTop: 4 },
  progressLabelRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  progressLabel: { fontSize: 12, color: colors.text.light, fontWeight: '700' },
  progressValue: { fontSize: 12, color: colors.text.primary, fontWeight: '800' },
  progressBarBg: { height: 8, backgroundColor: colors.neutral.divider, borderRadius: 4, overflow: 'hidden' },
  progressBarFill: { height: '100%', backgroundColor: colors.primary.base, borderRadius: 4 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 16, marginLeft: 4 },
  sectionTitle: { fontSize: 16, fontWeight: '800', color: colors.text.primary },
  workerCard: { padding: 0, overflow: 'hidden' },
  workerHeader: { flexDirection: 'row', alignItems: 'center', padding: 16 },
  avatar: { width: 50, height: 50, borderRadius: 25, backgroundColor: colors.neutral.divider, justifyContent: 'center', alignItems: 'center', marginRight: 16, position: 'relative' },
  avatarText: { fontSize: 20, fontWeight: '800', color: colors.text.secondary },
  liveIndicator: { position: 'absolute', bottom: 2, right: 2, width: 14, height: 14, borderRadius: 7, borderWidth: 2, borderColor: '#FFF', backgroundColor: colors.status.success },
  workerMainInfo: { flex: 1 },
  workerName: { fontSize: 17, fontWeight: '800', color: colors.text.primary, marginBottom: 2 },
  statusRow: { flexDirection: 'row', alignItems: 'center' },
  statusText: { fontSize: 11, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 0.5 },
  chatIconBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.primary.base + '08', justifyContent: 'center', alignItems: 'center' },
  timerGrid: { flexDirection: 'row', borderTopWidth: 1, borderTopColor: colors.neutral.divider, backgroundColor: colors.neutral.background + '50' },
  timerCell: { flex: 1, padding: 16, borderRightWidth: 1, borderRightColor: colors.neutral.divider },
  timerLabel: { fontSize: 9, fontWeight: '800', color: colors.text.light, letterSpacing: 1, marginBottom: 6 },
  timerValue: { fontSize: 18, fontWeight: '800', color: colors.text.primary },
  liveTimerColor: { color: colors.primary.base },
  startTimeText: { fontSize: 15, fontWeight: '700', color: colors.text.secondary },
  liveBar: { backgroundColor: colors.status.success + '10', paddingVertical: 8, alignItems: 'center' },
  liveBarText: { fontSize: 11, fontWeight: '700', color: colors.status.success },
  emptyCard: { backgroundColor: '#FFF', borderRadius: radius.card, padding: 40, alignItems: 'center', ...shadows.card },
  emptyText: { marginTop: 16, fontSize: 15, color: colors.text.light, textAlign: 'center', fontWeight: '600', lineHeight: 22 },
});
