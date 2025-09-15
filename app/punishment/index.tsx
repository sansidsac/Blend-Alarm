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
      Alert.alert('⚠️ Selection Required', 'Please choose your punishment challenge!');
      return;
    }

    setLoading(true);
    try {
      await startPunishment(selectedType);
      // Navigate to the specific punishment screen  
      router.push(`/punishment/${selectedType}`);
    } catch (error) {
      Alert.alert('❌ Error', 'Failed to start punishment challenge');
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
        colors={['#667eea', '#764ba2', '#f093fb']}
        style={styles.gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        {/* Enhanced Header */}
        <View style={styles.header}>
          <View style={styles.titleContainer}>
            <Text style={styles.title}>⚡ PUNISHMENT TIME ⚡</Text>
            <Text style={styles.subtitle}>
              🛌 You overslept! Choose your challenge to regain freedom 🌅
            </Text>
          </View>
          
          <View style={styles.motivationBadge}>
            <Text style={styles.motivationText}>💪 Rise and Shine!</Text>
          </View>
        </View>

        <View style={styles.content}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>🎯 Select Your Challenge:</Text>
            <Text style={styles.sectionSubtitle}>Choose wisely - each has its own difficulty!</Text>
          </View>
          
          <View style={styles.punishmentGrid}>
            {punishments.map((punishment, index) => (
              <TouchableOpacity
                key={punishment.type}
                style={[
                  styles.punishmentCard,
                  selectedType === punishment.type && styles.selectedCard
                ]}
                onPress={() => setSelectedType(punishment.type)}
              >
                <LinearGradient
                  colors={selectedType === punishment.type 
                    ? ['rgba(255,255,255,0.3)', 'rgba(255,255,255,0.1)']
                    : ['rgba(255,255,255,0.2)', 'rgba(255,255,255,0.05)']
                  }
                  style={styles.cardGradient}
                >
                  <View style={[styles.iconContainer, { backgroundColor: punishment.color + '30' }]}>
                    <Ionicons 
                      name={punishment.icon as any} 
                      size={40} 
                      color={punishment.color} 
                    />
                  </View>
                  
                  <Text style={styles.punishmentTitle}>{punishment.title}</Text>
                  <Text style={styles.punishmentDescription}>
                    {punishment.description}
                  </Text>
                  
                  <View style={[styles.difficultyBadge, { backgroundColor: getDifficultyColor(punishment.difficulty) + '20' }]}>
                    <Text style={[
                      styles.difficultyText, 
                      { color: getDifficultyColor(punishment.difficulty) }
                    ]}>
                      🎮 {punishment.difficulty}
                    </Text>
                  </View>

                  {selectedType === punishment.type && (
                    <View style={styles.selectedIndicator}>
                      <Ionicons name="checkmark-circle" size={28} color={colors.success} />
                    </View>
                  )}
                </LinearGradient>
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.actionSection}>
            <View style={styles.warningBox}>
              <Ionicons name="warning" size={24} color="#ff6b6b" />
              <Text style={styles.warningText}>
                💭 Complete your challenge to prove you're truly awake!
              </Text>
            </View>

            <Button
              title={loading ? "⏳ Preparing..." : selectedType ? `🚀 Start ${selectedType} Challenge!` : "🎯 Choose a Challenge First"}
              onPress={handleStartPunishment}
              loading={loading}
              disabled={!selectedType}
              style={[styles.startButton, selectedType && styles.readyButton]}
              size="large"
              gradient={!!selectedType}
            />

            <TouchableOpacity 
              style={styles.exitButton}
              onPress={() => {
                Alert.alert(
                  '🏃‍♂️ Give Up?', 
                  'Are you sure you want to exit? Your group is counting on you!',
                  [
                    { text: 'Stay and Fight!', style: 'cancel' },
                    { text: 'Exit', style: 'destructive', onPress: () => router.back() }
                  ]
                );
              }}
            >
              <Ionicons name="arrow-back" size={20} color="rgba(255,255,255,0.8)" />
              <Text style={styles.exitText}>🏃‍♂️ Give Up</Text>
            </TouchableOpacity>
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
    fontSize: fontSize['4xl'],
    fontWeight: '800',
    color: colors.background,
    textAlign: 'center',
    marginBottom: spacing.sm,
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 8,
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
    fontSize: fontSize.base,
    color: '#ff6b6b',
    marginLeft: spacing.sm,
    fontWeight: '600',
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
  // Enhanced UI Styles
  titleContainer: {
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  motivationBadge: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  motivationText: {
    color: colors.background,
    fontSize: fontSize.base,
    fontWeight: '600',
  },
  sectionHeader: {
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  sectionSubtitle: {
    fontSize: fontSize.sm,
    color: 'rgba(255,255,255,0.9)',
    textAlign: 'center',
    marginTop: spacing.sm,
  },
  cardGradient: {
    padding: spacing.md,
    borderRadius: borderRadius.lg,
    alignItems: 'center',
    minHeight: 160,
    justifyContent: 'space-between',
  },
  actionSection: {
    gap: spacing.lg,
    paddingBottom: spacing.xl,
  },
  readyButton: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 12,
  },
  exitButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.1)',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  exitText: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: fontSize.base,
    marginLeft: spacing.sm,
    fontWeight: '500',
  },
});