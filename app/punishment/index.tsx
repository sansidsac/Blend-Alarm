import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    Alert,
    SafeAreaView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { borderRadius, colors, fontSize, spacing } from '../../constants/theme';
import { useApp } from '../../context/AppContext';
import { PunishmentTask } from '../../types';

const punishments = [
  {
    type: 'typing' as const,
    title: 'Slow Typing Essay',
    description: 'Type a 100-character sentence, one character at a time, with a 1-second delay per key.',
    icon: 'text-outline',
    color: colors.primary,
    difficulty: 'Medium',
  },
  {
    type: 'memory' as const,
    title: 'Memory Puzzle',
    description: 'Complete a memory matching game to prove your brain is awake.',
    icon: 'extension-puzzle-outline',
    color: colors.secondary,
    difficulty: 'Easy',
  },
  {
    type: 'voice' as const,
    title: 'Voice Challenge',
    description: 'Repeat a tongue-twister clearly into the microphone.',
    icon: 'mic-outline',
    color: colors.accent,
    difficulty: 'Hard',
  },
  {
    type: 'math' as const,
    title: 'Math Riddles',
    description: 'Solve 3 quick math problems to unlock your freedom.',
    icon: 'calculator-outline',
    color: colors.error,
    difficulty: 'Medium',
  },
];

export default function PunishmentScreen() {
  const [selectedType, setSelectedType] = useState<PunishmentTask['type'] | null>(null);
  const [loading, setLoading] = useState(false);
  const { startPunishment } = useApp();
  const router = useRouter();

  const handleStartPunishment = async () => {
    if (!selectedType) {
      Alert.alert('Error', 'Please select a punishment type');
      return;
    }

    setLoading(true);
    try {
      await startPunishment(selectedType);
      // Navigate to the specific punishment screen
      switch (selectedType) {
        case 'typing':
          router.push('/punishment/typing');
          break;
        case 'memory':
          router.push('/punishment/memory');
          break;
        case 'voice':
          router.push('/punishment/voice');
          break;
        case 'math':
          router.push('/punishment/math');
          break;
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to start punishment');
    } finally {
      setLoading(false);
    }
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

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient
        colors={[colors.error, colors.secondary]}
        style={styles.gradient}
      >
        <View style={styles.header}>
          <Text style={styles.title}>⚡ PUNISHMENT TIME ⚡</Text>
          <Text style={styles.subtitle}>
            You overslept! Choose your punishment to regain freedom.
          </Text>
        </View>

        <View style={styles.content}>
          <Text style={styles.sectionTitle}>Select Your Punishment:</Text>
          
          <View style={styles.punishmentGrid}>
            {punishments.map((punishment) => (
              <TouchableOpacity
                key={punishment.type}
                style={[
                  styles.punishmentCard,
                  selectedType === punishment.type && styles.selectedCard
                ]}
                onPress={() => setSelectedType(punishment.type)}
              >
                <Card style={styles.cardContent}>
                  <View style={[styles.iconContainer, { backgroundColor: punishment.color + '20' }]}>
                    <Ionicons 
                      name={punishment.icon as any} 
                      size={32} 
                      color={punishment.color} 
                    />
                  </View>
                  
                  <Text style={styles.punishmentTitle}>{punishment.title}</Text>
                  <Text style={styles.punishmentDescription}>
                    {punishment.description}
                  </Text>
                  
                  <View style={styles.difficultyBadge}>
                    <Text style={[
                      styles.difficultyText, 
                      { color: getDifficultyColor(punishment.difficulty) }
                    ]}>
                      {punishment.difficulty}
                    </Text>
                  </View>

                  {selectedType === punishment.type && (
                    <View style={styles.selectedIndicator}>
                      <Ionicons name="checkmark-circle" size={24} color={colors.success} />
                    </View>
                  )}
                </Card>
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.warningBox}>
            <Ionicons name="warning" size={20} color={colors.accent} />
            <Text style={styles.warningText}>
              You cannot skip this task or close the app until completed!
            </Text>
          </View>

          <View style={styles.buttonContainer}>
            <Button
              title="Start Punishment"
              onPress={handleStartPunishment}
              loading={loading}
              disabled={!selectedType}
              style={styles.startButton}
              gradient
            />
            
            <Button
              title="I'll Take a Harder One!"
              variant="outline"
              onPress={() => {
                // Randomly select a harder punishment
                const hardPunishments = punishments.filter(p => p.difficulty === 'Hard');
                if (hardPunishments.length > 0) {
                  setSelectedType(hardPunishments[0].type);
                }
              }}
              style={styles.harderButton}
            />
          </View>
        </View>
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
    fontSize: fontSize['3xl'],
    fontWeight: '700',
    color: colors.background,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  subtitle: {
    fontSize: fontSize.lg,
    color: colors.background,
    textAlign: 'center',
    opacity: 0.9,
  },
  content: {
    flex: 1,
    paddingHorizontal: spacing.lg,
  },
  sectionTitle: {
    fontSize: fontSize.xl,
    fontWeight: '600',
    color: colors.background,
    marginBottom: spacing.lg,
    textAlign: 'center',
  },
  punishmentGrid: {
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  punishmentCard: {
    borderRadius: borderRadius.lg,
  },
  selectedCard: {
    transform: [{ scale: 1.02 }],
    elevation: 8,
  },
  cardContent: {
    position: 'relative',
    alignItems: 'center',
    padding: spacing.lg,
  },
  iconContainer: {
    width: 64,
    height: 64,
    borderRadius: borderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  punishmentTitle: {
    fontSize: fontSize.lg,
    fontWeight: '600',
    color: colors.text,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  punishmentDescription: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: spacing.md,
  },
  difficultyBadge: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
  },
  difficultyText: {
    fontSize: fontSize.sm,
    fontWeight: '600',
  },
  selectedIndicator: {
    position: 'absolute',
    top: spacing.sm,
    right: spacing.sm,
  },
  warningBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background + '20',
    padding: spacing.md,
    borderRadius: borderRadius.lg,
    marginBottom: spacing.lg,
  },
  warningText: {
    flex: 1,
    fontSize: fontSize.sm,
    color: colors.background,
    marginLeft: spacing.sm,
    fontWeight: '500',
  },
  buttonContainer: {
    gap: spacing.md,
    paddingBottom: spacing.xl,
  },
  startButton: {
    backgroundColor: colors.background,
  },
  harderButton: {
    borderColor: colors.background,
  },
});