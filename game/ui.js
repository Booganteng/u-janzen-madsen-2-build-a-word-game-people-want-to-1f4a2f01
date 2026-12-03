// Word Alchemy: the interface. Builds the board from the engine's state and
// turns every event into something the player can see and hear: selected
// cards glow and rise into the crucible, a good fuse flashes gold and rings,
// a fizzle shakes and sighs. Everything is DOM and CSS — no canvas — so the
// words stay crisp at any size, and the screenshots read at a glance.

import { HAND_SIZE, MOVES_PER_ROUND, ROUND_TARGETS, TOTAL_ROUNDS } from './engine.js';

export function createUI(doc, engine, audio) {
  const $ = (id) => doc.getElementById(id);
  const els = {
    app: $('app'),
    roundLabel: $('round-label'),
    targetFill: $('target-fill'),
    targetText: $('target-text'),
    score: $('score'),
    best: $('best'),
    combo: $('combo'),
    moves: $('moves'),
    hints: $('hints'),
    slotA: $('slot-a'),
    slotB: $('slot-b'),
    fuseBtn: $('fuse-btn'),
    hintBtn: $('hint-btn'),
    result: $('result'),
    banner: $('banner'),
    hand: $('hand'),
    journal: $('journal-list'),
    journalCount: $('journal-count'),
    howto: $('howto'),
    startBtn: $('start-btn'),
    roundEnd: $('round-end'),
    roundEndTitle: $('round-end-title'),
    roundEndStars: $('round-end-stars'),
    roundEndText: $('round-end-text'),
    nextBtn: $('next-btn'),
    gameOver: $('game-over'),
    gameOverTitle: $('game-over-title'),
    gameOverText: $('game-over-text'),
    againBtn: $('again-btn'),
    helpBtn: $('help-btn'),
    muteBtn: $('mute-btn'),
    status: $('status'),
  };

  function announce(message) {
    els.status.textContent = message;
  }

  function cardButton(word, index, selected, hinted) {
    const btn = doc.createElement('button');
    btn.type = 'button';
    btn.className = 'card' + (selected ? ' selected' : '') + (hinted ? ' hinted' : '');
    btn.textContent = word;
    btn.setAttribute('aria-label', `Card ${index + 1}: ${word}${selected ? ', selected' : ''}`);
    btn.addEventListener('click', () => {
      audio.click();
      engine.select(index);
      render();
    });
    return btn;
  }

  function showBanner(text, kind) {
    els.banner.textContent = text;
    els.banner.className = 'banner show ' + (kind || '');
  }

  /** The result box shows the last discovery: long words shrink so they
   * never spill over the equals sign (HOUSEBOAT at 30px did exactly that). */
  function setResult(text) {
    els.result.textContent = text;
    // Bold Times capitals are wide: a 9-letter word at 30px is ~180px in a
    // 176px box. Shrink harder than looks necessary.
    els.result.style.fontSize = text.length >= 10 ? '20px' : text.length >= 8 ? '22px' : '';
  }

  function describeEvent(ev, state) {
    if (!ev) return;
    if (ev.kind === 'fused') {
      showBanner(
        `${ev.first} + ${ev.second} = ${ev.word}!  +${ev.points} points${ev.rare ? ' — RARE WORD, double!' : ''}${ev.combo > 1 ? `  ·  Combo ×${ev.combo}` : ''}`,
        'good',
      );
      setResult(ev.word);
      els.result.classList.add('pop');
      window.setTimeout(() => els.result.classList.remove('pop'), 600);
      audio.fuse();
      announce(`${ev.word} discovered, ${ev.points} points.`);
    } else if (ev.kind === 'fizzle') {
      showBanner(`${ev.first} + ${ev.second} is not a word. The mixture fizzles — try another pair.`, 'bad');
      setResult('✕');
      els.result.classList.add('shake');
      window.setTimeout(() => els.result.classList.remove('shake'), 500);
      audio.fizzle();
      announce(`${ev.first} plus ${ev.second} is not a word.`);
    } else if (ev.kind === 'already') {
      showBanner(`${ev.word} is already in your journal — find a new word.`, 'bad');
      setResult('✕');
      audio.fizzle();
      announce(`${ev.word} is already discovered.`);
    } else if (ev.kind === 'needTwo') {
      showBanner('Pick two word cards first — click two cards, then Fuse.', 'info');
    } else if (ev.kind === 'hint') {
      showBanner(`Hint: ${ev.compound.a} + ${ev.compound.b} is a real word. Try it!`, 'info');
      audio.hint();
      announce(`Hint: ${ev.compound.a} plus ${ev.compound.b} is a real word.`);
    } else if (ev.kind === 'noHint') {
      showBanner('No hint to give — every pair in this hand is already discovered or is not a word.', 'info');
    } else if (ev.kind === 'round') {
      showBanner(`Round ${ev.round} — fuse words to reach ${ev.target} points in ${MOVES_PER_ROUND} moves.`, 'info');
      setResult('?');
    }
  }

  /** The one render: every number, card, slot and panel from the state. */
  function render() {
    const s = engine.state;
    els.roundLabel.textContent = `Round ${s.round} / ${TOTAL_ROUNDS}`;
    const target = ROUND_TARGETS[s.round - 1];
    els.targetFill.style.width = `${Math.min(100, (s.roundScore / target) * 100)}%`;
    els.targetText.textContent = `${s.roundScore} / ${target} points`;
    els.score.textContent = String(s.score);
    els.best.textContent = String(Math.max(s.best, s.score));
    els.combo.textContent = s.combo > 1 ? `×${s.combo}` : '×1';
    els.combo.classList.toggle('hot', s.combo >= 3);
    els.moves.textContent = String(s.movesLeft);
    els.hints.textContent = String(s.hintsLeft);
    els.hintBtn.disabled = s.hintsLeft <= 0 || s.phase !== 'play';

    const [a, b] = s.selected;
    els.slotA.textContent = a === null ? '' : s.hand[a];
    els.slotB.textContent = b === null ? '' : s.hand[b];
    els.slotA.classList.toggle('filled', a !== null);
    els.slotB.classList.toggle('filled', b !== null);
    els.fuseBtn.disabled = a === null || b === null || s.phase !== 'play';

    const hinted = s.lastEvent && s.lastEvent.kind === 'hint' ? [s.lastEvent.i, s.lastEvent.j] : [];
    els.hand.replaceChildren();
    s.hand.forEach((word, i) => {
      els.hand.appendChild(cardButton(word, i, s.selected.includes(i), hinted.includes(i)));
    });

    els.journal.replaceChildren();
    els.journalCount.textContent = `${s.discovered.length} discovered`;
    if (s.discovered.length === 0) {
      const li = doc.createElement('li');
      li.className = 'empty';
      li.textContent = 'No discoveries yet — fuse two words to begin your journal.';
      els.journal.appendChild(li);
    } else {
      for (const d of s.discovered) {
        const li = doc.createElement('li');
        li.innerHTML = '';
        const w = doc.createElement('span');
        w.className = 'j-word';
        w.textContent = d.word + (d.rare ? ' ★' : '');
        const p = doc.createElement('span');
        p.className = 'j-points';
        p.textContent = `+${d.points}`;
        li.append(w, p);
        els.journal.appendChild(li);
      }
      els.journal.scrollTop = els.journal.scrollHeight;
    }

    const inGame = s.phase === 'play';
    els.howto.classList.toggle('open', s.phase === 'title');
    els.roundEnd.classList.toggle('open', s.phase === 'roundEnd' || s.phase === 'won');
    els.gameOver.classList.toggle('open', s.phase === 'over');
    if (s.phase === 'roundEnd' || s.phase === 'won') {
      const won = s.phase === 'won';
      els.roundEndTitle.textContent = won ? 'Master Alchemist!' : `Round ${s.round} complete!`;
      els.roundEndStars.textContent = '★'.repeat(s.roundStars) + '☆'.repeat(3 - s.roundStars);
      els.roundEndText.textContent = won
        ? `You cleared all three rounds with ${s.score} points and ${s.discovered.length} discoveries. The crucible is yours.`
        : `You scored ${s.roundScore} points against a target of ${target}. ${s.discovered.length} words discovered so far.`;
      els.nextBtn.textContent = won ? 'Play again' : 'Next round';
      if (won) audio.fanfare();
    }
    if (s.phase === 'over') {
      els.gameOverTitle.textContent = 'The crucible cools…';
      els.gameOverText.textContent = `Round ${s.round} ended at ${s.roundScore} points — ${target} were needed. Final score ${s.score}, ${s.discovered.length} discoveries.`;
    }
    els.app.classList.toggle('playing', inGame);
  }

  function showEvent(ev) {
    describeEvent(ev, engine.state);
    render();
  }

  function bind() {
    els.fuseBtn.addEventListener('click', () => showEvent(engine.fuse()));
    els.hintBtn.addEventListener('click', () => showEvent(engine.hint()));
    els.startBtn.addEventListener('click', () => {
      audio.click();
      engine.startGame(engine.state.best);
      showEvent(engine.state.lastEvent);
    });
    els.nextBtn.addEventListener('click', () => {
      audio.click();
      if (engine.state.phase === 'won') engine.startGame(engine.state.best);
      else engine.nextRound();
      showEvent(engine.state.lastEvent);
    });
    els.againBtn.addEventListener('click', () => {
      audio.click();
      engine.startGame(engine.state.best);
      showEvent(engine.state.lastEvent);
    });
    els.helpBtn.addEventListener('click', () => {
      els.howto.classList.add('open');
    });
    els.muteBtn.addEventListener('click', () => {
      const muted = audio.toggleMute();
      els.muteBtn.textContent = muted ? 'Sound: off' : 'Sound: on';
    });
    doc.addEventListener('keydown', (e) => {
      const s = engine.state;
      if (s.phase === 'title' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        els.startBtn.click();
        return;
      }
      if (s.phase === 'roundEnd' || s.phase === 'won') {
        if (e.key === 'Enter') els.nextBtn.click();
        return;
      }
      if (s.phase === 'over') {
        if (e.key === 'Enter') els.againBtn.click();
        return;
      }
      if (s.phase !== 'play') return;
      if (e.key >= '1' && e.key <= String(HAND_SIZE)) {
        engine.select(Number(e.key) - 1);
        audio.click();
        render();
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        showEvent(engine.fuse());
      } else if (e.key === 'h' || e.key === 'H') {
        showEvent(engine.hint());
      } else if (e.key === 'Escape') {
        engine.state.selected = [null, null];
        render();
      } else if (e.key === 'm' || e.key === 'M') {
        els.muteBtn.click();
      }
    });
  }

  return { render, showEvent, bind, announce };
}
