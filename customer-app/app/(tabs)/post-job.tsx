import React, { useState, useContext } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, SafeAreaView, KeyboardAvoidingView, Platform, Alert, ActivityIndicator, StatusBar } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { JobContext } from '../../contexts/JobContext';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../design-system/colors';
import { spacing } from '../../design-system/spacing';
import { radius } from '../../design-system/radius';
import { shadows } from '../../design-system/shadows';
import { PremiumHeader } from '../../components/PremiumHeader';
import { Button } from '../../components/Button';

const Card = ({ children, style }: { children: React.ReactNode, style?: any }) => (
  <View style={[styles.card, style]}>{children}</View>
);

const STAFF_TYPES = ['Waiter', 'Catering Staff', 'Cleaner', 'Bartender', 'Helper'];

export default function PostJobScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { createJob } = useContext(JobContext);

  const [selectedStaff, setSelectedStaff] = useState((params.skill as string) || STAFF_TYPES[0]);
  const [numWorkers, setNumWorkers] = useState('1');
  const [duration, setDuration] = useState('4');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [internalDate, setInternalDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [location, setLocation] = useState('');
  const [instructions, setInstructions] = useState('');
  const [price, setPrice] = useState('200');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const onDateChange = (event: any, selectedDate?: Date) => {
    setShowDatePicker(false);
    if (selectedDate) {
      setInternalDate(selectedDate);
      const formattedDate = selectedDate.toLocaleDateString('en-GB'); // DD/MM/YYYY
      setDate(formattedDate);
    }
  };

  const onTimeChange = (event: any, selectedTime?: Date) => {
    setShowTimePicker(false);
    if (selectedTime) {
      const formattedTime = selectedTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true });
      setTime(formattedTime);
    }
  };

  const handleSubmit = async () => {
    if (!location || !date || !time) {
      Alert.alert('Error', 'Please fill in all required fields (Location, Date, Time)');
      return;
    }

    setIsSubmitting(true);
    try {
      const jobData = {
        title: `${selectedStaff} for Event at ${location}`,
        description: `${instructions}\nDate: ${date}\nTime: ${time}\nWorkers: ${numWorkers}\nRate: ₹${price}/hr`,
        requiredSkill: selectedStaff.toLowerCase(),
        location,
        price: (parseInt(price) || 0),
        maxWorkers: (parseInt(numWorkers) || 1),
      };

      const job = await createJob(jobData);
      router.replace({
        pathname: '/worker-availability',
        params: { jobId: job.id, skill: selectedStaff }
      });
    } catch (err) {
      Alert.alert('Error', 'Failed to create job requirement. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <PremiumHeader>
        <View style={styles.headerContent}>
           <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
              <Ionicons name="arrow-back" size={24} color="#FFF" />
           </TouchableOpacity>
           <Text style={styles.premiumHeaderTitle}>Post a Job</Text>
           <View style={{ width: 44 }} />
        </View>
      </PremiumHeader>

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          
          <Card>
            <Text style={styles.label}>Select Staff Category</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipContainer}>
              {STAFF_TYPES.map((type) => (
                <TouchableOpacity 
                  key={type} 
                  style={[
                    styles.chip, 
                    selectedStaff === type && styles.activeChip
                  ]}
                  onPress={() => setSelectedStaff(type)}
                >
                  <Text style={[
                    styles.chipText, 
                    selectedStaff === type && styles.activeChipText
                  ]}>{type}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </Card>

          <Card>
            <View style={styles.row}>
              <View style={[styles.formGroup, { flex: 1, marginRight: 10 }]}>
                <Text style={styles.label}>No. of Workers</Text>
                <TextInput 
                  style={styles.input} 
                  placeholder="e.g. 5" 
                  keyboardType="numeric"
                  value={numWorkers}
                  onChangeText={setNumWorkers}
                  placeholderTextColor={colors.text.light}
                />
              </View>
              <View style={[styles.formGroup, { flex: 1 }]}>
                <Text style={styles.label}>Duration (hrs)</Text>
                <TextInput 
                  style={styles.input} 
                  placeholder="e.g. 4" 
                  keyboardType="numeric"
                  value={duration}
                  onChangeText={setDuration}
                  placeholderTextColor={colors.text.light}
                />
              </View>
            </View>

            <View style={styles.row}>
              <View style={[styles.formGroup, { flex: 1, marginRight: 10 }]}>
                <Text style={styles.label}>Date</Text>
                <TouchableOpacity 
                  style={styles.input} 
                  onPress={() => setShowDatePicker(true)}
                >
                  <Text style={[
                    styles.inputValue, 
                    !date && { color: colors.text.light }
                  ]}>
                    {date || 'DD/MM/YYYY'}
                  </Text>
                </TouchableOpacity>
                {showDatePicker && (
                  <DateTimePicker
                    value={internalDate}
                    mode="date"
                    display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                    onChange={onDateChange}
                    minimumDate={new Date()}
                  />
                )}
              </View>
              <View style={[styles.formGroup, { flex: 1 }]}>
                <Text style={styles.label}>Start Time</Text>
                <TouchableOpacity 
                  style={styles.input} 
                  onPress={() => setShowTimePicker(true)}
                >
                  <Text style={[
                    styles.inputValue, 
                    !time && { color: colors.text.light }
                  ]}>
                    {time || 'HH:MM AM/PM'}
                  </Text>
                </TouchableOpacity>
                {showTimePicker && (
                  <DateTimePicker
                    value={internalDate}
                    mode="time"
                    is24Hour={false}
                    display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                    onChange={onTimeChange}
                  />
                )}
              </View>
            </View>
          </Card>

          <Card>
            <View style={styles.formGroup}>
              <Text style={styles.label}>Location</Text>
              <TextInput 
                style={styles.input} 
                placeholder="Full Event Address" 
                value={location}
                onChangeText={setLocation}
                placeholderTextColor={colors.text.light}
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Rate per Staff (₹/hr)</Text>
              <TextInput 
                style={styles.input} 
                placeholder="e.g. 200" 
                keyboardType="numeric"
                value={price}
                onChangeText={setPrice}
                placeholderTextColor={colors.text.light}
              />
            </View>
          </Card>

          <View style={styles.summaryCard}>
            <View style={styles.summaryIcon}>
               <Ionicons name="calculator" size={24} color={colors.primary.base} />
            </View>
            <View style={styles.summaryInfo}>
              <Text style={styles.summaryLabel}>Estimated Total Budget</Text>
              <Text style={styles.summaryValue}>₹{(parseInt(numWorkers) || 0) * (parseInt(duration) || 0) * (parseInt(price) || 0)}</Text>
              <Text style={styles.summaryNote}>({numWorkers} staff × {duration} hrs × ₹{price}/hr)</Text>
            </View>
          </View>

          <Button 
            title="Check Availability"
            onPress={handleSubmit}
            isLoading={isSubmitting}
            disabled={isSubmitting}
            icon={<Ionicons name="chevron-forward" size={18} color="#FFF" />}
          />
          <View style={{ height: 40 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.neutral.background },
  redHeader: { 
    backgroundColor: colors.primary.base, 
    paddingTop: Platform.OS === 'ios' ? 60 : (StatusBar.currentHeight || 24) + 10,
    paddingBottom: 25,
    borderBottomLeftRadius: 30, 
    borderBottomRightRadius: 30,
    ...shadows.md
  },
  headerContent: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20 },
  backBtn: { width: 44, height: 44, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 22 },
  premiumHeaderTitle: { fontSize: 24, fontWeight: '900', color: '#FFF' },
  scrollContent: { paddingHorizontal: 20, paddingTop: 10, paddingBottom: 40 },
  card: { backgroundColor: '#FFF', borderRadius: radius.card, padding: 20, ...shadows.card, marginBottom: 16 },
  formGroup: { marginBottom: 0 },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16 },
  label: { fontSize: 14, fontWeight: '800', color: colors.text.primary, marginBottom: 12 },
  input: { backgroundColor: colors.neutral.background, borderWidth: 1, borderColor: colors.neutral.divider, borderRadius: 12, padding: 16, fontSize: 15, color: colors.text.primary },
  inputValue: { fontSize: 15, color: colors.text.primary, fontWeight: '500' },
  chipContainer: { flexDirection: 'row', marginTop: 4 },
  chip: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 100, backgroundColor: colors.neutral.background, borderWidth: 1, borderColor: colors.neutral.divider, marginRight: 10 },
  activeChip: { backgroundColor: colors.primary.base, borderColor: colors.primary.base },
  chipText: { fontSize: 13, fontWeight: '700', color: colors.text.secondary },
  activeChipText: { color: '#FFF' },
  submitBtn: { flexDirection: 'row', backgroundColor: colors.primary.base, padding: 18, borderRadius: 16, alignItems: 'center', justifyContent: 'center', gap: 10, marginTop: 10, ...shadows.card },
  submitBtnText: { color: '#FFF', fontSize: 16, fontWeight: '800' },
  summaryCard: { flexDirection: 'row', backgroundColor: 'rgba(255,75,75,0.05)', padding: 20, borderRadius: 20, marginBottom: 20, alignItems: 'center', borderWidth: 1, borderColor: 'rgba(255,75,75,0.2)' },
  summaryIcon: { width: 48, height: 48, borderRadius: 24, backgroundColor: '#FFF', justifyContent: 'center', alignItems: 'center', marginRight: 16, ...shadows.card },
  summaryInfo: { flex: 1 },
  summaryLabel: { fontSize: 12, color: colors.primary.base, fontWeight: '800', marginBottom: 4, textTransform: 'uppercase', letterSpacing: 1 },
  summaryValue: { fontSize: 28, fontWeight: '800', color: colors.primary.base, marginBottom: 2 },
  summaryNote: { fontSize: 12, color: colors.text.light, fontStyle: 'italic' },
});
