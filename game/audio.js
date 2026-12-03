// Word Alchemy: sound. Every sound is synthesized with WebAudio — no audio
// files, no network. The context is created on the first user gesture, so a
// fresh page load stays silent until the player acts.

export function createAudio() {
  let ctx = null;
  let muted = false;

  function context() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  }

  /** One soft note: a sine with a quick attack and a gentle decay. */
  function note(freq, at, dur, gain) {
    const ac = context();
    if (!ac || muted) return;
    const osc = ac.createOscillator();
    const amp = ac.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    amp.gain.setValueAtTime(0.0001, at);
    amp.gain.exponentialRampToValueAtTime(gain, at + 0.02);
    amp.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    osc.connect(amp).connect(ac.destination);
    osc.start(at);
    osc.stop(at + dur + 0.05);
  }

  /** A short bright arpeggio, rising: the sound of two words becoming one. */
  function fuse() {
    const ac = context();
    if (!ac || muted) return;
    const t = ac.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => note(f, t + i * 0.07, 0.5, 0.12));
  }

  /** A low dull thud for a fizzle: the pair was not a word. */
  function fizzle() {
    const ac = context();
    if (!ac || muted) return;
    const t = ac.currentTime;
    note(110, t, 0.25, 0.1);
    note(98, t + 0.09, 0.3, 0.08);
  }

  /** A single soft tick for picking a card. */
  function click() {
    const ac = context();
    if (!ac || muted) return;
    note(880, ac.currentTime, 0.08, 0.05);
  }

  /** A warm three-note chime for a hint. */
  function hint() {
    const ac = context();
    if (!ac || muted) return;
    const t = ac.currentTime;
    [659.25, 783.99, 987.77].forEach((f, i) => note(f, t + i * 0.09, 0.4, 0.07));
  }

  /** A little fanfare for clearing a round. */
  function fanfare() {
    const ac = context();
    if (!ac || muted) return;
    const t = ac.currentTime;
    [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5].forEach((f, i) => note(f, t + i * 0.11, 0.45, 0.1));
  }

  return {
    fuse,
    fizzle,
    click,
    hint,
    fanfare,
    toggleMute() {
      muted = !muted;
      return muted;
    },
    isMuted() {
      return muted;
    },
  };
}
