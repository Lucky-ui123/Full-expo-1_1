import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Switch, SafeAreaView, Platform, StatusBar } from 'react-native';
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

const SettingRow = ({ icon, label, value, onValueChange, type = 'link', color = colors.text.secondary }) => (
  <View style={styles.row}>
    <View style={styles.rowLeft}>
      <View style={[styles.iconCircle, { backgroundColor: color + '08' }]}>
        <Ionicons name={icon} size={20} color={color} />
      </View>
      <Text style={styles.rowLabel}>{label}</Text>
    </View>
    {type === 'switch' ? (
      <Switch 
        value={value} 
        onValueChange={onValueChange}
        trackColor={{ false: colors.neutral.divider, true: colors.status.success }}
        thumbColor="#FFF"
      />
    ) : (
      <View style={styles.rowRight}>
        {value && <Text style={styles.valueText}>{value}</Text>}
        <Ionicons name="chevron-forward" size={16} color={colors.text.light} />
      </View>
    )}
  </View>
);

export default function SettingsScreen({ navigation }) {
  const [notifications, setNotifications] = React.useState(true);
  const [locationPulse, setLocationPulse] = React.useState(true);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      <PremiumHeader 
        title="Settings" 
        subtitle="App Preferences"
        showBackButton={true}
      />

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        
        <Text style={styles.sectionTitle}>General</Text>
        <Card style={styles.menuCard}>
           <SettingRow 
              icon="notifications-outline" 
              label="Push Notifications" 
              type="switch" 
              value={notifications} 
              onValueChange={setNotifications}
              color={colors.primary.base}
           />
           <View style={styles.divider} />
           <SettingRow 
              icon="navigate-outline" 
              label="Location Tracking" 
              type="switch" 
              value={locationPulse} 
              onValueChange={setLocationPulse}
              color={colors.status.info}
           />
           <View style={styles.divider} />
           <SettingRow 
              icon="globe-outline" 
              label="Default Language" 
              value="English (US)"
              onPress={() => {}}
           />
        </Card>

        <Text style={styles.sectionTitle}>Security</Text>
        <Card style={styles.menuCard}>
           <SettingRow 
              icon="lock-closed-outline" 
              label="Change Login PIN" 
              onPress={() => {}}
           />
           <View style={styles.divider} />
           <SettingRow 
              icon="finger-print-outline" 
              label="Biometric Access" 
              type="switch"
              value={true}
              color={colors.status.success}
           />
        </Card>

        <Text style={styles.sectionTitle}>Data & Support</Text>
        <Card style={styles.menuCard}>
           <SettingRow 
              icon="cloud-upload-outline" 
              label="Backup Preferences" 
              onPress={() => {}}
           />
           <View style={styles.divider} />
           <SettingRow 
              icon="help-buoy-outline" 
              label="Contact Support" 
              onPress={() => {}}
           />
           <View style={styles.divider} />
           <SettingRow 
              icon="document-text-outline" 
              label="Terms of Service" 
              onPress={() => {}}
           />
        </Card>

        <Button 
          title="Delete Personal Account"
          onPress={() => {}} 
          variant="secondary"
          icon={<Ionicons name="trash-outline" size={18} color={colors.status.error} />}
          style={styles.deleteBtn}
          textStyle={styles.deleteText}
        />

        <Text style={styles.versionText}>Worker Premium v2.4.0 (Build 502)</Text>
        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.neutral.background },
  scroll: { padding: 24, paddingTop: 0 },
  card: { backgroundColor: '#FFF', borderRadius: radius.card, ...shadows.card, marginBottom: 24 },
  sectionTitle: { fontSize: 14, fontWeight: '900', color: colors.text.primary, marginLeft: 4, marginBottom: 16, letterSpacing: 0.5 },
  menuCard: { paddingVertical: 8, paddingHorizontal: 16 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12 },
  rowLeft: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  iconCircle: { width: 40, height: 40, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  rowLabel: { fontSize: 16, color: colors.text.primary, fontWeight: '700' },
  rowRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  valueText: { fontSize: 14, color: colors.text.light, fontWeight: '600' },
  divider: { height: 1, backgroundColor: colors.neutral.divider, marginVertical: 4 },
  deleteBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, padding: 18, borderRadius: 20, backgroundColor: colors.status.error + '08', marginBottom: 24 },
  deleteText: { fontSize: 15, fontWeight: '800', color: colors.status.error },
  versionText: { textAlign: 'center', fontSize: 12, color: colors.text.light, fontWeight: '700' }
});
