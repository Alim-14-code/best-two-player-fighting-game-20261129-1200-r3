// MONSOON DUEL — screenshot staging. One file, one job: put the live game
// into a readable, deterministic pose for a screenshot (?shot=cover|range|ko
// |title). These are the game's own states, reached through its own code —
// no composited or borrowed images, only the fight frozen mid-frame.

export function shotParam() {
  const q = new URLSearchParams(window.location.search);
  return q.get('shot');
}

// state: the match object main.js owns { p1, p2, stage, phase, round,
// timeLeft, banner, bannerTimer, frozen }.
export function applyShot(state, name) {
  const { p1, p2, stage } = state;
  if (name === 'ko') {
    state.phase = 'over';
    state.round = 3;
    state.timeLeft = 0;
    p1.reset(560, 1);
    p2.reset(760, -1);
    p1.roundsWon = 2;
    p2.roundsWon = 1;
    p1.hp = 34;
    p2.hp = 0;
    p2.state = 'ko';
    p1.meter = 100;
    p2.meter = 45;
    stage.burst(700, 520, '#ffd23e', 26);
    state.winner = p1;
    state.loser = p2;
  } else if (name === 'range') {
    state.phase = 'fight';
    state.round = 1;
    state.timeLeft = 60;
    p1.reset(430, 1);
    p2.reset(850, -1);
    p1.hp = 100;
    p2.hp = 100;
    p1.meter = 55;
    p2.meter = 30;
    state.banner = 'ROUND 1';
    state.bannerTimer = 0;
  } else if (name === 'title') {
    state.phase = 'title';
    p1.reset(430, 1);
    p2.reset(850, -1);
    p1.hp = 100;
    p2.hp = 100;
  } else {
    // cover: mid-fight, heron landing a wing slash on the monitor.
    state.phase = 'fight';
    state.round = 2;
    state.timeLeft = 47;
    p1.reset(540, 1);
    p2.reset(700, -1);
    p1.roundsWon = 1;
    p2.roundsWon = 0;
    p1.hp = 88;
    p2.hp = 62;
    p1.meter = 64;
    p2.meter = 40;
    p1.startAttack('kick');
    p1.attack.frame = p1.attack.def.startup; // strike zone live this frame
    p2.state = 'hit';
    p2.hitTimer = 12;
    p2.flash = 0; // frozen frame: keep the monitor green, not hit-flash white
    stage.burst(668, 500, '#ffd23e', 22);
    state.banner = '';
    state.bannerTimer = 0;
  }
  state.frozen = true;
  return state;
}
