import React, { useContext, useEffect, useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, ScrollView, ActivityIndicator, Alert, StatusBar, Platform } from 'react-native';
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

export default function BookingDetailsScreen() {
  const router = useRouter();
  const { jobId } = useLocalSearchParams();
  const { fetchJobById, acceptWorker } = useContext(JobContext);

  const [job, setJob] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadJob = async () => {
      if (!jobId) return;
      try {
        const data = await fetchJobById(jobId as string);
        setJob(data);
      } catch (err) {
        console.error('Error loading job details:', err);
      } finally {
        setIsLoading(false);
      }
    };
    loadJob();
  }, [jobId]);

  const getStatusColor = (status: string) => {
    switch(status?.toUpperCase()) {
      case 'OPEN': return '#4B7BFF';
      case 'ASSIGNED': return '#4B7BFF';
      case 'IN_PROGRESS': return colors.status.warning;
      case 'STARTED': return colors.status.warning;
      case 'COMPLETED': return colors.status.success;
      case 'CANCELLED': return colors.status.error;
      default: return colors.text.secondary;
    }
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <Stack.Screen options={{ headerShown: false }} />
        <ActivityIndicator size="large" color={colors.primary.base} />
      </View>
    );
  }

  if (!job) {
    return (
      <View style={styles.container}>
        <Stack.Screen options={{ headerShown: false }} />
        <PremiumHeader showBackButton={true}>
          <View style={styles.headerContent}>
            <Text style={styles.premiumHeaderTitle}>Job Not Found</Text>
            <View style={{ width: 44 }} />
          </View>
        </PremiumHeader>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <Stack.Screen options={{ headerShown: false }} />
      
      <PremiumHeader showBackButton={true}>
        <View style={styles.headerContent}>
          <Text style={styles.premiumHeaderTitle}>Booking Details</Text>
          <TouchableOpacity 
            onPress={() => router.push('/notifications')}
            style={styles.backBtn}
          >
            <Ionicons name="notifications-outline" size={22} color="#FFF" />
          </TouchableOpacity>
        </View>
      </PremiumHeader>

      <ScrollView 
        contentContainerStyle={styles.scrollContent} 
        showsVerticalScrollIndicator={false}
      >
        <Card style={styles.mainCard}>
          <View style={styles.jobTitleRow}>
            <Text style={styles.jobTitle}>{job.title}</Text>
            <View style={[styles.statusBadge, { backgroundColor: getStatusColor(job.status) + '1A' }]}>
              <Text style={[styles.statusText, { color: getStatusColor(job.status) }]}>{job.status}</Text>
            </View>
          </View>
          
          <View style={styles.hiringProgressBox}>
            <View style={styles.progressLabelRow}>
               <Text style={styles.progressLabel}>Staffing Progress</Text>
               <Text style={styles.progressValue}>{job.currentWorkers} / {job.maxWorkers}</Text>
            </View>
            <View style={styles.progressBarBg}>
               <View style={[styles.progressBarFill, { width: `${(job.currentWorkers / job.maxWorkers) * 100}%` }]} />
            </View>
          </View>
        </Card>

        {/* Action Center: Group Chat */}
        {job.currentWorkers > 0 && (
          <TouchableOpacity 
            style={styles.chatActionCard}
            activeOpacity={0.9}
            onPress={() => {
              const groupChat = job.chats?.find((c: any) => c.type === 'GROUP');
              if (groupChat) {
                router.push(`/conversation?chatId=${groupChat.id}&jobTitle=${encodeURIComponent(job.title + ' (Team)')}`);
              }
            }}
          >
            <View style={styles.chatIconBox}>
               <Ionicons name="people" size={24} color={colors.primary.base} />
            </View>
            <View style={styles.chatInfo}>
              <Text style={styles.chatTitle}>Team Group Chat</Text>
              <Text style={styles.chatSubtitle}>Message all {job.currentWorkers} staff</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.text.light} />
          </TouchableOpacity>
        )}

        {/* Hired Workers Section */}
        {job.applications?.filter((a: any) => ['ACCEPTED', 'STARTED', 'COMPLETED'].includes(a.status)).length > 0 && (
          <View style={styles.sectionContainer}>
            <Text style={styles.sectionHeader}>Hired Team</Text>
            <Card style={styles.workersCard}>
              {job.applications
                .filter((a: any) => ['ACCEPTED', 'STARTED', 'COMPLETED'].includes(a.status))
                .map((app: any, idx: number, arr: any[]) => (
                  <TouchableOpacity 
                    key={app.id} 
                    style={[styles.workerItem, idx === arr.length - 1 && { borderBottomWidth: 0 }]}
                    onPress={() => router.push(`/worker-profile?workerId=${app.worker.id}&jobId=${job.id}`)}
                  >
                    <View style={styles.workerAvatar}>
                      <Text style={styles.avatarText}>{(app.worker.name || 'W').charAt(0)}</Text>
                    </View>
                    <View style={styles.workerDetails}>
                      <Text style={styles.workerName}>{app.worker.name}</Text>
                      <View style={styles.workerStatusRow}>
                         <View style={[styles.miniDot, { backgroundColor: getStatusColor(app.status) }]} />
                         <Text style={styles.workerStatusText}>{app.status}</Text>
                      </View>
                    </View>
                    <Ionicons name="chevron-forward" size={18} color={colors.text.light} />
                  </TouchableOpacity>
                ))}
            </Card>
            
            {(job.status === 'IN_PROGRESS' || job.applications.some((a: any) => a.status === 'STARTED')) && (
              <Button 
                title="Track Shift Progress Live"
                onPress={() => router.push(`/track-workers?jobId=${job.id}`)}
                icon={<Ionicons name="timer-outline" size={20} color="#FFF" />}
                style={styles.trackBtn}
              />
            )}
          </View>
        )}

        {/* Applicants Section */}
        {['OPEN', 'ASSIGNED'].includes(job.status) && (
           <View style={styles.sectionContainer}>
              <Text style={styles.sectionHeader}>New Applicants</Text>
              {job.applications?.filter((a: any) => a.status === 'PENDING').length === 0 ? (
                <Card style={styles.emptyCard}>
                  <Ionicons name="search-outline" size={32} color={colors.text.light} />
                  <Text style={styles.emptyText}>Searching for best staff...</Text>
                </Card>
              ) : (
                job.applications
                  .filter((a: any) => a.status === 'PENDING')
                  .map((app: any) => (
                    <Card key={app.id} style={styles.applicantCard}>
                      <TouchableOpacity 
                        style={styles.applicantInfo}
                        onPress={() => router.push(`/worker-profile?workerId=${app.workerId}&jobId=${job.id}`)}
                      >
                        <View style={styles.workerAvatar}>
                          <Text style={styles.avatarText}>{(app.worker.name || 'W').charAt(0)}</Text>
                        </View>
                        <View style={{ flex: 1 }}>
                           <Text style={styles.workerName}>{app.worker.name}</Text>
                           <Text style={styles.workerRating}>⭐ {app.worker.rating?.toFixed(1)}</Text>
                        </View>
                      </TouchableOpacity>
                      <Button 
                        title={job.currentWorkers >= job.maxWorkers ? "Full" : "Hire"}
                        onPress={async () => {
                          if (job.currentWorkers >= job.maxWorkers) {
                            Alert.alert('Job Full', 'You have already hired the maximum number of staff.');
                            return;
                          }
                          try {
                            await acceptWorker(job.id, app.worker.id);
                            Alert.alert('Success', `${app.worker.name} has been hired!`);
                            const updated = await fetchJobById(job.id);
                            setJob(updated);
                          } catch (err: any) {
                            Alert.alert('Hiring Failed', err.message || 'Limit reached');
                          }
                        }}
                        disabled={job.currentWorkers >= job.maxWorkers}
                        size="small"
                        style={styles.hireBtn}
                        textStyle={styles.hireBtnText}
                      />
                    </Card>
                  ))
              )}
           </View>
        )}

        <View style={styles.sectionContainer}>
          <Text style={styles.sectionHeader}>Event Details</Text>
          <Card>
            <View style={styles.detailItem}>
              <View style={styles.detailIcon}>
                <Ionicons name="location-outline" size={20} color={colors.primary.base} />
              </View>
              <View style={styles.detailContent}>
                <Text style={styles.detailLabel}>Location</Text>
                <Text style={styles.detailValue}>{job.location}</Text>
              </View>
            </View>
            
            <View style={styles.detailItem}>
              <View style={styles.detailIcon}>
                <Ionicons name="briefcase-outline" size={20} color={colors.primary.base} />
              </View>
              <View style={styles.detailContent}>
                <Text style={styles.detailLabel}>Staff Type</Text>
                <Text style={[styles.detailValue, { textTransform: 'capitalize' }]}>{job.requiredSkill}</Text>
              </View>
            </View>

            <View style={[styles.detailItem, { borderBottomWidth: 0, marginBottom: 0 }]}>
              <View style={styles.detailIcon}>
                <Ionicons name="information-circle-outline" size={20} color={colors.primary.base} />
              </View>
              <View style={styles.detailContent}>
                <Text style={styles.detailLabel}>Instructions</Text>
                <Text style={styles.detailValue}>{job.description || 'No special instructions'}</Text>
              </View>
            </View>
          </Card>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.neutral.background },
  loadingContainer: { flex: 1, backgroundColor: colors.neutral.background, justifyContent: 'center', alignItems: 'center' },
  redHeader: { 
    backgroundColor: colors.primary.base, 
    paddingTop: Platform.OS === 'ios' ? 60 : (StatusBar.currentHeight || 24) + 10,
    paddingBottom: 25,
    borderBottomLeftRadius: 30, 
    borderBottomRightRadius: 30,
    ...shadows.md
  },
  headerContent: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20 },
  backBtn: { width: 44, height: 44, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 22 },
  premiumHeaderTitle: { fontSize: 22, fontWeight: '900', color: '#FFF' },
  scrollContent: { paddingHorizontal: 20, paddingTop: 10, paddingBottom: 40 },
  card: { backgroundColor: '#FFF', borderRadius: radius.card, padding: 16, ...shadows.card, marginBottom: 16 },
  mainCard: { padding: 20 },
  jobTitleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 },
  jobTitle: { fontSize: 22, fontWeight: '800', color: colors.text.primary, flex: 1, marginRight: 12 },
  statusBadge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 100 },
  statusText: { fontSize: 12, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 0.5 },
  hiringProgressBox: { marginTop: 10 },
  progressLabelRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  progressLabel: { fontSize: 13, fontWeight: '700', color: colors.text.secondary },
  progressValue: { fontSize: 13, fontWeight: '800', color: colors.primary.base },
  progressBarBg: { height: 10, backgroundColor: colors.neutral.divider, borderRadius: 5, overflow: 'hidden' },
  progressBarFill: { height: '100%', backgroundColor: colors.primary.base, borderRadius: 5 },
  chatActionCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.primary.base + '0A', padding: 16, borderRadius: 20, marginBottom: 24, borderWidth: 1, borderColor: colors.primary.base + '20' },
  chatIconBox: { width: 48, height: 48, borderRadius: 24, backgroundColor: '#FFF', justifyContent: 'center', alignItems: 'center', marginRight: 16, ...shadows.card },
  chatInfo: { flex: 1 },
  chatTitle: { fontSize: 16, fontWeight: '800', color: colors.text.primary },
  chatSubtitle: { fontSize: 12, color: colors.text.light, marginTop: 2 },
  sectionContainer: { marginBottom: 24 },
  sectionHeader: { fontSize: 18, fontWeight: '800', color: colors.text.primary, marginBottom: 12, marginLeft: 4 },
  workersCard: { padding: 0, overflow: 'hidden' },
  workerItem: { flexDirection: 'row', alignItems: 'center', padding: 16, borderBottomWidth: 1, borderBottomColor: colors.neutral.divider },
  workerAvatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.neutral.divider, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  avatarText: { fontSize: 18, fontWeight: '800', color: colors.text.secondary },
  workerDetails: { flex: 1 },
  workerName: { fontSize: 16, fontWeight: '700', color: colors.text.primary },
  workerStatusRow: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
  miniDot: { width: 6, height: 6, borderRadius: 3, marginRight: 6 },
  workerStatusText: { fontSize: 12, color: colors.text.light, fontWeight: '600', textTransform: 'capitalize' },
  trackBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: colors.primary.base, padding: 16, borderRadius: 16, marginTop: 16, ...shadows.card },
  trackBtnText: { color: '#FFF', fontSize: 15, fontWeight: '800' },
  applicantCard: { flexDirection: 'row', alignItems: 'center', padding: 16 },
  applicantInfo: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  workerRating: { fontSize: 12, color: colors.text.light, fontWeight: '600', marginTop: 2 },
  hireBtn: { backgroundColor: colors.primary.base, paddingHorizontal: 20, paddingVertical: 10, borderRadius: 10, width: 'auto' },
  hireBtnText: { color: '#FFF', fontWeight: '800', fontSize: 14 },
  emptyCard: { padding: 30, alignItems: 'center', justifyContent: 'center' },
  emptyText: { fontSize: 14, color: colors.text.light, marginTop: 12, fontWeight: '600' },
  detailItem: { flexDirection: 'row', alignItems: 'flex-start', paddingBottom: 16, marginBottom: 16, borderBottomWidth: 1, borderBottomColor: colors.neutral.divider },
  detailIcon: { width: 36, height: 36, borderRadius: 10, backgroundColor: colors.primary.base + '10', justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  detailContent: { flex: 1 },
  detailLabel: { fontSize: 12, fontWeight: '700', color: colors.text.light, marginBottom: 4, textTransform: 'uppercase', letterSpacing: 0.5 },
  detailValue: { fontSize: 15, fontWeight: '600', color: colors.text.primary, lineHeight: 20 },
});
