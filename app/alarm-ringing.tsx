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
    View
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
              router.push('/punishment');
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
      '🎉 Success!',
      'Everyone woke up on time! Great job team! 🌟',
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
        colors={hasResponded 
          ? ['#667eea', '#764ba2', '#f093fb'] 
          : ['#ff6b6b', '#ee5a24', '#feca57']
        }
        style={styles.gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        {/* Animated Background Elements */}
        <View style={styles.backgroundElements}>
          <Animated.View 
            style={[
              styles.floatingElement,
              styles.element1,
              { transform: [{ scale: pulseAnim }, { rotate: `${timeLeft * 6}deg` }] }
            ]}
          />
          <Animated.View 
            style={[
              styles.floatingElement,
              styles.element2,
              { transform: [{ scale: pulseAnim }, { rotate: `${-timeLeft * 4}deg` }] }
            ]}
          />
          <Animated.View 
            style={[
              styles.floatingElement,
              styles.element3,
              { transform: [{ scale: pulseAnim }, { rotate: `${timeLeft * 8}deg` }] }
            ]}
          />
        </View>

        <Animated.View 
          style={[
            styles.content,
            { transform: [{ translateX: shakeAnim }] }
          ]}
        >
          {/* Enhanced Alarm Header */}
          <View style={styles.header}>
            <View style={styles.alarmIconContainer}>
              <Animated.View 
                style={[
                  styles.alarmIconGlow,
                  { transform: [{ scale: pulseAnim }] }
                ]}
              />
              <Animated.View 
                style={[
                  styles.alarmIcon,
                  { transform: [{ scale: pulseAnim }, { rotate: `${timeLeft * 3}deg` }] }
                ]}
              >
                <LinearGradient
                  colors={['#ffffff', '#f8f9fa']}
                  style={styles.iconGradient}
                >
                  <Ionicons 
                    name="alarm" 
                    size={72} 
                    color={hasResponded ? '#28a745' : '#dc3545'} 
                  />
                </LinearGradient>
              </Animated.View>
            </View>
            
            <View style={styles.headerTextContainer}>
              <Text style={styles.alarmTitle}>{alarmName}</Text>
              <View style={styles.timeContainer}>
                <Ionicons name="time" size={20} color="rgba(255,255,255,0.9)" />
                <Text style={styles.alarmTime}>{alarmTime}</Text>
              </View>
            </View>
          </View>

          {/* Enhanced Countdown */}
          <Card style={[styles.countdownCard, styles.glassCard]}>
            <View style={styles.countdownHeader}>
              <Ionicons 
                name={hasResponded ? "checkmark-circle" : "timer"} 
                size={24} 
                color={hasResponded ? colors.success : colors.error} 
              />
              <Text style={styles.countdownLabel}>
                {hasResponded ? '✅ Waiting for others...' : '⏰ Time to respond:'}
              </Text>
            </View>
            <View style={styles.timerContainer}>
              <Text style={[
                styles.countdownTime,
                { 
                  color: timeLeft <= 10 ? '#ff3b30' : timeLeft <= 30 ? '#ff9500' : '#007aff',
                  textShadowColor: 'rgba(0,0,0,0.3)',
                  textShadowOffset: { width: 2, height: 2 },
                  textShadowRadius: 4,
                }
              ]}>
                {formatTime(timeLeft)}
              </Text>
              <View style={[styles.progressBar, { backgroundColor: 'rgba(255,255,255,0.3)' }]}>
                <View 
                  style={[
                    styles.progressFill, 
                    { 
                      width: `${(timeLeft / 60) * 100}%`,
                      backgroundColor: timeLeft <= 10 ? '#ff3b30' : timeLeft <= 30 ? '#ff9500' : '#007aff'
                    }
                  ]} 
                />
              </View>
            </View>
            
            {!hasResponded && (
              <View style={styles.urgencyContainer}>
                <Text style={styles.countdownWarning}>
                  {timeLeft <= 10 ? '🚨 URGENT! ' : timeLeft <= 30 ? '⚠️ Hurry! ' : '💭 '}
                  Respond now or face punishment!
                </Text>
              </View>
            )}
          </Card>

          {/* Enhanced Group Status */}
          <Card style={[styles.groupCard, styles.glassCard]}>
            <View style={styles.groupHeader}>
              <Ionicons name="people" size={24} color={colors.primary} />
              <Text style={styles.groupTitle}>Group Status</Text>
              <View style={styles.responseBadge}>
                <Text style={styles.badgeText}>
                  {groupStatuses.filter(s => s.hasResponded).length}/{groupStatuses.length}
                </Text>
              </View>
            </View>
            
            <View style={styles.membersGrid}>
              {groupStatuses.map((status, index) => (
                <Animated.View 
                  key={status.user.id} 
                  style={[
                    styles.memberStatus,
                    {
                      transform: [{ 
                        scale: status.hasResponded ? 1 : pulseAnim 
                      }]
                    }
                  ]}
                >
                  <View style={styles.avatarContainer}>
                    <UserAvatar 
                      user={status.user} 
                      size="medium"
                      showName
                    />
                    <View style={[
                      styles.statusIndicator,
                      { 
                        backgroundColor: getResponseColor(status.hasResponded),
                        shadowColor: getResponseColor(status.hasResponded),
                        shadowOffset: { width: 0, height: 2 },
                        shadowOpacity: 0.5,
                        shadowRadius: 4,
                        elevation: 5,
                      }
                    ]}>
                      <Ionicons 
                        name={status.hasResponded ? "checkmark" : "close"} 
                        size={12} 
                        color={colors.background} 
                      />
                    </View>
                  </View>
                  
                  {status.hasResponded && status.responseTime && (
                    <View style={styles.responseTimeContainer}>
                      <Ionicons name="time" size={12} color={colors.success} />
                      <Text style={styles.responseTime}>
                        {status.responseTime.toLocaleTimeString([], { 
                          hour: '2-digit', 
                          minute: '2-digit',
                          second: '2-digit'
                        })}
                      </Text>
                    </View>
                  )}
                </Animated.View>
              ))}
            </View>
            
            <View style={styles.groupSummary}>
              <LinearGradient
                colors={['rgba(255,255,255,0.1)', 'rgba(255,255,255,0.05)']}
                style={styles.summaryGradient}
              >
                <Ionicons 
                  name={groupStatuses.every(s => s.hasResponded) ? "checkmark-circle" : "time"} 
                  size={16} 
                  color={groupStatuses.every(s => s.hasResponded) ? colors.success : colors.warning} 
                />
                <Text style={styles.summaryText}>
                  {groupStatuses.filter(s => s.hasResponded).length} of {groupStatuses.length} members responded
                </Text>
              </LinearGradient>
            </View>
          </Card>

          {/* Enhanced Action Buttons */}
          <View style={styles.buttonContainer}>
            {!hasResponded ? (
              <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
                <Button
                  title="🌅 I'm Awake!"
                  onPress={handleDismiss}
                  style={[styles.dismissButton, styles.primaryActionButton]}
                  size="large"
                  gradient
                />
              </Animated.View>
            ) : (
              <View style={[styles.waitingContainer, styles.glassCard]}>
                <View style={styles.checkmarkContainer}>
                  <Ionicons name="checkmark-circle" size={32} color={colors.success} />
                </View>
                <View>
                  <Text style={styles.waitingText}>
                    ✅ You're awake!
                  </Text>
                  <Text style={styles.waitingSubtext}>
                    Waiting for your teammates...
                  </Text>
                </View>
              </View>
            )}
            
            <TouchableOpacity 
              style={[styles.snoozeButton, styles.dangerButton]}
              onPress={() => {
                Alert.alert(
                  '😴 Snooze Warning',
                  'Snoozing will disappoint your group and may result in punishment! Are you sure?',
                  [
                    { text: 'Cancel', style: 'cancel' },
                    { 
                      text: 'Snooze Anyway', 
                      style: 'destructive',
                      onPress: () => {
                        router.push('/punishment');
                      }
                    }
                  ]
                );
              }}
            >
              <Ionicons name="bed" size={20} color="rgba(255,255,255,0.9)" />
              <Text style={styles.snoozeText}>😴 Snooze (Risky!)</Text>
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
    fontSize: fontSize['4xl'],
    fontWeight: '800',
    color: colors.background,
    textAlign: 'center',
    marginBottom: spacing.xs,
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 8,
  },
  alarmTime: {
    fontSize: fontSize.lg,
    color: 'rgba(255,255,255,0.95)',
    fontWeight: '600',
    marginLeft: spacing.sm,
  },
  countdownCard: {
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  countdownLabel: {
    fontSize: fontSize.base,
    color: colors.text,
    marginLeft: spacing.sm,
    fontWeight: '600',
  },
  countdownTime: {
    fontSize: 64,
    fontWeight: '800',
    marginBottom: spacing.sm,
    fontFamily: 'monospace',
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
    color: colors.background,
    fontWeight: '600',
    marginLeft: spacing.sm,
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
  // Enhanced UI Styles
  backgroundElements: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 0,
  },
  floatingElement: {
    position: 'absolute',
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  element1: {
    top: '10%',
    left: '10%',
    width: 60,
    height: 60,
    borderRadius: 30,
  },
  element2: {
    top: '20%',
    right: '15%',
    width: 100,
    height: 100,
    borderRadius: 50,
  },
  element3: {
    bottom: '15%',
    left: '20%',
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  alarmIconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
    position: 'relative',
  },
  alarmIconGlow: {
    position: 'absolute',
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    zIndex: 0,
  },
  iconGradient: {
    width: 100,
    height: 100,
    borderRadius: 50,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 15,
  },
  headerTextContainer: {
    alignItems: 'center',
  },
  timeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.lg,
    marginTop: spacing.sm,
  },
  glassCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    borderColor: 'rgba(255, 255, 255, 0.3)',
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 10,
  },
  countdownHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  timerContainer: {
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  progressBar: {
    width: '100%',
    height: 8,
    borderRadius: 4,
    marginTop: spacing.sm,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  urgencyContainer: {
    backgroundColor: 'rgba(255, 59, 48, 0.15)',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: 'rgba(255, 59, 48, 0.3)',
  },
  groupHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  responseBadge: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.md,
    minWidth: 30,
    alignItems: 'center',
  },
  badgeText: {
    color: colors.background,
    fontSize: fontSize.sm,
    fontWeight: '700',
  },
  avatarContainer: {
    position: 'relative',
    alignItems: 'center',
  },
  responseTimeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(40, 167, 69, 0.1)',
    paddingHorizontal: spacing.xs,
    paddingVertical: 2,
    borderRadius: borderRadius.sm,
    marginTop: spacing.xs,
  },
  summaryGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.md,
  },
  primaryActionButton: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 12,
  },
  checkmarkContainer: {
    marginRight: spacing.md,
  },
  waitingSubtext: {
    fontSize: fontSize.sm,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 2,
  },
  dangerButton: {
    backgroundColor: 'rgba(255, 59, 48, 0.2)',
    borderColor: 'rgba(255, 59, 48, 0.4)',
    borderWidth: 1,
  },
});