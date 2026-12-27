import React from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { triggerHaptic } from '../../services/haptics';
import { COLORS, FONTS } from '../../theme/tokens';

export type ButtonVariant = 'white' | 'yellow' | 'red' | 'green' | 'blue';
export type ButtonSize = 'md' | 'lg' | 'tall';

interface PartyButtonProps {
  label: string;
  subtitle?: string;
  icon?: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  disabled?: boolean;
  selected?: boolean;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
}

const BG_MAP: Record<ButtonVariant, string> = {
  white: COLORS.white,
  yellow: COLORS.yellow,
  red: COLORS.red,
  green: COLORS.green,
  blue: COLORS.blue,
};

const TEXT_MAP: Record<ButtonVariant, string> = {
  white: COLORS.ink,
  yellow: COLORS.ink,
  red: COLORS.white,
  green: COLORS.white,
  blue: COLORS.white,
};

export function PartyButton({
  label,
  subtitle,
  icon,
  variant = 'white',
  size = 'md',
  disabled = false,
  selected = false,
  onPress,
  style,
  accessibilityLabel,
}: PartyButtonProps) {
  const effectiveVariant = selected ? 'yellow' : variant;
  const bg = BG_MAP[effectiveVariant];
  const color = TEXT_MAP[effectiveVariant];

  const minHeight = size === 'tall' ? 92 : size === 'lg' ? 64 : 54;
  const fontSize = size === 'tall' ? 28 : size === 'lg' ? 22 : 18;

  return (
    <Pressable
      disabled={disabled}
      onPress={() => {
        triggerHaptic('tap');
        onPress();
      }}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled, selected }}
      style={({ pressed }) => [
        styles.base,
        {
          backgroundColor: bg,
          minHeight,
          opacity: disabled ? 0.5 : 1,
          transform: [{ translateY: pressed && !disabled ? 4 : 0 }],
          shadowOpacity: pressed && !disabled ? 0.1 : 0.28,
          elevation: pressed && !disabled ? 1 : 6,
        },
        style,
      ]}>
      {icon ? <Text style={styles.icon}>{icon}</Text> : null}
      <View style={styles.textCol}>
        <Text
          style={[
            styles.label,
            { color, fontSize, textAlign: icon ? 'left' : 'center' },
          ]}>
          {label}
        </Text>
        {subtitle ? (
          <Text
            style={[
              styles.subtitle,
              { color, textAlign: icon ? 'left' : 'center' },
            ]}>
            {subtitle}
          </Text>
        ) : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: 20,
    paddingHorizontal: 18,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 0,
  },
  icon: {
    fontSize: 34,
  },
  textCol: {
    flexShrink: 1,
  },
  label: {
    fontFamily: FONTS.bold,
    fontWeight: '700',
  },
  subtitle: {
    fontFamily: FONTS.medium,
    fontSize: 14,
    opacity: 0.9,
    marginTop: 2,
  },
});

