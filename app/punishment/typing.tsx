import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    Animated,
    SafeAreaView,
    StyleSheet,
    Text,
    TextInput,
    Vibration,
    View,
} from 'react-native';
import Confetti from 'react-native-confetti-cannon';
import { Card } from '../../components/Card';
import { borderRadius, colors, fontSize, spacing } from '../../constants/theme';
import { useApp } from '../../context/AppContext';

const sentences = [
  'I promise to wake up on time and not let my group down.',
  'Early to bed and early to rise makes a person healthy, wealthy, and wise.',
  'My friends are counting on me to be responsible and punctual.',
  'Sleeping in is selfish when others depend on our shared commitment.',
  'I will set multiple alarms and place my phone across the room.',
];

export default function TypingPunishmentScreen() {
  const [targetSentence, setTargetSentence] = useState('');
  const [typedText, setTypedText] = useState('');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [canType, setCanType] = useState(true);
  const [startTime, setStartTime] = useState<Date | null>(null);
  const [showConfetti, setShowConfetti] = useState(false);
  const [progress, setProgress] = useState(0);
  const progressAnim = new Animated.Value(0);

  const { completePunishment } = useApp();
  const router = useRouter();

  useEffect(() => {
    // Select random sentence
    const randomSentence = sentences[Math.floor(Math.random() * sentences.length)];
    setTargetSentence(randomSentence);
    setStartTime(new Date());
  }, []);

  useEffect(() => {
    const newProgress = typedText.length / targetSentence.length;
    setProgress(newProgress);
    
    Animated.timing(progressAnim, {
      toValue: newProgress,
      duration: 300,
      useNativeDriver: false,
    }).start();
  }, [typedText, targetSentence]);

  const handleTextChange = (text: string) => {
    if (!canType) return;

    const nextChar = targetSentence[typedText.length];
    const inputChar = text[text.length - 1];

    if (text.length > typedText.length) {
      // Adding a character
      if (inputChar === nextChar) {
        setTypedText(text);
        
        // Add delay for next character
        setCanType(false);
        setTimeout(() => {
          setCanType(true);
        }, 1000); // 1 second delay
        
        // Check if completed
        if (text === targetSentence) {
          setShowConfetti(true);
          Vibration.vibrate([100, 200, 100]);
          setTimeout(() => {
            handleCompleted();
          }, 2000);
        }
      } else {
        // Wrong character - vibrate and show error
        Vibration.vibrate(200);
        // Reset to correct position
        setTypedText(typedText);
      }
    } else {
      // Removing a character (backspace)
      setTypedText(text);
    }
  };

  const handleCompleted = async () => {
    await completePunishment();
    router.replace('/(tabs)');
  };

  const renderTextWithHighlight = () => {
    return targetSentence.split('').map((char, index) => {
      let color = colors.textSecondary;
      let backgroundColor = 'transparent';
      
      if (index < typedText.length) {
        color = colors.success;
        backgroundColor = colors.success + '20';
      } else if (index === typedText.length) {
        color = colors.primary;
        backgroundColor = colors.primary + '20';
      }

      return (
        <Text
          key={index}
          style={[styles.targetChar, { color, backgroundColor }]}
        >
          {char}
        </Text>
      );
    });
  };

  const getTimeElapsed = () => {
    if (!startTime) return '0:00';
    const now = new Date();
    const diff = Math.floor((now.getTime() - startTime.getTime()) / 1000);
    const minutes = Math.floor(diff / 60);
    const seconds = diff % 60;
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient
        colors={[colors.primary, colors.primaryDark]}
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
          <Ionicons name="text-outline" size={48} color={colors.background} />
          <Text style={styles.title}>Slow Typing Punishment</Text>
          <Text style={styles.subtitle}>
            Type the sentence below, one character at a time with 1-second delays
          </Text>
        </View>

        <Card style={styles.content}>
          <View style={styles.statsRow}>
            <View style={styles.stat}>
              <Text style={styles.statLabel}>Progress</Text>
              <Text style={styles.statValue}>{Math.round(progress * 100)}%</Text>
            </View>
            <View style={styles.stat}>
              <Text style={styles.statLabel}>Time</Text>
              <Text style={styles.statValue}>{getTimeElapsed()}</Text>
            </View>
            <View style={styles.stat}>
              <Text style={styles.statLabel}>Characters</Text>
              <Text style={styles.statValue}>{typedText.length}/{targetSentence.length}</Text>
            </View>
          </View>

          <View style={styles.progressContainer}>
            <View style={styles.progressTrack}>
              <Animated.View
                style={[
                  styles.progressBar,
                  {
                    width: progressAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: ['0%', '100%'],
                    }),
                  },
                ]}
              />
            </View>
          </View>

          <View style={styles.sentenceContainer}>
            <Text style={styles.sectionTitle}>Target Sentence:</Text>
            <View style={styles.targetText}>
              {renderTextWithHighlight()}
            </View>
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.sectionTitle}>Your Input:</Text>
            <TextInput
              style={[
                styles.textInput,
                !canType && styles.disabledInput,
              ]}
              value={typedText}
              onChangeText={handleTextChange}
              multiline
              placeholder="Start typing here..."
              placeholderTextColor={colors.textSecondary}
              editable={canType && typedText !== targetSentence}
              autoFocus
            />
            
            {!canType && (
              <View style={styles.delayIndicator}>
                <Ionicons name="time-outline" size={16} color={colors.accent} />
                <Text style={styles.delayText}>Wait 1 second...</Text>
              </View>
            )}
          </View>

          <View style={styles.instructions}>
            <Text style={styles.instructionText}>
              • Type exactly as shown, including punctuation and spaces
            </Text>
            <Text style={styles.instructionText}>
              • Wait 1 second between each character
            </Text>
            <Text style={styles.instructionText}>
              • Wrong characters will reset your position
            </Text>
          </View>

          {typedText === targetSentence && (
            <View style={styles.completedContainer}>
              <Ionicons name="checkmark-circle" size={32} color={colors.success} />
              <Text style={styles.completedText}>Punishment Complete!</Text>
              <Text style={styles.completedSubtext}>
                You can now return to the app normally.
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
    backgroundColor: colors.success,
    borderRadius: borderRadius.full,
  },
  sentenceContainer: {
    marginBottom: spacing.lg,
  },
  sectionTitle: {
    fontSize: fontSize.base,
    fontWeight: '600',
    color: colors.text,
    marginBottom: spacing.sm,
  },
  targetText: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    lineHeight: 24,
  },
  targetChar: {
    fontSize: fontSize.base,
    lineHeight: 24,
    paddingHorizontal: 1,
    borderRadius: 2,
  },
  inputContainer: {
    marginBottom: spacing.lg,
    position: 'relative',
  },
  textInput: {
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    fontSize: fontSize.base,
    color: colors.text,
    minHeight: 100,
    textAlignVertical: 'top',
  },
  disabledInput: {
    backgroundColor: colors.surface,
    borderColor: colors.textSecondary,
    opacity: 0.7,
  },
  delayIndicator: {
    position: 'absolute',
    bottom: -30,
    left: 0,
    flexDirection: 'row',
    alignItems: 'center',
  },
  delayText: {
    fontSize: fontSize.sm,
    color: colors.accent,
    marginLeft: spacing.xs,
    fontWeight: '500',
  },
  instructions: {
    backgroundColor: colors.surface,
    padding: spacing.md,
    borderRadius: borderRadius.lg,
    marginBottom: spacing.lg,
  },
  instructionText: {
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