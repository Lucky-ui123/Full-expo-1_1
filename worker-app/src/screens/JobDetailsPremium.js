import React, { useContext, useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, SafeAreaView, TouchableOpacity, Platform, StatusBar, ActivityIndicator, Alert } from 'react-native';
import { JobContext } from '../context/JobContext';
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

export default function JobDetailsPremium({ route, navigation }) {
  const { jobId } = route.params;
  const { assignedJobs, jobHistory, availableJobs, appliedJobs, applyToJob, startJob, completeJob } = useContext(JobContext);
  
  const [isLoading, setIsLoading] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());

  // Find job in active jobs, history, or marketplace
  const job = assignedJobs.find(j => j.id === jobId) || 
              jobHistory.find(j => j.id === jobId) ||
              availableJobs.find(j => j.id === jobId) ||
              appliedJobs.find(j => j.id === jobId);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const calculateDuration = (startTime) => {
    if (!startTime) return "00:00:00";
    const start = new Date(startTime).getTime();
    const diff = currentTime.getTime() - start;
    if (diff < 0) return "00:00:00";
    
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((diff % (1000 * 60)) / 1000);
    
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  const handleStart = async () => {
    setIsLoading(true);
    try {
      await startJob(jobId);
      Alert.alert("Clocked In", "Your shift has officially started.");
    } catch (err) {
      Alert.alert("Error", "Failed to start shift. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleApply = async () => {
    setIsLoading(true);
    try {
      await applyToJob(jobId);
      Alert.alert("Application Sent", "You've successfully applied for this job.");
      navigation.goBack();
    } catch (err) {
      Alert.alert("Error", "Failed to apply for the job.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleComplete = async () => {
    Alert.alert(
      "End Shift",
      "Are you sure you want to end your shift and submit hours?",
      [
        { text: "Cancel", style: "cancel" },
        { 
          text: "End Shift", 
          style: "destructive",
          onPress: async () => {
            setIsLoading(true);
            try {
              await completeJob(0, jobId); 
              navigation.goBack();
            } catch (err) {
              Alert.alert("Error", "Failed to end shift.");
            } finally {
              setIsLoading(false);
            }
          }
        }
      ]
    );
  };

  if (!job) {
    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="large" color={colors.primary.base} />
      </View>
    );
  }

  const isStarted = job.status === 'STARTED';
  const isCompleted = job.status === 'COMPLETED';
  const isMarketplace = job.status === 'new' || job.status === 'OPEN';

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      <PremiumHeader 
        title={job.role} 
        subtitle="Assignment details"
        showBackButton={true}
      />

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        
        {/* SHIFT STATUS CARD */}
        <Card style={[styles.statusCard, isStarted && styles.activeStatusCard]}>
          <View style={styles.statusHeader}>
            <View style={[styles.statusIndicator, { backgroundColor: isStarted ? colors.status.success : colors.text.light }]} />
            <Text style={styles.statusLabel}>
              {isCompleted ? 'Shift Completed' : isStarted ? 'Currently on Shift' : 'Confirmed Assignment'}
            </Text>
          </View>
          
          <View style={styles.timerRow}>
            <View style={styles.timerBlock}>
               <Text style={styles.timerTitle}>Duration</Text>
               <Text style={[styles.timerValue, isStarted && styles.activeTimerText]}>
                  {isCompleted ? (job.actualHours || '--') : isStarted ? calculateDuration(job.startTime) : '00:00:00'}
               </Text>
            </View>
            <View style={styles.dividerVertical} />
            <View style={styles.timerBlock}>
               <Text style={styles.timerTitle}>Estimated Pay</Text>
               <Text style={styles.timerValue}>₹{job.pay}</Text>
            </View>
          </View>
        </Card>

        {/* DETAILS SECTION */}
        <View style={styles.sectionHeader}>
           <Ionicons name="time" size={18} color={colors.primary.base} />
           <Text style={styles.sectionTitle}>Shift Details</Text>
        </View>

        <Card style={styles.infoDetailsCard}>
           <View style={styles.infoRow}>
              <View style={styles.infoIconBox}>
                 <Ionicons name="calendar-outline" size={20} color={colors.primary.base} />
              </View>
              <View style={styles.infoTextContainer}>
                 <Text style={styles.infoLabel}>Date</Text>
                 <Text style={styles.infoText}>{job.date || 'Today'}</Text>
              </View>
           </View>

           <View style={styles.infoRow}>
              <View style={styles.infoIconBox}>
                 <Ionicons name="time-outline" size={20} color={colors.primary.base} />
              </View>
              <View style={styles.infoTextContainer}>
                 <Text style={styles.infoLabel}>Time</Text>
                 <Text style={styles.infoText}>{job.time || 'Flexible'}</Text>
              </View>
           </View>

           <View style={styles.infoRow}>
              <View style={styles.infoIconBox}>
                 <Ionicons name="location-outline" size={20} color={colors.primary.base} />
              </View>
              <View style={styles.infoTextContainer}>
                 <Text style={styles.infoLabel}>Venue</Text>
                 <Text style={styles.infoText}>{job.location || 'N/A'}</Text>
              </View>
           </View>
        </Card>

        {/* EMPLOYER SECTION */}
        <View style={styles.sectionHeader}>
           <Ionicons name="business" size={18} color={colors.primary.base} />
           <Text style={styles.sectionTitle}>Organizer</Text>
        </View>
        <Card style={styles.employerCard}>
           <View style={styles.employerInfo}>
              <View style={styles.employerAvatar}>
                 <Text style={styles.avatarText}>{(job.customer || 'C').charAt(0)}</Text>
              </View>
              <View style={{ flex: 1 }}>
                 <Text style={styles.employerName}>{job.customer}</Text>
                 <Text style={styles.employerSubtitle}>Event Host</Text>
              </View>
              <TouchableOpacity style={styles.chatBtn}>
                 <Ionicons name="chatbubble-ellipses" size={22} color={colors.primary.base} />
              </TouchableOpacity>
           </View>
        </Card>

        {/* INSTRUCTIONS */}
        <View style={styles.sectionHeader}>
           <Ionicons name="document-text" size={18} color={colors.primary.base} />
           <Text style={styles.sectionTitle}>Instructions</Text>
        </View>
        <Card style={styles.instructionsCard}>
           <Text style={styles.instructionsText}>{job.instructions || 'Contact organizer upon arrival at the venue location.'}</Text>
        </Card>

        <View style={{ height: 120 }} />
      </ScrollView>

      {/* STICKY BOTTOM BAR */}
      {!isCompleted && (
        <View style={styles.bottomBar}>
          <View style={styles.safeBottom}>
            {isMarketplace ? (
              <Button 
                title="Apply for Job"
                onPress={handleApply}
                isLoading={isLoading}
                icon={<Ionicons name="send" size={20} color="#FFF" />}
                variant="primary"
              />
            ) : isStarted ? (
              <Button 
                title="End Shift"
                onPress={handleComplete}
                isLoading={isLoading}
                icon={<Ionicons name="stop-circle" size={20} color="#FFF" />}
                variant="primary"
              />
            ) : (
              <Button 
                title="Clock In"
                onPress={handleStart}
                isLoading={isLoading}
                icon={<Ionicons name="play-circle" size={20} color="#FFF" />}
                style={{ backgroundColor: colors.status.success }}
              />
            )}
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.neutral.background },
  loaderContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  scroll: { padding: 24, paddingTop: 0 },
  card: { backgroundColor: '#FFF', borderRadius: radius.card, padding: 20, ...shadows.card, marginBottom: 24 },
  statusCard: { marginTop: -20, padding: 20 },
  activeStatusCard: { borderWidth: 2, borderColor: colors.status.success + '30' },
  statusHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 20 },
  statusIndicator: { width: 8, height: 8, borderRadius: 4 },
  statusLabel: { fontSize: 11, fontWeight: '900', color: colors.text.secondary, letterSpacing: 1 },
  timerRow: { flexDirection: 'row', alignItems: 'center' },
  timerBlock: { flex: 1, alignItems: 'center' },
  timerTitle: { fontSize: 9, fontWeight: '800', color: colors.text.light, letterSpacing: 1.5, marginBottom: 8 },
  timerValue: { fontSize: 24, fontWeight: '900', color: colors.text.primary },
  activeTimerText: { color: colors.status.success },
  dividerVertical: { width: 1, height: 40, backgroundColor: colors.neutral.divider },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 16, marginLeft: 4 },
  sectionTitle: { fontSize: 16, fontWeight: '800', color: colors.text.primary },
  infoDetailsCard: { paddingVertical: 10 },
  infoRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14 },
  infoIconBox: { width: 44, height: 44, borderRadius: 12, backgroundColor: colors.primary.base + '08', justifyContent: 'center', alignItems: 'center', marginRight: 16 },
  infoTextContainer: { flex: 1 },
  infoLabel: { fontSize: 10, color: colors.text.light, fontWeight: '800', marginBottom: 2 },
  infoText: { fontSize: 15, color: colors.text.primary, fontWeight: '800' },
  employerCard: { padding: 16 },
  employerInfo: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  employerAvatar: { width: 48, height: 48, borderRadius: 24, backgroundColor: colors.neutral.divider, justifyContent: 'center', alignItems: 'center' },
  avatarText: { fontSize: 20, fontWeight: '800', color: colors.text.secondary },
  employerName: { fontSize: 17, fontWeight: '800', color: colors.text.primary },
  employerSubtitle: { fontSize: 12, color: colors.text.light, fontWeight: '700' },
  chatBtn: { width: 44, height: 44, borderRadius: 12, backgroundColor: colors.primary.base + '08', justifyContent: 'center', alignItems: 'center' },
  instructionsCard: { padding: 20 },
  instructionsText: { fontSize: 14, color: colors.text.secondary, lineHeight: 22, fontWeight: '500' },
  bottomBar: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: '#FFF', paddingHorizontal: 24, paddingTop: 16, paddingBottom: Platform.OS === 'ios' ? 40 : 24, ...shadows.lg, borderTopWidth: 1, borderTopColor: colors.neutral.divider },
  safeBottom: { flex: 1 },
  startBtn: { backgroundColor: colors.status.success, height: 58, borderRadius: 20, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 10, ...shadows.md },
  endBtn: { backgroundColor: colors.primary.base, height: 58, borderRadius: 20, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 10, ...shadows.md },
  btnLoading: { backgroundColor: colors.neutral.divider, height: 58, borderRadius: 20, justifyContent: 'center', alignItems: 'center' },
  btnText: { color: '#FFF', fontSize: 17, fontWeight: '900', letterSpacing: 1.5 }
});
