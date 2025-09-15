import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    Alert,
    Animated,
    SafeAreaView,
    StyleSheet,
    Text,
    TouchableOpacity,
    Vibration,
    View,
} from 'react-native';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { UserAvatar } from '../components/UserAvatar';
import { borderRadius, colors, fontSize, spacing } from '../constants/theme';
import { useApp } from '../context/AppContext';
import { User } from '../types';

interface GroupMemberStatus {
  user: User;
  hasResponded: boolean;
  responseTime?: Date;
}

export default function AlarmRingingScreen() {
  const [timeLeft, setTimeLeft] = useState(60); // 60 seconds timeout
  const [hasResponded, setHasResponded] = useState(false);
  const [groupStatuses, setGroupStatuses] = useState<GroupMemberStatus[]>([]);
  const [pulseAnim] = useState(new Animated.Value(1));
  const [shakeAnim] = useState(new Animated.Value(0));
  const [alarmName] = useState('Morning Workout');
  const [alarmTime] = useState('07:00 AM');

  const { state, startPunishment } = useApp();
  const router = useRouter();

  useEffect(() => {
    // Initialize group statuses
    if (state.groups.length > 0) {
      const firstGroup = state.groups[0];
      const statuses = firstGroup.members.map(member => ({
        user: member,
        hasResponded: member.id === state.user?.id ? false : Math.random() > 0.3, // Mock responses
        responseTime: member.id !== state.user?.id && Math.random() > 0.3 ? new Date() : undefined,
      }));
      setGroupStatuses(statuses);
    }

    // Start alarm animations
    startPulseAnimation();
    startShakeAnimation();
    startVibrationPattern();

    // Countdown timer
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          handleTimeout();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    // Mock other users responding over time
    const responseTimer = setInterval(() => {
      setGroupStatuses(prev => prev.map(status => {
        if (!status.hasResponded && status.user.id !== state.user?.id && Math.random() > 0.7) {
          return {
            ...status,
            hasResponded: true,
            responseTime: new Date(),
          };
        }
        return status;
      }));
    }, 2000);

    return () => {
      clearInterval(timer);
      clearInterval(responseTimer);
      Vibration.cancel();
    };
  }, []);

  useEffect(() => {
    // Check if all users have responded
    const allResponded = groupStatuses.every(status => status.hasResponded);
    if (allResponded && hasResponded && groupStatuses.length > 0) {
      handleAllResponded();
    }
  }, [groupStatuses, hasResponded]);

  const startPulseAnimation = () => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.2,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    ).start();
  };

  const startShakeAnimation = () => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(shakeAnim, {
          toValue: 10,
          duration: 100,
          useNativeDriver: true,
        }),
        Animated.timing(shakeAnim, {
          toValue: -10,
          duration: 100,
          useNativeDriver: true,
        }),
        Animated.timing(shakeAnim, {
          toValue: 0,
          duration: 100,
          useNativeDriver: true,
        }),
      ])
    ).start();
  };

  const startVibrationPattern = () => {
    // Continuous vibration pattern
    const pattern = [500, 500, 500, 500];
    Vibration.vibrate(pattern, true);
  };

  const handleDismiss = () => {
    if (!hasResponded) {
      setHasResponded(true);
      Vibration.cancel();
      
      // Update user's status
      setGroupStatuses(prev => prev.map(status => 
        status.user.id === state.user?.id 
          ? { ...status, hasResponded: true, responseTime: new Date() }
          : status
      ));
    }
  };

  const handleTimeout = () => {
    if (!hasResponded) {
      // User failed to respond - they get punished
      Alert.alert(
        'Time\'s Up!',
        'You didn\'t respond to the alarm in time. Choose your punishment.',
        [
          {
            text: 'Accept Punishment',
            onPress: () => {
              Vibration.cancel();
              router.replace('/punishment/index');
            }
          }
        ],
        { cancelable: false }
      );
    }
  };

  const handleAllResponded = () => {
    Vibration.cancel();
    Alert.alert(
      'Success!',
      'Everyone woke up on time! Great job team!',
      [
        {
          text: 'Continue',
          onPress: () => router.replace('/(tabs)')
        }
      ]
    );
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getResponseColor = (hasResponded: boolean) => {
    return hasResponded ? colors.success : colors.error;
  };

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient
        colors={hasResponded ? [colors.success, colors.primary] : [colors.error, colors.secondary]}
        style={styles.gradient}
      >
        <Animated.View 
          style={[
            styles.content,
            { transform: [{ translateX: shakeAnim }] }
          ]}
        >
          {/* Alarm Header */}
          <View style={styles.header}>
            <Animated.View 
              style={[
                styles.alarmIcon,
                { transform: [{ scale: pulseAnim }] }
              ]}
            >
              <Ionicons 
                name="alarm" 
                size={64} 
                color={colors.background} 
              />
            </Animated.View>
            <Text style={styles.alarmTitle}>{alarmName}</Text>
            <Text style={styles.alarmTime}>{alarmTime}</Text>
          </View>

          {/* Countdown */}
          <Card style={styles.countdownCard}>
            <Text style={styles.countdownLabel}>
              {hasResponded ? 'Waiting for others...' : 'Time to respond:'}
            </Text>
            <Text style={[
              styles.countdownTime,
              { color: timeLeft <= 10 ? colors.error : colors.text }
            ]}>
              {formatTime(timeLeft)}
            </Text>
            
            {!hasResponded && (
              <Text style={styles.countdownWarning}>
                Respond now or face punishment!
              </Text>
            )}
          </Card>

          {/* Group Status */}
          <Card style={styles.groupCard}>
            <Text style={styles.groupTitle}>Group Status</Text>
            <View style={styles.membersGrid}>
              {groupStatuses.map((status) => (
                <View key={status.user.id} style={styles.memberStatus}>
                  <UserAvatar 
                    user={status.user} 
                    size="medium"
                    showName
                  />
                  <View style={[
                    styles.statusIndicator,
                    { backgroundColor: getResponseColor(status.hasResponded) }
                  ]}>
                    <Ionicons 
                      name={status.hasResponded ? "checkmark" : "close"} 
                      size={12} 
                      color={colors.background} 
                    />
                  </View>
                  {status.hasResponded && status.responseTime && (
                    <Text style={styles.responseTime}>
                      {status.responseTime.toLocaleTimeString([], { 
                        hour: '2-digit', 
                        minute: '2-digit',
                        second: '2-digit'
                      })}
                    </Text>
                  )}
                </View>
              ))}
            </View>
            
            <View style={styles.groupSummary}>
              <Text style={styles.summaryText}>
                {groupStatuses.filter(s => s.hasResponded).length} of {groupStatuses.length} responded
              </Text>
            </View>
          </Card>

          {/* Action Buttons */}
          <View style={styles.buttonContainer}>
            {!hasResponded ? (
              <Button
                title="I'm Awake!"
                onPress={handleDismiss}
                style={styles.dismissButton}
                size="large"
                gradient
              />
            ) : (
              <View style={styles.waitingContainer}>
                <Ionicons name="checkmark-circle" size={24} color={colors.background} />
                <Text style={styles.waitingText}>
                  You responded! Waiting for others...
                </Text>
              </View>
            )}
            
            <TouchableOpacity 
              style={styles.snoozeButton}
              onPress={() => {
                Alert.alert(
                  'Snooze Warning',
                  'Snoozing will disappoint your group and may result in punishment!',
                  [
                    { text: 'Cancel', style: 'cancel' },
                    { 
                      text: 'Snooze Anyway', 
                      style: 'destructive',
                      onPress: () => {
                        router.replace('/punishment/index');
                      }
                    }
                  ]
                );
              }}
            >
              <Ionicons name="time-outline" size={20} color={colors.background} />
              <Text style={styles.snoozeText}>Snooze (Risky!)</Text>
            </TouchableOpacity>
          </View>

          {/* Punishment Warning */}
          {timeLeft <= 15 && !hasResponded && (
            <Card style={styles.warningCard}>
              <Ionicons name="warning" size={24} color={colors.error} />
              <Text style={styles.warningText}>
                ⚠️ 15 seconds left! Respond now or choose a punishment!
              </Text>
            </Card>
          )}
        </Animated.View>
      </LinearGradient>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gradient: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xl,
  },
  header: {
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  alarmIcon: {
    marginBottom: spacing.lg,
  },
  alarmTitle: {
    fontSize: fontSize['3xl'],
    fontWeight: '700',
    color: colors.background,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  alarmTime: {
    fontSize: fontSize.xl,
    color: colors.background,
    opacity: 0.9,
  },
  countdownCard: {
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  countdownLabel: {
    fontSize: fontSize.base,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
  },
  countdownTime: {
    fontSize: fontSize['4xl'],
    fontWeight: '700',
    marginBottom: spacing.sm,
  },
  countdownWarning: {
    fontSize: fontSize.sm,
    color: colors.error,
    textAlign: 'center',
    fontWeight: '500',
  },
  groupCard: {
    marginBottom: spacing.lg,
  },
  groupTitle: {
    fontSize: fontSize.lg,
    fontWeight: '600',
    color: colors.text,
    marginBottom: spacing.md,
    textAlign: 'center',
  },
  membersGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  memberStatus: {
    alignItems: 'center',
    position: 'relative',
  },
  statusIndicator: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.background,
  },
  responseTime: {
    fontSize: fontSize.xs,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  groupSummary: {
    alignItems: 'center',
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  summaryText: {
    fontSize: fontSize.base,
    color: colors.text,
    fontWeight: '500',
  },
  buttonContainer: {
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  dismissButton: {
    backgroundColor: colors.background,
  },
  waitingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
    backgroundColor: colors.background + '20',
    borderRadius: borderRadius.lg,
  },
  waitingText: {
    fontSize: fontSize.base,
    color: colors.background,
    marginLeft: spacing.sm,
    fontWeight: '500',
  },
  snoozeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.md,
    backgroundColor: colors.background + '20',
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.background + '40',
  },
  snoozeText: {
    fontSize: fontSize.base,
    color: colors.background,
    marginLeft: spacing.sm,
    fontWeight: '500',
  },
  warningCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.error + '20',
    borderColor: colors.error,
    borderWidth: 2,
  },
  warningText: {
    flex: 1,
    fontSize: fontSize.base,
    color: colors.error,
    marginLeft: spacing.sm,
    fontWeight: '600',
  },
});