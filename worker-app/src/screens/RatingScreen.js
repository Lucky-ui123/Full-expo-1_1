import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, SafeAreaView, Platform, StatusBar } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../design-system/colors';
import { radius } from '../../design-system/radius';
import { shadows } from '../../design-system/shadows';
import { spacing } from '../../design-system/spacing';
import { PremiumHeader } from '../components/PremiumHeader';
import { Button } from '../components/Button';

const Card = ({ children, style }) => (
  <View style={[styles.card, style]}>{children}</View>
);

export default function RatingScreen({ route, navigation }) {
  const { job, rating, review, earnings } = route.params || {};

  if (!job) return null;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      <PremiumHeader 
        title="Job Completed!" 
        subtitle="Congratulations on a successful shift"
        showBackButton={false}
      >
        <View style={styles.successIconBox}>
           <Ionicons name="checkmark-done-circle" size={50} color="#FFF" />
        </View>
      </PremiumHeader>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        
        <Card style={styles.summaryCard}>
          <Text style={styles.sectionTitle}>Shift Summary</Text>
          <View style={styles.summaryRow}>
             <View style={styles.summaryItem}>
                <Text style={styles.summaryLabel}>Role</Text>
                <Text style={styles.summaryValue}>{job.role}</Text>
             </View>
             <View style={styles.summaryItem}>
                <Text style={styles.summaryLabel}>Earnings</Text>
                <Text style={styles.earningsValue}>₹{earnings || 0}</Text>
             </View>
          </View>
          <View style={styles.divider} />
          <View style={styles.summaryItem}>
             <Text style={styles.summaryLabel}>Date & Venue</Text>
             <Text style={styles.summaryValue}>{job.date || "Today"} • {job.location || "On-site"}</Text>
          </View>
        </Card>

        <Card style={styles.ratingCard}>
          <Text style={styles.sectionTitle}>Employer Feedback</Text>
          <View style={styles.starsContainer}>
            {[1, 2, 3, 4, 5].map(star => (
              <Ionicons 
                key={star} 
                name={star <= Math.floor(rating || 5) ? "star" : "star-outline"} 
                size={36} 
                color={star <= Math.floor(rating || 5) ? "#FFD700" : colors.neutral.divider} 
              />
            ))}
          </View>
          <Text style={styles.ratingText}>{(rating || 5.0).toFixed(1)} star performance</Text>

          {review && (
            <View style={styles.reviewBox}>
              <Ionicons name="chatbox-ellipses" size={20} color={colors.primary.base} style={styles.quoteIcon} />
              <Text style={styles.reviewText}>{review}</Text>
            </View>
          )}
        </Card>

        <View style={styles.infoBox}>
           <Ionicons name="information-circle-outline" size={18} color={colors.text.light} />
           <Text style={styles.infoBoxText}>Your earnings have been added to your wallet and are ready for withdrawal.</Text>
        </View>

        <Button 
          title="Back to Dashboard"
          onPress={() => navigation.navigate('MainTabs', { screen: 'Home' })}
          icon={<Ionicons name="home" size={20} color="#FFF" />}
        />
        
        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.neutral.background },
  successIconBox: { width: 80, height: 80, borderRadius: 30, backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center', marginBottom: 16 },
  scroll: { padding: 24, paddingTop: 10 },
  card: { backgroundColor: '#FFF', borderRadius: radius.card, padding: 24, ...shadows.card, marginBottom: 24 },
  summaryCard: { marginTop: -40 },
  sectionTitle: { fontSize: 13, fontWeight: '900', color: colors.text.light, letterSpacing: 0.5, marginBottom: 20 },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
  summaryItem: { flex: 1 },
  summaryLabel: { fontSize: 10, fontWeight: '800', color: colors.text.light, letterSpacing: 1, marginBottom: 4 },
  summaryValue: { fontSize: 16, color: colors.text.primary, fontWeight: '800' },
  earningsValue: { fontSize: 20, color: colors.status.success, fontWeight: '900' },
  divider: { height: 1, backgroundColor: colors.neutral.divider, marginVertical: 20 },
  ratingCard: {},
  starsContainer: { flexDirection: 'row', justifyContent: 'center', gap: 12, marginBottom: 12 },
  ratingText: { fontSize: 16, color: colors.text.secondary, textAlign: 'center', marginBottom: 24, fontWeight: '700' },
  reviewBox: { backgroundColor: colors.primary.base + '05', padding: 20, borderRadius: 20, borderWidth: 1, borderColor: colors.primary.base + '10', position: 'relative' },
  quoteIcon: { marginBottom: 8 },
  reviewText: { fontSize: 15, color: colors.text.primary, fontStyle: 'italic', lineHeight: 24, fontWeight: '500' },
  infoBox: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 20, marginBottom: 32 },
  infoBoxText: { fontSize: 12, color: colors.text.light, fontWeight: '600', flex: 1 },
});
