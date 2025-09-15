import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React from 'react';
import {
    Alert,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { UserAvatar } from '../../components/UserAvatar';
import { borderRadius, colors, fontSize, spacing } from '../../constants/theme';
import { useApp } from '../../context/AppContext';

export default function HomeScreen() {
  const { state, logout } = useApp();
  const router = useRouter();

  const upcomingAlarms = state.alarms.filter(alarm => alarm.isActive).slice(0, 3);
  const recentGroups = state.groups.slice(0, 2);

  const handleLogout = async () => {
    await logout();
    router.replace('/auth/login');
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Good morning,</Text>
            <Text style={styles.userName}>{state.user?.name}!</Text>
          </View>
          <TouchableOpacity onPress={handleLogout}>
            <Ionicons name="log-out-outline" size={24} color={colors.text} />
          </TouchableOpacity>
        </View>

        {/* Stats Cards */}
        <View style={styles.statsContainer}>
          <Card style={styles.statCard}>
            <LinearGradient
              colors={[colors.primary, colors.primaryLight]}
              style={styles.statGradient}
            >
              <Text style={styles.statNumber}>{state.user?.reliabilityScore || 0}%</Text>
              <Text style={styles.statLabel}>Reliability Score</Text>
            </LinearGradient>
          </Card>
          
          <Card style={styles.statCard}>
            <LinearGradient
              colors={[colors.secondary, colors.accent]}
              style={styles.statGradient}
            >
              <Text style={styles.statNumber}>{state.user?.punishmentCount || 0}</Text>
              <Text style={styles.statLabel}>Punishments</Text>
            </LinearGradient>
          </Card>
        </View>

        {/* Quick Actions */}
        <Card style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.actionGrid}>
            <TouchableOpacity 
              style={styles.actionItem}
              onPress={() => Alert.alert('Demo', 'Create Group feature - This would open group creation flow')}
            >
              <Ionicons name="add-circle" size={32} color={colors.primary} />
              <Text style={styles.actionText}>Create Group</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.actionItem}
              onPress={() => Alert.alert('Demo', 'Join Group feature - This would open group joining flow')}
            >
              <Ionicons name="enter" size={32} color={colors.secondary} />
              <Text style={styles.actionText}>Join Group</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.actionItem}
              onPress={() => Alert.alert('Demo', 'New Alarm feature - This would open alarm creation flow')}
            >
              <Ionicons name="alarm-outline" size={32} color={colors.accent} />
              <Text style={styles.actionText}>New Alarm</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.actionItem}
              onPress={() => router.push('/alarm-ringing')}
            >
              <Ionicons name="flash" size={32} color={colors.error} />
              <Text style={styles.actionText}>Demo Punishment</Text>
            </TouchableOpacity>
          </View>
          
          <View style={styles.demoContainer}>
            <Button
              title="🚨 Simulate Group Alarm!"
              onPress={() => router.push('/alarm-ringing')}
              style={styles.demoButton}
              gradient
            />
          </View>
        </Card>

        {/* Recent Groups */}
        {recentGroups.length > 0 && (
          <Card style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Your Groups</Text>
              <TouchableOpacity onPress={() => Alert.alert('Demo', 'Groups feature - This would show all groups')}>
                <Text style={styles.seeAllText}>See All</Text>
              </TouchableOpacity>
            </View>
            
            {recentGroups.map((group) => (
              <TouchableOpacity key={group.id} style={styles.groupItem}>
                <View style={styles.groupInfo}>
                  <Text style={styles.groupName}>{group.name}</Text>
                  <Text style={styles.groupMembers}>
                    {group.members.length} members
                  </Text>
                </View>
                <View style={styles.groupMembers}>
                  {group.members.slice(0, 3).map((member) => (
                    <UserAvatar 
                      key={member.id} 
                      user={member} 
                      size="small" 
                    />
                  ))}
                </View>
              </TouchableOpacity>
            ))}
          </Card>
        )}

        {/* Upcoming Alarms */}
        {upcomingAlarms.length > 0 && (
          <Card style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Upcoming Alarms</Text>
              <TouchableOpacity onPress={() => Alert.alert('Demo', 'Alarms feature - This would show all alarms')}>
                <Text style={styles.seeAllText}>See All</Text>
              </TouchableOpacity>
            </View>
            
            {upcomingAlarms.map((alarm) => (
              <View key={alarm.id} style={styles.alarmItem}>
                <View style={styles.alarmInfo}>
                  <Text style={styles.alarmName}>{alarm.name}</Text>
                  <Text style={styles.alarmTime}>{alarm.time}</Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
              </View>
            ))}
          </Card>
        )}

        {/* Empty State */}
        {state.groups.length === 0 && (
          <Card style={styles.emptyState}>
            <Ionicons name="people-outline" size={64} color={colors.textSecondary} />
            <Text style={styles.emptyTitle}>No Groups Yet</Text>
            <Text style={styles.emptyDescription}>
              Create or join a group to start setting up shared alarms with friends!
            </Text>
            <Button
              title="Get Started"
              onPress={() => Alert.alert('Demo', 'Create Group feature - This would open group creation flow')}
              style={styles.emptyButton}
            />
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.lg,
  },
  greeting: {
    fontSize: fontSize.base,
    color: colors.textSecondary,
  },
  userName: {
    fontSize: fontSize['2xl'],
    fontWeight: '700',
    color: colors.text,
  },
  statsContainer: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  statCard: {
    flex: 1,
    padding: 0,
  },
  statGradient: {
    padding: spacing.lg,
    borderRadius: borderRadius.lg,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: fontSize['3xl'],
    fontWeight: '700',
    color: colors.background,
  },
  statLabel: {
    fontSize: fontSize.sm,
    color: colors.background,
    opacity: 0.9,
    marginTop: spacing.xs,
  },
  section: {
    marginBottom: spacing.lg,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  sectionTitle: {
    fontSize: fontSize.xl,
    fontWeight: '600',
    color: colors.text,
  },
  seeAllText: {
    fontSize: fontSize.sm,
    color: colors.primary,
    fontWeight: '600',
  },
  actionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  actionItem: {
    flex: 1,
    minWidth: '45%',
    alignItems: 'center',
    padding: spacing.lg,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
  },
  actionText: {
    fontSize: fontSize.sm,
    color: colors.text,
    marginTop: spacing.sm,
    textAlign: 'center',
  },
  groupItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  groupInfo: {
    flex: 1,
  },
  groupName: {
    fontSize: fontSize.base,
    fontWeight: '600',
    color: colors.text,
  },
  groupMembers: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  alarmItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  alarmInfo: {
    flex: 1,
  },
  alarmName: {
    fontSize: fontSize.base,
    fontWeight: '600',
    color: colors.text,
  },
  alarmTime: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    marginTop: spacing.xs,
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
    marginBottom: spacing.lg,
  },
  emptyButton: {
    minWidth: 120,
  },
  demoContainer: {
    padding: spacing.lg,
    alignItems: 'center',
  },
  demoButton: {
    width: '100%',
    maxWidth: 300,
  },
});