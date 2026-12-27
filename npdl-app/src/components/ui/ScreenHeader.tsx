import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { COLORS, FONTS } from '../../theme/tokens';

interface ScreenHeaderProps {
  title: string;
  onBack?: () => void;
  rightText?: string;
}

export function ScreenHeader({ title, onBack, rightText }: ScreenHeaderProps) {
  return (
    <View style={styles.header}>
      <View style={styles.side}>
        {onBack ? (
          <Pressable
            onPress={onBack}
            accessibilityRole="button"
            accessibilityLabel="Voltar"
            hitSlop={12}
            style={styles.backBtn}>
            <Text style={styles.backText}>‹</Text>
          </Pressable>
        ) : null}
      </View>

      <Text style={styles.title} numberOfLines={1} accessibilityRole="header">
        {title}
      </Text>

      <View style={styles.sideRight}>
        {rightText ? <Text style={styles.rightText}>{rightText}</Text> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 68,
    paddingHorizontal: 16,
    gap: 8,
  },
  side: {
    width: 48,
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  sideRight: {
    width: 48,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  backBtn: {
    minWidth: 48,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.white,
    borderRadius: 24,
  },
  backText: {
    color: COLORS.ink,
    fontSize: 32,
    lineHeight: 36,
    fontWeight: '700',
  },
  title: {
    flex: 1,
    textAlign: 'center',
    color: COLORS.ink,
    fontFamily: FONTS.bold,
    fontWeight: '700',
    fontSize: 24,
  },
  rightText: {
    color: COLORS.ink,
    fontSize: 14,
    fontFamily: FONTS.medium,
  },
});

