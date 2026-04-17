import React, { useContext, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, SafeAreaView, TouchableOpacity, Platform, StatusBar, Dimensions } from 'react-native';
import { JobContext } from '../context/JobContext';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../design-system/colors';
import { spacing } from '../../design-system/spacing';
import { radius } from '../../design-system/radius';
import { shadows } from '../../design-system/shadows';
import EmptyState from '../components/EmptyState';
import { PremiumHeader } from '../components/PremiumHeader';

const { width } = Dimensions.get('window');

const Card = ({ children, style }) => (
  <View style={[styles.card, style]}>{children}</View>
);

export default function JobsScreen({ navigation }) {
  const { jobHistory, appliedJobs, assignedJobs } = useContext(JobContext);
  const [activeTab, setActiveTab] = useState('active');

  const renderTabContent = () => {
    if (activeTab === 'active') {
      return (
        <View style={styles.tabContentArea}>
          {assignedJobs.length === 0 ? (
            <EmptyState 
              Icon={() => <Ionicons name="briefcase-outline" size={48} color={colors.text.light} />}
              title="No Active Jobs"
              message="Work will appear here once you're hired."
            />
          ) : (
            assignedJobs.map((job) => (
              <TouchableOpacity 
                key={job.id} 
                activeOpacity={0.9}
                onPress={() => navigation.navigate('JobDetails', { jobId: job.id })}
              >
                <Card style={styles.jobCard}>
                  <View style={styles.jobHeader}>
                    <View style={styles.roleContainer}>
                      <Text style={styles.jobRole} numberOfLines={1}>{job.role || job.requiredSkill}</Text>
                      <View style={[styles.statusBadge, { backgroundColor: job.status === 'STARTED' ? colors.status.success + '15' : colors.primary.base + '15' }]}>
                        <View style={[styles.pulseDot, { backgroundColor: job.status === 'STARTED' ? colors.status.success : colors.primary.base }]} />
                        <Text style={[styles.statusText, { color: job.status === 'STARTED' ? colors.status.success : colors.primary.base }]}>
                          {job.status === 'STARTED' ? 'In Progress' : 'Confirmed'}
                        </Text>
                      </View>
                    </View>
                    <Text style={styles.jobPrice}>₹{job.pay || job.budget || 0}</Text>
                  </View>
                  
                  <View style={styles.jobMeta}>
                    <View style={styles.metaItem}>
                      <Ionicons name="location-sharp" size={14} color={colors.text.secondary} />
                      <Text style={styles.metaText}>{job.location || 'Boutique Hotel'}</Text>
                    </View>
                    <View style={styles.metaItem}>
                      <Ionicons name="time" size={14} color={colors.text.secondary} />
                      <Text style={styles.metaText}>{job.time || 'Flexible'}</Text>
                    </View>
                  </View>

                  <View style={styles.jobFooter}>
                    <View style={styles.staffSummary}>
                      <Ionicons name="people" size={14} color={colors.text.light} />
                      <Text style={styles.staffCountText}>{job.currentWorkers} / {job.maxWorkers} Staff Present</Text>
                    </View>
                    <View style={styles.actionLink}>
                       <Text style={styles.actionLinkText}>Manage Job</Text>
                       <Ionicons name="chevron-forward" size={16} color={colors.primary.base} />
                    </View>
                  </View>
                </Card>
              </TouchableOpacity>
            ))
          )}
        </View>
      );
    }

    if (activeTab === 'applied') {
      const displayApplied = appliedJobs.filter(app => app.status !== 'COMPLETED');
      return (
        <View style={styles.tabContentArea}>
          {displayApplied.length === 0 ? (
            <EmptyState 
              Icon={() => <Ionicons name="journal-outline" size={48} color={colors.text.light} />}
              title="No Applications"
              message="Jobs you apply to will show up here."
            />
          ) : (
            displayApplied.map((app) => {
              const isAccepted = app.status === 'ACCEPTED' || app.status === 'STARTED';
              return (
                <TouchableOpacity 
                  key={app.id} 
                  activeOpacity={0.9}
                  onPress={() => isAccepted && navigation.navigate('JobDetails', { jobId: app.id })}
                >
                  <Card style={styles.jobCard}>
                    <View style={styles.jobHeader}>
                      <Text style={styles.jobRole}>{app.role}</Text>
                      <View style={[styles.statusBadge, { backgroundColor: isAccepted ? colors.status.success + '15' : colors.neutral.divider }]}>
                        <Text style={[styles.statusText, { color: isAccepted ? colors.status.success : colors.text.secondary }]}>
                          {app.status}
                        </Text>
                      </View>
                    </View>
                    
                    <View style={styles.jobMeta}>
                      <View style={styles.metaItem}>
                        <Ionicons name="location-outline" size={14} color={colors.text.secondary} />
                        <Text style={styles.metaText}>{app.location}</Text>
                      </View>
                      <View style={styles.metaItem}>
                        <Ionicons name="wallet-outline" size={14} color={colors.text.secondary} />
                        <Text style={styles.metaText}>₹{app.pay}</Text>
                      </View>
                    </View>

                    {isAccepted && (
                      <View style={styles.alertBar}>
                        <Ionicons name="information-circle" size={16} color={colors.primary.base} />
                        <Text style={styles.alertBarText}>You've been hired! Tap to clock-in.</Text>
                      </View>
                    )}
                  </Card>
                </TouchableOpacity>
              );
            })
          )}
        </View>
      );
    }

    return (
      <View style={styles.tabContentArea}>
        {jobHistory.length === 0 ? (
          <EmptyState 
            Icon={() => <Ionicons name="time-outline" size={48} color={colors.text.light} />}
            title="Empty History"
            message="Your past work will appear here."
          />
        ) : (
          jobHistory.map((job) => (
            <TouchableOpacity 
              key={job.id} 
              activeOpacity={0.9}
              onPress={() => navigation.navigate('JobDetails', { jobId: job.id })}
            >
              <Card style={styles.historyCard}>
                <View style={styles.jobHeader}>
                  <Text style={styles.jobRole} numberOfLines={1}>{job.role}</Text>
                  <View style={styles.historyBadge}>
                    <Ionicons name="checkmark-done" size={14} color={colors.status.success} />
                    <Text style={styles.historyBadgeText}>Paid</Text>
                  </View>
                </View>
                
                <View style={styles.jobMeta}>
                  <Text style={styles.metaText}>{job.time} • {job.location}</Text>
                </View>

                <View style={styles.historyFooter}>
                  <View style={styles.earningsPill}>
                     <Text style={styles.earningsLabel}>Total Earned</Text>
                     <Text style={styles.earningsValue}>₹{job.pay}</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={18} color={colors.neutral.divider} />
                </View>
              </Card>
            </TouchableOpacity>
          ))
        )}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <PremiumHeader>
        <View style={styles.titleRow}>
           <Text style={styles.premiumHeaderTitle}>My Schedule</Text>
           <TouchableOpacity style={styles.calendarBtn}>
              <Ionicons name="calendar-outline" size={24} color="#FFF" />
           </TouchableOpacity>
        </View>
        
        <View style={styles.tabPills}>
          {['active', 'applied', 'history'].map((tab) => (
            <TouchableOpacity 
              key={tab} 
              style={[styles.tabPill, activeTab === tab && styles.activeTabPill]} 
              onPress={() => setActiveTab(tab)}
            >
              <Text style={[styles.tabPillText, activeTab === tab && styles.activeTabPillText]}>
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </PremiumHeader>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {renderTabContent()}
        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.neutral.background },
  titleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  premiumHeaderTitle: { fontSize: 24, fontWeight: '900', color: '#FFF' },
  calendarBtn: { width: 40, height: 40, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.15)', justifyContent: 'center', alignItems: 'center' },
  tabPills: { flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.15)', padding: 4, borderRadius: 100, gap: 4, marginTop: 16 },
  tabPill: { flex: 1, paddingVertical: 12, borderRadius: 100, alignItems: 'center', justifyContent: 'center' },
  activeTabPill: { backgroundColor: '#FFF', ...shadows.sm },
  tabPillText: { fontSize: 13, fontWeight: '700', color: 'rgba(255,255,255,0.8)' },
  activeTabPillText: { color: colors.primary.base },
  scroll: { padding: 24, paddingTop: 10 },
  tabContentArea: { gap: 0 },
  card: { backgroundColor: '#FFF', borderRadius: radius.card, padding: 20, ...shadows.card, marginBottom: 20 },
  jobCard: { padding: 18, marginBottom: 20 },
  jobHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 },
  roleContainer: { flex: 1 },
  jobRole: { fontSize: 19, fontWeight: '800', color: colors.text.primary, marginBottom: 8 },
  statusBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 100 },
  pulseDot: { width: 6, height: 6, borderRadius: 3 },
  statusText: { fontSize: 10, fontWeight: '900', letterSpacing: 0.5 },
  jobPrice: { fontSize: 22, fontWeight: '900', color: colors.primary.base },
  jobMeta: { flexDirection: 'row', flexWrap: 'wrap', gap: 16, marginBottom: 20 },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  metaText: { fontSize: 14, color: colors.text.secondary, fontWeight: '600' },
  jobFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 16, borderTopWidth: 1, borderTopColor: colors.neutral.divider },
  staffSummary: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  staffCountText: { fontSize: 12, fontWeight: '700', color: colors.text.light },
  actionLink: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  actionLinkText: { fontSize: 13, fontWeight: '800', color: colors.primary.base },
  alertBar: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: colors.primary.base + '08', padding: 12, borderRadius: 12, marginTop: 4, borderWidth: 1, borderColor: colors.primary.base + '15' },
  alertBarText: { fontSize: 13, fontWeight: '700', color: colors.primary.base },
  historyCard: { borderLeftWidth: 4, borderLeftColor: colors.status.success },
  historyBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: colors.status.success + '10', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 100 },
  historyBadgeText: { color: colors.status.success, fontSize: 10, fontWeight: '900' },
  historyFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 16, paddingTop: 16, borderTopWidth: 1, borderTopColor: colors.neutral.divider },
  earningsPill: { gap: 2 },
  earningsLabel: { fontSize: 9, fontWeight: '800', color: colors.text.light, letterSpacing: 1 },
  earningsValue: { fontSize: 18, fontWeight: '900', color: colors.status.success }
});
