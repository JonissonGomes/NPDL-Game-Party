import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { COLORS, FONTS } from '../../theme/tokens';
import { PartyMascot } from '../illustration/PartyMascot';

type Props = {
  title: string;
  subtitle?: string;
  color: string;
  variant: number;
  selected?: boolean;
  onPress: () => void;
};

export function IllustratedCard({ title, subtitle, color, variant, selected, onPress }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={selected === undefined ? undefined : { selected }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        { backgroundColor: color, opacity: pressed ? 0.82 : 1 },
        selected && styles.selected,
      ]}>
      <View style={styles.copy}>
        <Text style={styles.title}>{title}</Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
        {selected ? <Text style={styles.check}>✓ Selecionado</Text> : null}
      </View>
      <View pointerEvents="none" style={styles.art}>
        <PartyMascot variant={variant} width={108} height={90} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    minHeight: 96,
    borderRadius: 24,
    paddingLeft: 18,
    paddingRight: 8,
    flexDirection: 'row',
    alignItems: 'center',
    overflow: 'hidden',
  },
  selected: { borderWidth: 3, borderColor: COLORS.ink },
  copy: { flex: 1, paddingVertical: 12, gap: 3 },
  title: {
    color: COLORS.ink,
    fontFamily: FONTS.bold,
    fontWeight: '700',
    fontSize: 21,
  },
  subtitle: {
    color: COLORS.ink,
    fontFamily: FONTS.medium,
    fontSize: 14,
    lineHeight: 19,
  },
  check: { color: COLORS.ink, fontFamily: FONTS.bold, fontSize: 13 },
  art: { alignSelf: 'flex-end' },
});
