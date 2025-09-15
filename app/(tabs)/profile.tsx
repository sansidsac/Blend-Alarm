import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React from 'react';
import {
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

export default function ProfileScreen() {
  const { state, logout, startPunishment } = useApp();
  const router = useRouter();

  const handleLogout = async () => {
    await logout();
    router.replace('/auth/login');
  };

  const handleDemoPunishment = async () => {
    await startPunishment('typing');
    // Navigation to punishment screen would happen here
  };

  if (!state.user) return null;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView}>
        <View style={styles.header}>
          <Text style={styles.title}>Profile</Text>
        </View>

        {/* User Info Card */}
        <Card style={styles.userCard}>
          <LinearGradient
            colors={[colors.primary, colors.secondary]}
            style={styles.userGradient}
          >
            <UserAvatar 
              user={state.user} 
              size="large" 
              showName={false}
            />
            <Text style={styles.userName}>{state.user.name}</Text>
            <Text style={styles.userEmail}>{state.user.email}</Text>
          </LinearGradient>
        </Card>

        {/* Stats Cards */}
        <View style={styles.statsContainer}>
          <Card style={styles.statCard}>
            <View style={styles.statContent}>
              <Ionicons name="trophy" size={32} color={colors.success} />
              <Text style={styles.statNumber}>{state.user.reliabilityScore}%</Text>
              <Text style={styles.statLabel}>Reliability Score</Text>
            </View>
          </Card>
          
          <Card style={styles.statCard}>
            <View style={styles.statContent}>
              <Ionicons name="flash" size={32} color={colors.error} />
              <Text style={styles.statNumber}>{state.user.punishmentCount}</Text>
              <Text style={styles.statLabel}>Total Punishments</Text>
            </View>
          </Card>
        </View>

        {/* Achievement Badges */}
        <Card style={styles.section}>
          <Text style={styles.sectionTitle}>Achievements</Text>
          <View style={styles.badgesContainer}>
            <View style={styles.badge}>
              <Ionicons name="star" size={24} color={colors.accent} />
              <Text style={styles.badgeText}>Early Bird</Text>
            </View>
            <View style={styles.badge}>
              <Ionicons name="people" size={24} color={colors.primary} />
              <Text style={styles.badgeText}>Team Player</Text>
            </View>
            <View style={styles.badge}>
              <Ionicons name="shield-checkmark" size={24} color={colors.success} />
              <Text style={styles.badgeText}>Reliable</Text>
            </View>
          </View>
        </Card>

        {/* Quick Actions */}
        <Card style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.actionsList}>
            <TouchableOpacity style={styles.actionItem}>
              <Ionicons name="notifications-outline" size={20} color={colors.textSecondary} />
              <Text style={styles.actionText}>Notification Settings</Text>
              <Ionicons name="chevron-forward" size={16} color={colors.textSecondary} />
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.actionItem}>
              <Ionicons name="moon-outline" size={20} color={colors.textSecondary} />
              <Text style={styles.actionText}>Sleep Settings</Text>
              <Ionicons name="chevron-forward" size={16} color={colors.textSecondary} />
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.actionItem} onPress={handleDemoPunishment}>
              <Ionicons name="flash-outline" size={20} color={colors.error} />
              <Text style={[styles.actionText, { color: colors.error }]}>Demo Punishment</Text>
              <Ionicons name="chevron-forward" size={16} color={colors.textSecondary} />
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.actionItem}>
              <Ionicons name="help-circle-outline" size={20} color={colors.textSecondary} />
              <Text style={styles.actionText}>Help & Support</Text>
              <Ionicons name="chevron-forward" size={16} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>
        </Card>

        {/* Logout Button */}
        <Button
          title="Logout"
          variant="danger"
          onPress={handleLogout}
          style={styles.logoutButton}
        />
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
  userCard: {
    padding: 0,
    marginBottom: spacing.lg,
  },
  userGradient: {
    padding: spacing.lg,
    borderRadius: borderRadius.lg,
    alignItems: 'center',
  },
  userName: {
    fontSize: fontSize['2xl'],
    fontWeight: '700',
    color: colors.background,
    marginTop: spacing.md,
  },
  userEmail: {
    fontSize: fontSize.base,
    color: colors.background,
    opacity: 0.9,
    marginTop: spacing.xs,
  },
  statsContainer: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  statCard: {
    flex: 1,
  },
  statContent: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: fontSize['2xl'],
    fontWeight: '700',
    color: colors.text,
    marginTop: spacing.sm,
  },
  statLabel: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    marginTop: spacing.xs,
    textAlign: 'center',
  },
  section: {
    marginBottom: spacing.lg,
  },
  sectionTitle: {
    fontSize: fontSize.xl,
    fontWeight: '600',
    color: colors.text,
    marginBottom: spacing.md,
  },
  badgesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  badge: {
    flex: 1,
    minWidth: '30%',
    alignItems: 'center',
    padding: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
  },
  badgeText: {
    fontSize: fontSize.sm,
    color: colors.text,
    marginTop: spacing.xs,
    textAlign: 'center',
  },
  actionsList: {
    gap: spacing.xs,
  },
  actionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  actionText: {
    flex: 1,
    fontSize: fontSize.base,
    color: colors.text,
    marginLeft: spacing.md,
  },
  logoutButton: {
    marginBottom: spacing.xl,
  },
});