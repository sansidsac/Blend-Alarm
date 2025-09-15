import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import {
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Switch,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { colors, fontSize, spacing } from '../../constants/theme';
import { useApp } from '../../context/AppContext';

export default function AlarmsScreen() {
  const { state, createAlarm } = useApp();

  const handleCreateAlarm = () => {
    // For demo, create a mock alarm
    if (state.groups.length > 0) {
      createAlarm(state.groups[0].id, 'Morning Workout', '07:00', [1, 2, 3, 4, 5]);
    }
  };

  const getDayNames = (days: number[]) => {
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    return days.map(day => dayNames[day]).join(', ');
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView}>
        <View style={styles.header}>
          <Text style={styles.title}>Alarms</Text>
          <Text style={styles.subtitle}>Manage your group alarms</Text>
        </View>

        {state.groups.length > 0 && (
          <Button
            title="Create New Alarm"
            onPress={handleCreateAlarm}
            style={styles.createButton}
            gradient
          />
        )}

        {state.alarms.length > 0 ? (
          <View style={styles.alarmsList}>
            {state.alarms.map((alarm) => {
              const group = state.groups.find(g => g.id === alarm.groupId);
              return (
                <Card key={alarm.id} style={styles.alarmCard}>
                  <View style={styles.alarmHeader}>
                    <View style={styles.alarmInfo}>
                      <Text style={styles.alarmName}>{alarm.name}</Text>
                      <Text style={styles.alarmGroup}>
                        Group: {group?.name || 'Unknown'}
                      </Text>
                    </View>
                    <Switch
                      value={alarm.isActive}
                      onValueChange={() => {}}
                      trackColor={{ false: colors.border, true: colors.primary }}
                      thumbColor={alarm.isActive ? colors.background : colors.textSecondary}
                    />
                  </View>
                  
                  <View style={styles.alarmDetails}>
                    <View style={styles.timeContainer}>
                      <Text style={styles.alarmTime}>{alarm.time}</Text>
                      <Text style={styles.alarmDays}>
                        {getDayNames(alarm.days)}
                      </Text>
                    </View>
                    
                    <TouchableOpacity style={styles.settingsButton}>
                      <Ionicons name="settings-outline" size={20} color={colors.textSecondary} />
                    </TouchableOpacity>
                  </View>
                </Card>
              );
            })}
          </View>
        ) : (
          <Card style={styles.emptyState}>
            <Ionicons name="alarm-outline" size={64} color={colors.textSecondary} />
            <Text style={styles.emptyTitle}>No Alarms Set</Text>
            <Text style={styles.emptyDescription}>
              {state.groups.length > 0 
                ? 'Create your first group alarm to wake up together!'
                : 'Join or create a group first to set up shared alarms.'
              }
            </Text>
            {state.groups.length === 0 && (
              <Text style={styles.emptyHint}>
                Go to Groups tab to get started.
              </Text>
            )}
          </Card>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  scrollView: {
    flex: 1,
    paddingHorizontal: spacing.md,
  },
  header: {
    paddingVertical: spacing.lg,
  },
  title: {
    fontSize: fontSize['3xl'],
    fontWeight: '700',
    color: colors.text,
  },
  subtitle: {
    fontSize: fontSize.base,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  createButton: {
    marginBottom: spacing.lg,
  },
  alarmsList: {
    gap: spacing.md,
  },
  alarmCard: {
    marginBottom: spacing.md,
  },
  alarmHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.md,
  },
  alarmInfo: {
    flex: 1,
  },
  alarmName: {
    fontSize: fontSize.lg,
    fontWeight: '600',
    color: colors.text,
  },
  alarmGroup: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  alarmDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  timeContainer: {
    flex: 1,
  },
  alarmTime: {
    fontSize: fontSize['2xl'],
    fontWeight: '700',
    color: colors.primary,
  },
  alarmDays: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  settingsButton: {
    padding: spacing.sm,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: spacing.xxl,
  },
  emptyTitle: {
    fontSize: fontSize.xl,
    fontWeight: '600',
    color: colors.text,
    marginTop: spacing.lg,
  },
  emptyDescription: {
    fontSize: fontSize.base,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: spacing.sm,
  },
  emptyHint: {
    fontSize: fontSize.sm,
    color: colors.primary,
    textAlign: 'center',
    marginTop: spacing.sm,
    fontWeight: '600',
  },
});