import React, { useState, useEffect, useContext } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, ScrollView, ActivityIndicator, StatusBar, Platform } from 'react-native';
import client from '../api/client';
import { ArrowLeft, MapPin, Star, Phone, Mail, Briefcase, Zap } from 'lucide-react-native';
import { JobContext } from '../context/JobContext';
import { colors } from '../../design-system/colors';
import { shadows } from '../../design-system/shadows';
import { PremiumHeader } from '../components/PremiumHeader';

export default function HotelDetailsScreen({ route, navigation }) {
  const { hotelId } = route.params;
  const [hotel, setHotel] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const { applyToJob } = useContext(JobContext);

  useEffect(() => {
    const fetchHotel = async () => {
      try {
        const res = await client.get(`/browse/hotels/${hotelId}`);
        if (res.data?.status === 'success') {
          setHotel(res.data.data.hotel);
        }
      } catch (err) {
        console.error('Failed to fetch hotel details:', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchHotel();
  }, [hotelId]);

  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary.base} />
        <Text style={styles.loaderText}>Loading property details...</Text>
      </View>
    );
  }

  if (!hotel) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>Property not found</Text>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.errorBtn}>
          <Text style={styles.errorBtnText}>Return to Browse</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      <PremiumHeader 
        title={hotel.name} 
        subtitle="ESTABLISHMENT PROFILE"
        showBackButton={true}
      />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        
        {/* Profile Card */}
        <View style={styles.profileCard}>
          <View style={styles.profileMain}>
            <View style={styles.avatar}>
               <Text style={styles.avatarText}>{(hotel.name || 'H').charAt(0).toUpperCase()}</Text>
            </View>
            <View style={styles.profileInfo}>
               <Text style={styles.hotelName}>{hotel.name}</Text>
               <View style={styles.locationRow}>
                 <MapPin size={14} color={colors.text.light} />
                 <Text style={styles.locationText}>{hotel.city || 'Location Pending'}</Text>
               </View>
               <View style={styles.statsRow}>
                 <View style={styles.ratingBox}>
                    <Star size={12} color="#FFB800" fill="#FFB800" />
                    <Text style={styles.ratingText}>{hotel.rating?.toFixed(1) || 'N/A'}</Text>
                 </View>
                 <Text style={styles.reviewCount}>{hotel.totalRatings || 0} reviews</Text>
               </View>
            </View>
          </View>

          <View style={styles.contactSection}>
             <View style={styles.contactItem}>
                <View style={styles.contactIcon}>
                   <Phone size={16} color={colors.primary.base} />
                </View>
                <Text style={styles.contactText}>{hotel.phone}</Text>
             </View>
             {hotel.email && (
                <View style={styles.contactItem}>
                   <View style={styles.contactIcon}>
                      <Mail size={16} color={colors.primary.base} />
                   </View>
                   <Text style={styles.contactText}>{hotel.email}</Text>
                </View>
             )}
          </View>
        </View>

        {/* Jobs Section */}
        <View style={styles.sectionHeader}>
           <Briefcase size={18} color={colors.text.primary} />
           <Text style={styles.sectionTitle}>Active Opportunities ({hotel.jobs?.length || 0})</Text>
        </View>

        {hotel.jobs?.length > 0 ? (
          hotel.jobs.map((job) => (
            <TouchableOpacity 
              key={job.id} 
              activeOpacity={0.8}
              style={styles.jobCard}
              onPress={() => {
                import('react-native').then(({ Alert }) => {
                  Alert.alert(
                    "Apply for Role",
                    `Would you like to apply for the ${job.title || job.requiredSkill} position at ${hotel.name}?`,
                    [
                      { text: "Discard", style: "cancel" },
                      {
                        text: "Apply Now",
                        onPress: async () => {
                          try {
                            await applyToJob(job.id);
                            Alert.alert("Application Sent!", "You will be notified once the host reviews your profile.");
                            navigation.goBack();
                          } catch (e) {
                            Alert.alert("Submission Error", "We couldn't process your application. Try again in a moment.");
                          }
                        }
                      }
                    ]
                  );
                });
              }}
            >
              <View style={styles.jobTop}>
                 <View style={styles.jobTitleBox}>
                    <Text style={styles.jobRole}>{job.title || job.requiredSkill}</Text>
                    <Text style={styles.jobTime}>{job.time || 'Immediate Start'}</Text>
                 </View>
                 <Text style={styles.jobPay}>₹{job.price}</Text>
              </View>
              
              <View style={styles.jobFooter}>
                 <View style={styles.slotBadge}>
                    <Text style={styles.slotText}>{job.currentWorkers}/{job.maxWorkers} VACANCIES</Text>
                 </View>
                 <View style={styles.applyHint}>
                    <Text style={styles.applyHintText}>Tap to Apply</Text>
                    <Zap size={12} color={colors.primary.base} fill={colors.primary.base} />
                 </View>
              </View>
            </TouchableOpacity>
          ))
        ) : (
          <View style={styles.noJobsBox}>
             <Text style={styles.noJobsText}>This establishment has no open slots at the moment. Check back later!</Text>
          </View>
        )}
        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.neutral.background },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
  loaderText: { marginTop: 16, fontSize: 14, color: colors.text.light, fontWeight: '700', letterSpacing: 1 },
  content: { padding: 24, paddingTop: 10 },
  profileCard: { backgroundColor: '#FFF', borderRadius: 28, padding: 24, marginBottom: 32, ...shadows.card },
  profileMain: { flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1.5, borderBottomColor: colors.neutral.divider, paddingBottom: 20, marginBottom: 20 },
  avatar: { width: 80, height: 80, borderRadius: 24, backgroundColor: colors.primary.base + '10', justifyContent: 'center', alignItems: 'center', marginRight: 20 },
  avatarText: { color: colors.primary.base, fontSize: 32, fontWeight: '900' },
  profileInfo: { flex: 1 },
  hotelName: { fontSize: 22, fontWeight: '900', color: colors.text.primary, marginBottom: 4 },
  locationRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 12 },
  locationText: { fontSize: 14, color: colors.text.secondary, fontWeight: '600' },
  statsRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  ratingBox: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#FFF9E6', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  ratingText: { color: '#FFB800', fontWeight: '900', fontSize: 13 },
  reviewCount: { fontSize: 12, color: colors.text.light, fontWeight: '700' },
  contactSection: { gap: 12 },
  contactItem: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  contactIcon: { width: 32, height: 32, borderRadius: 10, backgroundColor: colors.neutral.background, justifyContent: 'center', alignItems: 'center' },
  contactText: { fontSize: 15, fontWeight: '700', color: colors.text.secondary },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 20, paddingHorizontal: 4 },
  sectionTitle: { fontSize: 18, fontWeight: '900', color: colors.text.primary },
  jobCard: { backgroundColor: '#FFF', borderRadius: 24, padding: 20, marginBottom: 16, borderWidth: 1.5, borderColor: colors.neutral.divider, ...shadows.card },
  jobTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 },
  jobTitleBox: { flex: 1 },
  jobRole: { fontSize: 17, fontWeight: '900', color: colors.text.primary, marginBottom: 4 },
  jobTime: { fontSize: 12, color: colors.text.light, fontWeight: '700' },
  jobPay: { fontSize: 18, fontWeight: '900', color: colors.status.success },
  jobFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 16, borderTopWidth: 1.5, borderTopColor: colors.neutral.divider },
  slotBadge: { backgroundColor: colors.primary.base + '08', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8 },
  slotText: { fontSize: 10, fontWeight: '900', color: colors.primary.base, letterSpacing: 0.5 },
  applyHint: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  applyHintText: { fontSize: 12, fontWeight: '800', color: colors.text.light },
  noJobsBox: { backgroundColor: colors.neutral.background, padding: 32, borderRadius: 24, borderStyle: 'dashed', borderWidth: 1.5, borderColor: colors.neutral.divider, alignItems: 'center' },
  noJobsText: { fontSize: 14, color: colors.text.light, textAlign: 'center', fontWeight: '600', lineHeight: 20 },
  errorText: { fontSize: 18, fontWeight: '800', color: colors.status.error, marginBottom: 20 },
  errorBtn: { backgroundColor: colors.primary.base, paddingHorizontal: 24, paddingVertical: 14, borderRadius: 16 },
  errorBtnText: { color: '#FFF', fontWeight: '800' }
});
