import { useFocusEffect } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useCallback } from 'react';
import { Alert, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { IllustratedCard } from '../components/ui/IllustratedCard';
import { PartyBackground } from '../components/ui/PartyBackground';
import { PartyButton } from '../components/ui/PartyButton';
import { HomeBanner } from '../monetization/HomeBanner';
import type { RootStackParamList } from '../navigation/types';
import { useGameStore } from '../store/useGameStore';
import { COLORS, FONTS } from '../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;

export function HomeScreen({ navigation }: Props) {
  const { setMode, hasSavedMatch, checkSavedMatch, resumeSavedMatch } = useGameStore();
  useFocusEffect(useCallback(() => { void checkSavedMatch(); }, [checkSavedMatch]));

  const handleMode = (mode: 'team' | 'solo' | 'quick') => {
    setMode(mode);
    navigation.navigate('PlayersSetup');
  };
  const handleResume = async () => {
    if (await resumeSavedMatch()) navigation.navigate('GameSession');
  };
  const startInstant = () => {
    const launch = async () => {
      const store = useGameStore.getState();
      store.setMode('quick');
      store.setTeamSetupMode('manual');
      useGameStore.setState({ selectedThemes: ['Animais', 'Objetos'], customPartyCards: [] });
      try {
        await store.startNewMatch();
        navigation.navigate('GameSession');
      } catch {
        Alert.alert('Não foi possível iniciar', 'Tente novamente.');
      }
    };
    if (hasSavedMatch) {
      Alert.alert('Substituir partida salva?', 'A partida atual será substituída.', [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Iniciar', onPress: () => void launch() },
      ]);
    } else void launch();
  };

  return (
    <PartyBackground>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <View style={styles.brandRow}>
          <Text style={styles.brand}>Na Ponta da Língua!</Text>
          <Pressable accessibilityRole="button" accessibilityLabel="Ajustes"
            onPress={() => navigation.navigate('Settings')} style={styles.settings}>
            <Text style={styles.settingsText}>⚙</Text>
          </Pressable>
        </View>
        <View style={styles.hero}>
          <View style={styles.heroCopy}>
            <Text style={styles.eyebrow}>JOGO DE FESTA</Text>
            <Text style={styles.heroTitle} accessibilityRole="header">A vez da turma!</Text>
            <Text style={styles.heroSub}>Dicas, palavras e muita mímica.</Text>
          </View>
          <View pointerEvents="none" style={styles.heroArt}>
            <Image source={require('../../assets/loading/1-original.png')}
              resizeMode="cover" style={styles.logo} />
          </View>
        </View>
        {hasSavedMatch ? (
          <PartyButton label="Retomar partida" variant="green" size="lg"
            onPress={() => void handleResume()} />
        ) : null}
        <Text style={styles.sectionTitle} accessibilityRole="header">Escolha o modo</Text>
        <PartyButton label="Festa instantânea" subtitle="Times e temas prontos"
          variant="yellow" size="lg" onPress={startInstant} />
        <IllustratedCard title="Em times" subtitle="2 a 4 times, 3 rodadas"
          color="#FFD475" variant={1} onPress={() => handleMode('team')} />
        <IllustratedCard title="Cada um por si" subtitle="2 a 10 jogadores"
          color="#A7E7CD" variant={2} onPress={() => handleMode('solo')} />
        <IllustratedCard title="Partida rápida" subtitle="1 rodada, 20 cartas"
          color="#B7CBFF" variant={3} onPress={() => handleMode('quick')} />
        <Text style={styles.sectionTitle} accessibilityRole="header">Mais jogos</Text>
        <IllustratedCard title="Jogos da festa" subtitle="Mímica, desenho, blefe e mais"
          color="#F5B5D2" variant={4} onPress={() => navigation.navigate('PartyGames')} />
        <View style={styles.links}>
          <PartyButton label="Como jogar" style={styles.link} onPress={() => navigation.navigate('HowToPlay')} />
          <PartyButton label="Histórico" style={styles.link} onPress={() => navigation.navigate('History')} />
        </View>
        <PartyButton label="Loja da festa" onPress={() => navigation.navigate('Shop')} />
        <PartyButton label="Coleção e conquistas" onPress={() => navigation.navigate('Collection')} />
        <HomeBanner />
      </ScrollView>
    </PartyBackground>
  );
}

const styles = StyleSheet.create({
  container: { padding: 18, paddingBottom: 28, gap: 12 },
  brandRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  brand: { flex: 1, color: COLORS.ink, fontFamily: FONTS.bold, fontWeight: '700', fontSize: 23 },
  settings: { width: 46, height: 46, borderRadius: 23, backgroundColor: COLORS.white, alignItems: 'center', justifyContent: 'center' },
  settingsText: { color: COLORS.ink, fontSize: 24 },
  hero: { minHeight: 142, borderRadius: 28, backgroundColor: '#6550B9', flexDirection: 'row', alignItems: 'center', overflow: 'hidden' },
  heroCopy: { flex: 1, paddingVertical: 18, paddingLeft: 18, gap: 4 },
  eyebrow: { color: '#E6DCFF', fontFamily: FONTS.bold, fontSize: 11, letterSpacing: 1.4 },
  heroTitle: { color: COLORS.white, fontFamily: FONTS.bold, fontWeight: '700', fontSize: 29, lineHeight: 32 },
  heroSub: { color: COLORS.white, fontFamily: FONTS.medium, fontSize: 15, lineHeight: 19 },
  heroArt: { alignSelf: 'center', marginRight: 12 },
  logo: { width: 108, height: 108, borderRadius: 24 },
  sectionTitle: { color: COLORS.ink, fontFamily: FONTS.bold, fontWeight: '700', fontSize: 25, marginTop: 4 },
  links: { flexDirection: 'row', gap: 10, marginTop: 2 },
  link: { flex: 1 },
});
