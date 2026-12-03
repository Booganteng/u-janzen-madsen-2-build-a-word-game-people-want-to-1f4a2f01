// Word Alchemy: the screenshot scenes behind ?shot=howto|play|end|won.
// Each one plays the real rules forward from a fresh engine with a fixed
// seed, steered by a simple autopilot (always fuse the highest-point pair
// the hand hides), so the frame is what a real game looks like and the same
// seed always gives the same frame. No scene is posed by hand: the journal,
// the score, the combo and the banner all come from real fuses.

import { compoundPoints, findCompound } from './words.js';

/** The best undiscovered pair in the hand, by points. */
function bestPair(engine) {
  const s = engine.state;
  let best = null;
  for (let i = 0; i < s.hand.length; i += 1) {
    for (let j = i + 1; j < s.hand.length; j += 1) {
      const c = findCompound(s.hand[i], s.hand[j]);
      if (!c) continue;
      if (s.discovered.some((d) => d.word === c.word)) continue;
      const points = compoundPoints(c);
      if (!best || points > best.points) best = { i, j, points, compound: c };
    }
  }
  return best;
}

/** One greedy fuse; a fizzle when the hand hides no pair at all. */
function greedyFuse(engine) {
  const pair = bestPair(engine);
  if (!pair) {
    engine.select(0);
    engine.select(1);
    return engine.fuse();
  }
  return engine.fuseWords(engine.state.hand[pair.i], engine.state.hand[pair.j]);
}

/**
 * Stage the named scene on a fresh engine and return the engine. The caller
 * renders it and marks the shot ready.
 */
export function stageShot(name, engine) {
  if (name === 'play') {
    engine.startGame(0);
    for (let n = 0; n < 3; n += 1) greedyFuse(engine);
    // Leave a fourth pair sitting in the crucible, ready to fuse, so the
    // frame shows the choice as well as the last discovery.
    const pair = bestPair(engine);
    if (pair) {
      engine.select(pair.i);
      engine.select(pair.j);
    }
    return engine;
  }
  if (name === 'end') {
    engine.startGame(0);
    let guard = 0;
    while (engine.state.phase === 'play' && guard < 40) {
      guard += 1;
      greedyFuse(engine);
    }
    return engine;
  }
  if (name === 'won') {
    engine.startGame(0);
    let guard = 0;
    while (engine.state.phase !== 'won' && engine.state.phase !== 'over' && guard < 120) {
      guard += 1;
      if (engine.state.phase === 'roundEnd') engine.nextRound();
      else greedyFuse(engine);
    }
    return engine;
  }
  // Any other name (or none handled here) is the title / how-to scene.
  return engine;
}
