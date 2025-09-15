import { Ionicons } from '@expo/vector-icons';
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
import { colors, fontSize, spacing } from '../../constants/theme';
import { useApp } from '../../context/AppContext';

export default function GroupsScreen() {
  const { state, createGroup, joinGroup } = useApp();

  const handleCreateGroup = () => {
    // For demo, create a mock group
    createGroup('Morning Warriors');
  };

  const handleJoinGroup = () => {
    // For demo, join a mock group
    joinGroup('DEMO123');
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView}>
        <View style={styles.header}>
          <Text style={styles.title}>Groups</Text>
          <Text style={styles.subtitle}>Manage your alarm groups</Text>
        </View>

        <View style={styles.actionButtons}>
          <Button
            title="Create Group"
            onPress={handleCreateGroup}
            style={styles.actionButton}
            gradient
          />
          <Button
            title="Join Group"
            variant="outline"
            onPress={handleJoinGroup}
            style={styles.actionButton}
          />
        </View>

        {state.groups.length > 0 ? (
          <View style={styles.groupsList}>
            {state.groups.map((group) => (
              <Card key={group.id} style={styles.groupCard}>
                <View style={styles.groupHeader}>
                  <View>
                    <Text style={styles.groupName}>{group.name}</Text>
                    <Text style={styles.groupCode}>Code: {group.code}</Text>
                  </View>
                  <TouchableOpacity>
                    <Ionicons name="settings-outline" size={20} color={colors.textSecondary} />
                  </TouchableOpacity>
                </View>
                
                <View style={styles.groupMembers}>
                  <Text style={styles.membersTitle}>Members ({group.members.length})</Text>
                  <View style={styles.membersList}>
                    {group.members.map((member) => (
                      <UserAvatar
                        key={member.id}
                        user={member}
                        size="medium"
                        showName
                        showScore
                      />
                    ))}
                  </View>
                </View>
              </Card>
            ))}
          </View>
        ) : (
          <Card style={styles.emptyState}>
            <Ionicons name="people-outline" size={64} color={colors.textSecondary} />
            <Text style={styles.emptyTitle}>No Groups Yet</Text>
            <Text style={styles.emptyDescription}>
              Create your first group or join an existing one to start setting up shared alarms!
            </Text>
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
  actionButtons: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  actionButton: {
    flex: 1,
  },
  groupsList: {
    gap: spacing.md,
  },
  groupCard: {
    marginBottom: spacing.md,
  },
  groupHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.lg,
  },
  groupName: {
    fontSize: fontSize.xl,
    fontWeight: '600',
    color: colors.text,
  },
  groupCode: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  groupMembers: {
    marginTop: spacing.md,
  },
  membersTitle: {
    fontSize: fontSize.base,
    fontWeight: '600',
    color: colors.text,
    marginBottom: spacing.md,
  },
  membersList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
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
});