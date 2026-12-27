import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import { Alert } from 'react-native';
import { PartyBackground } from '../../components/ui/PartyBackground';
import type { RootStackParamList } from '../../navigation/types';
import { useGameStore } from '../../store/useGameStore';
import { CountdownView } from './CountdownView';
import { PassView } from './PassView';
import { RankingView } from './RankingView';
import { ReviewView } from './ReviewView';
import { TurnView } from './TurnView';
import { WhoGuessedView } from './WhoGuessedView';

type Props = NativeStackScreenProps<RootStackParamList, 'GameSession'>;

export function GameSessionScreen({ navigation }: Props) {
  const { gameState, dispatchGame, abandonMatch } = useGameStore();
  const [showSoloScoreModal, setShowSoloScoreModal] = useState(false);

  if (!gameState) {
    return null;
  }

  const handleQuit = () => {
    Alert.alert(
      'Sair da partida?',
      'Você pode retomar depois ou encerrar agora.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Sair e salvar',
          onPress: () => navigation.popToTop(),
        },
        {
          text: 'Encerrar partida',
          style: 'destructive',
          onPress: () => {
            void abandonMatch();
            navigation.popToTop();
          },
        },
      ],
    );
  };

  if (showSoloScoreModal) {
    return (
      <PartyBackground>
        <RankingView
          state={gameState}
          onContinue={() => setShowSoloScoreModal(false)}
          onPlayAgain={() => navigation.replace('RulesSetup')}
          onGoHome={() => navigation.popToTop()}
        />
      </PartyBackground>
    );
  }

  return (
    <PartyBackground>
      {gameState.phase === 'PASS' ? (
        <PassView
          state={gameState}
          onStart={() =>
            dispatchGame({
              type:
                gameState.config.mode === 'solo'
                  ? 'START_TURN'
                  : 'START_COUNTDOWN',
            })
          }
          onQuit={handleQuit}
          onShowSoloScore={
            gameState.config.mode === 'solo'
              ? () => setShowSoloScoreModal(true)
              : undefined
          }
        />
      ) : null}

      {gameState.phase === 'COUNTDOWN' ? (
        <CountdownView
          onComplete={() => dispatchGame({ type: 'START_TURN' })}
        />
      ) : null}

      {gameState.phase === 'TURN' ? (
        <TurnView
          state={gameState}
          onRecordCard={(outcome, remainingSeconds) =>
            dispatchGame({ type: 'RECORD_CARD', outcome, remainingSeconds })
          }
          onEndTurn={(remainingSeconds) =>
            dispatchGame({ type: 'END_TURN', remainingSeconds })
          }
          onSoloGuessed={() => dispatchGame({ type: 'SOLO_GUESSED' })}
          onSoloNoHit={() => dispatchGame({ type: 'SOLO_NO_HIT' })}
          onSoloFoul={() => dispatchGame({ type: 'SOLO_FOUL' })}
        />
      ) : null}

      {gameState.phase === 'REVIEW' ? (
        <ReviewView
          state={gameState}
          onToggleEntry={(index) =>
            dispatchGame({ type: 'TOGGLE_REVIEW_ENTRY', index })
          }
          onConfirm={() => dispatchGame({ type: 'CONFIRM_REVIEW' })}
        />
      ) : null}

      {gameState.phase === 'WHO_GUESSED' ? (
        <WhoGuessedView
          state={gameState}
          onSelectWinner={(winnerIndex) =>
            dispatchGame({ type: 'SOLO_SELECT_WINNER', winnerIndex })
          }
          onNoHit={() => dispatchGame({ type: 'SOLO_NO_HIT' })}
        />
      ) : null}

      {gameState.phase === 'ROUND_RANKING' || gameState.phase === 'GAME_OVER' ? (
        <RankingView
          state={gameState}
          onContinue={() => dispatchGame({ type: 'CONTINUE_FROM_RANKING' })}
          onPlayAgain={() => navigation.replace('RulesSetup')}
          onGoHome={() => navigation.popToTop()}
        />
      ) : null}
    </PartyBackground>
  );
}

