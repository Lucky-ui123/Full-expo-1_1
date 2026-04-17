import React, { useContext } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, ScrollView, Alert, StatusBar, Platform } from 'react-native';
import { AuthContext } from '../../contexts/AuthContext';
import { JobContext } from '../../contexts/JobContext';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../design-system/colors';
import { spacing } from '../../design-system/spacing';
import { radius } from '../../design-system/radius';
import { shadows } from '../../design-system/shadows';
import { PremiumHeader } from '../../components/PremiumHeader';

const Card = ({ children, style }: { children: React.ReactNode, style?: any }) => (
  <View style={[styles.card, style]}>{children}</View>
);

export default function ProfileScreen() {
  const { user, logout, isAuthenticated } = useContext(AuthContext);
  const { activeJobs } = useContext(JobContext) as any || { activeJobs: [] };
  const router = useRouter();

  const isVerified = user?.isVerified || true; 
  const activeJobsCount = activeJobs?.length || 0;
  const partnerRating = 5.0; 
  const hiredStaffCount = user?._count?.hiredStaff || 12; 

  const handleLogout = async () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Logout', style: 'destructive', onPress: async () => {
        await logout();
      }}
    ]);
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <PremiumHeader title="Account" />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        <Card style={styles.profileHeader}>
          <View style={styles.avatarPlaceholder}>
             <Text style={styles.avatarText}>{user?.name?.charAt(0) || 'U'}</Text>
          </View>
          <View style={styles.profileInfo}>
            <Text style={styles.companyName}>{user?.name || 'Guest User'}</Text>
            <Text style={styles.contactPerson}>{user?.phone || 'No phone'}</Text>
            {user?.email && <Text style={styles.contactDetail}>{user.email}</Text>}
          </View>
        </Card>

        {/* Stats Card */}
        <View style={styles.statsCard}>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>{activeJobsCount}</Text>
            <Text style={styles.statLabel}>ACTIVE POSTS</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statBox}>
            <Text style={styles.statValue}>{partnerRating.toFixed(1)}</Text>
            <View style={styles.ratingRow}>
              <Ionicons name="star" size={10} color="#FFD700" />
              <Text style={styles.statLabel}> RATING</Text>
            </View>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statBox}>
             <Text style={styles.statValue}>{hiredStaffCount}</Text>
             <Text style={styles.statLabel}>STAFF HIRED</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>My Account</Text>
          <TouchableOpacity style={styles.menuItem} activeOpacity={0.7}>
            <View style={[styles.iconBox, { backgroundColor: 'rgba(255,75,75,0.1)' }]}>
              <Ionicons name="location" size={20} color={colors.primary.base} />
            </View>
            <Text style={styles.menuText}>Saved Locations</Text>
            <Ionicons name="chevron-forward" size={20} color={colors.text.light} />
          </TouchableOpacity>

          <TouchableOpacity style={styles.menuItem} activeOpacity={0.7}>
            <View style={[styles.iconBox, { backgroundColor: 'rgba(255,75,75,0.1)' }]}>
              <Ionicons name="card" size={20} color={colors.primary.base} />
            </View>
            <Text style={styles.menuText}>Payment Methods</Text>
            <Ionicons name="chevron-forward" size={20} color={colors.text.light} />
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
           {!isAuthenticated && (
             <TouchableOpacity style={styles.menuItem} onPress={() => router.push('/(auth)/login')} activeOpacity={0.7}>
                <View style={[styles.iconBox, { backgroundColor: 'rgba(255,75,75,0.1)' }]}>
                  <Ionicons name="person" size={20} color={colors.primary.base} />
                </View>
                <Text style={styles.menuText}>Login / Signup</Text>
                <Ionicons name="chevron-forward" size={20} color={colors.text.light} />
             </TouchableOpacity>
           )}
          <Text style={styles.sectionTitle}>App Preferences</Text>
          <TouchableOpacity style={styles.menuItem} activeOpacity={0.7}>
            <View style={[styles.iconBox, { backgroundColor: 'rgba(255,149,0,0.1)' }]}>
              <Ionicons name="headset" size={20} color={colors.status.warning} />
            </View>
            <Text style={styles.menuText}>Support</Text>
            <Ionicons name="chevron-forward" size={20} color={colors.text.light} />
          </TouchableOpacity>

          <TouchableOpacity style={styles.menuItem} activeOpacity={0.7}>
            <View style={[styles.iconBox, { backgroundColor: 'rgba(82,196,26,0.1)' }]}>
              <Ionicons name="shield-checkmark" size={20} color={colors.status.success} />
            </View>
            <Text style={styles.menuText}>Privacy Policy</Text>
            <Ionicons name="chevron-forward" size={20} color={colors.text.light} />
          </TouchableOpacity>
        </View>

        {isAuthenticated && (
          <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout} activeOpacity={0.8}>
            <Ionicons name="log-out-outline" size={20} color={colors.status.error} />
            <Text style={styles.logoutBtnText}>Logout</Text>
          </TouchableOpacity>
        )}
        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.neutral.background },
  scrollContent: { paddingHorizontal: 20, paddingTop: 10, paddingBottom: 40 },
  card: { backgroundColor: '#FFF', borderRadius: radius.card, padding: 20, ...shadows.card, marginBottom: 16 },
  profileHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 24 },
  avatarPlaceholder: { width: 70, height: 70, borderRadius: 35, backgroundColor: colors.primary.base, justifyContent: 'center', alignItems: 'center', marginRight: 20 },
  avatarText: { fontSize: 28, color: '#FFFFFF', fontWeight: '800' },
  profileInfo: { flex: 1 },
  companyName: { fontSize: 22, fontWeight: '800', color: colors.text.primary, marginBottom: 4 },
  contactPerson: { fontSize: 14, fontWeight: '600', color: colors.text.secondary, marginBottom: 4 },
  contactDetail: { fontSize: 13, color: colors.text.light },
  statsCard: { 
    flexDirection: 'row', 
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingVertical: 18, 
    paddingHorizontal: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: radius.card,
    marginBottom: 24,
    ...shadows.card,
    borderWidth: 1,
    borderColor: colors.neutral.divider
  },
  statBox: { flex: 1, alignItems: 'center' },
  statValue: { fontSize: 22, fontWeight: '900', color: colors.text.primary, marginBottom: 4 },
  statLabel: { fontSize: 10, fontWeight: '800', color: colors.text.light, letterSpacing: 1 },
  statDivider: { width: 1, height: 30, backgroundColor: colors.neutral.divider },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  section: { marginBottom: 24 },
  sectionTitle: { fontSize: 16, fontWeight: '800', color: colors.text.primary, marginBottom: 12, marginLeft: 4 },
  menuItem: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFFFFF', padding: 16, borderRadius: radius.button, marginBottom: 12, ...shadows.card, borderWidth: 1, borderColor: colors.neutral.divider },
  iconBox: { width: 40, height: 40, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginRight: 16 },
  menuText: { flex: 1, fontSize: 15, fontWeight: '700', color: colors.text.primary },
  logoutBtn: { flexDirection: 'row', backgroundColor: 'rgba(255,59,48,0.05)', padding: 18, borderRadius: radius.card, alignItems: 'center', justifyContent: 'center', gap: 10, marginTop: 10 },
  logoutBtnText: { color: colors.status.error, fontSize: 16, fontWeight: '800' },
});
