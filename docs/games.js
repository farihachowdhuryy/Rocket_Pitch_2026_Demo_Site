// ============================================================
// TopScore — Games JS
// 5 Games: Tile Merge, Color Chain, Speed Typer, Quiz Blitz, Minesweeper
// ============================================================

var GAMES = [
  { id: 'tiles',  name: 'Tile Merge',   icon: '🟧', tag: 'PUZZLE',  desc: 'Slide tiles on a 4×4 grid to merge matching numbers. Reach 2048 to win — or see how high you can go!', lsKey: 'ts_tiles_best',  accent: 'linear-gradient(135deg,#f59e0b,#ef4444)' },
  { id: 'simon',  name: 'Color Chain',  icon: '🎨', tag: 'MEMORY',  desc: 'Watch the flashing color sequence and repeat it back. Each round adds one more — how long is your chain?',  lsKey: 'ts_simon_best',  accent: 'linear-gradient(135deg,#8b5cf6,#ec4899)' },
  { id: 'typer',  name: 'Speed Typer',  icon: '⚡', tag: 'SPEED',   desc: 'Race against the clock to type a passage as fast and accurately as possible. Chase the highest WPM!',         lsKey: 'ts_typer_best',  accent: 'linear-gradient(135deg,#3b82f6,#06b6d4)' },
  { id: 'quiz',   name: 'Quiz Blitz',   icon: '🧠', tag: 'TRIVIA',  desc: 'Answer 10 multiple-choice trivia questions against a timer. Speed and accuracy both matter!',               lsKey: 'ts_quiz_best',   accent: 'linear-gradient(135deg,#10b981,#3b82f6)' },
  { id: 'mines',  name: 'Minesweeper', icon: '💣', tag: 'LOGIC',   desc: 'Classic minesweeper on a 9×9 grid with 10 mines. Use logic to clear the board without hitting a bomb!',   lsKey: 'ts_mines_best',  accent: 'linear-gradient(135deg,#6366f1,#8b5cf6)' },
];

// ---- CLEANUP SYSTEM ----
var _activeCleanup = null;
function stopGame() { if (_activeCleanup) { _activeCleanup(); _activeCleanup = null; } }
function setCleanup(fn) { _activeCleanup = fn; }

// ---- ROUTER ----
function getScore(key) {
  var v = localStorage.getItem(key);
  if (!v) return null;
  try { var p = JSON.parse(v); return typeof p === 'object' ? null : (Number(v) || null); } catch (e) { return Number(v) || null; }
}

function gameWrapper(title, accentStyle, content) {
  return '<div class="game-screen fade-in">' +
    '<div class="game-screen-header">' +
      '<button class="back-btn" onclick="window.location.hash=\'\'">' +
        '← Games' +
      '</button>' +
      '<span class="game-screen-title">' + title + '</span>' +
    '</div>' +
    '<div class="game-body" style="border-top: 3px solid transparent; border-image: ' + accentStyle + ' 1;">' +
      content +
    '</div>' +
  '</div>';
}

function renderGames(app) {
  app.innerHTML = '<div class="container fade-in">' +
    '<div class="games-header">' +
      '<p class="section-label">Arcade</p>' +
      '<h1 class="section-title">Pick Your <span>Game</span></h1>' +
      '<p class="section-sub" style="margin-bottom:1.5rem">5 hand-crafted games, all free, all in your browser. Pick one and set a new record.</p>' +
      '<div class="games-search-wrap">' +
        '<span class="search-icon">🔍</span>' +
        '<input type="text" id="gameSearch" placeholder="Search games..." style="width:100%;max-width:400px" />' +
      '</div>' +
    '</div>' +
    '<div class="games-grid" id="gamesGrid">' +
      GAMES.map(function (g) {
        var score = getScore(g.lsKey);
        return '<div class="game-card" data-game="' + g.id + '" style="--card-accent:' + g.accent + '" onclick="window.location.hash=' + "'game/" + g.id + "'" + '">' +
          '<div class="game-card-top"><span class="game-icon">' + g.icon + '</span><span class="game-tag">' + g.tag + '</span></div>' +
          '<div class="game-name">' + g.name + '</div>' +
          '<div class="game-desc">' + g.desc + '</div>' +
          '<div class="game-footer">' +
            '<div class="game-best">' + (score !== null ? '🏆 Best: <span class="best-val">' + score + '</span>' : '<span style="color:var(--text-dim)">No score yet</span>') + '</div>' +
            '<button class="btn-play" onclick="event.stopPropagation();window.location.hash=' + "'game/" + g.id + "'" + '">PLAY</button>' +
          '</div>' +
        '</div>';
      }).join('') +
    '</div>' +
  '</div>';

  var input = document.getElementById('gameSearch');
  if (input) {
    input.addEventListener('input', function (e) {
      var q = e.target.value.toLowerCase();
      document.querySelectorAll('.game-card').forEach(function (card) {
        var name = card.querySelector('.game-name').textContent.toLowerCase();
        var desc = card.querySelector('.game-desc').textContent.toLowerCase();
        card.style.display = (name.includes(q) || desc.includes(q)) ? '' : 'none';
      });
    });
  }
}

function renderGame(app, gameId) {
  var map = { tiles: renderTiles, simon: renderSimon, typer: renderTyper, quiz: renderQuiz, mines: renderMines };
  var initMap = { tiles: initTiles, simon: initSimon, typer: initTyper, quiz: initQuiz, mines: initMines };
  var fn = map[gameId];
  if (!fn) { window.location.hash = ''; return; }
  app.innerHTML = fn();
  if (initMap[gameId]) initMap[gameId]();
}

function render() {
  stopGame();
  var hash = window.location.hash.slice(1);
  var app = document.getElementById('app');
  if (!app) return;
  if (!hash || hash === 'games') {
    renderGames(app);
  } else if (hash.startsWith('game/')) {
    renderGame(app, hash.split('/')[1]);
  } else {
    renderGames(app);
  }
  window.scrollTo(0, 0);
}

window.addEventListener('hashchange', render);
render();

// ============================================================
// GAME 1: TILE MERGE (2048)
// ============================================================
function renderTiles() {
  var best = localStorage.getItem('ts_tiles_best') || '—';
  return gameWrapper('TILE MERGE', 'linear-gradient(135deg,#f59e0b,#ef4444)',
    '<div style="text-align:center">' +
    '<div class="game-stats-row">' +
      '<div class="stat-pill"><span class="pill-val" id="t-score">0</span><span class="pill-label">Score</span></div>' +
      '<div class="stat-pill"><span class="pill-val" id="t-best">' + best + '</span><span class="pill-label">Best</span></div>' +
    '</div>' +
    '<p style="color:var(--text-muted);font-size:0.8rem;margin-bottom:1rem">Arrow keys or WASD to slide · Reach <strong style="color:var(--amber)">2048</strong> to win!</p>' +
    '<div id="tiles-board"></div>' +
    '<div style="display:flex;gap:0.75rem;justify-content:center;flex-wrap:wrap;margin-top:1rem">' +
      '<button class="btn btn-secondary btn-sm" onclick="initTiles()">New Game</button>' +
    '</div>' +
    '<div id="t-msg" style="min-height:2rem;font-weight:700;font-size:1rem;margin-top:0.75rem;color:var(--primary)"></div>' +
    '</div>'
  );
}

function initTiles() {
  window._tiles = { board: make4x4(), score: 0, done: false };
  addTile(); addTile();
  drawTiles();
  var el = document.getElementById('t-msg'); if (el) el.textContent = '';
  var key = function (e) {
    var dirs = { ArrowLeft:'left', ArrowRight:'right', ArrowUp:'up', ArrowDown:'down', a:'left', d:'right', w:'up', s:'down' };
    var dir = dirs[e.key];
    if (dir) { e.preventDefault(); tileMove(dir); }
  };
  document.addEventListener('keydown', key);

  // Touch swipe support
  var touchX = 0, touchY = 0;
  var board = document.getElementById('tiles-board');
  if (board) {
    board.addEventListener('touchstart', function(e) { touchX = e.touches[0].clientX; touchY = e.touches[0].clientY; }, { passive: true });
    board.addEventListener('touchend', function(e) {
      var dx = e.changedTouches[0].clientX - touchX;
      var dy = e.changedTouches[0].clientY - touchY;
      if (Math.abs(dx) > Math.abs(dy)) { tileMove(dx > 0 ? 'right' : 'left'); } else { tileMove(dy > 0 ? 'down' : 'up'); }
    }, { passive: true });
  }

  setCleanup(function () { document.removeEventListener('keydown', key); });
}

function make4x4() { return Array(4).fill(null).map(function () { return Array(4).fill(0); }); }

function addTile() {
  var b = window._tiles.board;
  var empty = [];
  for (var r = 0; r < 4; r++) for (var c = 0; c < 4; c++) if (b[r][c] === 0) empty.push([r,c]);
  if (!empty.length) return;
  var pos = empty[Math.floor(Math.random() * empty.length)];
  b[pos[0]][pos[1]] = Math.random() < 0.9 ? 2 : 4;
}

function slideRow(row, s) {
  var nums = row.filter(function (x) { return x !== 0; });
  for (var i = 0; i < nums.length - 1; i++) {
    if (nums[i] === nums[i+1]) {
      nums[i] *= 2;
      s.score += nums[i];
      nums.splice(i+1, 1);
    }
  }
  while (nums.length < 4) nums.push(0);
  return nums;
}

function tileMove(dir) {
  var s = window._tiles;
  if (!s || s.done) return;
  var b = s.board;
  var prev = JSON.stringify(b);
  if (dir === 'left') {
    for (var r = 0; r < 4; r++) b[r] = slideRow(b[r].slice(), s);
  } else if (dir === 'right') {
    for (var r = 0; r < 4; r++) b[r] = slideRow(b[r].slice().reverse(), s).reverse();
  } else if (dir === 'up') {
    for (var c = 0; c < 4; c++) {
      var col = [b[0][c],b[1][c],b[2][c],b[3][c]];
      col = slideRow(col, s);
      for (var r = 0; r < 4; r++) b[r][c] = col[r];
    }
  } else if (dir === 'down') {
    for (var c = 0; c < 4; c++) {
      var col = [b[0][c],b[1][c],b[2][c],b[3][c]].reverse();
      col = slideRow(col, s).reverse();
      for (var r = 0; r < 4; r++) b[r][c] = col[r];
    }
  }
  if (JSON.stringify(b) !== prev) addTile();
  var best = parseInt(localStorage.getItem('ts_tiles_best')) || 0;
  if (s.score > best) { localStorage.setItem('ts_tiles_best', s.score); var bel = document.getElementById('t-best'); if (bel) bel.textContent = s.score; }
  drawTiles();
  checkTilesEnd();
}

function drawTiles() {
  var s = window._tiles;
  var board = document.getElementById('tiles-board');
  var scoreEl = document.getElementById('t-score');
  if (!board) return;
  if (scoreEl) scoreEl.textContent = s.score;
  board.innerHTML = s.board.flat().map(function (n) {
    return '<div class="tile tile-' + n + '">' + (n || '') + '</div>';
  }).join('');
}

function checkTilesEnd() {
  var s = window._tiles;
  var b = s.board;
  var msg = document.getElementById('t-msg');
  // Check win
  for (var r = 0; r < 4; r++) for (var c = 0; c < 4; c++) if (b[r][c] === 2048) {
    if (msg) { msg.textContent = '🎉 You reached 2048! Keep going!'; msg.style.color = 'var(--success)'; }
  }
  // Check game over
  for (var r = 0; r < 4; r++) for (var c = 0; c < 4; c++) {
    if (b[r][c] === 0) return;
    if (c < 3 && b[r][c] === b[r][c+1]) return;
    if (r < 3 && b[r][c] === b[r+1][c]) return;
  }
  s.done = true;
  if (msg) { msg.textContent = '😢 No more moves! Score: ' + s.score; msg.style.color = 'var(--danger)'; }
}

// ============================================================
// GAME 2: COLOR CHAIN (Simon Says)
// ============================================================
var SIMON_COLORS = ['red', 'blue', 'green', 'yellow'];
var SIMON_EMOJIS = { red: '🔴', blue: '🔵', green: '🟢', yellow: '🟡' };

function renderSimon() {
  return gameWrapper('COLOR CHAIN', 'linear-gradient(135deg,#8b5cf6,#ec4899)',
    '<div style="text-align:center">' +
    '<div class="game-stats-row">' +
      '<div class="stat-pill"><span class="pill-val" id="si-level">0</span><span class="pill-label">Level</span></div>' +
      '<div class="stat-pill"><span class="pill-val" id="si-best">' + (localStorage.getItem('ts_simon_best') || '—') + '</span><span class="pill-label">Best</span></div>' +
    '</div>' +
    '<div class="simon-status" id="si-status">Press Start to play!</div>' +
    '<div class="simon-grid">' +
      SIMON_COLORS.map(function (c) {
        return '<button class="simon-pad" data-color="' + c + '" onclick="simonInput(' + "'" + c + "'" + ')" disabled>' + SIMON_EMOJIS[c] + '</button>';
      }).join('') +
    '</div>' +
    '<button class="btn btn-primary" id="si-start" onclick="startSimon()">▶ Start Game</button>' +
    '</div>'
  );
}

function initSimon() {
  window._simon = { seq: [], playerIdx: 0, level: 0, playing: false, accepting: false };
}

function startSimon() {
  var s = window._simon;
  s.seq = []; s.level = 0; s.playerIdx = 0; s.playing = true; s.accepting = false;
  document.getElementById('si-start').style.display = 'none';
  simonNextRound();
}

function simonNextRound() {
  var s = window._simon;
  s.level++;
  s.playerIdx = 0;
  s.accepting = false;
  document.getElementById('si-level').textContent = s.level;
  var status = document.getElementById('si-status');
  if (status) { status.textContent = 'Watch the sequence…'; status.style.color = 'var(--text-muted)'; }
  setPadsEnabled(false);
  s.seq.push(SIMON_COLORS[Math.floor(Math.random() * 4)]);
  simonPlaySeq(0);
}

function simonPlaySeq(idx) {
  var s = window._simon;
  if (idx >= s.seq.length) {
    setTimeout(function () {
      s.accepting = true;
      setPadsEnabled(true);
      var status = document.getElementById('si-status');
      if (status) { status.textContent = 'Your turn! Repeat the sequence (' + s.seq.length + ' steps)'; status.style.color = 'var(--primary)'; }
    }, 300);
    return;
  }
  setTimeout(function () {
    var color = s.seq[idx];
    flashPad(color, function () { simonPlaySeq(idx + 1); });
  }, idx === 0 ? 600 : 200);
}

function flashPad(color, cb) {
  var pad = document.querySelector('.simon-pad[data-color="' + color + '"]');
  if (!pad) { if (cb) cb(); return; }
  pad.classList.add('flash');
  setTimeout(function () {
    pad.classList.remove('flash');
    setTimeout(cb || function(){}, 150);
  }, 500);
}

function simonInput(color) {
  var s = window._simon;
  if (!s || !s.accepting) return;
  flashPad(color, null);
  if (color === s.seq[s.playerIdx]) {
    s.playerIdx++;
    if (s.playerIdx === s.seq.length) {
      s.accepting = false;
      setPadsEnabled(false);
      var best = parseInt(localStorage.getItem('ts_simon_best')) || 0;
      if (s.level > best) { localStorage.setItem('ts_simon_best', s.level); document.getElementById('si-best').textContent = s.level; }
      var status = document.getElementById('si-status');
      if (status) { status.textContent = '✅ Correct! Get ready…'; status.style.color = 'var(--success)'; }
      setTimeout(simonNextRound, 1200);
    }
  } else {
    s.accepting = false; s.playing = false;
    setPadsEnabled(false);
    var status = document.getElementById('si-status');
    if (status) { status.textContent = '❌ Wrong! You reached level ' + s.level + '.'; status.style.color = 'var(--danger)'; }
    var startBtn = document.getElementById('si-start');
    if (startBtn) { startBtn.style.display = 'inline-flex'; startBtn.textContent = '▶ Play Again'; }
  }
}

function setPadsEnabled(enabled) {
  document.querySelectorAll('.simon-pad').forEach(function (p) { p.disabled = !enabled; });
}

// ============================================================
// GAME 3: SPEED TYPER
// ============================================================
var TYPER_PASSAGES = [
  "The quick brown fox jumps over the lazy dog near the river bank on a sunny afternoon.",
  "Success is not final, failure is not fatal: it is the courage to continue that counts.",
  "Programming is the art of telling another human being what you want the computer to do.",
  "The only way to do great work is to love what you do and never stop learning new things.",
  "In every difficulty lies opportunity, waiting patiently for someone brave enough to find it."
];

function renderTyper() {
  var best = localStorage.getItem('ts_typer_best') || '—';
  return gameWrapper('SPEED TYPER', 'linear-gradient(135deg,#3b82f6,#06b6d4)',
    '<div>' +
    '<div class="game-stats-row">' +
      '<div class="stat-pill"><span class="pill-val" id="ty-wpm">0</span><span class="pill-label">WPM</span></div>' +
      '<div class="stat-pill"><span class="pill-val" id="ty-acc">100%</span><span class="pill-label">Accuracy</span></div>' +
      '<div class="stat-pill"><span class="pill-val" id="ty-best">' + best + '</span><span class="pill-label">Best WPM</span></div>' +
      '<div class="stat-pill"><span class="pill-val" id="ty-time">—</span><span class="pill-label">Seconds</span></div>' +
    '</div>' +
    '<div class="typer-passage" id="ty-passage"></div>' +
    '<div class="typer-input-area" style="margin-bottom:1rem">' +
      '<input type="text" id="ty-input" placeholder="Start typing to begin…" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" />' +
    '</div>' +
    '<div style="display:flex;gap:0.75rem;justify-content:center;flex-wrap:wrap">' +
      '<button class="btn btn-secondary btn-sm" onclick="initTyper()">↺ New Passage</button>' +
    '</div>' +
    '<div id="ty-done" style="display:none;margin-top:1.5rem" class="result-overlay">' +
      '<span class="result-emoji">🏁</span>' +
      '<div class="result-title" id="ty-done-title"></div>' +
      '<div class="result-sub" id="ty-done-sub"></div>' +
      '<button class="btn btn-primary" onclick="initTyper()">Play Again</button>' +
    '</div>' +
    '</div>'
  );
}

function initTyper() {
  if (window._typer && window._typer.timer) clearInterval(window._typer.timer);
  var passage = TYPER_PASSAGES[Math.floor(Math.random() * TYPER_PASSAGES.length)];
  window._typer = { passage: passage, typed: '', started: false, done: false, startTime: 0, timer: null, elapsed: 0 };
  var passageEl = document.getElementById('ty-passage');
  if (passageEl) {
    passageEl.innerHTML = passage.split('').map(function (ch, i) {
      return '<span class="typer-char' + (i === 0 ? ' current' : ' pending') + '" data-idx="' + i + '">' + (ch === ' ' ? '&nbsp;' : ch) + '</span>';
    }).join('');
  }
  var inp = document.getElementById('ty-input');
  if (inp) { inp.value = ''; inp.disabled = false; inp.focus(); }
  var done = document.getElementById('ty-done'); if (done) done.style.display = 'none';
  var wpm = document.getElementById('ty-wpm'); if (wpm) wpm.textContent = '0';
  var acc = document.getElementById('ty-acc'); if (acc) acc.textContent = '100%';
  var time = document.getElementById('ty-time'); if (time) time.textContent = '—';
  setCleanup(function () { if (window._typer && window._typer.timer) clearInterval(window._typer.timer); });
}

document.addEventListener('input', function (e) {
  if (e.target.id !== 'ty-input') return;
  var s = window._typer;
  if (!s || s.done) return;
  var val = e.target.value;
  if (!s.started && val.length > 0) {
    s.started = true;
    s.startTime = Date.now();
    s.timer = setInterval(function () {
      s.elapsed = (Date.now() - s.startTime) / 1000;
      var el = document.getElementById('ty-time'); if (el) el.textContent = s.elapsed.toFixed(1);
    }, 100);
  }
  s.typed = val;
  var chars = document.querySelectorAll('.typer-char');
  var correct = 0;
  chars.forEach(function (ch, i) {
    ch.className = 'typer-char';
    if (i < val.length) {
      if (val[i] === s.passage[i]) { ch.classList.add('correct'); correct++; }
      else ch.classList.add('wrong');
    } else if (i === val.length) {
      ch.classList.add('current');
    } else {
      ch.classList.add('pending');
    }
  });
  var acc = val.length > 0 ? Math.round((correct / val.length) * 100) : 100;
  var accEl = document.getElementById('ty-acc'); if (accEl) accEl.textContent = acc + '%';
  var elapsed = s.elapsed || 0.1;
  var wpm = elapsed > 0 ? Math.round((val.length / 5) / (elapsed / 60)) : 0;
  var wpmEl = document.getElementById('ty-wpm'); if (wpmEl) wpmEl.textContent = wpm;
  if (val === s.passage) {
    clearInterval(s.timer); s.done = true;
    var finalTime = ((Date.now() - s.startTime) / 1000).toFixed(1);
    var finalWPM = Math.round((s.passage.length / 5) / (parseFloat(finalTime) / 60));
    var best = parseInt(localStorage.getItem('ts_typer_best')) || 0;
    var nb = finalWPM > best;
    if (nb) { localStorage.setItem('ts_typer_best', finalWPM); var bel = document.getElementById('ty-best'); if (bel) bel.textContent = finalWPM; }
    var inp = document.getElementById('ty-input'); if (inp) inp.disabled = true;
    var done = document.getElementById('ty-done'); if (done) done.style.display = 'block';
    var dt = document.getElementById('ty-done-title'); if (dt) dt.textContent = finalWPM + ' WPM · ' + finalTime + 's · ' + acc + '% accuracy';
    var ds = document.getElementById('ty-done-sub'); if (ds) ds.textContent = (nb ? '🎉 New best! ' : '') + (finalWPM >= 80 ? 'Elite typing!' : finalWPM >= 60 ? 'Great speed!' : finalWPM >= 40 ? 'Solid effort!' : 'Keep practicing!');
  }
});

// ============================================================
// GAME 4: QUIZ BLITZ
// ============================================================
var QUIZ_QUESTIONS = [
  { q: "What is the capital of France?",            opts: ["Berlin", "Madrid", "Paris", "Rome"],          ans: 2 },
  { q: "How many sides does a hexagon have?",       opts: ["5", "7", "8", "6"],                           ans: 3 },
  { q: "What year was the first iPhone released?",  opts: ["2005", "2008", "2010", "2007"],               ans: 3 },
  { q: "Who painted the Mona Lisa?",               opts: ["Michelangelo", "da Vinci", "Raphael", "Donatello"], ans: 1 },
  { q: "What is the largest planet in our solar system?", opts: ["Saturn", "Jupiter", "Neptune", "Uranus"], ans: 1 },
  { q: "How many keys does a standard piano have?", opts: ["76", "72", "88", "96"],                       ans: 2 },
  { q: "What is the chemical symbol for Gold?",    opts: ["Gd", "Go", "Ag", "Au"],                       ans: 3 },
  { q: "How many continents are there?",           opts: ["5", "8", "6", "7"],                            ans: 3 },
  { q: "What is the fastest land animal?",         opts: ["Lion", "Leopard", "Cheetah", "Horse"],         ans: 2 },
  { q: "Who wrote Romeo and Juliet?",              opts: ["Dickens", "Austen", "Shakespeare", "Hemingway"], ans: 2 },
  { q: "What is the square root of 144?",          opts: ["11", "14", "13", "12"],                        ans: 3 },
  { q: "What is H2O commonly known as?",           opts: ["Salt", "Oxygen", "Hydrogen", "Water"],         ans: 3 },
  { q: "In what country was chess invented?",      opts: ["China", "Egypt", "Greece", "India"],           ans: 3 },
  { q: "What is the tallest mountain on Earth?",   opts: ["K2", "Lhotse", "Everest", "Kangchenjunga"],   ans: 2 },
  { q: "How many colors are in a rainbow?",        opts: ["5", "6", "8", "7"],                            ans: 3 },
];

function renderQuiz() {
  var best = localStorage.getItem('ts_quiz_best') || '—';
  return gameWrapper('QUIZ BLITZ', 'linear-gradient(135deg,#10b981,#3b82f6)',
    '<div style="text-align:center">' +
    '<div class="game-stats-row">' +
      '<div class="stat-pill"><span class="pill-val" id="qz-score">0</span><span class="pill-label">Score</span></div>' +
      '<div class="stat-pill"><span class="pill-val" id="qz-q">0/10</span><span class="pill-label">Question</span></div>' +
      '<div class="stat-pill"><span class="pill-val" id="qz-time">15</span><span class="pill-label">Seconds</span></div>' +
      '<div class="stat-pill"><span class="pill-val" id="qz-best">' + best + '</span><span class="pill-label">Best</span></div>' +
    '</div>' +
    '<div class="quiz-progress"><div class="quiz-progress-fill" id="qz-bar" style="width:0%"></div></div>' +
    '<div class="quiz-question" id="qz-question">Press Start to play!</div>' +
    '<div class="quiz-options" id="qz-options"></div>' +
    '<div id="qz-feedback" style="min-height:1.5rem;font-weight:700;font-size:0.9rem;margin-bottom:0.75rem"></div>' +
    '<button class="btn btn-primary" id="qz-start" onclick="startQuiz()">▶ Start Quiz</button>' +
    '<div id="qz-done" style="display:none;margin-top:1rem" class="result-overlay">' +
      '<span class="result-emoji">🧠</span>' +
      '<div class="result-title" id="qz-done-title"></div>' +
      '<div class="result-sub" id="qz-done-sub"></div>' +
      '<button class="btn btn-primary" onclick="startQuiz()">Play Again</button>' +
    '</div>' +
    '</div>'
  );
}

function initQuiz() {}

function startQuiz() {
  if (window._quiz && window._quiz.timer) clearInterval(window._quiz.timer);
  var pool = QUIZ_QUESTIONS.slice().sort(function () { return Math.random() - 0.5; }).slice(0, 10);
  window._quiz = { questions: pool, idx: 0, score: 0, timer: null, timeLeft: 15, done: false, answered: false };
  document.getElementById('qz-start').style.display = 'none';
  document.getElementById('qz-done').style.display = 'none';
  document.getElementById('qz-score').textContent = '0';
  showQuizQuestion();
}

function showQuizQuestion() {
  var s = window._quiz;
  if (s.idx >= s.questions.length) { endQuiz(); return; }
  var q = s.questions[s.idx];
  s.answered = false;
  s.timeLeft = 15;
  document.getElementById('qz-question').textContent = q.q;
  document.getElementById('qz-q').textContent = (s.idx + 1) + '/10';
  document.getElementById('qz-bar').style.width = ((s.idx / 10) * 100) + '%';
  document.getElementById('qz-feedback').textContent = '';
  var opts = document.getElementById('qz-options');
  opts.innerHTML = q.opts.map(function (opt, i) {
    return '<button class="quiz-option" onclick="answerQuiz(' + i + ')">' + opt + '</button>';
  }).join('');
  var timeEl = document.getElementById('qz-time'); if (timeEl) timeEl.textContent = 15;
  if (s.timer) clearInterval(s.timer);
  s.timer = setInterval(function () {
    s.timeLeft--;
    var te = document.getElementById('qz-time'); if (te) te.textContent = s.timeLeft;
    if (s.timeLeft <= 0) {
      clearInterval(s.timer);
      if (!s.answered) {
        s.answered = true;
        markAnswer(-1);
        var fb = document.getElementById('qz-feedback'); if (fb) { fb.textContent = '⏱ Time up! Answer: ' + s.questions[s.idx].opts[s.questions[s.idx].ans]; fb.style.color = 'var(--danger)'; }
        setTimeout(function () { s.idx++; showQuizQuestion(); }, 1500);
      }
    }
  }, 1000);
  setCleanup(function () { if (window._quiz && window._quiz.timer) clearInterval(window._quiz.timer); });
}

function answerQuiz(idx) {
  var s = window._quiz;
  if (!s || s.answered) return;
  s.answered = true;
  clearInterval(s.timer);
  var correct = s.questions[s.idx].ans === idx;
  if (correct) { s.score++; document.getElementById('qz-score').textContent = s.score; }
  markAnswer(idx);
  var fb = document.getElementById('qz-feedback');
  if (fb) {
    fb.textContent = correct ? '✅ Correct!' : '❌ Wrong! Answer: ' + s.questions[s.idx].opts[s.questions[s.idx].ans];
    fb.style.color = correct ? 'var(--success)' : 'var(--danger)';
  }
  setTimeout(function () { s.idx++; showQuizQuestion(); }, 1200);
}

function markAnswer(chosen) {
  var s = window._quiz;
  var buttons = document.querySelectorAll('.quiz-option');
  buttons.forEach(function (btn) { btn.disabled = true; });
  var correct = s.questions[s.idx].ans;
  if (buttons[correct]) buttons[correct].classList.add('correct');
  if (chosen >= 0 && chosen !== correct && buttons[chosen]) buttons[chosen].classList.add('wrong');
}

function endQuiz() {
  var s = window._quiz;
  clearInterval(s.timer); s.done = true;
  document.getElementById('qz-bar').style.width = '100%';
  var best = parseInt(localStorage.getItem('ts_quiz_best')) || 0;
  var nb = s.score > best;
  if (nb) { localStorage.setItem('ts_quiz_best', s.score); document.getElementById('qz-best').textContent = s.score; }
  document.getElementById('qz-done').style.display = 'block';
  document.getElementById('qz-done-title').textContent = s.score + '/10 correct';
  document.getElementById('qz-done-sub').textContent = (nb ? '🎉 New best! ' : '') + (s.score === 10 ? 'Perfect score! Genius!' : s.score >= 7 ? 'Great job!' : s.score >= 4 ? 'Not bad!' : 'Keep studying!');
  document.getElementById('qz-question').textContent = 'Quiz complete!';
  document.getElementById('qz-options').innerHTML = '';
}

// ============================================================
// GAME 5: MINESWEEPER
// ============================================================
function renderMines() {
  var best = localStorage.getItem('ts_mines_best');
  return gameWrapper('MINESWEEPER', 'linear-gradient(135deg,#6366f1,#8b5cf6)',
    '<div style="text-align:center">' +
    '<div class="game-stats-row">' +
      '<div class="stat-pill"><span class="pill-val" id="mn-time">0s</span><span class="pill-label">Time</span></div>' +
      '<div class="stat-pill"><span class="pill-val" id="mn-flags">0/10</span><span class="pill-label">Flags</span></div>' +
      '<div class="stat-pill"><span class="pill-val" id="mn-best">' + (best ? best + 's' : '—') + '</span><span class="pill-label">Best</span></div>' +
    '</div>' +
    '<div style="display:flex;align-items:center;justify-content:center;gap:0.75rem;margin-bottom:1rem;flex-wrap:wrap">' +
      '<button class="flag-toggle" id="flagToggle" onclick="toggleFlag()">🚩 Flag Mode: OFF</button>' +
      '<button class="btn btn-secondary btn-sm" onclick="initMines()">↺ New Game</button>' +
    '</div>' +
    '<div id="mines-board"></div>' +
    '<div class="mines-msg" id="mn-msg"></div>' +
    '</div>'
  );
}

function initMines() {
  if (window._mines && window._mines.timer) clearInterval(window._mines.timer);
  var ROWS = 9, COLS = 9, MINES = 10;
  var board = [];
  for (var r = 0; r < ROWS; r++) {
    board[r] = [];
    for (var c = 0; c < COLS; c++) {
      board[r][c] = { mine: false, revealed: false, flagged: false, adjacent: 0 };
    }
  }
  var placed = 0;
  while (placed < MINES) {
    var r = Math.floor(Math.random() * ROWS);
    var c = Math.floor(Math.random() * COLS);
    if (!board[r][c].mine) { board[r][c].mine = true; placed++; }
  }
  for (var r = 0; r < ROWS; r++) {
    for (var c = 0; c < COLS; c++) {
      if (board[r][c].mine) continue;
      var count = 0;
      for (var dr = -1; dr <= 1; dr++) for (var dc = -1; dc <= 1; dc++) {
        var nr = r+dr, nc = c+dc;
        if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS && board[nr][nc].mine) count++;
      }
      board[r][c].adjacent = count;
    }
  }
  window._mines = { board: board, rows: ROWS, cols: COLS, mines: MINES, flagCount: 0, flagMode: false, done: false, won: false, startTime: null, timer: null };
  drawMines();
  var msg = document.getElementById('mn-msg'); if (msg) { msg.textContent = ''; msg.style.color = ''; }
  var ft = document.getElementById('flagToggle'); if (ft) { ft.className = 'flag-toggle'; ft.textContent = '🚩 Flag Mode: OFF'; }
  var fl = document.getElementById('mn-flags'); if (fl) fl.textContent = '0/' + MINES;
  setCleanup(function () { if (window._mines && window._mines.timer) clearInterval(window._mines.timer); });
}

function toggleFlag() {
  var s = window._mines;
  if (!s) return;
  s.flagMode = !s.flagMode;
  var ft = document.getElementById('flagToggle');
  if (ft) {
    ft.className = 'flag-toggle' + (s.flagMode ? ' active' : '');
    ft.textContent = '🚩 Flag Mode: ' + (s.flagMode ? 'ON' : 'OFF');
  }
}

function mineClick(r, c) {
  var s = window._mines;
  if (!s || s.done) return;
  if (s.flagMode) { mineFlag(r, c); return; }
  revealCell(r, c);
}

function mineFlag(r, c) {
  var s = window._mines;
  if (!s || s.done) return;
  var cell = s.board[r][c];
  if (cell.revealed) return;
  cell.flagged = !cell.flagged;
  s.flagCount += cell.flagged ? 1 : -1;
  var fl = document.getElementById('mn-flags'); if (fl) fl.textContent = s.flagCount + '/' + s.mines;
  drawMines();
}

function revealCell(r, c) {
  var s = window._mines;
  var cell = s.board[r][c];
  if (cell.revealed || cell.flagged || s.done) return;

  if (!s.startTime) {
    s.startTime = Date.now();
    s.timer = setInterval(function () {
      var el = document.getElementById('mn-time');
      if (el) el.textContent = Math.floor((Date.now() - s.startTime) / 1000) + 's';
    }, 500);
  }

  cell.revealed = true;

  if (cell.mine) {
    s.done = true; s.won = false;
    clearInterval(s.timer);
    for (var r2 = 0; r2 < s.rows; r2++) for (var c2 = 0; c2 < s.cols; c2++) {
      if (s.board[r2][c2].mine) s.board[r2][c2].revealed = true;
    }
    drawMines();
    var msg = document.getElementById('mn-msg');
    if (msg) { msg.textContent = '💥 BOOM! Game over. Click New Game to try again.'; msg.style.color = 'var(--danger)'; }
    return;
  }

  if (cell.adjacent === 0) {
    for (var dr = -1; dr <= 1; dr++) for (var dc = -1; dc <= 1; dc++) {
      var nr = r+dr, nc = c+dc;
      if (nr >= 0 && nr < s.rows && nc >= 0 && nc < s.cols && !(dr===0&&dc===0)) revealCell(nr, nc);
    }
  }

  var safe = 0;
  for (var r2 = 0; r2 < s.rows; r2++) for (var c2 = 0; c2 < s.cols; c2++) {
    if (!s.board[r2][c2].mine && !s.board[r2][c2].revealed) safe++;
  }
  if (safe === 0) {
    s.done = true; s.won = true;
    clearInterval(s.timer);
    var time = Math.floor((Date.now() - s.startTime) / 1000);
    var best = parseInt(localStorage.getItem('ts_mines_best')) || 99999;
    var nb = time < best;
    if (nb) { localStorage.setItem('ts_mines_best', time); var bel = document.getElementById('mn-best'); if (bel) bel.textContent = time + 's'; }
    var msg = document.getElementById('mn-msg');
    if (msg) { msg.textContent = '🎉 You win! Time: ' + time + 's' + (nb ? ' — New best!' : ''); msg.style.color = 'var(--success)'; }
  }

  drawMines();
}

function drawMines() {
  var s = window._mines;
  var boardEl = document.getElementById('mines-board');
  if (!boardEl) return;
  boardEl.style.gridTemplateColumns = 'repeat(' + s.cols + ', 36px)';

  var cells = '';
  for (var r = 0; r < s.rows; r++) {
    for (var c = 0; c < s.cols; c++) {
      var cell = s.board[r][c];
      var cls = 'mine-cell';
      var content = '';
      var extra = '';
      if (cell.revealed) {
        cls += ' revealed';
        if (cell.mine) {
          content = '💣';
          cls += ' mine-hit';
        } else if (cell.adjacent > 0) {
          content = cell.adjacent;
          cls += ' mine-' + cell.adjacent;
        }
      } else if (cell.flagged) {
        cls += ' flagged';
        content = '🚩';
      }
      var rr = r, cc = c;
      cells += '<div class="' + cls + '" data-r="' + r + '" data-c="' + c + '">' + content + '</div>';
    }
  }
  boardEl.innerHTML = cells;

  boardEl.querySelectorAll('.mine-cell').forEach(function (el) {
    var r = parseInt(el.dataset.r), c = parseInt(el.dataset.c);
    el.addEventListener('click', function () { mineClick(r, c); });
    el.addEventListener('contextmenu', function (e) { e.preventDefault(); mineFlag(r, c); });
  });
}
