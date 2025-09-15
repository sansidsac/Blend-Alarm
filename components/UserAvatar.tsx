import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { borderRadius, colors, fontSize, spacing } from '../constants/theme';
import { User } from '../types';

interface UserAvatarProps {
  user: User;
  size?: 'small' | 'medium' | 'large';
  showName?: boolean;
  showScore?: boolean;
}

export const UserAvatar: React.FC<UserAvatarProps> = ({
  user,
  size = 'medium',
  showName = false,
  showScore = false,
}) => {
  const getAvatarSize = () => {
    switch (size) {
      case 'small':
        return 32;
      case 'large':
        return 64;
      default:
        return 48;
    }
  };

  const avatarSize = getAvatarSize();

  return (
    <View style={styles.container}>
      <View style={[styles.avatarContainer, { width: avatarSize, height: avatarSize }]}>
        {user.avatar ? (
          <Image 
            source={{ uri: user.avatar }} 
            style={[styles.avatar, { width: avatarSize, height: avatarSize }]}
          />
        ) : (
          <View style={[styles.avatarPlaceholder, { width: avatarSize, height: avatarSize }]}>
            <Text style={[styles.avatarText, { fontSize: avatarSize * 0.4 }]}>
              {user.name.charAt(0).toUpperCase()}
            </Text>
          </View>
        )}
        
        {showScore && (
          <View style={styles.scoreBadge}>
            <Text style={styles.scoreText}>{user.reliabilityScore}</Text>
          </View>
        )}
      </View>
      
      {showName && (
        <Text style={styles.nameText} numberOfLines={1}>
          {user.name}
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
  },
  avatarContainer: {
    position: 'relative',
  },
  avatar: {
    borderRadius: borderRadius.full,
  },
  avatarPlaceholder: {
    backgroundColor: colors.primary,
    borderRadius: borderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: colors.background,
    fontWeight: '600',
  },
  scoreBadge: {
    position: 'absolute',
    bottom: -4,
    right: -4,
    backgroundColor: colors.success,
    borderRadius: borderRadius.full,
    minWidth: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.background,
  },
  scoreText: {
    color: colors.background,
    fontSize: 10,
    fontWeight: '600',
  },
  nameText: {
    marginTop: spacing.xs,
    fontSize: fontSize.sm,
    color: colors.text,
    maxWidth: 80,
  },
});