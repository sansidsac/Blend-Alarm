import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    Animated,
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

interface Card {
  id: number;
  emoji: string;
  isFlipped: boolean;
  isMatched: boolean;
}

const emojis = ['🚀', '⭐', '🎯', '💎', '🔥', '🌟', '⚡', '🎉'];

export default function MemoryPunishmentScreen() {
  const [cards, setCards] = useState<Card[]>([]);
  const [flippedCards, setFlippedCards] = useState<number[]>([]);
  const [matches, setMatches] = useState(0);
  const [moves, setMoves] = useState(0);
  const [startTime, setStartTime] = useState<Date | null>(null);
  const [gameCompleted, setGameCompleted] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [showPreview, setShowPreview] = useState(true);

  const { completePunishment } = useApp();
  const router = useRouter();

  useEffect(() => {
    initializeGame();
  }, []);

  useEffect(() => {
    if (matches === 8) {
      setGameCompleted(true);
      setShowConfetti(true);
      Vibration.vibrate([100, 200, 100]);
      setTimeout(() => {
        handleCompleted();
      }, 3000);
    }
  }, [matches]);

  const initializeGame = () => {
    const gameEmojis = emojis.slice(0, 8);
    const duplicatedEmojis = [...gameEmojis, ...gameEmojis];
    const shuffledEmojis = shuffleArray(duplicatedEmojis);
    
    const initialCards = shuffledEmojis.map((emoji, index) => ({
      id: index,
      emoji,
      isFlipped: true, // Show all cards initially
      isMatched: false,
    }));
    
    setCards(initialCards);
    setStartTime(new Date());
    
    // Hide cards after preview
    setTimeout(() => {
      setCards(prev => prev.map(card => ({ ...card, isFlipped: false })));
      setShowPreview(false);
    }, 3000);
  };

  const shuffleArray = (array: string[]) => {
    const newArray = [...array];
    for (let i = newArray.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
    }
    return newArray;
  };

  const handleCardPress = (cardId: number) => {
    if (showPreview || gameCompleted) return;
    
    const card = cards.find(c => c.id === cardId);
    if (!card || card.isFlipped || card.isMatched) return;

    const newFlippedCards = [...flippedCards, cardId];
    setFlippedCards(newFlippedCards);
    
    setCards(prev => prev.map(c => 
      c.id === cardId ? { ...c, isFlipped: true } : c
    ));

    if (newFlippedCards.length === 2) {
      setMoves(prev => prev + 1);
      
      const [firstCardId, secondCardId] = newFlippedCards;
      const firstCard = cards.find(c => c.id === firstCardId);
      const secondCard = cards.find(c => c.id === secondCardId);

      if (firstCard?.emoji === secondCard?.emoji) {
        // Match found
        setTimeout(() => {
          setCards(prev => prev.map(c => 
            c.id === firstCardId || c.id === secondCardId
              ? { ...c, isMatched: true }
              : c
          ));
          setMatches(prev => prev + 1);
          setFlippedCards([]);
        }, 500);
      } else {
        // No match
        Vibration.vibrate(200);
        setTimeout(() => {
          setCards(prev => prev.map(c => 
            c.id === firstCardId || c.id === secondCardId
              ? { ...c, isFlipped: false }
              : c
          ));
          setFlippedCards([]);
        }, 1000);
      }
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

  const renderCard = (card: Card) => {
    const isVisible = card.isFlipped || card.isMatched;
    
    return (
      <TouchableOpacity
        key={card.id}
        style={[
          styles.cardContainer,
          card.isMatched && styles.matchedCard,
        ]}
        onPress={() => handleCardPress(card.id)}
        disabled={showPreview || gameCompleted}
      >
        <Animated.View style={styles.card}>
          {isVisible ? (
            <Text style={styles.cardEmoji}>{card.emoji}</Text>
          ) : (
            <Ionicons name="help" size={24} color={colors.textSecondary} />
          )}
        </Animated.View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient
        colors={[colors.secondary, colors.primary]}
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
          <Ionicons name="extension-puzzle-outline" size={48} color={colors.background} />
          <Text style={styles.title}>Memory Puzzle Punishment</Text>
          <Text style={styles.subtitle}>
            {showPreview 
              ? 'Memorize the positions... Timer starts now!'
              : 'Find all matching pairs to complete your punishment'
            }
          </Text>
        </View>

        <Card style={styles.content}>
          <View style={styles.statsRow}>
            <View style={styles.stat}>
              <Text style={styles.statLabel}>Matches</Text>
              <Text style={styles.statValue}>{matches}/8</Text>
            </View>
            <View style={styles.stat}>
              <Text style={styles.statLabel}>Moves</Text>
              <Text style={styles.statValue}>{moves}</Text>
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
                  { width: `${(matches / 8) * 100}%` }
                ]}
              />
            </View>
          </View>

          {showPreview && (
            <View style={styles.previewNotice}>
              <Ionicons name="eye-outline" size={20} color={colors.accent} />
              <Text style={styles.previewText}>
                Study the card positions! They will flip in {Math.ceil((3000 - (Date.now() - (startTime?.getTime() || Date.now()))) / 1000)}s
              </Text>
            </View>
          )}

          <View style={styles.gameBoard}>
            {cards.map(renderCard)}
          </View>

          <View style={styles.instructions}>
            <Text style={styles.instructionText}>
              • Find all 8 matching emoji pairs
            </Text>
            <Text style={styles.instructionText}>
              • Tap cards to flip them over
            </Text>
            <Text style={styles.instructionText}>
              • Remember: you saw all positions at the start!
            </Text>
          </View>

          {gameCompleted && (
            <View style={styles.completedContainer}>
              <Ionicons name="checkmark-circle" size={32} color={colors.success} />
              <Text style={styles.completedText}>Puzzle Complete!</Text>
              <Text style={styles.completedSubtext}>
                Completed in {moves} moves • Time: {getTimeElapsed()}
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
  previewNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.accent + '20',
    padding: spacing.md,
    borderRadius: borderRadius.lg,
    marginBottom: spacing.lg,
  },
  previewText: {
    flex: 1,
    fontSize: fontSize.sm,
    color: colors.accent,
    marginLeft: spacing.sm,
    fontWeight: '500',
  },
  gameBoard: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  cardContainer: {
    width: '22%',
    aspectRatio: 1,
    marginBottom: spacing.sm,
  },
  card: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.border,
  },
  matchedCard: {
    opacity: 0.6,
  },
  cardEmoji: {
    fontSize: 24,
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