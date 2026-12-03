// Word Alchemy: the game engine. Pure state, no DOM: the live game and the
// screenshot scenes both drive it through the same methods, so a staged
// screenshot shows a real game, never a mock.
//
// One round: a hand of 8 word cards, 12 fuses, 3 hints. Pick two cards and
// fuse them: a real compound word scores and both cards are replaced by
// fresh ones; anything else fizzles, costs the move and breaks the combo.
// Consecutive successes raise the combo multiplier. Beat the round's
// target score to advance; three rounds make a full game.

import { BASES, COMPOUNDS, compoundPoints, findCompound } from './words.js';

export const HAND_SIZE = 8;
export const MOVES_PER_ROUND = 12;
export const HINTS_PER_ROUND = 3;
export const TOTAL_ROUNDS = 3;
/** Points to beat each round: a fair chase for a human, a sure thing for a perfect run. */
export const ROUND_TARGETS = [300, 550, 800];
export const MAX_COMBO = 5;

/** Small deterministic generator, so one seed always deals the same game. */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffled(list, rng) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function createEngine(seed) {
  const rng = mulberry32(seed);
  const state = {
    seed,
    phase: 'title', // title | play | roundEnd | over | won
    round: 1,
    score: 0,
    roundScore: 0,
    best: 0,
    combo: 0,
    bestCombo: 0,
    movesLeft: MOVES_PER_ROUND,
    hintsLeft: HINTS_PER_ROUND,
    hand: [],
    deck: [],
    discovered: [], // { word, points, round } in discovery order
    selected: [null, null],
    lastEvent: null, // { kind, ... } for the UI to announce and animate
    roundStars: 0,
  };

  /** Draw a card the hand does not already hold, reshuffling when dry. */
  function drawCard() {
    if (state.deck.length === 0) {
      state.deck = shuffled(BASES, rng);
    }
    for (let tries = 0; tries < state.deck.length; tries += 1) {
      const card = state.deck.pop();
      if (!state.hand.includes(card)) return card;
      state.deck.unshift(card);
    }
    return state.deck.pop();
  }

  /** A compound's word the player has already discovered, or undefined. */
  function discoveredWord(word) {
    return state.discovered.find((d) => d.word === word);
  }

  /** How many UNDISCOVERED pairs a hand hides — the only pairs that score. */
  function undiscoveredPairs(hand) {
    let count = 0;
    for (let i = 0; i < hand.length; i += 1) {
      for (let j = i + 1; j < hand.length; j += 1) {
        const c = findCompound(hand[i], hand[j]);
        if (c && !discoveredWord(c.word)) count += 1;
      }
    }
    return count;
  }

  /**
   * Deal a hand built around 3 fresh compounds, so the round always opens
   * with at least 3 real discoveries to chase. Random swapping cannot do
   * this: only 61 of the 2,278 possible pairs are real compounds, so a
   * random hand hides about one pair and blind swaps almost never reach
   * three. The last two slots are random bases, which may hide more.
   */
  function dealHand() {
    state.deck = shuffled(BASES, rng);
    const fresh = shuffled(
      COMPOUNDS.filter((c) => !discoveredWord(c.word)),
      rng,
    );
    const hand = [];
    const used = new Set();
    for (const c of fresh) {
      if (hand.length >= 6) break;
      if (used.has(c.a) || used.has(c.b)) continue;
      hand.push(c.a, c.b);
      used.add(c.a);
      used.add(c.b);
    }
    while (hand.length < HAND_SIZE) hand.push(drawFresh(hand));
    state.hand = hand;
  }

  /** Draw a card the given hand does not already hold. */
  function drawFresh(hand) {
    for (let tries = 0; tries < state.deck.length; tries += 1) {
      const card = state.deck.pop();
      if (!hand.includes(card)) return card;
      state.deck.unshift(card);
    }
    return state.deck.pop();
  }

  /**
   * Keep a hand playable: while it hides fewer than `minPairs` undiscovered
   * pairs, either complete a half-pair (one half already in hand, plant the
   * other) or plant a whole fresh compound in two free slots. A displaced
   * card goes back to the front of the deck, where it waits its turn.
   */
  function repairHand(minPairs) {
    let guard = 0;
    while (undiscoveredPairs(state.hand) < minPairs && guard < 200) {
      guard += 1;
      const fresh = COMPOUNDS.filter((c) => !discoveredWord(c.word));
      // Half-pair first: one half in hand, the other missing.
      const half = fresh.find(
        (c) =>
          (state.hand.includes(c.a) && !state.hand.includes(c.b)) ||
          (state.hand.includes(c.b) && !state.hand.includes(c.a)),
      );
      if (half) {
        const held = state.hand.includes(half.a) ? half.a : half.b;
        const missing = held === half.a ? half.b : half.a;
        const slots = state.hand
          .map((card, i) => (card === held ? -1 : i))
          .filter((i) => i >= 0);
        const slot = slots[Math.floor(rng() * slots.length)];
        state.deck.unshift(state.hand[slot]);
        state.hand[slot] = missing;
        continue;
      }
      // No half-pair: plant a whole fresh compound (neither half in hand).
      const whole = shuffled(
        fresh.filter((c) => !state.hand.includes(c.a) && !state.hand.includes(c.b)),
        rng,
      )[0];
      if (!whole) break; // nothing left to discover — leave the hand as is
      const slots = shuffled([0, 1, 2, 3, 4, 5, 6, 7], rng);
      state.deck.unshift(state.hand[slots[0]]);
      state.deck.unshift(state.hand[slots[1]]);
      state.hand[slots[0]] = whole.a;
      state.hand[slots[1]] = whole.b;
    }
  }

  function startRound(round) {
    state.round = round;
    state.roundScore = 0;
    state.combo = 0;
    state.movesLeft = MOVES_PER_ROUND;
    state.hintsLeft = HINTS_PER_ROUND;
    state.selected = [null, null];
    state.lastEvent = { kind: 'round', round, target: ROUND_TARGETS[round - 1] };
    dealHand();
    state.phase = 'play';
  }

  function startGame(best) {
    state.best = best || 0;
    state.score = 0;
    state.discovered = [];
    state.bestCombo = 0;
    state.roundStars = 0;
    startRound(1);
  }

  /** Toggle a card into the first free crucible slot, or out again.
   * Selecting is not an event the banner announces: it leaves the last
   * real event (the last fuse, the round's start) in place, so the banner
   * still tells the player what just happened. */
  function select(index) {
    if (state.phase !== 'play') return null;
    const [a, b] = state.selected;
    if (a === index) state.selected = [null, b];
    else if (b === index) state.selected = [a, null];
    else if (a === null) state.selected = [index, b];
    else if (b === null) state.selected = [a, index];
    else state.selected = [index, null];
    return { kind: 'select', selected: [...state.selected] };
  }

  /** Fuse the two selected cards. Returns the event the UI shows. */
  function fuse() {
    if (state.phase !== 'play') return null;
    const [i, j] = state.selected;
    if (i === null || j === null) {
      state.lastEvent = { kind: 'needTwo' };
      return state.lastEvent;
    }
    const first = state.hand[i];
    const second = state.hand[j];
    const compound = findCompound(first, second);
    state.movesLeft -= 1;
    state.selected = [null, null];
    if (!compound) {
      state.combo = 0;
      state.lastEvent = {
        kind: 'fizzle',
        first,
        second,
        movesLeft: state.movesLeft,
      };
    } else if (discoveredWord(compound.word)) {
      // A real word, but already in the journal: it scores nothing, and
      // the combo breaks. The journal is on screen for a reason — a new
      // discovery is what the game is about.
      state.combo = 0;
      state.lastEvent = {
        kind: 'already',
        first,
        second,
        word: compound.word,
        movesLeft: state.movesLeft,
      };
    } else {
      state.combo = Math.min(state.combo + 1, MAX_COMBO);
      if (state.combo > state.bestCombo) state.bestCombo = state.combo;
      const points = compoundPoints(compound) * state.combo;
      state.score += points;
      state.roundScore += points;
      state.discovered.push({ word: compound.word, points, round: state.round, rare: compound.rare });
      // Both spent cards are replaced by fresh ones; the discovery stays
      // in the journal, not in the hand, so the hand never runs dry — and
      // the fresh cards are checked, so the hand never goes dead either.
      const low = Math.min(i, j);
      const high = Math.max(i, j);
      state.hand.splice(high, 1);
      state.hand.splice(low, 1);
      state.hand.push(drawCard(), drawCard());
      repairHand(2);
      state.lastEvent = {
        kind: 'fused',
        first,
        second,
        word: compound.word,
        points,
        combo: state.combo,
        rare: compound.rare,
        movesLeft: state.movesLeft,
      };
    }
    if (state.movesLeft <= 0) finishRound();
    return state.lastEvent;
  }

  /** Spend a hint: reveal one real pair hiding in the hand. */
  function hint() {
    if (state.phase !== 'play' || state.hintsLeft <= 0) return null;
    const found = [];
    for (let i = 0; i < state.hand.length; i += 1) {
      for (let j = i + 1; j < state.hand.length; j += 1) {
        const c = findCompound(state.hand[i], state.hand[j]);
        if (c && !state.discovered.some((d) => d.word === c.word)) {
          found.push({ i, j, compound: c });
        }
      }
    }
    if (found.length === 0) {
      state.lastEvent = { kind: 'noHint' };
      return state.lastEvent;
    }
    state.hintsLeft -= 1;
    const pick = found[Math.floor(rng() * found.length)];
    state.lastEvent = { kind: 'hint', ...pick, hintsLeft: state.hintsLeft };
    return state.lastEvent;
  }

  /** Stars for a finished round: 1 for the target, 2 for beating it by a fifth, 3 for half again. */
  function starsFor(roundScore, target) {
    if (roundScore >= target * 1.5) return 3;
    if (roundScore >= target * 1.2) return 2;
    return 1;
  }

  function finishRound() {
    const target = ROUND_TARGETS[state.round - 1];
    if (state.roundScore >= target) {
      state.roundStars = starsFor(state.roundScore, target);
      if (state.round === TOTAL_ROUNDS) {
        state.phase = 'won';
        state.lastEvent = { kind: 'won', score: state.score, stars: state.roundStars };
      } else {
        state.phase = 'roundEnd';
        state.lastEvent = {
          kind: 'roundEnd',
          round: state.round,
          roundScore: state.roundScore,
          target,
          stars: state.roundStars,
        };
      }
    } else {
      state.phase = 'over';
      state.lastEvent = {
        kind: 'over',
        round: state.round,
        roundScore: state.roundScore,
        target,
        score: state.score,
      };
    }
  }

  function nextRound() {
    if (state.phase !== 'roundEnd') return;
    startRound(state.round + 1);
  }

  /** Fuse two words by name (used by scripted scenes): selects, then fuses. */
  function fuseWords(first, second) {
    const i = state.hand.indexOf(first);
    const j = state.hand.indexOf(second);
    if (i === -1 || j === -1 || i === j) return null;
    state.selected = [i, j];
    return fuse();
  }

  return {
    state,
    startGame,
    startRound,
    select,
    fuse,
    fuseWords,
    hint,
    nextRound,
    undiscoveredPairs,
    allCompounds: COMPOUNDS,
  };
}
