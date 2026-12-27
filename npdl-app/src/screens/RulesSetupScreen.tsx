import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { PartyBackground } from '../components/ui/PartyBackground';
import { PartyButton } from '../components/ui/PartyButton';
import { ScreenHeader } from '../components/ui/ScreenHeader';
import type { RootStackParamList } from '../navigation/types';
import { useGameStore } from '../store/useGameStore';
import { COLORS, FONTS } from '../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'RulesSetup'>;

export function RulesSetupScreen({ navigation }: Props) {
  const { mode, config, updateConfig, startNewMatch } = useGameStore();
  const [starting, setStarting] = useState(false);

  const deckOptions: readonly (10 | 20 | 40 | 60)[] =
    mode === 'team' ? [20, 40, 60] : mode === 'solo' ? [10, 20, 40] : [20];

  const handleStart = async () => {
    if (starting) return;
    setStarting(true);
    try {
      await startNewMatch();
      navigation.replace('GameSession');
    } finally {
      setStarting(false);
    }
  };

  return (
    <PartyBackground>
      <ScreenHeader
        title="Regras da partida"
        onBack={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={styles.body}>
        <View style={styles.section}>
          <Text style={styles.legend}>
            {mode === 'solo' ? 'Segundos por dica' : 'Segundos por turno'}
          </Text>
          <View style={styles.row}>
            {([30, 45, 60, 90] as const).map((sec) => (
              <PartyButton
                key={sec}
                label={`${sec}s`}
                selected={config.turnSeconds === sec}
                style={styles.flex1}
                onPress={() => updateConfig({ turnSeconds: sec })}
              />
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.legend}>
            {mode === 'solo' ? 'Dicas na partida' : 'Cartas no monte'}
          </Text>
          <View style={styles.row}>
            {deckOptions.map((qty) => (
              <PartyButton
                key={qty}
                label={String(qty)}
                selected={
                  mode === 'quick' ? qty === 20 : config.deckSize === qty
                }
                style={styles.flex1}
                onPress={() => updateConfig({ deckSize: qty })}
              />
            ))}
          </View>
        </View>

        {mode !== 'solo' ? (
          <View style={styles.section}>
            <Text style={styles.legend}>Limite de pulos por turno</Text>
            <View style={styles.row}>
              {(
                [
                  { label: '∞', value: null },
                  { label: '1', value: 1 },
                  { label: '2', value: 2 },
                  { label: '3', value: 3 },
                ] as const
              ).map((opt) => (
                <PartyButton
                  key={opt.label}
                  label={opt.label}
                  selected={config.maxSkipsPerTurn === opt.value}
                  style={styles.flex1}
                  onPress={() => updateConfig({ maxSkipsPerTurn: opt.value })}
                />
              ))}
            </View>
          </View>
        ) : null}

        <View style={styles.section}>
          <Text style={styles.legend}>Penalidade por falta</Text>
          <View style={styles.row}>
            {([0, -1, -2] as const).map((pen) => (
              <PartyButton
                key={pen}
                label={pen === 0 ? '0 pt' : `${pen} pts`}
                selected={config.foulPenalty === pen}
                style={styles.flex1}
                onPress={() => updateConfig({ foulPenalty: pen })}
              />
            ))}
          </View>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <PartyButton
          label={starting ? 'Preparando monte...' : 'Começar partida'}
          variant="yellow"
          size="lg"
          disabled={starting}
          onPress={() => void handleStart()}
        />
      </View>
    </PartyBackground>
  );
}

const styles = StyleSheet.create({
  body: {
    padding: 16,
    gap: 18,
  },
  section: {
    gap: 10,
  },
  legend: {
    color: COLORS.white,
    fontFamily: FONTS.bold,
    fontWeight: '700',
    fontSize: 18,
  },
  row: {
    flexDirection: 'row',
    gap: 10,
  },
  flex1: {
    flex: 1,
  },
  footer: {
    padding: 16,
  },
});

