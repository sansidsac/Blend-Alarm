import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    SafeAreaView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    Vibration,
    View,
} from 'react-native';
import Confetti from 'react-native-confetti-cannon';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { borderRadius, colors, fontSize, spacing } from '../../constants/theme';
import { useApp } from '../../context/AppContext';

interface MathProblem {
  question: string;
  answer: number;
  options?: number[];
}

const generateMathProblems = (): MathProblem[] => {
  const problems: MathProblem[] = [];
  
  // Problem 1: Basic arithmetic
  const a = Math.floor(Math.random() * 20) + 10;
  const b = Math.floor(Math.random() * 15) + 5;
  const c = Math.floor(Math.random() * 10) + 1;
  problems.push({
    question: `What is ${a} + ${b} - ${c}?`,
    answer: a + b - c,
  });
  
  // Problem 2: Multiplication and division
  const x = Math.floor(Math.random() * 12) + 2;
  const y = Math.floor(Math.random() * 8) + 2;
  problems.push({
    question: `What is ${x} × ${y} ÷ 2?`,
    answer: (x * y) / 2,
  });
  
  // Problem 3: Word problem
  const items = Math.floor(Math.random() * 8) + 3;
  const price = Math.floor(Math.random() * 5) + 2;
  const total = items * price;
  problems.push({
    question: `If you buy ${items} items at $${price} each, how much do you spend in total?`,
    answer: total,
  });
  
  return problems;
};

export default function MathPunishmentScreen() {
  const [problems, setProblems] = useState<MathProblem[]>([]);
  const [currentProblem, setCurrentProblem] = useState(0);
  const [userAnswer, setUserAnswer] = useState('');
  const [solvedProblems, setSolvedProblems] = useState<boolean[]>([]);
  const [startTime, setStartTime] = useState<Date | null>(null);
  const [gameCompleted, setGameCompleted] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [wrongAttempts, setWrongAttempts] = useState(0);

  const { completePunishment } = useApp();
  const router = useRouter();

  useEffect(() => {
    const newProblems = generateMathProblems();
    setProblems(newProblems);
    setSolvedProblems(new Array(newProblems.length).fill(false));
    setStartTime(new Date());
  }, []);

  useEffect(() => {
    if (solvedProblems.every(solved => solved)) {
      setGameCompleted(true);
      setShowConfetti(true);
      Vibration.vibrate([100, 200, 100]);
      setTimeout(() => {
        handleCompleted();
      }, 3000);
    }
  }, [solvedProblems]);

  const handleSubmitAnswer = () => {
    const answer = parseFloat(userAnswer);
    const correct = answer === problems[currentProblem]?.answer;

    if (correct) {
      const newSolved = [...solvedProblems];
      newSolved[currentProblem] = true;
      setSolvedProblems(newSolved);
      
      // Move to next unsolved problem or first if all solved
      const nextUnsolved = newSolved.findIndex(solved => !solved);
      if (nextUnsolved !== -1) {
        setCurrentProblem(nextUnsolved);
      }
      
      setUserAnswer('');
      Vibration.vibrate(100);
    } else {
      Vibration.vibrate([200, 100, 200]);
      setWrongAttempts(prev => prev + 1);
      // Don't clear the answer, let them try again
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

  const getAccuracy = () => {
    const totalAttempts = solvedProblems.filter(Boolean).length + wrongAttempts;
    if (totalAttempts === 0) return 100;
    return Math.round((solvedProblems.filter(Boolean).length / totalAttempts) * 100);
  };

  if (problems.length === 0) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Generating math problems...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient
        colors={[colors.error, colors.accent]}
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
          <Ionicons name="calculator-outline" size={48} color={colors.background} />
          <Text style={styles.title}>Math Riddle Punishment</Text>
          <Text style={styles.subtitle}>
            Solve all 3 math problems to unlock your freedom
          </Text>
        </View>

        <Card style={styles.content}>
          <View style={styles.statsRow}>
            <View style={styles.stat}>
              <Text style={styles.statLabel}>Progress</Text>
              <Text style={styles.statValue}>
                {solvedProblems.filter(Boolean).length}/3
              </Text>
            </View>
            <View style={styles.stat}>
              <Text style={styles.statLabel}>Time</Text>
              <Text style={styles.statValue}>{getTimeElapsed()}</Text>
            </View>
            <View style={styles.stat}>
              <Text style={styles.statLabel}>Accuracy</Text>
              <Text style={styles.statValue}>{getAccuracy()}%</Text>
            </View>
          </View>

          <View style={styles.progressContainer}>
            <View style={styles.progressTrack}>
              <View 
                style={[
                  styles.progressBar,
                  { width: `${(solvedProblems.filter(Boolean).length / 3) * 100}%` }
                ]}
              />
            </View>
          </View>

          <View style={styles.problemsOverview}>
            {problems.map((_, index) => (
              <TouchableOpacity
                key={index}
                style={[
                  styles.problemIndicator,
                  solvedProblems[index] && styles.solvedIndicator,
                  currentProblem === index && styles.currentIndicator,
                ]}
                onPress={() => !solvedProblems[index] && setCurrentProblem(index)}
              >
                <Text style={[
                  styles.indicatorText,
                  solvedProblems[index] && styles.solvedText,
                  currentProblem === index && styles.currentText,
                ]}>
                  {index + 1}
                </Text>
                {solvedProblems[index] && (
                  <Ionicons name="checkmark" size={16} color={colors.background} />
                )}
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.problemContainer}>
            <Text style={styles.problemTitle}>
              Problem {currentProblem + 1}:
            </Text>
            <Text style={styles.problemText}>
              {problems[currentProblem]?.question}
            </Text>
            
            {wrongAttempts > 0 && (
              <View style={styles.errorContainer}>
                <Ionicons name="close-circle" size={16} color={colors.error} />
                <Text style={styles.errorText}>
                  Wrong answer! Try again. ({wrongAttempts} wrong attempts)
                </Text>
              </View>
            )}
          </View>

          <View style={styles.answerContainer}>
            <Text style={styles.answerLabel}>Your Answer:</Text>
            <View style={styles.inputRow}>
              <TextInput
                style={styles.answerInput}
                value={userAnswer}
                onChangeText={setUserAnswer}
                placeholder="Enter your answer"
                placeholderTextColor={colors.textSecondary}
                keyboardType="numeric"
                autoFocus
                onSubmitEditing={handleSubmitAnswer}
              />
              <Button
                title="Submit"
                onPress={handleSubmitAnswer}
                disabled={!userAnswer.trim() || solvedProblems[currentProblem]}
                style={styles.submitButton}
              />
            </View>
          </View>

          <View style={styles.instructions}>
            <Text style={styles.instructionText}>
              • Solve all problems correctly to complete punishment
            </Text>
            <Text style={styles.instructionText}>
              • Tap problem numbers to switch between them
            </Text>
            <Text style={styles.instructionText}>
              • Enter numeric answers only (e.g., 42 or 3.5)
            </Text>
          </View>

          {gameCompleted && (
            <View style={styles.completedContainer}>
              <Ionicons name="checkmark-circle" size={32} color={colors.success} />
              <Text style={styles.completedText}>All Problems Solved!</Text>
              <Text style={styles.completedSubtext}>
                Time: {getTimeElapsed()} • Accuracy: {getAccuracy()}%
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: fontSize.lg,
    color: colors.text,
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
  problemsOverview: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  problemIndicator: {
    width: 48,
    height: 48,
    borderRadius: borderRadius.full,
    backgroundColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  solvedIndicator: {
    backgroundColor: colors.success,
  },
  currentIndicator: {
    backgroundColor: colors.primary,
    borderWidth: 2,
    borderColor: colors.background,
  },
  indicatorText: {
    fontSize: fontSize.base,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  solvedText: {
    color: colors.background,
  },
  currentText: {
    color: colors.background,
  },
  problemContainer: {
    backgroundColor: colors.surface,
    padding: spacing.lg,
    borderRadius: borderRadius.lg,
    marginBottom: spacing.lg,
  },
  problemTitle: {
    fontSize: fontSize.lg,
    fontWeight: '600',
    color: colors.text,
    marginBottom: spacing.sm,
  },
  problemText: {
    fontSize: fontSize.xl,
    color: colors.text,
    lineHeight: 28,
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.md,
    padding: spacing.sm,
    backgroundColor: colors.error + '20',
    borderRadius: borderRadius.lg,
  },
  errorText: {
    fontSize: fontSize.sm,
    color: colors.error,
    marginLeft: spacing.xs,
    flex: 1,
  },
  answerContainer: {
    marginBottom: spacing.lg,
  },
  answerLabel: {
    fontSize: fontSize.base,
    fontWeight: '600',
    color: colors.text,
    marginBottom: spacing.sm,
  },
  inputRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  answerInput: {
    flex: 1,
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    fontSize: fontSize.lg,
    color: colors.text,
    textAlign: 'center',
  },
  submitButton: {
    paddingHorizontal: spacing.lg,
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