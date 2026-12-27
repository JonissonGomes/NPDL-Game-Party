import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React from 'react';
import { ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { PartyBackground } from '../components/ui/PartyBackground';
import { PartyButton } from '../components/ui/PartyButton';
import { ScreenHeader } from '../components/ui/ScreenHeader';
import { useCommerce } from '../monetization/CommerceProvider';
import type { RootStackParamList } from '../navigation/types';
import { useSettingsStore } from '../store/useSettingsStore';
import { COLORS, FONTS } from '../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'Settings'>;

export function SettingsScreen({ navigation }: Props) {
  const { privacyRequired, openPrivacy } = useCommerce();
  const {
    soundEnabled,
    hapticsEnabled,
    setSoundEnabled,
    setHapticsEnabled,
    setUserReducedMotion,
    isReducedMotion,
  } = useSettingsStore();

  const reduced = isReducedMotion();

  return (
    <PartyBackground>
      <ScreenHeader title="Ajustes" onBack={() => navigation.goBack()} />

      <ScrollView contentContainerStyle={styles.body}>
        {privacyRequired ? <PartyButton label="Privacidade de anúncios" onPress={() => void openPrivacy()} /> : null}
        <View style={styles.card}>
          <View style={styles.row}>
            <View style={styles.textWrap}>
              <Text style={styles.title}>Efeitos sonoros</Text>
              <Text style={styles.desc}>
                Tique nos últimos 10 s, alarme e sons de acerto/falta
              </Text>
            </View>
            <Switch
              value={soundEnabled}
              onValueChange={setSoundEnabled}
              accessibilityLabel="Efeitos sonoros"
            />
          </View>
        </View>

        <View style={styles.card}>
          <View style={styles.row}>
            <View style={styles.textWrap}>
              <Text style={styles.title}>Vibração</Text>
              <Text style={styles.desc}>
                Resposta tátil nos botões e alerta no fim do tempo
              </Text>
            </View>
            <Switch
              value={hapticsEnabled}
              onValueChange={setHapticsEnabled}
              accessibilityLabel="Vibração"
            />
          </View>
        </View>

        <View style={styles.card}>
          <View style={styles.row}>
            <View style={styles.textWrap}>
              <Text style={styles.title}>Reduzir movimento</Text>
              <Text style={styles.desc}>
                Desativa animações intensas e confete
              </Text>
            </View>
            <Switch
              value={reduced}
              onValueChange={(v) => setUserReducedMotion(v)}
              accessibilityLabel="Reduzir movimento"
            />
          </View>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <PartyButton
          label="Voltar"
          variant="yellow"
          size="lg"
          onPress={() => navigation.goBack()}
        />
      </View>
    </PartyBackground>
  );
}

const styles = StyleSheet.create({
  body: {
    padding: 16,
    gap: 12,
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 24,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 0,
    elevation: 5,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  textWrap: {
    flex: 1,
    gap: 2,
  },
  title: {
    color: COLORS.ink,
    fontFamily: FONTS.bold,
    fontWeight: '700',
    fontSize: 18,
  },
  desc: {
    color: COLORS.inkMuted,
    fontFamily: FONTS.medium,
    fontSize: 14,
  },
  footer: {
    padding: 16,
  },
});

