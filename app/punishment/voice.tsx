import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    Alert,
    SafeAreaView,
    StyleSheet,
    Text,
    TouchableOpacity,
    Vibration,
    View,
} from 'react-native';
import Confetti from 'react-native-confetti-cannon';
import { Card } from '../../components/Card';
import { borderRadius, colors, fontSize, spacing } from '../../constants/theme';
import { useApp } from '../../context/AppContext';

const tongueTwisters = [
  {
    text: "Red leather, yellow leather, red leather, yellow leather",
    difficulty: "Medium",
    attempts: 3,
  },
  {
    text: "She sells seashells by the seashore. The shells she sells are seashells I'm sure",
    difficulty: "Easy",
    attempts: 2,
  },
  {
    text: "How much wood would a woodchuck chuck if a woodchuck could chuck wood?",
    difficulty: "Hard",
    attempts: 4,
  },
  {
    text: "Peter Piper picked a peck of pickled peppers. A peck of pickled peppers Peter Piper picked",
    difficulty: "Hard",
    attempts: 4,
  },
  {
    text: "Fuzzy Wuzzy was a bear. Fuzzy Wuzzy had no hair. Fuzzy Wuzzy wasn't very fuzzy, was he?",
    difficulty: "Medium",
    attempts: 3,
  },
];

export default function VoicePunishmentScreen() {
  const [currentTwister, setCurrentTwister] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [maxAttempts, setMaxAttempts] = useState(3);
  const [gameCompleted, setGameCompleted] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [startTime, setStartTime] = useState<Date | null>(null);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);

  const { completePunishment } = useApp();
  const router = useRouter();

  useEffect(() => {
    const twister = tongueTwisters[Math.floor(Math.random() * tongueTwisters.length)];
    setCurrentTwister(tongueTwisters.indexOf(twister));
    setMaxAttempts(twister.attempts);
    setStartTime(new Date());
    requestMicrophonePermission();
  }, []);

  const requestMicrophonePermission = async () => {
    try {
      // This is a mock implementation - in a real app you'd use expo-av or similar
      setHasPermission(true);
    } catch (error) {
      setHasPermission(false);
      Alert.alert('Permission Required', 'Microphone access is required for this punishment.');
    }
  };

  const startRecording = async () => {
    if (!hasPermission) {
      Alert.alert('No Permission', 'Microphone permission is required.');
      return;
    }

    setIsRecording(true);
    setRecordingTime(0);
    
    // Start recording timer
    const timer = setInterval(() => {
      setRecordingTime(prev => {
        if (prev >= 10) { // Max 10 seconds
          stopRecording();
          return prev;
        }
        return prev + 1;
      });
    }, 1000);

    // Auto-stop after 10 seconds
    setTimeout(() => {
      if (isRecording) {
        stopRecording();
      }
    }, 10000);
  };

  const stopRecording = () => {
    setIsRecording(false);
    setRecordingTime(0);
    
    // Mock analysis - in real app, this would use speech recognition
    const success = Math.random() > 0.3; // 70% success rate for demo
    
    if (success) {
      handleSuccess();
    } else {
      handleFailure();
    }
  };

  const handleSuccess = () => {
    setGameCompleted(true);
    setShowConfetti(true);
    Vibration.vibrate([100, 200, 100]);
    setTimeout(() => {
      handleCompleted();
    }, 3000);
  };

  const handleFailure = () => {
    const newAttempts = attempts + 1;
    setAttempts(newAttempts);
    Vibration.vibrate([200, 100, 200]);
    
    if (newAttempts >= maxAttempts) {
      Alert.alert(
        'Too Many Attempts!',
        'You\'ve used all your attempts. Try a different tongue twister.',
        [
          {
            text: 'New Twister',
            onPress: () => {
              const newIndex = (currentTwister + 1) % tongueTwisters.length;
              setCurrentTwister(newIndex);
              setAttempts(0);
              setMaxAttempts(tongueTwisters[newIndex].attempts);
            }
          }
        ]
      );
    } else {
      Alert.alert(
        'Try Again!',
        `Not quite right. You have ${maxAttempts - newAttempts} attempts remaining.`,
        [{ text: 'OK' }]
      );
    }
  };

  const handleCompleted = async () => {
    await completePunishment();
    router.replace('/(tabs)');
  };

  const getTimeElapsed = () => {
    if (!startTime) return '0:00';
    const now = new Date();
    const diff = Math.floor((now.getTime() - startTime.getTime()) / 1000);
    const minutes = Math.floor(diff / 60);
    const seconds = diff % 60;
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'Easy':
        return colors.success;
      case 'Medium':
        return colors.accent;
      case 'Hard':
        return colors.error;
      default:
        return colors.textSecondary;
    }
  };

  const twister = tongueTwisters[currentTwister];

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient
        colors={[colors.accent, colors.secondary]}
        style={styles.gradient}
      >
        {showConfetti && (
          <Confetti
            count={200}
            origin={{ x: -10, y: 0 }}
            autoStart={true}
            fadeOut={true}
          />
        )}

        <View style={styles.header}>
          <Ionicons name="mic-outline" size={48} color={colors.background} />
          <Text style={styles.title}>Voice Challenge Punishment</Text>
          <Text style={styles.subtitle}>
            Repeat the tongue twister clearly to unlock your freedom
          </Text>
        </View>

        <Card style={styles.content}>
          <View style={styles.statsRow}>
            <View style={styles.stat}>
              <Text style={styles.statLabel}>Attempts</Text>
              <Text style={styles.statValue}>{attempts}/{maxAttempts}</Text>
            </View>
            <View style={styles.stat}>
              <Text style={styles.statLabel}>Difficulty</Text>
              <Text style={[
                styles.statValue, 
                { color: getDifficultyColor(twister.difficulty) }
              ]}>
                {twister.difficulty}
              </Text>
            </View>
            <View style={styles.stat}>
              <Text style={styles.statLabel}>Time</Text>
              <Text style={styles.statValue}>{getTimeElapsed()}</Text>
            </View>
          </View>

          <View style={styles.progressContainer}>
            <View style={styles.progressTrack}>
              <View 
                style={[
                  styles.progressBar,
                  { 
                    width: `${(attempts / maxAttempts) * 100}%`,
                    backgroundColor: attempts >= maxAttempts ? colors.error : colors.primary
                  }
                ]}
              />
            </View>
          </View>

          <View style={styles.twisterContainer}>
            <Text style={styles.twisterTitle}>Tongue Twister:</Text>
            <View style={styles.twisterBox}>
              <Text style={styles.twisterText}>{twister.text}</Text>
            </View>
          </View>

          <View style={styles.instructionContainer}>
            <Text style={styles.instructionTitle}>Instructions:</Text>
            <Text style={styles.instructionText}>
              1. Press and hold the microphone button
            </Text>
            <Text style={styles.instructionText}>
              2. Speak the tongue twister clearly and at normal speed
            </Text>
            <Text style={styles.instructionText}>
              3. Release when you're done (max 10 seconds)
            </Text>
          </View>

          <View style={styles.recordingContainer}>
            {isRecording ? (
              <View style={styles.recordingActive}>
                <TouchableOpacity
                  style={styles.stopButton}
                  onPress={stopRecording}
                >
                  <Ionicons name="stop" size={32} color={colors.background} />
                </TouchableOpacity>
                <Text style={styles.recordingText}>
                  Recording... {recordingTime}s
                </Text>
                <View style={styles.waveform}>
                  {[...Array(5)].map((_, i) => (
                    <View
                      key={i}
                      style={[
                        styles.waveBar,
                        { height: Math.random() * 20 + 10 }
                      ]}
                    />
                  ))}
                </View>
              </View>
            ) : (
              <TouchableOpacity
                style={[
                  styles.recordButton,
                  (attempts >= maxAttempts || gameCompleted) && styles.disabledButton
                ]}
                onPress={startRecording}
                disabled={attempts >= maxAttempts || gameCompleted}
                onPressIn={() => Vibration.vibrate(50)}
              >
                <Ionicons name="mic" size={48} color={colors.background} />
                <Text style={styles.recordButtonText}>
                  {gameCompleted ? 'Completed!' : 'Hold to Record'}
                </Text>
              </TouchableOpacity>
            )}
          </View>

          {hasPermission === false && (
            <View style={styles.permissionContainer}>
              <Ionicons name="warning" size={20} color={colors.error} />
              <Text style={styles.permissionText}>
                Microphone permission required. Please enable in settings.
              </Text>
            </View>
          )}

          <View style={styles.tipsContainer}>
            <Text style={styles.tipsTitle}>Tips for Success:</Text>
            <Text style={styles.tipText}>• Speak clearly and at normal pace</Text>
            <Text style={styles.tipText}>• Practice the twister a few times first</Text>
            <Text style={styles.tipText}>• Make sure you're in a quiet environment</Text>
          </View>

          {gameCompleted && (
            <View style={styles.completedContainer}>
              <Ionicons name="checkmark-circle" size={32} color={colors.success} />
              <Text style={styles.completedText}>Voice Challenge Complete!</Text>
              <Text style={styles.completedSubtext}>
                You nailed it in {attempts + 1} attempts!
              </Text>
            </View>
          )}
        </Card>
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
  header: {
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xl,
    paddingBottom: spacing.lg,
  },
  title: {
    fontSize: fontSize['2xl'],
    fontWeight: '700',
    color: colors.background,
    marginTop: spacing.md,
    marginBottom: spacing.sm,
  },
  subtitle: {
    fontSize: fontSize.base,
    color: colors.background,
    textAlign: 'center',
    opacity: 0.9,
  },
  content: {
    flex: 1,
    margin: spacing.lg,
    marginTop: 0,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: spacing.lg,
  },
  stat: {
    alignItems: 'center',
  },
  statLabel: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
  },
  statValue: {
    fontSize: fontSize.lg,
    fontWeight: '600',
    color: colors.text,
    marginTop: spacing.xs,
  },
  progressContainer: {
    marginBottom: spacing.lg,
  },
  progressTrack: {
    height: 8,
    backgroundColor: colors.border,
    borderRadius: borderRadius.full,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    borderRadius: borderRadius.full,
  },
  twisterContainer: {
    marginBottom: spacing.lg,
  },
  twisterTitle: {
    fontSize: fontSize.lg,
    fontWeight: '600',
    color: colors.text,
    marginBottom: spacing.sm,
  },
  twisterBox: {
    backgroundColor: colors.surface,
    padding: spacing.lg,
    borderRadius: borderRadius.lg,
    borderLeftWidth: 4,
    borderLeftColor: colors.accent,
  },
  twisterText: {
    fontSize: fontSize.lg,
    color: colors.text,
    lineHeight: 24,
    fontStyle: 'italic',
  },
  instructionContainer: {
    backgroundColor: colors.surface,
    padding: spacing.md,
    borderRadius: borderRadius.lg,
    marginBottom: spacing.lg,
  },
  instructionTitle: {
    fontSize: fontSize.base,
    fontWeight: '600',
    color: colors.text,
    marginBottom: spacing.sm,
  },
  instructionText: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  recordingContainer: {
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  recordButton: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 8,
    shadowColor: colors.accent,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  disabledButton: {
    backgroundColor: colors.textSecondary,
    opacity: 0.5,
  },
  recordButtonText: {
    fontSize: fontSize.sm,
    color: colors.background,
    marginTop: spacing.xs,
    fontWeight: '600',
  },
  recordingActive: {
    alignItems: 'center',
  },
  stopButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.error,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  recordingText: {
    fontSize: fontSize.lg,
    color: colors.text,
    fontWeight: '600',
    marginBottom: spacing.md,
  },
  waveform: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  waveBar: {
    width: 4,
    backgroundColor: colors.accent,
    borderRadius: 2,
  },
  permissionContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.error + '20',
    padding: spacing.md,
    borderRadius: borderRadius.lg,
    marginBottom: spacing.lg,
  },
  permissionText: {
    flex: 1,
    fontSize: fontSize.sm,
    color: colors.error,
    marginLeft: spacing.sm,
  },
  tipsContainer: {
    backgroundColor: colors.surface,
    padding: spacing.md,
    borderRadius: borderRadius.lg,
    marginBottom: spacing.lg,
  },
  tipsTitle: {
    fontSize: fontSize.base,
    fontWeight: '600',
    color: colors.text,
    marginBottom: spacing.sm,
  },
  tipText: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  completedContainer: {
    alignItems: 'center',
    backgroundColor: colors.success + '20',
    padding: spacing.lg,
    borderRadius: borderRadius.lg,
  },
  completedText: {
    fontSize: fontSize.lg,
    fontWeight: '600',
    color: colors.success,
    marginTop: spacing.sm,
  },
  completedSubtext: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    marginTop: spacing.xs,
    textAlign: 'center',
  },
});