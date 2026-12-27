import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { AvatarPickerModal } from '../components/avatar/AvatarPickerModal';
import { AvatarSvg } from '../components/avatar/AvatarSvg';
import { PartyBackground } from '../components/ui/PartyBackground';
import { PartyButton } from '../components/ui/PartyButton';
import { ScreenHeader } from '../components/ui/ScreenHeader';
import type { AvatarConfig } from '../engine/types';
import type { RootStackParamList } from '../navigation/types';
import { useGameStore } from '../store/useGameStore';
import { COLORS, FONTS } from '../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'PlayersSetup'>;

export function PlayersSetupScreen({ navigation }: Props) {
  const {
    mode,
    teamSetupMode,
    setTeamSetupMode,
    teams,
    updateTeam,
    addTeam,
    removeTeam,
    soloPlayers,
    updateSoloPlayer,
    addSoloPlayer,
    removeSoloPlayer,
    randomPlayerNamesText,
    setRandomPlayerNamesText,
    randomTeamCount,
    setRandomTeamCount,
  } = useGameStore();

  const [pickerIndex, setPickerIndex] = useState<number | null>(null);
  const isSolo = mode === 'solo';

  const currentAvatar: AvatarConfig | null =
    pickerIndex === null
      ? null
      : isSolo
        ? soloPlayers[pickerIndex]?.avatar ?? null
        : teams[pickerIndex]?.avatar ?? null;

  const handleSelectAvatar = (avatar: AvatarConfig) => {
    if (pickerIndex === null) return;
    if (isSolo) {
      updateSoloPlayer(pickerIndex, { avatar });
    } else {
      updateTeam(pickerIndex, { avatar });
    }
  };

  return (
    <PartyBackground>
      <ScreenHeader
        title={isSolo ? 'Jogadores' : 'Times'}
        onBack={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={styles.body}>
        {!isSolo ? (
          <View style={styles.segmentRow}>
            <PartyButton
              label="Montagem manual"
              selected={teamSetupMode === 'manual'}
              style={styles.flex1}
              onPress={() => setTeamSetupMode('manual')}
            />
            <PartyButton
              label="Sortear times"
              selected={teamSetupMode === 'random'}
              style={styles.flex1}
              onPress={() => setTeamSetupMode('random')}
            />
          </View>
        ) : null}

        {isSolo ? (
          soloPlayers.map((player, i) => (
            <View key={player.id} style={styles.soloRow}>
              <Pressable
                onPress={() => setPickerIndex(i)}
                accessibilityRole="button"
                accessibilityLabel={`Trocar personagem do jogador ${i + 1}`}>
                <AvatarSvg config={player.avatar} size={58} />
              </Pressable>
              <TextInput
                style={[styles.input, styles.flex1]}
                value={player.name}
                onChangeText={(name) => updateSoloPlayer(i, { name })}
                placeholder={`Jogador ${i + 1}`}
                placeholderTextColor={COLORS.inkMuted}
                autoCapitalize="words"
                accessibilityLabel={`Nome do jogador ${i + 1}`}
              />
            </View>
          ))
        ) : teamSetupMode === 'random' ? (
          <View style={styles.card}>
            <Text style={styles.label}>Quantidade de times</Text>
            <View style={styles.segmentRow}>
              {([2, 3, 4] as const).map((count) => (
                <PartyButton
                  key={count}
                  label={`${count} times`}
                  selected={randomTeamCount === count}
                  style={styles.flex1}
                  onPress={() => setRandomTeamCount(count)}
                />
              ))}
            </View>

            <Text style={styles.label}>
              Nomes dos jogadores (um por linha ou separados por vírgula)
            </Text>
            <TextInput
              style={[styles.input, styles.multiline]}
              value={randomPlayerNamesText}
              onChangeText={setRandomPlayerNamesText}
              placeholder="Ana, Bia, Carlos, Dado, Eva, Fabi"
              placeholderTextColor={COLORS.inkMuted}
              multiline
              autoCapitalize="words"
            />
          </View>
        ) : (
          teams.map((team, i) => (
            <View key={team.id} style={styles.card}>
              <View style={styles.teamHeader}>
                <Pressable
                  onPress={() => setPickerIndex(i)}
                  accessibilityRole="button"
                  accessibilityLabel={`Trocar personagem do ${team.name}`}>
                  <AvatarSvg config={team.avatar} size={74} />
                </Pressable>
                <View style={styles.flex1}>
                  <Text style={styles.label}>Time {i + 1}</Text>
                  <TextInput
                    style={styles.input}
                    value={team.name}
                    onChangeText={(name) => updateTeam(i, { name })}
                    placeholder={`Time ${i + 1}`}
                    placeholderTextColor={COLORS.inkMuted}
                  />
                </View>
              </View>

              <Text style={styles.label}>Jogadores (opcional)</Text>
              <TextInput
                style={styles.input}
                value={team.membersText}
                onChangeText={(membersText) => updateTeam(i, { membersText })}
                placeholder="Ana, Bia"
                placeholderTextColor={COLORS.inkMuted}
                autoCapitalize="words"
              />
            </View>
          ))
        )}
      </ScrollView>

      <View style={styles.footer}>
        {isSolo || teamSetupMode === 'manual' ? (
          <View style={styles.segmentRow}>
            <PartyButton
              label="+ Adicionar"
              style={styles.flex1}
              onPress={isSolo ? addSoloPlayer : addTeam}
            />
            <PartyButton
              label="− Remover"
              style={styles.flex1}
              onPress={isSolo ? removeSoloPlayer : removeTeam}
            />
          </View>
        ) : null}

        <PartyButton
          label="Escolher temas"
          variant="yellow"
          size="lg"
          onPress={() => navigation.navigate('ThemesSetup')}
        />
      </View>

      {currentAvatar ? (
        <AvatarPickerModal
          visible={pickerIndex !== null}
          current={currentAvatar}
          onSelect={handleSelectAvatar}
          onClose={() => setPickerIndex(null)}
        />
      ) : null}
    </PartyBackground>
  );
}

const styles = StyleSheet.create({
  body: {
    padding: 16,
    gap: 12,
  },
  segmentRow: {
    flexDirection: 'row',
    gap: 10,
  },
  flex1: {
    flex: 1,
  },
  soloRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 24,
    padding: 16,
    gap: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 0,
    elevation: 5,
  },
  teamHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  label: {
    color: COLORS.ink,
    fontFamily: FONTS.bold,
    fontWeight: '700',
    fontSize: 15,
    marginBottom: 4,
  },
  input: {
    backgroundColor: COLORS.inputBg,
    color: COLORS.ink,
    borderRadius: 16,
    minHeight: 50,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontFamily: FONTS.medium,
    fontSize: 17,
  },
  multiline: {
    minHeight: 110,
    textAlignVertical: 'top',
  },
  footer: {
    padding: 16,
    gap: 10,
  },
});

