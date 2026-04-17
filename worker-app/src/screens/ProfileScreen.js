import React, { useContext } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView, Platform, StatusBar, Dimensions, Image } from 'react-native';
import { AuthContext } from '../context/AuthContext';
import { JobContext } from '../context/JobContext';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../design-system/colors';
import { spacing } from '../../design-system/spacing';
import { radius } from '../../design-system/radius';
import { shadows } from '../../design-system/shadows';
import { typography } from '../../design-system/typography';
import { PremiumHeader } from '../components/PremiumHeader';

const { width } = Dimensions.get('window');

const Card = ({ children, style }) => (
  <View style={[styles.card, style]}>{children}</View>
);

const MenuItem = ({ icon, name, subName, onPress, color = colors.primary.base }) => (
  <TouchableOpacity style={styles.menuItem} onPress={onPress} activeOpacity={0.7}>
    <View style={styles.menuItemLeft}>
      <View style={[styles.menuIconBox, { backgroundColor: color + '08' }]}>
        <Ionicons name={icon} size={22} color={color} />
      </View>
      <View>
        <Text style={styles.menuItemName}>{name}</Text>
        {subName && <Text style={styles.menuItemSubName}>{subName}</Text>}
      </View>
    </View>
    <Ionicons name="chevron-forward" size={18} color={colors.text.light} />
  </TouchableOpacity>
);

export default function ProfileScreen({ navigation }) {
  const { user, logout } = useContext(AuthContext);
  const { appliedJobs } = useContext(JobContext);

  const isVerified = user?.isVerified || false;
  
  // Stats summary (placeholders for specialized logic if needed backend-side)
  const applicationsCount = appliedJobs?.length || 0;
  const rating = 4.9; // Placeholder for actual Rating logic
  const completionRate = 100; // Placeholder for actual Completion logic

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      {/* Curved Premium Header */}
      <PremiumHeader>
        <View style={styles.headerTop}>
          <Text style={styles.headerBrandTitle}>PORTFOLIO</Text>
          <TouchableOpacity style={styles.settingsIcon} onPress={() => navigation.navigate('Settings')}>
            <Ionicons name="settings-sharp" size={22} color="#FFF" />
          </TouchableOpacity>
        </View>
        
        <View style={styles.profileIdentify}>
          <View style={styles.avatarContainer}>
            <View style={styles.avatarBorder}>
              <View style={styles.avatarInner}>
                {user?.profileImage ? (
                  <Image source={{ uri: user.profileImage }} style={styles.avatarImg} />
                ) : (
                  <Text style={styles.avatarText}>{(user?.name || 'W').charAt(0).toUpperCase()}</Text>
                )}
              </View>
            </View>
            <TouchableOpacity style={styles.editBadge}>
               <Ionicons name="camera" size={12} color="#FFF" />
            </TouchableOpacity>
          </View>
          <View style={styles.nameContainer}>
            <Text style={styles.userName}>{user?.name || 'Professional Worker'}</Text>
            <View style={[styles.statusBadge, { backgroundColor: isVerified ? 'rgba(34,197,94,0.15)' : 'rgba(255,149,0,0.15)' }]}>
              <Ionicons 
                name={isVerified ? "shield-checkmark" : "alert-circle"} 
                size={12} 
                color={isVerified ? '#34C759' : '#FF9500'} 
              />
              <Text style={[styles.statusText, { color: isVerified ? '#34C759' : '#FF9500' }]}>
                {isVerified ? 'VERIFIED PARTNER' : 'PROFILE INCOMPLETE'}
              </Text>
            </View>
          </View>
        </View>

        {/* Floating Stats Card */}
        <View style={styles.statsCardHeader}>
          <View style={styles.statBox}>
            <Text style={styles.statValueHeader}>{applicationsCount}</Text>
            <Text style={styles.statLabelHeader}>APPLICATIONS</Text>
          </View>
          <View style={styles.statDividerHeader} />
          <View style={styles.statBox}>
            <Text style={styles.statValueHeader}>{rating.toFixed(1)}</Text>
            <View style={styles.ratingRow}>
              <Ionicons name="star" size={10} color="#FFD700" />
              <Text style={styles.statLabelHeader}> RATING</Text>
            </View>
          </View>
          <View style={styles.statDividerHeader} />
          <View style={styles.statBox}>
             <Text style={styles.statValueHeader}>{completionRate}%</Text>
             <Text style={styles.statLabelHeader}>COMPLETION</Text>
          </View>
        </View>
      </PremiumHeader>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        
        {/* Profile Progress / Action Banner */}
        {!isVerified && (
          <TouchableOpacity 
            style={styles.completionCard} 
            activeOpacity={0.9}
            onPress={() => navigation.navigate('SetupProfile')}
          >
            <View style={styles.completionInfo}>
              <View style={styles.completionMeta}>
                <Text style={styles.completionTitle}>Complete Your Profile</Text>
                <Text style={styles.completionSubtitle}>Unlock more jobs by completing verification</Text>
              </View>
              <View style={styles.progressCapsule}>
                <View style={[styles.progressFill, { width: '45%' }]} />
              </View>
            </View>
            <View style={styles.completionIconBox}>
              <Ionicons name="arrow-forward" size={20} color="#FFF" />
            </View>
          </TouchableOpacity>
        )}

        {/* Section: Professional Hub */}
        <View style={styles.sectionHeaderRow}>
          <View style={styles.sectionAccent} />
          <Text style={styles.sectionTitle}>Professional Hub</Text>
        </View>
        <Card style={styles.menuCard}>
           <MenuItem 
              icon="person-outline" 
              name="Identity & Basics" 
              subName="Name, city & expertise" 
              onPress={() => navigation.navigate('SetupProfile')}
           />
           <View style={styles.menuDivider} />
           <MenuItem 
              icon="shield-checkmark-outline" 
              name="Security & Account" 
              subName="Password & account safety" 
              onPress={() => navigation.navigate('Settings')}
              color={colors.status.info}
           />
           <View style={styles.menuDivider} />
           <MenuItem 
              icon="wallet-outline" 
              name="Payout Methods" 
              subName="Manage bank details" 
              onPress={() => navigation.navigate('Earnings')}
              color={colors.status.success}
           />
        </Card>

        {/* Section: App Settings */}
        <View style={styles.sectionHeaderRow}>
          <View style={styles.sectionAccent} />
          <Text style={styles.sectionTitle}>Preferences</Text>
        </View>
        <Card style={styles.menuCard}>
           <MenuItem 
              icon="notifications-outline" 
              name="Notifications" 
              subName="Alerts & messaging"
              onPress={() => navigation.navigate('Settings')}
           />
           <View style={styles.menuDivider} />
           <MenuItem 
              icon="globe-outline" 
              name="App Language" 
              subName="English (Global)" 
              onPress={() => {}}
           />
           <View style={styles.menuDivider} />
           <MenuItem 
              icon="help-buoy-outline" 
              name="Support Center" 
              subName="Get help & contact us"
              onPress={() => {}}
           />
        </Card>

        {/* Logout Section */}
        <TouchableOpacity style={styles.logoutBtn} onPress={logout} activeOpacity={0.8}>
           <Text style={styles.logoutText}>Safe Sign Out</Text>
           <Ionicons name="log-out-outline" size={18} color={colors.primary.base} />
        </TouchableOpacity>
        
        <View style={styles.footerInfo}>
          <Text style={styles.versionText}>Worker App Premium Edition</Text>
          <Text style={styles.buildText}>Build 2.4.0.R1 • Secured by Antigravity</Text>
        </View>
        
        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.neutral.background },
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  headerBrandTitle: { fontSize: 12, fontWeight: '900', color: 'rgba(255,255,255,0.7)', letterSpacing: 2 },
  settingsIcon: { width: 40, height: 40, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center' },
  profileIdentify: { flexDirection: 'row', alignItems: 'center', gap: 24 },
  avatarContainer: { position: 'relative' },
  avatarBorder: { width: 90, height: 90, borderRadius: 32, backgroundColor: 'rgba(255,255,255,0.25)', justifyContent: 'center', alignItems: 'center' },
  avatarInner: { width: 76, height: 76, borderRadius: 24, backgroundColor: '#FFF', justifyContent: 'center', alignItems: 'center', overflow: 'hidden', ...shadows.md },
  avatarImg: { width: 76, height: 76 },
  avatarText: { fontSize: 32, fontWeight: '900', color: colors.primary.base },
  editBadge: { position: 'absolute', bottom: 0, right: 0, width: 24, height: 24, borderRadius: 8, backgroundColor: colors.primary.base, borderWidth: 2, borderColor: colors.primary.base, justifyContent: 'center', alignItems: 'center', ...shadows.sm },
  nameContainer: { flex: 1 },
  userName: { 
    ...typography.h3, 
    color: '#FFF', 
    marginBottom: 8 
  },
  statusBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 100, alignSelf: 'flex-start' },
  statusText: { fontSize: 10, fontWeight: '900', letterSpacing: 0.5 },
  scroll: { padding: 24, paddingTop: 10 },
  card: { backgroundColor: '#FFF', borderRadius: radius.card, ...shadows.card, marginBottom: 24 },
  statsCardHeader: { 
    flexDirection: 'row', 
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingVertical: 16, 
    paddingHorizontal: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: radius.card,
    marginTop: 24,
    ...shadows.md,
    borderWidth: 1,
    borderColor: colors.neutral.divider
  },
  statValueHeader: { 
    ...typography.h3, 
    color: colors.text.primary, 
    marginBottom: 4 
  },
  statLabelHeader: { 
    ...typography.caption, 
    color: colors.text.light, 
    letterSpacing: 1 
  },
  statDividerHeader: { width: 1, height: 24, backgroundColor: colors.neutral.divider },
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
  completionCard: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    backgroundColor: colors.primary.base, 
    borderRadius: 24, 
    padding: 24, 
    marginBottom: 32,
    ...shadows.md 
  },
  completionInfo: { flex: 1, gap: 12 },
  completionMeta: { gap: 4 },
  completionTitle: { fontSize: 18, fontWeight: '900', color: '#FFF' },
  completionSubtitle: { fontSize: 12, color: 'rgba(255,255,255,0.8)', fontWeight: '700' },
  progressCapsule: { height: 6, backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 10, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: '#FFF', borderRadius: 10 },
  completionIconBox: { width: 44, height: 44, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center' },
  sectionHeaderRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 16, marginLeft: 4 },
  sectionAccent: { width: 4, height: 16, borderRadius: 2, backgroundColor: colors.primary.base },
  sectionTitle: { 
    ...typography.h4, 
    color: colors.text.primary, 
    letterSpacing: 0.5 
  },
  menuCard: { padding: 6, borderRadius: 24 },
  menuItem: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 10 },
  menuItemLeft: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  menuIconBox: { width: 48, height: 48, borderRadius: 16, justifyContent: 'center', alignItems: 'center' },
  menuItemName: { 
    ...typography.bodyMedium, 
    color: colors.text.primary 
  },
  menuItemSubName: { 
    ...typography.small, 
    color: colors.text.light, 
    marginTop: 1 
  },
  menuDivider: { height: 1, backgroundColor: colors.neutral.divider, marginHorizontal: 12, marginVertical: 4 },
  logoutBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, padding: 18, borderRadius: 24, marginBottom: 32, marginTop: 12 },
  logoutText: { fontSize: 15, fontWeight: '900', color: colors.primary.base, letterSpacing: 0.5 },
  footerInfo: { alignItems: 'center', gap: 4, marginBottom: 20 },
  versionText: { fontSize: 12, color: colors.text.light, fontWeight: '800', letterSpacing: 0.5 },
  buildText: { fontSize: 10, color: colors.text.light, fontWeight: '600' }
});
