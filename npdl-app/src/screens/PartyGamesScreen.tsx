import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useEffect, useRef, useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { captureRef, releaseCapture } from 'react-native-view-shot';
import Share from 'react-native-share';
import { IllustratedCard } from '../components/ui/IllustratedCard';
import { PartyBackground } from '../components/ui/PartyBackground';
import { PartyButton } from '../components/ui/PartyButton';
import { ScreenHeader } from '../components/ui/ScreenHeader';
import { DrawingPad } from '../party/DrawingPad';
import { FACE_ASSETS } from '../party/faceAssets';
import { readPreference } from '../monetization/preferences';
import { getBadges, readPartyStats, recordPartyMatch, type PartyStats } from '../party/achievements';
import { createParty, nextTurn, PARTY_MODES, recordVote, scoreHit, skipWord, type PartyMode, type PartyState } from '../party/partyEngine';
import type { RootStackParamList } from '../navigation/types';
import { COLORS, FONTS } from '../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'PartyGames'>;
const COLORS_LIST = ['#FFD475', '#A7E7CD', '#B7CBFF', '#F5B5D2', '#E1C6F5'];

export function PartyGamesScreen({ navigation }: Props) {
  const [mode, setMode] = useState<PartyMode | null>(null);
  const [names, setNames] = useState('');
  const [game, setGame] = useState<PartyState | null>(null);
  const [error, setError] = useState('');
  const [bluffVoting, setBluffVoting] = useState(false);
  const [wordHidden, setWordHidden] = useState(false);
  const [memoryQuiz, setMemoryQuiz] = useState(false);
  const [clue, setClue] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [stats, setStats] = useState<PartyStats>({ matches: 0, modes: [] });
  const [face, setFace] = useState(0);
  const recorded = useRef(false);
  const podium = useRef<React.ElementRef<typeof View>>(null);
  useEffect(() => {
    void readPreference('profile_face').then((v) => setFace(Number(v) || 0)).catch(() => {});
  }, []);

  const timed = !!game && ['speed', 'streak', 'championship', 'memory'].includes(game.mode);
  useEffect(() => {
    if (!game || game.phase !== 'play' || !timed || (game.mode === 'memory' && memoryQuiz)) return;
    const duration = game.mode === 'memory' ? 8 : game.mode === 'championship' ? 20 : 30;
    const end = Date.now() + duration * 1000;
    setSeconds(duration);
    const interval = setInterval(() => {
      const left = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      setSeconds(left);
      if (left === 0) {
        clearInterval(interval);
        if (game.mode === 'memory') setMemoryQuiz(true);
        else setGame((g) => g ? nextTurn(g) : g);
      }
    }, 200);
    return () => clearInterval(interval);
  }, [game?.phase, game?.turn, game?.mode, timed, memoryQuiz]);

  useEffect(() => {
    if (game?.phase !== 'results' || recorded.current) return;
    recorded.current = true;
    void recordPartyMatch(game.mode).then(() => readPartyStats()).then(setStats).catch(() => {});
  }, [game?.phase, game?.mode]);

  const resetTurn = () => {
    setWordHidden(false);
    setMemoryQuiz(false);
    setClue(0);
    setBluffVoting(false);
  };
  const advance = () => {
    setGame((g) => g ? nextTurn(g) : g);
    resetTurn();
  };
  const sharePodium = async () => {
    if (!podium.current) return;
    let uri: string | undefined;
    try {
      uri = await captureRef(podium.current, { format: 'png', quality: 1, result: 'tmpfile' });
      await Share.open({ url: uri.startsWith('file:') ? uri : `file://${uri}`, type: 'image/png', failOnCancel: false });
    } catch { /* Sharing may be dismissed or unavailable. */ }
    finally { if (uri) releaseCapture(uri); }
  };
  const start = () => {
    const players = names.split(/[,\n]/).map((n) => n.trim()).filter(Boolean);
    if (!mode || players.length < (mode === 'bluff' ? 3 : 2) || players.length > 10) {
      setError(mode === 'bluff' ? 'Informe de 3 a 10 nomes.' : 'Informe de 2 a 10 nomes.');
      return;
    }
    setError('');
    recorded.current = false;
    resetTurn();
    setGame(createParty(mode, players));
  };
  const back = () => {
    if (game) { setGame(null); resetTurn(); }
    else if (mode) { setMode(null); setError(''); }
    else navigation.goBack();
  };
  const selected = PARTY_MODES.find((m) => m.id === mode);
  const player = game ? game.turn % game.names.length : 0;
  const word = game?.words[game.cursor % game.words.length] ?? { text: '', theme: '' };
  const rule = game?.mode === 'roulette' ? game.rouletteRule : game?.mode;

  return (
    <PartyBackground>
      <ScreenHeader title={game ? selected?.name ?? 'Festa' : mode ? 'Preparar festa' : 'Jogos da festa'} onBack={back} />
      <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
        {!mode ? (
          <>
            <Text style={styles.heading}>Escolha um desafio</Text>
            {PARTY_MODES.map((m, i) => (
              <IllustratedCard key={m.id} title={m.name} subtitle={m.description}
                color={COLORS_LIST[i % COLORS_LIST.length]} variant={i % 5}
                onPress={() => setMode(m.id)} />
            ))}
          </>
        ) : !game ? (
          <View style={styles.card}>
            <Text style={styles.heading}>{selected?.name}</Text>
            <Text style={styles.text}>{selected?.description}</Text>
            <Text style={styles.text}>Nomes dos jogadores, separados por vírgula.</Text>
            <TextInput style={styles.input} value={names} onChangeText={setNames}
              placeholder="Ana, Beto, Clara" placeholderTextColor={COLORS.inkMuted}
              accessibilityLabel="Nomes dos jogadores" multiline />
            {error ? <Text style={styles.error}>{error}</Text> : null}
            <PartyButton label="Começar" variant="yellow" size="lg" onPress={start} />
          </View>
        ) : game.phase === 'results' ? (
          <View style={styles.card}>
            <View ref={podium} collapsable={false} style={styles.podium}>
            <Image source={FACE_ASSETS[face] ?? FACE_ASSETS[0]} style={styles.profileFace} />
            <Text style={styles.heading}>🏆 Pódio da festa</Text>
            {game.names.map((name, i) => ({ name, score: game.scores[i] }))
              .sort((a, b) => b.score - a.score).map((p, i) => (
                <Text key={i} style={styles.text}>{i + 1}º · {p.name} — {p.score} pts</Text>
              ))}
            </View>
            <Text style={styles.text}>Conquistas · {getBadges(stats).join(' · ') || 'Atualizando…'}</Text>
            <PartyButton label="Compartilhar pódio como imagem" onPress={() => void sharePodium()} />
            <PartyButton label="Jogar de novo" variant="yellow" onPress={start} />
            <PartyButton label="Escolher outro jogo" onPress={() => { setGame(null); setMode(null); }} />
          </View>
        ) : game.mode === 'bluff' ? (
          <View style={styles.card}>
            {game.phase === 'pass' ? (
              <>
                <Text style={styles.heading}>Passe para {game.names[game.viewer]}</Text>
                <Text style={styles.text}>{bluffVoting ? 'Vote em segredo.' : 'Só essa pessoa deve olhar.'}</Text>
                <PartyButton label={bluffVoting ? 'Votar' : 'Ver minha palavra'} variant="yellow"
                  onPress={() => setGame({ ...game, phase: bluffVoting ? 'vote' : 'reveal' })} />
              </>
            ) : game.phase === 'reveal' ? (
              <>
                <Text style={styles.text}>Sua palavra secreta</Text>
                <Text style={styles.word}>{game.viewer === game.bluffIndex
                  ? game.words.find((w, i) => i > game.cursor && w.theme === word.theme && w.text !== word.text)?.text ?? game.words[(game.cursor + 1) % game.words.length].text
                  : word.text}</Text>
                <PartyButton label="Ocultar e passar" variant="yellow" onPress={() => {
                  if (game.viewer + 1 < game.names.length) setGame({ ...game, viewer: game.viewer + 1, phase: 'pass' });
                  else { setBluffVoting(true); setGame({ ...game, viewer: 0, phase: 'pass' }); }
                }} />
                {game.viewer + 1 === game.names.length ? <Text style={styles.text}>Antes de votar, cada pessoa dá uma pista em voz alta.</Text> : null}
              </>
            ) : game.phase === 'vote' ? (
              <>
                <Text style={styles.heading}>Quem está blefando?</Text>
                {game.names.map((name, i) => i !== game.viewer ? (
                  <PartyButton key={i} label={name} onPress={() => {
                    const next = recordVote(game, i);
                    setGame(next);
                    if (next.turn !== game.turn) resetTurn();
                  }} />
                ) : null)}
              </>
            ) : null}
          </View>
        ) : (
          <View style={styles.card}>
            <Text style={styles.eyebrow}>TURNO {game.turn + 1} DE {game.totalTurns}</Text>
            {game.phase === 'pass' ? (
              <>
                <Text style={styles.heading}>Vez de {game.names[player]}</Text>
                {game.mode === 'roulette' ? <Text style={styles.text}>Sorteio · {game.rouletteRule === 'mime' ? 'Mímica' : game.rouletteRule === 'draw' ? 'Desenho' : 'Dicas'}</Text> : null}
                <PartyButton label="Estou pronto!" variant="yellow" onPress={() => setGame({ ...game, phase: 'play' })} />
              </>
            ) : game.mode === 'memory' ? (
              !memoryQuiz ? (
                <>
                  <Text style={styles.heading}>Memorize · {seconds}s</Text>
                  {game.words.slice(game.cursor, game.cursor + 5).map((w, i) => <Text key={i} style={styles.wordSmall}>{w.text}</Text>)}
                </>
              ) : (
                <>
                  <Text style={styles.heading}>Qual palavra estava na lista?</Text>
                  {rotateOptions(game.turn).map((offset) => (
                    <PartyButton key={offset} label={game.words[(game.cursor + offset) % game.words.length].text}
                      onPress={() => {
                        const scored = offset === 1 ? scoreHit(game) : skipWord(game);
                        setGame(nextTurn(scored)); resetTurn();
                      }} />
                  ))}
                </>
              )
            ) : (
              <>
                {timed ? <Text style={styles.heading}>{seconds}s</Text> : null}
                {rule === 'draw' && wordHidden ? (
                  <DrawingPad key={game.turn} />
                ) : (
                  <>
                    <Text style={styles.word}>{word.text}</Text>
                    {rule === 'clues' ? (
                      <Text style={styles.text}>{['Tema: ' + word.theme, 'Primeira letra: ' + word.text[0], 'Letras: ' + word.text.replace(/\s/g, '').length].slice(0, clue + 1).join(' · ')}</Text>
                    ) : null}
                  </>
                )}
                {rule === 'draw' && !wordHidden ? (
                  <PartyButton label="Ocultar palavra e desenhar" variant="yellow" onPress={() => setWordHidden(true)} />
                ) : (
                  <>
                    {rule === 'clues' && clue < 2 ? <PartyButton label="Revelar próxima pista" onPress={() => setClue(clue + 1)} /> : null}
                    <PartyButton label="Acertou!" variant="green" onPress={() => {
                      if (timed) setGame(scoreHit(game));
                      else { setGame(nextTurn(scoreHit(game))); resetTurn(); }
                    }} />
                    <PartyButton label="Pular" onPress={() => {
                      if (timed) setGame(skipWord(game));
                      else advance();
                    }} />
                    {timed ? <PartyButton label="Encerrar turno" onPress={advance} /> : null}
                  </>
                )}
              </>
            )}
          </View>
        )}
      </ScrollView>
    </PartyBackground>
  );
}

const styles = StyleSheet.create({
  body: { padding: 18, gap: 12, paddingBottom: 32 },
  card: { backgroundColor: COLORS.white, padding: 20, borderRadius: 26, gap: 14 },
  podium: { backgroundColor: '#F4E5B4', padding: 16, borderRadius: 20, gap: 8 },
  profileFace: { width: 56, height: 56, borderRadius: 14 },
  heading: { color: COLORS.ink, fontFamily: FONTS.bold, fontWeight: '700', fontSize: 25 },
  text: { color: COLORS.inkMuted, fontFamily: FONTS.medium, fontSize: 16 },
  input: { backgroundColor: COLORS.inputBg, borderRadius: 16, padding: 14, color: COLORS.ink, fontSize: 17 },
  error: { color: COLORS.red, fontSize: 15 },
  eyebrow: { color: COLORS.blue, fontFamily: FONTS.bold, fontSize: 13, letterSpacing: 1 },
  word: { color: COLORS.ink, fontFamily: FONTS.bold, fontWeight: '700', fontSize: 34, textAlign: 'center', paddingVertical: 18 },
  wordSmall: { color: COLORS.ink, fontFamily: FONTS.bold, fontSize: 21 },
});

function rotateOptions(turn: number): number[] {
  const options = [6, 1, 7, 8];
  const shift = turn % options.length;
  return [...options.slice(shift), ...options.slice(0, shift)];
}
