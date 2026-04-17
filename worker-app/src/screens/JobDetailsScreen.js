import React, { useContext, useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, Platform, StatusBar, ActivityIndicator, ScrollView } from 'react-native';
import { JobContext } from '../context/JobContext';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../design-system/colors';
import { radius } from '../../design-system/radius';
import { shadows } from '../../design-system/shadows';
import { PremiumHeader } from '../components/PremiumHeader';
import { MapPin, User, FileText, Users, MessageSquare, Clock as ClockIcon, Play, CheckCircle } from 'lucide-react-native';

const Card = ({ children, style }) => (
  <View style={[styles.card, style]}>{children}</View>
);

export default function JobDetailsScreen({ route, navigation }) {
  const { jobId } = route.params;
  const { assignedJobs, appliedJobs, jobHistory, activeJob, completeJob, startJob } = useContext(JobContext);
  const [isActing, setIsActing] = useState(false);

  // Look in assignedJobs first, then appliedJobs (ACCEPTED/STARTED), then jobHistory (COMPLETED), then activeJob
  const job = assignedJobs.find(j => j.id === jobId)
    || appliedJobs?.find(j => j.id === jobId && ['ACCEPTED', 'STARTED'].includes(j.status))
    || jobHistory?.find(j => j.id === jobId)
    || activeJob;

  // Derive jobState from the ACTUAL backend status so polling keeps it correct
  const backendStatus = job?.status;
  const [jobState, setJobState] = useState(backendStatus === 'STARTED' ? 'started' : 'accepted');
  const [activeSeconds, setActiveSeconds] = useState(0);

  // Sync local jobState whenever backend data changes (e.g. polling refresh)
  useEffect(() => {
    if (backendStatus === 'STARTED' && jobState !== 'started') {
      setJobState('started');
    }
    if (backendStatus === 'ACCEPTED' && jobState === 'started') {
      // Edge case: backend rolled back somehow
      setJobState('accepted');
    }
  }, [backendStatus]);

  // Seed timer from backend startTime
  useEffect(() => {
    if (job?.startTime && backendStatus === 'STARTED') {
      const start = new Date(job.startTime).getTime();
      const now = new Date().getTime();
      setActiveSeconds(Math.floor((now - start) / 1000));
    }
  }, [job?.startTime]);

  // Live timer
  useEffect(() => {
    let interval;
    if (jobState === 'started') {
      interval = setInterval(() => {
        setActiveSeconds(prev => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [jobState]);

  const formatTimer = (totalSeconds) => {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  if (!job) {
    return (
      <View style={styles.container}>
        <Text style={{color: '#000', alignSelf: 'center', marginTop: 100}}>Job Not Found or Not Assigned</Text>
      </View>
    );
  }

  //  COMPLETED STATE
  if (backendStatus === 'COMPLETED') {
    const isPaid = job.paymentStatus === 'COMPLETED';
    const hasRating = job.ratingScore != null;

    return (
      <View style={styles.container}>
        <StatusBar barStyle="light-content" />
        <PremiumHeader 
          title="Job Summary" 
          subtitle="Shift completed"
          showBackButton={true}
          onBackPress={() => navigation.navigate('Jobs')}
        />

        <ScrollView contentContainerStyle={styles.completedContainer} showsVerticalScrollIndicator={false}>
          <View style={styles.completedIconContainer}>
            <View style={styles.completedIcon}>
               <Ionicons name="checkmark-circle" size={80} color={colors.status.success} />
            </View>
            <Text style={styles.completedTitle}>Success!</Text>
            <Text style={styles.completedSub}>
              You've completed the <Text style={{fontWeight:'800', color: colors.text.primary}}>{job.role}</Text> assignment.
            </Text>
          </View>

          <Card style={styles.summaryCard}>
            <Text style={styles.cardHeader}>Payment Details</Text>
            <View style={styles.completedRow}>
              <Text style={styles.completedLabel}>Total Earnings</Text>
              <Text style={[styles.completedValue, {color: colors.status.success, fontSize: 20}]}>{job.pay}</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.completedRow}>
              <Text style={styles.completedLabel}>Status</Text>
              <View style={[styles.statusBadge, { backgroundColor: isPaid ? 'rgba(34,197,94,0.1)' : 'rgba(255,152,0,0.1)' }]}>
                <Text style={[styles.statusText, { color: isPaid ? colors.status.success : '#F57C00' }]}>
                  {isPaid ? 'PAID' : 'PENDING'}
                </Text>
              </View>
            </View>
          </Card>
          
          <Card style={styles.summaryCard}>
            <Text style={styles.cardHeader}>Job Information</Text>
            <View style={styles.completedRow}>
              <Text style={styles.completedLabel}>Location</Text>
              <Text style={styles.completedValue}>{job.location || 'N/A'}</Text>
            </View>
            <View style={styles.completedRow}>
              <Text style={styles.completedLabel}>Total Duration</Text>
              <Text style={styles.completedValue}>{formatTimer(job.secondsWorked || 0)}</Text>
            </View>
          </Card>

          <Card style={styles.summaryCard}>
            <Text style={styles.cardHeader}>Customer Review</Text>
            {hasRating ? (
              <View>
                <View style={{ flexDirection: 'row', gap: 4, marginBottom: 12 }}>
                   {[1, 2, 3, 4, 5].map((star) => (
                     <Ionicons
                       key={star}
                       name={star <= job.ratingScore ? "star" : "star-outline"}
                       size={24}
                       color={star <= job.ratingScore ? "#FFB800" : colors.neutral.divider}
                     />
                   ))}
                </View>
                {job.ratingReview ? (
                  <View style={styles.reviewBox}>
                    <Text style={styles.reviewText}>"{job.ratingReview}"</Text>
                  </View>
                ) : null}
              </View>
            ) : (
              <View style={styles.noRatingRow}>
                 <Ionicons name="time-outline" size={20} color={colors.text.light} />
                 <Text style={styles.noRatingText}>Awaiting customer review...</Text>
              </View>
            )}
          </Card>

          <TouchableOpacity
            style={styles.doneBtn}
            onPress={() => navigation.navigate('Jobs')}
          >
            <Text style={styles.doneBtnText}>Back to Dashboard</Text>
            <Ionicons name="arrow-forward" size={20} color="#FFF" />
          </TouchableOpacity>
        </ScrollView>
      </View>
    );
  }

  //  ACTIVE STATE (ACCEPTED / STARTED) 
  const handleAction = async () => {
    if (isActing) return;
    setIsActing(true);
    try {
      if (jobState === 'accepted') {
        await startJob(job.id);
        setJobState('started');
        setActiveSeconds(0);
      } else {
        await completeJob(activeSeconds, job.id);
        // Do not navigate away: The component will automatically switch to the "COMPLETED"
        // state view above and dynamically sync/poll the exact payment & rating status.
      }
    } catch (err) {
      console.error('Action failed', err);
    } finally {
      setIsActing(false);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <PremiumHeader 
        title="Job Details" 
        subtitle="Active assignment"
        showBackButton={true}
        onBack={() => navigation.navigate('Jobs')}
      />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.card}>
          <Text style={styles.role}>{job.role}</Text>
          <Text style={styles.price}>{job.pay}</Text>
          
          {job.currentWorkers != null && job.maxWorkers != null && (
            <View style={styles.progressSection}>
               <View style={styles.progressInfo}>
                  <Text style={styles.progressLabel}>Team Progress</Text>
                  <Text style={styles.progressValue}>{job.currentWorkers} / {job.maxWorkers} Hired</Text>
               </View>
               <View style={styles.progressBg}>
                  <View style={[styles.progressFill, { width: `${Math.min((job.currentWorkers / job.maxWorkers) * 100, 100)}%` }]} />
               </View>
            </View>
          )}

          <View style={styles.divider} />
          
          <View style={styles.detailRow}>
            <MapPin size={24} color={colors.primary.base} />
            <View style={{flex: 1}}>
              <Text style={styles.detailLabel}>Location</Text>
              <Text style={styles.detailValue}>{job.location || 'N/A'}</Text>
            </View>
          </View>
          
          <View style={styles.detailRow}>
            <User size={24} color={colors.primary.base} />
            <View style={{flex: 1}}>
              <Text style={styles.detailLabel}>Customer Name</Text>
              <Text style={styles.detailValue}>{job.customer || 'Loading...'}</Text>
            </View>
          </View>

          <View style={styles.detailRow}>
            <FileText size={24} color={colors.primary.base} />
            <View style={{flex: 1}}>
              <Text style={styles.detailLabel}>Instructions</Text>
              <Text style={styles.detailValue}>{job.instructions || 'No specific instructions provided.'}</Text>
            </View>
          </View>
        </View>

        {/* Communication Hub */}
        <View style={styles.commHub}>
          <Text style={styles.sectionTitle}>Communication Hub</Text>
          <View style={styles.commRow}>
            <TouchableOpacity 
              style={[styles.commBtn, styles.groupBtn]} 
              onPress={() => navigation.navigate('Chat', { 
                chatId: job.groupChatId ?? job.id, 
                jobTitle: `${job.role}  Team Chat`
              })}
            >
              <Users size={20} color="#FFF" />
              <Text style={styles.commBtnText}>Team Chat</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[styles.commBtn, styles.privateBtn]} 
              onPress={() => navigation.navigate('Chat', { 
                chatId: job.individualChatId ?? job.id, 
                jobTitle: `${job.role}  Message`
              })}
            >
              <MessageSquare size={20} color={colors.primary.base} />
              <Text style={[styles.commBtnText, { color: colors.primary.base }]}>Message</Text>
            </TouchableOpacity>
          </View>
        </View>

        {jobState === 'started' && (
          <View style={styles.timerContainer}>
            <ClockIcon size={28} color={colors.primary.base} style={{marginBottom: 8}} />
            <Text style={styles.timerLabel}>Job Active Duration</Text>
            <Text style={styles.timerText}>{formatTimer(activeSeconds)}</Text>
          </View>
        )}

        <TouchableOpacity 
          style={[styles.actionBtn, jobState === 'started' ? styles.btnEnd : styles.btnStart, isActing && {opacity: 0.7}]} 
          onPress={handleAction}
          disabled={isActing}
        >
          {isActing
            ? <ActivityIndicator color="#FFF" />
            : jobState === 'accepted'
              ? <Play size={24} color="#FFF" />
              : <CheckCircle size={24} color="#FFF" />
          }
          <Text style={styles.btnText}>
            {isActing ? 'Please wait...' : jobState === 'accepted' ? 'Start Job' : 'End Job'}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.neutral.background },
  scrollContent: { padding: 24, paddingTop: 16 },
  card: { backgroundColor: '#FFF', borderRadius: radius.card, padding: 20, ...shadows.card, marginBottom: 16 },
  mainInfoCard: { paddingBottom: 24 },
  jobHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 },
  jobRoleText: { fontSize: 24, fontWeight: '900', color: colors.text.primary, letterSpacing: -0.5 },
  jobPriceText: { fontSize: 28, fontWeight: '900', color: colors.status.success, marginTop: 4 },
  statusBadgeLarge: { backgroundColor: 'rgba(255,193,7,0.1)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 100 },
  statusTextLarge: { fontSize: 11, fontWeight: '800', color: '#B47E00', letterSpacing: 0.5 },
  progressSection: { marginBottom: 20, backgroundColor: colors.neutral.background, padding: 16, borderRadius: 16, borderWidth: 1, borderColor: colors.neutral.divider },
  progressInfo: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  progressLabel: { fontSize: 13, color: colors.text.secondary, fontWeight: '700' },
  progressValue: { fontSize: 13, color: colors.primary.base, fontWeight: '900' },
  progressBg: { height: 8, backgroundColor: '#E0E0E0', borderRadius: 4, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: colors.primary.base },
  divider: { height: 1, backgroundColor: colors.neutral.divider, marginVertical: 20 },
  detailRow: { flexDirection: 'row', gap: 16, marginBottom: 24 },
  detailIcon: { width: 44, height: 44, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  detailLabel: { fontSize: 12, color: colors.text.light, fontWeight: '700', letterSpacing: 0.5, marginBottom: 4 },
  detailValue: { fontSize: 15, color: colors.text.primary, fontWeight: '600', lineHeight: 22 },
  sectionTitle: { fontSize: 16, fontWeight: '800', color: colors.text.primary, marginBottom: 12, marginLeft: 4 },
  commRow: { flexDirection: 'row', gap: 12, marginBottom: 24 },
  commBtn: { flex: 1, height: 56, borderRadius: 16, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 10, ...shadows.sm },
  groupBtn: { backgroundColor: colors.primary.base },
  privateBtn: { backgroundColor: '#FFF', borderWidth: 1, borderColor: colors.neutral.divider },
  commBtnText: { color: '#FFF', fontWeight: '800', fontSize: 15 },
  timerCard: { backgroundColor: '#FFEEF0', borderRadius: 24, padding: 24, alignItems: 'center', marginBottom: 24, borderWidth: 1, borderColor: 'rgba(255,75,75,0.2)' },
  timerCircle: { width: 64, height: 64, borderRadius: 32, backgroundColor: '#FFF', justifyContent: 'center', alignItems: 'center', marginBottom: 16, ...shadows.sm },
  timerLabel: { fontSize: 12, color: colors.primary.base, fontWeight: '800', letterSpacing: 1, marginBottom: 6 },
  timerText: { fontSize: 44, fontWeight: '900', color: colors.text.primary, tabularNums: true },
  actionBtn: { height: 64, borderRadius: 20, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 12, ...shadows.md, marginBottom: 40 },
  btnStart: { backgroundColor: colors.primary.base },
  btnEnd: { backgroundColor: colors.status.success },
  btnText: { color: '#FFFFFF', fontSize: 18, fontWeight: '800' },
  // Completed state
  completedContainer: { paddingHorizontal: 20, paddingBottom: 40 },
  completedIconContainer: { alignItems: 'center', marginVertical: 30 },
  completedIcon: { width: 140, height: 140, borderRadius: 70, backgroundColor: 'rgba(34,197,94,0.08)', justifyContent: 'center', alignItems: 'center', marginBottom: 20, borderWidth: 1, borderColor: 'rgba(34,197,94,0.2)' },
  completedTitle: { fontSize: 32, fontWeight: '900', color: colors.text.primary, marginBottom: 8 },
  completedSub: { fontSize: 15, color: colors.text.secondary, textAlign: 'center', lineHeight: 22 },
  cardHeader: { fontSize: 14, fontWeight: '800', color: colors.text.primary, marginBottom: 16, letterSpacing: 0.5 },
  completedRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  completedLabel: { fontSize: 14, color: colors.text.light, fontWeight: '600' },
  completedValue: { fontSize: 15, color: colors.text.primary, fontWeight: '800' },
  statusBadge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 },
  statusText: { fontSize: 11, fontWeight: '900', letterSpacing: 1 },
  reviewBox: { backgroundColor: colors.neutral.background, padding: 16, borderRadius: 16, borderLeftWidth: 4, borderLeftColor: colors.primary.base },
  reviewText: { fontSize: 15, color: colors.text.primary, fontStyle: 'italic', lineHeight: 22 },
  noRatingRow: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: colors.neutral.background, padding: 12, borderRadius: 12 },
  noRatingText: { fontSize: 13, color: colors.text.light, fontStyle: 'italic' },
  doneBtn: { flexDirection: 'row', width: '100%', height: 64, backgroundColor: colors.primary.base, borderRadius: 20, justifyContent: 'center', alignItems: 'center', gap: 12, ...shadows.md, marginTop: 10 },
  doneBtnText: { color: '#FFF', fontSize: 18, fontWeight: '800' },
});
