import KeepAwake from '@sayem314/react-native-keep-awake';
import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  AppState,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { PartyButton } from '../../components/ui/PartyButton';
import { ScreenHeader } from '../../components/ui/ScreenHeader';
import { canFoulInTurn, canSkipInTurn } from '../../engine/machine';
import type { GameState, TurnOutcome } from '../../engine/types';
import { playSfx } from '../../services/audio';
import { triggerHaptic } from '../../services/haptics';
import { useSettingsStore } from '../../store/useSettingsStore';
import { COLORS, FONTS } from '../../theme/tokens';

interface TurnViewProps {
  state: GameState;
  onRecordCard: (outcome: TurnOutcome, remainingSeconds: number) => void;
  onEndTurn: (remainingSeconds: number) => void;
  onSoloGuessed: () => void;
  onSoloNoHit: () => void;
  onSoloFoul: () => void;
}

export function TurnView({
  state,
  onRecordCard,
  onEndTurn,
  onSoloGuessed,
  onSoloNoHit,
  onSoloFoul,
}: TurnViewProps) {
  const isSolo = state.config.mode === 'solo';
  const totalSec =
    state.remainingTurnSeconds > 0
      ? state.remainingTurnSeconds
      : state.config.turnSeconds;

  const [paused, setPaused] = useState(false);
  const [remainingMs, setRemainingMs] = useState(totalSec * 1000);
  const [soloTimedOut, setSoloTimedOut] = useState(false);

  const endAtRef = useRef<number>(Date.now() + totalSec * 1000);
  const pausedAtRef = useRef<number | null>(null);
  const lastTickSecRef = useRef<number>(totalSec);
  const finishedRef = useRef(false);

  const reducedMotion = useSettingsStore((s) => s.isReducedMotion());
  const cardScale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const sub = AppState.addEventListener('change', (nextAppState) => {
      if (
        (nextAppState === 'background' || nextAppState === 'inactive') &&
        !pausedAtRef.current &&
        !finishedRef.current
      ) {
        pausedAtRef.current = Date.now();
        setPaused(true);
      }
    });
    return () => sub.remove();
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      if (pausedAtRef.current !== null || finishedRef.current) return;

      const left = Math.max(0, endAtRef.current - Date.now());
      setRemainingMs(left);

      const sec = Math.ceil(left / 1000);
      if (sec > 0 && sec <= 10 && sec !== lastTickSecRef.current) {
        lastTickSecRef.current = sec;
        playSfx('tick');
      }

      if (left <= 0) {
        finishedRef.current = true;
        clearInterval(interval);
        playSfx('alarm');
        triggerHaptic('alarm');

        if (isSolo) {
          setSoloTimedOut(true);
        } else {
          onEndTurn(0);
        }
      }
    }, 100);

    return () => clearInterval(interval);
  }, [isSolo, onEndTurn]);

  const togglePause = () => {
    if (finishedRef.current) return;
    if (pausedAtRef.current === null) {
      pausedAtRef.current = Date.now();
      setPaused(true);
    } else {
      const pausedDuration = Date.now() - pausedAtRef.current;
      endAtRef.current += pausedDuration;
      pausedAtRef.current = null;
      setPaused(false);
    }
  };

  const animateCardFeedback = () => {
    if (reducedMotion) return;
    cardScale.setValue(0.94);
    Animated.timing(cardScale, {
      toValue: 1,
      duration: 240,
      useNativeDriver: true,
    }).start();
  };

  const handleAction = (outcome: TurnOutcome) => {
    if (paused || finishedRef.current) return;
    const secLeft = Math.ceil(remainingMs / 1000);

    if (outcome === 'hit') {
      playSfx('hit');
      triggerHaptic('hit');
    } else if (outcome === 'skip') {
      playSfx('skip');
      triggerHaptic('skip');
    } else {
      playSfx('foul');
      triggerHaptic('foul');
    }

    animateCardFeedback();
    onRecordCard(outcome, secLeft);
  };

  const currentCard = state.roundPile[0];
  const displaySec = Math.ceil(remainingMs / 1000);
  const progressPct = Math.max(
    0,
    Math.min(100, (remainingMs / (totalSec * 1000)) * 100),
  );
  const isAlert = displaySec <= 10;

  return (
    <View style={styles.root}>
      <KeepAwake />
      {isSolo ? (
        <ScreenHeader
          title={
            soloTimedOut
              ? 'Tempo! Alguém acertou?'
              : state.participants[state.currentParticipantIndex].name
          }
        />
      ) : null}

      <View style={styles.clockWrap}>
        <Text
          style={[styles.clock, isAlert && styles.clockAlert]}
          accessibilityLabel={`${displaySec} segundos restantes`}>
          {displaySec}
        </Text>
        {!isSolo ? (
          <View style={styles.barTrack}>
            <View
              style={[
                styles.barFill,
                {
                  width: `${progressPct}%`,
                  backgroundColor: isAlert ? COLORS.red : COLORS.yellow,
                },
              ]}
            />
          </View>
        ) : null}
      </View>

      <View style={styles.cardStage}>
        <Animated.View
          style={[styles.slip, { transform: [{ scale: cardScale }, { rotate: '-1.5deg' }] }]}
          accessibilityLiveRegion="polite">
          <Text style={styles.word}>
            {paused ? 'PAUSADO' : currentCard?.texto ?? ''}
          </Text>
          <Text style={styles.themeTag}>
            {paused ? 'Toque em Continuar para ver a palavra' : currentCard?.tema ?? ''}
          </Text>
        </Animated.View>

        {!isSolo ? (
          <PartyButton
            label={paused ? 'Continuar' : 'Pausar'}
            variant="white"
            onPress={togglePause}
            style={styles.pauseBtn}
          />
        ) : null}
      </View>

      <View style={styles.footer}>
        {isSolo ? (
          <>
            <PartyButton
              label="Acertaram!"
              variant="green"
              size="tall"
              onPress={() => {
                playSfx('hit');
                triggerHaptic('hit');
                onSoloGuessed();
              }}
            />
            <View style={styles.row}>
              <PartyButton
                label="Ninguém"
                style={styles.flex1}
                onPress={() => {
                  playSfx('skip');
                  triggerHaptic('skip');
                  onSoloNoHit();
                }}
              />
              <PartyButton
                label="Falta"
                variant="red"
                style={styles.flex1}
                onPress={() => {
                  playSfx('foul');
                  triggerHaptic('foul');
                  onSoloFoul();
                }}
              />
            </View>
          </>
        ) : (
          <>
            <PartyButton
              label="Acertei"
              variant="green"
              size="tall"
              disabled={paused}
              onPress={() => handleAction('hit')}
            />
            <View style={styles.row}>
              <PartyButton
                label={
                  state.config.maxSkipsPerTurn !== null
                    ? `Pular (${state.config.maxSkipsPerTurn - state.turnSkipsUsed})`
                    : 'Pular'
                }
                disabled={paused || !canSkipInTurn(state)}
                style={styles.flex1}
                onPress={() => handleAction('skip')}
              />
              <PartyButton
                label="Falta"
                variant="red"
                disabled={paused || !canFoulInTurn(state)}
                style={styles.flex1}
                onPress={() => handleAction('foul')}
              />
            </View>
          </>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  clockWrap: {
    paddingHorizontal: 18,
    paddingTop: 8,
    gap: 8,
  },
  clock: {
    fontSize: 72,
    lineHeight: 76,
    fontFamily: FONTS.bold,
    fontWeight: '700',
    color: COLORS.white,
    textAlign: 'center',
  },
  clockAlert: {
    color: COLORS.yellow,
  },
  barTrack: {
    height: 16,
    backgroundColor: 'rgba(0,0,0,0.32)',
    borderRadius: 8,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
  },
  cardStage: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 20,
    gap: 16,
  },
  slip: {
    backgroundColor: COLORS.white,
    borderRadius: 26,
    paddingVertical: 44,
    paddingHorizontal: 18,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.28,
    shadowRadius: 0,
    elevation: 6,
  },
  word: {
    color: COLORS.red,
    fontFamily: FONTS.bold,
    fontWeight: '700',
    fontSize: 38,
    textAlign: 'center',
  },
  themeTag: {
    color: COLORS.ink,
    fontFamily: FONTS.medium,
    fontSize: 17,
    marginTop: 8,
    textAlign: 'center',
  },
  pauseBtn: {
    alignSelf: 'center',
    minWidth: 160,
  },
  footer: {
    padding: 16,
    gap: 10,
  },
  row: {
    flexDirection: 'row',
    gap: 10,
  },
  flex1: {
    flex: 1,
  },
});

