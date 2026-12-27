import { useFocusEffect } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useCallback, useState } from 'react';
import {
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { PartyBackground } from '../components/ui/PartyBackground';
import { PartyButton } from '../components/ui/PartyButton';
import { ScreenHeader } from '../components/ui/ScreenHeader';
import { OFFICIAL_THEMES, type ThemeInfo } from '../data/themes';
import { createCustomTheme, getCustomThemes } from '../db/cardsRepo';
import type { RootStackParamList } from '../navigation/types';
import { useGameStore } from '../store/useGameStore';
import { COLORS, FONTS } from '../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'ThemesSetup'>;

export function ThemesSetupScreen({ navigation }: Props) {
  const { selectedThemes, toggleTheme, customPartyCards } = useGameStore();
  const [customThemes, setCustomThemes] = useState<ThemeInfo[]>([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newThemeName, setNewThemeName] = useState('');
  const [newThemeWords, setNewThemeWords] = useState('');

  const loadCustom = useCallback(() => {
    void getCustomThemes().then(setCustomThemes);
  }, []);

  useFocusEffect(loadCustom);

  const allThemes: readonly ThemeInfo[] = [...OFFICIAL_THEMES, ...customThemes];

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
        <Text style={styles.hint}>Toque para marcar um ou mais temas.</Text>

        <View style={styles.grid}>
          {allThemes.map((theme) => {
            const isSelected = selectedThemes.includes(theme.id);
            return (
              <View key={theme.id} style={styles.gridCell}>
                <PartyButton
                  label={`${isSelected ? '✓ ' : ''}${theme.name}`}
                  icon={theme.icon}
                  selected={isSelected}
                  style={styles.themeBtn}
                  onPress={() => toggleTheme(theme.id)}
                />
              </View>
            );
          })}
        </View>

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
    color: COLORS.white,
    fontFamily: FONTS.medium,
    fontSize: 16,
    textAlign: 'center',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  gridCell: {
    width: '48%',
  },
  themeBtn: {
    minHeight: 88,
  },
  extraRow: {
    flexDirection: 'row',
    gap: 10,
  },
  flex1: {
    flex: 1,
  },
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

