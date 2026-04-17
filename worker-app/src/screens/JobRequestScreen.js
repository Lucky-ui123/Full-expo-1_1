import React, { useContext, useEffect, useState, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, Platform, StatusBar, Animated, Easing, Dimensions } from 'react-native';
import { JobContext } from '../context/JobContext';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../design-system/colors';
import { radius } from '../../design-system/radius';
import { shadows } from '../../design-system/shadows';

const { width } = Dimensions.get('window');

export default function JobRequestScreen({ route, navigation }) {
  const { jobId } = route.params;
  const { availableJobs, applyToJob, rejectJob } = useContext(JobContext);
  const [timeLeft, setTimeLeft] = useState(30);

  // Animations
  const pulseAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(400)).current; 
  const fadeAnim = useRef(new Animated.Value(0)).current;

  const job = availableJobs.find(j => j.id === jobId);

  useEffect(() => {
    if (!job) {
      navigation.goBack();
      return;
    }

    // Radar Pulse Animation
    Animated.loop(
      Animated.timing(pulseAnim, {
        toValue: 1,
        duration: 2000,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      })
    ).start();

    // Fade and Slide Up Animation
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 400, useNativeDriver: true }),
      Animated.spring(slideAnim, { toValue: 0, tension: 40, friction: 8, useNativeDriver: true })
    ]).start();

    // Timer Logic
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          rejectJob(jobId);
          navigation.goBack();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [job]);

  if (!job) return null;

  const handleAccept = async () => {
    try {
      await applyToJob(jobId);
      navigation.goBack();
    } catch (err) {
      console.error(err);
    }
  };

  const handleReject = () => {
    rejectJob(jobId);
    navigation.goBack();
  };

  const urgencyColor = timeLeft <= 10 ? colors.status.error : colors.status.success;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <Animated.View style={[styles.content, { opacity: fadeAnim }]}>
        
        {/* TIMER SECTION */}
        <View style={styles.timerSection}>
          <TouchableOpacity style={styles.closeBtn} onPress={handleReject}>
             <Ionicons name="close" size={24} color={colors.text.light} />
          </TouchableOpacity>
          
          <View style={styles.radarBox}>
            <Animated.View style={[
              styles.radarPulse,
              {
                borderColor: urgencyColor,
                transform: [{ scale: pulseAnim.interpolate({ inputRange: [0, 1], outputRange: [1, 2.5] }) }],
                opacity: pulseAnim.interpolate({ inputRange: [0, 1], outputRange: [0.6, 0] })
              }
            ]} />
            <View style={[styles.timerCircle, { borderColor: urgencyColor + '20' }]}>
               <Text style={[styles.timerValue, { color: urgencyColor }]}>{timeLeft}</Text>
               <Text style={[styles.timerLabel, { color: urgencyColor }]}>SEC</Text>
            </View>
          </View>

          <View style={styles.requestInfo}>
             <Text style={styles.requestTitle}>NEW OPPORTUNITY</Text>
             <Text style={styles.requestSubtitle}>Incoming request for {job.role}</Text>
          </View>
        </View>

        {/* DETAILS CARD */}
        <Animated.View style={[styles.card, { transform: [{ translateY: slideAnim }] }]}>
          <View style={styles.cardHeader}>
             <View style={{ flex: 1 }}>
                <Text style={styles.roleText}>{job.role}</Text>
                <View style={styles.locationRow}>
                   <Ionicons name="location" size={14} color={colors.primary.base} />
                   <Text style={styles.locationText}>{job.location}</Text>
                </View>
             </View>
             <View style={styles.payBox}>
                <Text style={styles.paySymbol}>₹</Text>
                <Text style={styles.payAmount}>{job.pay}</Text>
             </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.detailGrid}>
             <View style={styles.gridItem}>
                <View style={styles.iconBox}>
                   <Ionicons name="time-outline" size={20} color={colors.primary.base} />
                </View>
                <View>
                   <Text style={styles.gridLabel}>DURATION</Text>
                   <Text style={styles.gridValue}>{job.time || '4-6 Hours'}</Text>
                </View>
             </View>
             <View style={styles.gridItem}>
                <View style={styles.iconBox}>
                   <Ionicons name="calendar-outline" size={20} color={colors.primary.base} />
                </View>
                <View>
                   <Text style={styles.gridLabel}>DATE</Text>
                   <Text style={styles.gridValue}>{job.date || 'Today'}</Text>
                </View>
             </View>
          </View>

          <View style={styles.instructionContainer}>
             <Text style={styles.gridLabel}>INSTRUCTIONS</Text>
             <Text style={styles.instructionText} numberOfLines={2}>
                {job.instructions || 'Report to the event manager at the main entrance.'}
             </Text>
          </View>

          <View style={styles.btnRow}>
             <TouchableOpacity style={styles.rejectBtn} onPress={handleReject}>
                <Text style={styles.rejectText}>Decline</Text>
             </TouchableOpacity>
             <TouchableOpacity style={styles.acceptBtn} onPress={handleAccept}>
                <Text style={styles.acceptText}>ACCEPT JOB</Text>
                <Ionicons name="chevron-forward" size={18} color="#FFF" />
             </TouchableOpacity>
          </View>
        </Animated.View>

      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.neutral.background },
  content: { flex: 1, justifyContent: 'space-between' },
  timerSection: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingTop: 40 },
  closeBtn: { position: 'absolute', top: 64, right: 32, width: 44, height: 44, borderRadius: 22, backgroundColor: colors.neutral.divider, justifyContent: 'center', alignItems: 'center' },
  radarBox: { position: 'relative', width: 192, height: 192, justifyContent: 'center', alignItems: 'center' },
  radarPulse: { position: 'absolute', width: 144, height: 144, borderRadius: 72, borderWidth: 2 },
  timerCircle: { width: 144, height: 144, borderRadius: 72, backgroundColor: '#FFF', borderWidth: 10, justifyContent: 'center', alignItems: 'center', ...shadows.lg },
  timerValue: { fontSize: 44, fontWeight: '900', letterSpacing: -1 },
  timerLabel: { fontSize: 10, fontWeight: '900', letterSpacing: 1.5, marginTop: -4 },
  requestInfo: { alignItems: 'center', marginTop: 20 },
  requestTitle: { fontSize: 13, fontWeight: '900', color: colors.text.light, letterSpacing: 2, marginBottom: 8 },
  requestSubtitle: { fontSize: 18, fontWeight: '700', color: colors.text.primary },
  card: { backgroundColor: '#FFF', borderTopLeftRadius: 40, borderTopRightRadius: 40, padding: 32, ...shadows.lg, paddingBottom: Platform.OS === 'ios' ? 50 : 32 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 },
  roleText: { fontSize: 28, fontWeight: '900', color: colors.text.primary, marginBottom: 6 },
  locationRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  locationText: { fontSize: 14, color: colors.text.secondary, fontWeight: '600' },
  payBox: { flexDirection: 'row', alignItems: 'baseline' },
  paySymbol: { fontSize: 14, fontWeight: '700', color: colors.status.success, marginRight: 2 },
  payAmount: { fontSize: 32, fontWeight: '900', color: colors.status.success, letterSpacing: -1 },
  divider: { height: 1, backgroundColor: colors.neutral.divider, marginBottom: 24 },
  detailGrid: { flexDirection: 'row', gap: 20, marginBottom: 24 },
  gridItem: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12 },
  iconBox: { width: 44, height: 44, borderRadius: 14, backgroundColor: colors.primary.base + '08', justifyContent: 'center', alignItems: 'center' },
  gridLabel: { fontSize: 10, fontWeight: '800', color: colors.text.light, letterSpacing: 1, marginBottom: 4 },
  gridValue: { fontSize: 15, fontWeight: '800', color: colors.text.primary },
  instructionContainer: { marginBottom: 32 },
  instructionText: { fontSize: 14, color: colors.text.secondary, lineHeight: 20, fontWeight: '500' },
  btnRow: { flexDirection: 'row', gap: 16 },
  rejectBtn: { flex: 0.8, height: 60, borderRadius: 20, borderWidth: 1, borderColor: colors.neutral.divider, justifyContent: 'center', alignItems: 'center' },
  rejectText: { fontSize: 16, fontWeight: '700', color: colors.text.secondary },
  acceptBtn: { flex: 1.5, height: 60, borderRadius: 20, backgroundColor: colors.primary.base, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 10, ...shadows.md },
  acceptText: { color: '#FFF', fontSize: 16, fontWeight: '900', letterSpacing: 1 }
});
