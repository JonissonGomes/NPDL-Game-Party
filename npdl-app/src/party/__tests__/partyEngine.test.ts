import { createParty, nextTurn, recordVote, scoreHit, skipWord } from '../partyEngine';
import { ownsPack, packCards, PLUS_ID } from '../../monetization/catalog';

const rng = () => 0.25;

test('cycles players and completes three championship rounds', () => {
  let game = createParty('championship', ['Ana', 'Bia'], rng);
  expect(game.totalTurns).toBe(6);
  for (let i = 0; i < 6; i++) game = nextTurn(scoreHit(game), rng);
  expect(game.phase).toBe('results');
  expect(game.scores).toEqual([3, 3]);
});

test('streak bonus resets after a skip', () => {
  let game = createParty('streak', ['Ana', 'Bia'], rng);
  game = scoreHit(scoreHit(scoreHit(game)));
  expect(game.scores[0]).toBe(4);
  game = skipWord(game);
  expect(game.streak).toBe(0);
});

test('bluff votes cannot target the voter and score after everyone votes', () => {
  let game = { ...createParty('bluff', ['Ana', 'Bia', 'Caio'], rng), phase: 'vote' as const };
  expect(recordVote(game, 0, rng)).toBe(game);
  let current = recordVote(game, 1, rng);
  current = recordVote({ ...current, phase: 'vote' }, 0, rng);
  current = recordVote({ ...current, phase: 'vote' }, 0, rng);
  expect(current.turn).toBe(1);
  expect(current.scores).toEqual([0, 1, 1]);
});

test('plus includes packs and free players cannot own them', () => {
  expect(ownsPack([], 'pack_cinema_extra')).toBe(false);
  expect(ownsPack([PLUS_ID], 'pack_cinema_extra')).toBe(true);
  expect(packCards('pack_cinema_extra').length).toBeGreaterThan(20);
});
