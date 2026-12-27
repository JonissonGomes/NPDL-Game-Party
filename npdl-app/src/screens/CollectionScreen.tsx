import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useEffect, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { PartyBackground } from '../components/ui/PartyBackground';
import { ScreenHeader } from '../components/ui/ScreenHeader';
import { readPreference, writePreference } from '../monetization/preferences';
import { getBadges, readPartyStats, type PartyStats } from '../party/achievements';
import { FACE_ASSETS, faceUnlocked } from '../party/faceAssets';
import type { RootStackParamList } from '../navigation/types';
import { COLORS, FONTS } from '../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'Collection'>;

export function CollectionScreen({ navigation }: Props) {
  const [stats, setStats] = useState<PartyStats>({ matches: 0, modes: [] });
  const [face, setFace] = useState(0);
  useEffect(() => {
    void readPartyStats().then(setStats);
    void readPreference('profile_face').then((v) => setFace(Number(v) || 0)).catch(() => {});
  }, []);
  return (
    <PartyBackground>
      <ScreenHeader title="Coleção da turma" onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={styles.body}>
        <Text style={styles.heading}>Suas carinhas</Text>
        <Text style={styles.text}>Escolha sua carinha. Novas opções são liberadas ao concluir festas extras.</Text>
        <View style={styles.grid}>
          {FACE_ASSETS.map((source, i) => {
            const unlocked = faceUnlocked(i, stats.matches);
            return (
              <Pressable key={i} disabled={!unlocked} accessibilityRole="button"
                accessibilityLabel={`Carinha ${i + 1}${unlocked ? '' : ', bloqueada'}`}
                accessibilityState={{ selected: face === i, disabled: !unlocked }}
                style={[styles.cell, face === i && styles.selected]}
                onPress={() => { setFace(i); void writePreference('profile_face', String(i)).catch(() => {}); }}>
                <Image source={source} style={[styles.image, !unlocked && styles.locked]} />
                <Text style={styles.text}>{!unlocked ? `Após ${(i - 1) * 2} festas` : face === i ? '✓ Atual' : 'Liberada'}</Text>
              </Pressable>
            );
          })}
        </View>
        <Text style={styles.heading}>Conquistas</Text>
        <Text style={styles.text}>{stats.matches} festas extras concluídas · {stats.modes.length} modos jogados</Text>
        {getBadges(stats).map((badge) => <Text key={badge} style={styles.badge}>🏅 {badge}</Text>)}
        {!stats.matches ? <Text style={styles.text}>Conclua uma festa extra para ganhar sua primeira medalha.</Text> : null}
      </ScrollView>
    </PartyBackground>
  );
}
const styles = StyleSheet.create({
  body: { padding: 18, gap: 12 },
  heading: { color: COLORS.ink, fontFamily: FONTS.bold, fontSize: 24 },
  text: { color: COLORS.inkMuted, fontFamily: FONTS.medium, fontSize: 15 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  cell: { width: '31%', alignItems: 'center', backgroundColor: COLORS.white, borderRadius: 18, padding: 5, gap: 4 },
  selected: { borderWidth: 2, borderColor: COLORS.blue },
  image: { width: '100%', aspectRatio: 1, borderRadius: 14 },
  locked: { opacity: 0.4 },
  badge: { color: COLORS.ink, fontFamily: FONTS.bold, backgroundColor: COLORS.white, borderRadius: 16, padding: 14, fontSize: 18 },
});
