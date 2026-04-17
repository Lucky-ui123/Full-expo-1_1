import React, { useState, useEffect, useContext } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, ScrollView, ActivityIndicator, TextInput, Alert, Modal, StatusBar, Platform } from 'react-native';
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

export default function WorkerProfileScreen() {
  const router = useRouter();
  const { workerId, jobId } = useLocalSearchParams();
  const { fetchWorkerById, fetchJobById, submitRating, activeJobs, acceptWorker } = useContext(JobContext);

  const [worker, setWorker] = useState<any>(null);
  const [job, setJob] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [ratingScore, setRatingScore] = useState(0);
  const [reviewText, setReviewText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showHireModal, setShowHireModal] = useState(false);
  const [selectedHireJobId, setSelectedHireJobId] = useState<string | null>(null);

  const existingRating = job?.ratings?.find((r: any) => r.workerId === workerId);

  useEffect(() => {
    if (existingRating) {
      setRatingScore(existingRating.score);
      setReviewText(existingRating.review || '');
    }
  }, [existingRating]);
  
  useEffect(() => {
    const loadData = async () => {
      if (!workerId) return;
      try {
        const workerData = await fetchWorkerById(workerId as string);
        setWorker(workerData);
        
        if (jobId) {
            const jobData = await fetchJobById(jobId as string);
            setJob(jobData);
        }
      } catch (err) {
        console.error('Error loading worker profile or job:', err);
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, [workerId, jobId]);

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <Stack.Screen options={{ headerShown: false }} />
        <ActivityIndicator size="large" color={colors.primary.base} />
      </View>
    );
  }

  if (!worker) {
    return (
      <View style={styles.container}>
        <Stack.Screen options={{ headerShown: false }} />
        <PremiumHeader>
          <View style={styles.headerContent}>
             <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                <Ionicons name="arrow-back" size={24} color="#FFF" />
             </TouchableOpacity>
             <Text style={styles.premiumHeaderTitle}>Worker Not Found</Text>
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
          <Text style={styles.premiumHeaderTitle}>Worker Profile</Text>
          <TouchableOpacity 
            onPress={() => {}} // Could be a share link
            style={styles.backBtn}
          >
            <Ionicons name="share-outline" size={22} color="#FFF" />
          </TouchableOpacity>
        </View>
      </PremiumHeader>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Card style={styles.profileCard}>
          <View style={styles.avatarBox}>
            <View style={styles.avatar}>
               <Text style={styles.avatarText}>{(worker.name || 'W').charAt(0)}</Text>
               <View style={styles.statusDotOverlay} />
            </View>
          </View>
          <Text style={styles.workerName}>{worker.name || 'Anonymous Worker'}</Text>
          <Text style={styles.workerPhone}>{worker.phone}</Text>
          {/* Stats Card */}
          <View style={styles.statsCard}>
            <View style={styles.statBox}>
              <Text style={styles.statValue}>{worker.rating?.toFixed(1) || '0.0'}</Text>
              <View style={styles.ratingRow}>
                <Ionicons name="star" size={10} color="#FFD700" />
                <Text style={styles.statLabel}> RATING</Text>
              </View>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statBox}>
              <Text style={styles.statValue}>{worker.totalRatings || 0}</Text>
              <Text style={styles.statLabel}>REVIEWS</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statBox}>
               <Text style={styles.statValue}>{worker.completionRate || 100}%</Text>
               <Text style={styles.statLabel}>SUCCESS</Text>
            </View>
          </View>

          <View style={styles.primaryActionRow}>
             <Button 
                title="Message"
                onPress={() => {
                    const chatId = job?.chats?.find((c: any) => c.type === 'INDIVIDUAL' && c.workerId === workerId)?.id;
                    if (chatId) {
                        router.push({
                            pathname: '/conversation',
                            params: { chatId, jobTitle: worker.name }
                        });
                    } else {
                        router.push('/(tabs)/messages');
                    }
                }}
                icon={<Ionicons name="chatbubble-ellipses" size={20} color="#FFF" />}
                style={{ flex: 1 }}
             />

             {!job && (
               <Button 
                 title="Hire Now"
                 onPress={() => setShowHireModal(true)}
                 icon={<Ionicons name="person-add" size={18} color="#FFF" />}
                 style={{ flex: 1 }}
               />
             )}
          </View>
        </Card>

        <View style={styles.sectionContainer}>
          <Text style={styles.sectionHeader}>Expertise & Skills</Text>
          <Card style={styles.skillsCard}>
            <View style={styles.skillsList}>
               {worker.skills && worker.skills.length > 0 ? (
                 worker.skills.map((skill: string, index: number) => (
                   <View key={index} style={styles.skillBadge}>
                     <Text style={styles.skillText}>{skill}</Text>
                   </View>
                 ))
               ) : (
                 <Text style={styles.emptyNote}>No expert skills listed yet.</Text>
               )}
            </View>
          </Card>
        </View>

        <View style={styles.sectionContainer}>
           <Text style={styles.sectionHeader}>About Staff</Text>
           <Card>
              <View style={styles.infoRow}>
                 <Ionicons name="calendar-outline" size={18} color={colors.primary.base} />
                 <Text style={styles.infoLabel}>Member Since</Text>
                 <Text style={styles.infoValue}>{new Date(worker.createdAt).toLocaleDateString()}</Text>
              </View>
              <View style={[styles.infoRow, { borderBottomWidth: 0, marginBottom: 0 }]}>
                 <Ionicons name="shield-checkmark-outline" size={18} color={colors.primary.base} />
                 <Text style={styles.infoLabel}>Verification</Text>
                 <Text style={[styles.infoValue, { color: colors.status.success }]}>ID Verified</Text>
              </View>
           </Card>
        </View>

        {job && (
          <View style={styles.sectionContainer}>
            <Text style={styles.sectionHeader}>Engagement Actions</Text>
            <Card>
               <View style={styles.paymentRow}>
                  <View>
                     <Text style={styles.actionLabel}>Payment Status</Text>
                     <Text style={[styles.actionValue, job.payment ? { color: colors.status.success } : { color: colors.status.error }]}>
                        {job.payment ? 'Fully Paid' : 'Payment Outstanding'}
                     </Text>
                  </View>
                  {!job.payment && (
                    <TouchableOpacity 
                      style={styles.payBtn}
                      onPress={() => router.push(`/payment?jobId=${job.id}`)}
                    >
                      <Text style={styles.payBtnText}>Pay Now</Text>
                    </TouchableOpacity>
                  )}
                  {job.payment && (
                    <View style={styles.paidCheck}>
                       <Ionicons name="checkmark-circle" size={24} color={colors.status.success} />
                    </View>
                  )}
               </View>

               {job.status === 'COMPLETED' && (
                 <View style={styles.ratingSection}>
                   <View style={styles.divider} />
                   <Text style={[styles.actionLabel, { marginTop: 10 }]}>
                      {existingRating ? 'Your Performance Review' : 'Rate Performance'}
                   </Text>
                   
                   <View style={styles.starCluster}>
                     {[1, 2, 3, 4, 5].map(star => (
                       <TouchableOpacity 
                         key={star} 
                         onPress={() => !existingRating && setRatingScore(star)}
                         disabled={!!existingRating}
                       >
                         <Ionicons 
                           name={star <= ratingScore ? "star" : "star-outline"} 
                           size={36} 
                           color={star <= ratingScore ? "#FFB800" : colors.neutral.divider} 
                         />
                       </TouchableOpacity>
                     ))}
                   </View>

                   {!existingRating ? (
                     <>
                       <TextInput
                         style={styles.reviewInput}
                         placeholder="How was the worker's performance?"
                         placeholderTextColor={colors.text.light}
                         multiline
                         value={reviewText}
                         onChangeText={setReviewText}
                       />
                       <Button 
                         title="Submit Review"
                         isLoading={isSubmitting}
                         disabled={isSubmitting || !ratingScore}
                         onPress={async () => {
                           setIsSubmitting(true);
                           try {
                             await submitRating(job.id, workerId as string, ratingScore, reviewText);
                             Alert.alert('Success', 'Rating submitted successfully!');
                             const jobData = await fetchJobById(job.id);
                             setJob(jobData);
                           } catch (err: any) {
                             Alert.alert('Error', err.message || 'Failed to submit rating');
                           } finally {
                             setIsSubmitting(false);
                           }
                         }}
                         style={{ marginTop: 16 }}
                       />
                     </>
                   ) : (
                     <View style={styles.reviewBox}>
                       <Text style={styles.reviewText}>
                         {reviewText || 'No detailed review provided.'}
                       </Text>
                     </View>
                   )}
                 </View>
               )}
            </Card>
          </View>
        )}

        <View style={{ height: 40 }} />
      </ScrollView>

      {/* Direct Hire Modal */}
      <Modal visible={showHireModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Job to Assign</Text>
              <TouchableOpacity onPress={() => setShowHireModal(false)} style={styles.closeBtn}>
                <Ionicons name="close" size={24} color={colors.text.primary} />
              </TouchableOpacity>
            </View>

            {(!activeJobs || activeJobs.length === 0) ? (
              <View style={styles.emptyJobsBox}>
                <Ionicons name="briefcase-outline" size={48} color={colors.text.light} />
                <Text style={styles.emptyJobsText}>You don't have any open jobs.</Text>
                <TouchableOpacity 
                  style={styles.postJobBtn}
                  onPress={() => { setShowHireModal(false); router.push('/post-job'); }}
                >
                  <Text style={styles.postJobBtnText}>Post a Job Requirement</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <ScrollView style={{ maxHeight: 350 }} showsVerticalScrollIndicator={false}>
                {activeJobs.map((j: any) => (
                  <TouchableOpacity 
                    key={j.id} 
                    style={[styles.jobOption, selectedHireJobId === j.id && styles.jobOptionActive]}
                    onPress={() => setSelectedHireJobId(j.id)}
                  >
                    <View style={styles.jobOptionInfo}>
                       <Text style={[styles.jobOptionTitle, selectedHireJobId === j.id && { color: colors.primary.base }]}>{j.title}</Text>
                       <Text style={styles.jobOptionLoc}>{j.location} • ₹{j.price}/hr</Text>
                    </View>
                    {selectedHireJobId === j.id && (
                       <Ionicons name="checkmark-circle" size={24} color={colors.primary.base} />
                    )}
                  </TouchableOpacity>
                ))}
              </ScrollView>
            )}

            <Button 
              title="Confirm Appointment"
              isLoading={isSubmitting}
              disabled={!selectedHireJobId || isSubmitting}
              onPress={async () => {
                if (!selectedHireJobId || !workerId) return;
                setIsSubmitting(true);
                try {
                  await acceptWorker(selectedHireJobId, workerId as string);
                  Alert.alert('Success', 'Staff hired successfully!');
                  setShowHireModal(false);
                  router.replace({ pathname: '/booking-details', params: { jobId: selectedHireJobId } });
                } catch (err: any) {
                  Alert.alert('Error', err.message || 'Failed to hire staff');
                } finally {
                  setIsSubmitting(false);
                }
              }}
              style={{ marginTop: 12 }}
            />
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.neutral.background },
  loadingContainer: { flex: 1, backgroundColor: colors.neutral.background, justifyContent: 'center', alignItems: 'center' },
  headerContent: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20 },
  backBtn: { width: 44, height: 44, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 22 },
  premiumHeaderTitle: { fontSize: 22, fontWeight: '900', color: '#FFF' },
  scrollContent: { paddingHorizontal: 20, paddingTop: 10, paddingBottom: 40 },
  card: { backgroundColor: '#FFF', borderRadius: radius.card, padding: 16, ...shadows.card, marginBottom: 16 },
  profileCard: { padding: 30, alignItems: 'center', marginTop: 10 },
  avatarBox: { marginBottom: 16 },
  avatar: { width: 100, height: 100, borderRadius: 50, backgroundColor: colors.primary.base, justifyContent: 'center', alignItems: 'center', position: 'relative', borderWidth: 4, borderColor: '#FFF', ...shadows.card },
  avatarText: { color: '#FFF', fontSize: 40, fontWeight: '800' },
  statusDotOverlay: { position: 'absolute', bottom: 5, right: 5, width: 20, height: 20, borderRadius: 10, backgroundColor: colors.status.success, borderWidth: 3, borderColor: '#FFF' },
  workerName: { fontSize: 24, fontWeight: '800', color: colors.text.primary, marginBottom: 4 },
  workerPhone: { fontSize: 16, color: colors.text.light, marginBottom: 16 },
  statsCard: { 
    flexDirection: 'row', 
    justifyContent: 'space-around',
    alignItems: 'center',
    width: '100%',
    paddingVertical: 18, 
    paddingHorizontal: 12,
    backgroundColor: colors.neutral.background,
    borderRadius: radius.card,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: colors.neutral.divider
  },
  statBox: { flex: 1, alignItems: 'center' },
  statValue: { fontSize: 20, fontWeight: '900', color: colors.text.primary, marginBottom: 4 },
  statLabel: { fontSize: 9, fontWeight: '800', color: colors.text.light, letterSpacing: 1 },
  statDivider: { width: 1, height: 30, backgroundColor: colors.neutral.divider },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  primaryActionRow: { flexDirection: 'row', gap: 12, width: '100%' },
  primaryBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: colors.primary.base, padding: 16, borderRadius: 16, ...shadows.card },
  primaryBtnText: { color: '#FFF', fontSize: 15, fontWeight: '800' },
  sectionContainer: { marginBottom: 24 },
  sectionHeader: { fontSize: 18, fontWeight: '800', color: colors.text.primary, marginBottom: 12, marginLeft: 4 },
  skillsCard: { padding: 16 },
  skillsList: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  skillBadge: { backgroundColor: colors.primary.base + '0A', borderWidth: 1, borderColor: colors.primary.base + '20', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 12 },
  skillText: { fontSize: 14, fontWeight: '700', color: colors.primary.base },
  emptyNote: { fontSize: 14, color: colors.text.light, fontStyle: 'italic' },
  infoRow: { flexDirection: 'row', alignItems: 'center', paddingBottom: 16, marginBottom: 16, borderBottomWidth: 1, borderBottomColor: colors.neutral.divider },
  infoLabel: { fontSize: 14, fontWeight: '600', color: colors.text.light, flex: 1, marginLeft: 12 },
  infoValue: { fontSize: 14, fontWeight: '800', color: colors.text.primary },
  paymentRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  actionLabel: { fontSize: 12, fontWeight: '700', color: colors.text.light, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 4 },
  actionValue: { fontSize: 18, fontWeight: '800' },
  payBtn: { backgroundColor: colors.primary.base, paddingHorizontal: 20, paddingVertical: 10, borderRadius: 12 },
  payBtnText: { color: '#FFF', fontWeight: '800', fontSize: 14 },
  paidCheck: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.status.success + '10', justifyContent: 'center', alignItems: 'center' },
  ratingSection: { marginTop: 10 },
  divider: { height: 1, backgroundColor: colors.neutral.divider, marginBottom: 16 },
  starCluster: { flexDirection: 'row', gap: 12, marginVertical: 20, justifyContent: 'center' },
  reviewInput: { backgroundColor: colors.neutral.background, borderWidth: 1, borderColor: colors.neutral.divider, borderRadius: 16, padding: 16, fontSize: 15, color: colors.text.primary, minHeight: 100, textAlignVertical: 'top' },
  submitReviewBtn: { backgroundColor: colors.primary.base, padding: 18, borderRadius: 16, alignItems: 'center', marginTop: 16, ...shadows.card },
  submitReviewBtnText: { color: '#FFF', fontSize: 16, fontWeight: '800' },
  reviewBox: { backgroundColor: colors.neutral.background, padding: 20, borderRadius: 16, borderLeftWidth: 4, borderLeftColor: colors.primary.base },
  reviewText: { fontSize: 15, color: colors.text.secondary, fontStyle: 'italic', lineHeight: 22 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: '#FFF', borderTopLeftRadius: 30, borderTopRightRadius: 30, padding: 24, paddingBottom: Platform.OS === 'ios' ? 40 : 24 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  modalTitle: { fontSize: 20, fontWeight: '800', color: colors.text.primary },
  closeBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.neutral.background, justifyContent: 'center', alignItems: 'center' },
  jobOption: { flexDirection: 'row', alignItems: 'center', padding: 20, borderRadius: 20, borderWidth: 1, borderColor: colors.neutral.divider, marginBottom: 12 },
  jobOptionActive: { borderColor: colors.primary.base, backgroundColor: colors.primary.base + '05' },
  jobOptionInfo: { flex: 1 },
  jobOptionTitle: { fontSize: 16, fontWeight: '800', color: colors.text.primary },
  jobOptionLoc: { fontSize: 12, color: colors.text.light, marginTop: 4 },
  confirmHireBtn: { backgroundColor: colors.primary.base, padding: 18, borderRadius: 16, alignItems: 'center', marginTop: 12, ...shadows.card },
  confirmHireBtnText: { color: '#FFF', fontSize: 16, fontWeight: '800' },
  emptyJobsBox: { padding: 40, alignItems: 'center', justifyContent: 'center' },
  emptyJobsText: { fontSize: 16, color: colors.text.light, marginVertical: 20, textAlign: 'center', fontWeight: '600' },
  postJobBtn: { backgroundColor: colors.primary.base, paddingHorizontal: 24, paddingVertical: 14, borderRadius: 12 },
  postJobBtnText: { color: '#FFF', fontWeight: '800' },
});
