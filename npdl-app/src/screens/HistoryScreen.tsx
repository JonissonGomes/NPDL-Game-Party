import { useFocusEffect } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { PartyBackground } from '../components/ui/PartyBackground';
import { PartyButton } from '../components/ui/PartyButton';
import { ScreenHeader } from '../components/ui/ScreenHeader';
import { listMatchHistory, type MatchHistoryRecord } from '../db/historyRepo';
import type { RootStackParamList } from '../navigation/types';
import { useGameStore } from '../store/useGameStore';
import { COLORS, FONTS } from '../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'History'>;

const MODE_LABEL: Record<string, string> = {
  team: 'Em times',
  quick: 'Partida rápida',
  solo: 'Cada um por si',
};

export function HistoryScreen({ navigation }: Props) {
  const [records, setRecords] = useState<MatchHistoryRecord[]>([]);
  const rematchFromHistory = useGameStore((s) => s.rematchFromHistory);

  useFocusEffect(
    useCallback(() => {
      void listMatchHistory().then(setRecords);
    }, []),
  );

  const handleRematch = (record: MatchHistoryRecord) => {
    rematchFromHistory(record);
    navigation.navigate('ThemesSetup');
  };

  return (
    <PartyBackground>
      <ScreenHeader title="Histórico" onBack={() => navigation.goBack()} />

      <ScrollView contentContainerStyle={styles.body}>
        {records.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>
              Nenhuma partida finalizada ainda. Jogue a primeira!
            </Text>
          </View>
        ) : (
          records.map((rec) => {
            const winner = rec.ranking[0];
            const dateStr = new Date(rec.finishedAt).toLocaleDateString('pt-BR', {
              day: '2-digit',
              month: '2-digit',
              hour: '2-digit',
              minute: '2-digit',
            });
            return (
              <View key={rec.id} style={styles.card}>
                <View style={styles.topRow}>
                  <Text style={styles.modeText}>
                    {MODE_LABEL[rec.mode] ?? rec.mode}
                  </Text>
                  <Text style={styles.dateText}>{dateStr}</Text>
                </View>

                {winner ? (
                  <Text style={styles.winnerText}>
                    👑 {winner.name} ({winner.score} pts)
                  </Text>
                ) : null}

                <Text style={styles.summaryText}>
                  {rec.ranking
                    .map((r, i) => `${i + 1}º ${r.name}: ${r.score}`)
                    .join('  •  ')}
                </Text>

                <PartyButton
                  label="Jogar novamente com os mesmos"
                  variant="yellow"
                  onPress={() => handleRematch(rec)}
                />
              </View>
            );
          })
        )}
      </ScrollView>
    </PartyBackground>
  );
}

const styles = StyleSheet.create({
  body: {
    padding: 16,
    gap: 14,
  },
  emptyCard: {
    backgroundColor: COLORS.white,
    borderRadius: 24,
    padding: 24,
    alignItems: 'center',
  },
  emptyText: {
    color: COLORS.ink,
    fontFamily: FONTS.medium,
    fontSize: 17,
    textAlign: 'center',
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 24,
    padding: 16,
    gap: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 0,
    elevation: 5,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  modeText: {
    color: COLORS.blue,
    fontFamily: FONTS.bold,
    fontWeight: '700',
    fontSize: 15,
  },
  dateText: {
    color: COLORS.inkMuted,
    fontFamily: FONTS.medium,
    fontSize: 13,
  },
  winnerText: {
    color: COLORS.ink,
    fontFamily: FONTS.bold,
    fontWeight: '700',
    fontSize: 20,
  },
  summaryText: {
    color: COLORS.inkMuted,
    fontFamily: FONTS.medium,
    fontSize: 14,
  },
});

