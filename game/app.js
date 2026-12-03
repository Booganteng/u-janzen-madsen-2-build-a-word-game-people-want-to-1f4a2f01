// Word Alchemy: boot. One engine, one interface, one soundtrack.
//
// ?seed=N fixes the deal. ?shot=howto|play|end|won (with &seed=N) stages
// that scene instead of running the game, paints it twice and sets
// window.__shotReady for a screenshot — the same pattern the kit's starter
// uses, so the screenshots are real frames of the real game.

import { createEngine } from './engine.js';
import { createUI } from './ui.js';
import { createAudio } from './audio.js';
import { stageShot } from './shots.js';

const BEST_KEY = 'word-alchemy-best';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const engine = createEngine(seed);
const audio = createAudio();
const ui = createUI(document, engine, audio);

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best then lasts one visit.
  }
}

function runShot(name) {
  stageShot(name, engine);
  // Show the staged scene's last event (banner, result word) exactly as a
  // live game would: the banner and the result are written by events, not
  // by the render, so a shot that skips them would frame an empty board.
  ui.showEvent(engine.state.lastEvent);
  // Paint twice, then signal the screenshot: the second paint is the one
  // the camera takes, with every panel settled.
  let painted = 0;
  function paint() {
    ui.render();
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  ui.bind();
  engine.state.best = readBest();
  ui.render();
  ui.announce('Word Alchemy. Pick two word cards and fuse them into a new word.');

  // The best score is kept the moment a game ends, not while it runs.
  window.setInterval(() => {
    const s = engine.state;
    if ((s.phase === 'over' || s.phase === 'won') && s.score > readBest()) {
      saveBest(s.score);
      engine.state.best = s.score;
    }
  }, 500);
}

if (shot) runShot(shot);
else runGame();
