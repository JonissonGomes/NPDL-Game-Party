import { useFocusEffect } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useCallback, useEffect, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { PartyBackground } from '../components/ui/PartyBackground';
import { IllustratedCard } from '../components/ui/IllustratedCard';
import { PartyButton } from '../components/ui/PartyButton';
import { ScreenHeader } from '../components/ui/ScreenHeader';
import { useCommerce } from '../monetization/CommerceProvider';
import { readPreference, writePreference } from '../monetization/preferences';
import { ownsPack, PACKS, SEASONAL } from '../monetization/catalog';
import { OFFICIAL_THEMES, type ThemeInfo } from '../data/themes';
import { createCustomTheme, getCustomThemes } from '../db/cardsRepo';
import type { RootStackParamList } from '../navigation/types';
import { useGameStore } from '../store/useGameStore';
import { COLORS, FONTS } from '../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'ThemesSetup'>;

const THEME_COLORS = ['#A7E7CD', '#FFC591', '#B7CBFF', '#F5B5D2', '#E1C6F5', '#FFD475'];

export function ThemesSetupScreen({ navigation }: Props) {
  const { owned } = useCommerce();
  const [favorites, setFavorites] = useState<string[]>([]);
  useEffect(() => {
    void readPreference('favorite_themes').then((raw) => {
      const parsed: unknown = JSON.parse(raw ?? '[]');
      if (Array.isArray(parsed)) setFavorites(parsed.filter((v): v is string => typeof v === 'string'));
    }).catch(() => {});
  }, []);
  const toggleFavorite = (id: string) => {
    const next = favorites.includes(id) ? favorites.filter((f) => f !== id) : [...favorites, id];
    setFavorites(next);
    void writePreference('favorite_themes', JSON.stringify(next)).catch(() => {});
  };
  const { selectedThemes, toggleTheme, customPartyCards } = useGameStore();
  const [customThemes, setCustomThemes] = useState<ThemeInfo[]>([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newThemeName, setNewThemeName] = useState('');
  const [newThemeWords, setNewThemeWords] = useState('');

  const loadCustom = useCallback(() => {
    void getCustomThemes().then(setCustomThemes);
  }, []);

  useFocusEffect(loadCustom);

  const allThemes: readonly ThemeInfo[] = [...OFFICIAL_THEMES, ...customThemes]
    .sort((a, b) => Number(favorites.includes(b.id)) - Number(favorites.includes(a.id)));

  const handleSaveCustomTheme = async () => {
    const words = newThemeWords
      .split(/[\n,]/)
      .map((w) => w.trim())
      .filter(Boolean);
    if (!newThemeName.trim() || words.length === 0) return;

    await createCustomTheme(newThemeName.trim(), '✨', words);
    if (!selectedThemes.includes(newThemeName.trim())) {
      toggleTheme(newThemeName.trim());
    }
    setNewThemeName('');
    setNewThemeWords('');
    setShowCreateModal(false);
    loadCustom();
  };

  return (
    <PartyBackground>
      <ScreenHeader title="Temas" onBack={() => navigation.goBack()} />

      <ScrollView contentContainerStyle={styles.body}>
        <Text style={styles.hint}>Toque para escolher um ou mais temas.</Text>
          {allThemes.map((theme, index) => {
            const isSelected = selectedThemes.includes(theme.id);
            return (
                <View key={theme.id} style={styles.themeRow}>
                  <View style={styles.flex1}>
                    <IllustratedCard title={theme.name}
                      color={THEME_COLORS[index % THEME_COLORS.length]}
                      variant={index % 5} selected={isSelected}
                      onPress={() => toggleTheme(theme.id)} />
                  </View>
                  <Pressable style={styles.favorite} accessibilityRole="button"
                    accessibilityLabel={`Favoritar ${theme.name}`}
                    accessibilityState={{ selected: favorites.includes(theme.id) }}
                    onPress={() => toggleFavorite(theme.id)}>
                    <Text style={styles.star}>{favorites.includes(theme.id) ? '★' : '☆'}</Text>
                  </Pressable>
                </View>
            );
          })}
        <Text style={styles.hint}>Pacotes extras</Text>
        {PACKS.map((pack, index) => (
          <IllustratedCard key={pack.id} title={pack.name}
            subtitle={ownsPack(owned, pack.id) ? pack.description : 'Disponível na loja'}
            color={THEME_COLORS[(index + 3) % THEME_COLORS.length]} variant={index + 2}
            selected={selectedThemes.includes(pack.id)}
            onPress={() => ownsPack(owned, pack.id)
              ? toggleTheme(pack.id) : navigation.navigate('Shop')} />
        ))}
        <Text style={styles.hint}>Temas sazonais gratuitos</Text>
        {SEASONAL.map((theme, index) => (
          <IllustratedCard key={theme.id} title={theme.name}
            color={THEME_COLORS[index]} variant={index}
            selected={selectedThemes.includes(theme.id)}
            onPress={() => toggleTheme(theme.id)} />
        ))}

        <View style={styles.extraRow}>
          <PartyButton
            label={`Cartas da turma (${customPartyCards.length})`}
            icon="🤫"
            variant="white"
            style={styles.flex1}
            onPress={() => navigation.navigate('CustomCards')}
          />
          <PartyButton
            label="+ Criar tema"
            icon="✨"
            variant="white"
            style={styles.flex1}
            onPress={() => setShowCreateModal(true)}
          />
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <PartyButton
          label={
            selectedThemes.length > 0 ? 'Ajustar partida' : 'Marque um tema'
          }
          variant="yellow"
          size="lg"
          disabled={selectedThemes.length === 0}
          onPress={() => navigation.navigate('RulesSetup')}
        />
      </View>

      <Modal
        visible={showCreateModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowCreateModal(false)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Novo tema personalizado</Text>
            <TextInput
              style={styles.input}
              value={newThemeName}
              onChangeText={setNewThemeName}
              placeholder="Nome do tema (ex.: Galera da Firma)"
              placeholderTextColor={COLORS.inkMuted}
            />
            <TextInput
              style={[styles.input, styles.multiline]}
              value={newThemeWords}
              onChangeText={setNewThemeWords}
              placeholder="Palavras separadas por vírgula ou linha"
              placeholderTextColor={COLORS.inkMuted}
              multiline
            />
            <View style={styles.extraRow}>
              <PartyButton
                label="Cancelar"
                style={styles.flex1}
                onPress={() => setShowCreateModal(false)}
              />
              <PartyButton
                label="Salvar tema"
                variant="yellow"
                style={styles.flex1}
                onPress={() => void handleSaveCustomTheme()}
              />
            </View>
          </View>
        </View>
      </Modal>
    </PartyBackground>
  );
}

const styles = StyleSheet.create({
  body: {
    padding: 16,
    gap: 14,
  },
  hint: {
    color: COLORS.inkMuted,
    fontFamily: FONTS.medium,
    fontSize: 16,
    textAlign: 'left',
  },
  extraRow: {
    flexDirection: 'row',
    gap: 10,
  },
  flex1: {
    flex: 1,
  },
  themeRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  favorite: { width: 44, height: 44, borderRadius: 22, backgroundColor: COLORS.white, alignItems: 'center', justifyContent: 'center' },
  star: { fontSize: 24, color: COLORS.ink },
  footer: {
    padding: 16,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.65)',
    justifyContent: 'center',
    padding: 20,
  },
  modalCard: {
    backgroundColor: COLORS.white,
    borderRadius: 24,
    padding: 18,
    gap: 12,
  },
  modalTitle: {
    color: COLORS.ink,
    fontFamily: FONTS.bold,
    fontWeight: '700',
    fontSize: 20,
    textAlign: 'center',
  },
  input: {
    backgroundColor: COLORS.inputBg,
    color: COLORS.ink,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontFamily: FONTS.medium,
    fontSize: 16,
  },
  multiline: {
    minHeight: 110,
    textAlignVertical: 'top',
  },
});

