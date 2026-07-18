// ====================================================
// game.js - Logic for PDF Games
// ====================================================

// ===== STATE =====
const S = {
  game: null, score: 0,
  
  // Guess Letter
  guessWords: [], guessIndex: 0, guessCurrent: null, guessMissingIndex: 0,

  // Add Numbers
  mathQuestionsDone: 0, mathCorrect: 0,

  // Whack-a-Word
  whackTimer: null, whackTimeLeft: 30, whackPopTimer: null, whackTarget: null,

  // Find Differences
  diffLevelIndex: 0, diffFoundCount: 0, diffTotalCount: 0
};

// ===== AUDIO (Web Audio API - Offline) =====
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
function playTone(freq, type, duration, vol=0.1) {
  if(audioCtx.state === 'suspended') audioCtx.resume();
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
  gain.gain.setValueAtTime(vol, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
  osc.connect(gain); gain.connect(audioCtx.destination);
  osc.start(); osc.stop(audioCtx.currentTime + duration);
}
function playClick() { playTone(600, 'sine', 0.1); }
function playCorrect() {
  playTone(800, 'sine', 0.1);
  setTimeout(() => playTone(1200, 'sine', 0.15), 100);
  // Pulse all visible score displays
  document.querySelectorAll('.score-display').forEach(el => {
    if (el.offsetParent !== null) {
      el.classList.remove('score-pop');
      void el.offsetWidth; // force reflow
      el.classList.add('score-pop');
    }
  });
}
function playWrong() { playTone(300, 'sawtooth', 0.2); setTimeout(() => playTone(250, 'sawtooth', 0.3), 200); }
function playWin() {
  [523.25, 659.25, 783.99, 1046.50].forEach((f, i) => {
    setTimeout(() => playTone(f, 'square', 0.2), i * 150);
  });
}

// ===== PARTICLE SYSTEM (Floating Background) =====
function initParticles() {
  const container = document.getElementById('particles-bg');
  if (!container) return;
  const colors = [
    'rgba(99, 102, 241, 0.25)',   // indigo
    'rgba(20, 184, 166, 0.2)',    // teal
    'rgba(245, 158, 11, 0.2)',    // amber
    'rgba(239, 68, 68, 0.15)',    // red
    'rgba(34, 197, 94, 0.2)',     // green
    'rgba(168, 85, 247, 0.2)',    // purple
  ];
  const shapes = ['50%', '30%', '50% 20%'];

  for (let i = 0; i < 25; i++) {
    const p = document.createElement('div');
    p.className = 'particle';
    const size = Math.random() * 18 + 6;
    p.style.width = size + 'px';
    p.style.height = size + 'px';
    p.style.left = Math.random() * 100 + '%';
    p.style.background = colors[Math.floor(Math.random() * colors.length)];
    p.style.borderRadius = shapes[Math.floor(Math.random() * shapes.length)];
    p.style.animationDuration = (Math.random() * 20 + 15) + 's';
    p.style.animationDelay = (Math.random() * 15) + 's';
    container.appendChild(p);
  }
}

// ===== CONFETTI BURST =====
function launchConfetti(count = 60) {
  const colors = ['#6366F1', '#22C55E', '#F59E0B', '#EF4444', '#14B8A6', '#A855F7', '#EC4899', '#3B82F6'];
  const shapes = ['circle', 'square', 'triangle'];

  for (let i = 0; i < count; i++) {
    const el = document.createElement('div');
    el.className = 'confetti-piece';
    const size = Math.random() * 10 + 6;
    const color = colors[Math.floor(Math.random() * colors.length)];
    const shape = shapes[Math.floor(Math.random() * shapes.length)];

    el.style.width = size + 'px';
    el.style.height = size + 'px';
    el.style.left = Math.random() * 100 + 'vw';
    el.style.top = '-10px';
    el.style.backgroundColor = color;
    el.style.animationDuration = (Math.random() * 2 + 1.5) + 's';
    el.style.animationDelay = (Math.random() * 0.5) + 's';

    if (shape === 'circle') el.style.borderRadius = '50%';
    else if (shape === 'triangle') {
      el.style.width = '0';
      el.style.height = '0';
      el.style.backgroundColor = 'transparent';
      el.style.borderLeft = size/2 + 'px solid transparent';
      el.style.borderRight = size/2 + 'px solid transparent';
      el.style.borderBottom = size + 'px solid ' + color;
    } else {
      el.style.borderRadius = '2px';
      el.style.transform = `rotate(${Math.random() * 360}deg)`;
    }

    document.body.appendChild(el);
    setTimeout(() => el.remove(), 4000);
  }
}

// ===== SPARKLE EFFECT =====
function sparkleAt(x, y) {
  const sparks = 8;
  for (let i = 0; i < sparks; i++) {
    const s = document.createElement('div');
    s.style.cssText = `
      position: fixed; left: ${x}px; top: ${y}px;
      width: 6px; height: 6px; border-radius: 50%;
      background: ${['#FFD700', '#FFA500', '#FF6347', '#6366F1', '#22C55E'][Math.floor(Math.random()*5)]};
      pointer-events: none; z-index: 9999;
      animation: sparkle 0.6s ease-out forwards;
    `;
    const angle = (i / sparks) * 360;
    const dist = Math.random() * 40 + 20;
    s.style.setProperty('--sx', Math.cos(angle * Math.PI / 180) * dist + 'px');
    s.style.setProperty('--sy', Math.sin(angle * Math.PI / 180) * dist + 'px');
    document.body.appendChild(s);
    setTimeout(() => s.remove(), 700);
  }
}

// Inject sparkle keyframes
const sparkleStyle = document.createElement('style');
sparkleStyle.textContent = `
  @keyframes sparkle {
    0%   { transform: translate(0, 0) scale(1); opacity: 1; }
    100% { transform: translate(var(--sx), var(--sy)) scale(0); opacity: 0; }
  }
`;
document.head.appendChild(sparkleStyle);

// ===== HELPER FOR VISUALS (Emojis or Images) =====
function getVisualHtml(str) {
  if (str && str.startsWith('data:image')) {
    return `<img src="${str}" style="max-height: 120px; max-width: 100%; border-radius: 12px; object-fit: contain;">`;
  }
  return str || '';
}

// ===== NAVIGATION =====

window.onload = () => {
  const savedBg = localStorage.getItem('savedBackground');
  if (savedBg) {
    document.body.style.background = `url('${savedBg}') center/cover no-repeat fixed`;
  }
  renderLobby();
  updateLobbyStars();
  updateListDropdowns();
  initParticles();
};

let highestZIndex = 10;

function showScreen(id) {
  if (id === 'lobby') {
    document.querySelectorAll('.screen').forEach(el => el.classList.remove('active'));
    return;
  }
  
  const el = document.getElementById(`screen-${id}`);
  if (el) {
    if (el.classList.contains('active')) {
      el.classList.remove('active');
    } else {
      el.classList.add('active');
      el.classList.remove('hidden');
      highestZIndex++;
      el.style.zIndex = highestZIndex;
      
      if (!el.dataset.positioned) {
        const offsetX = Math.floor(Math.random() * 50) - 25;
        const offsetY = Math.floor(Math.random() * 50) - 25;
        el.style.left = `calc(50vw - 200px + ${offsetX}px)`;
        el.style.top = `calc(50vh - 200px + ${offsetY}px)`;
        el.dataset.positioned = "true";
      }
    }
  }
  
  const menu = document.getElementById('more-menu');
  if (menu) menu.classList.add('hidden');
}

// Window Dragging Logic
document.addEventListener('mousedown', (e) => {
  const topbar = e.target.closest('.game-topbar');
  const screen = e.target.closest('.screen');
  
  if (screen) {
    highestZIndex++;
    screen.style.zIndex = highestZIndex;
  }
  
  if (topbar && screen) {
    let shiftX = e.clientX - screen.getBoundingClientRect().left;
    let shiftY = e.clientY - screen.getBoundingClientRect().top;
    
    function moveAt(pageX, pageY) {
      screen.style.left = pageX - shiftX + 'px';
      screen.style.top = pageY - shiftY + 'px';
    }
    
    function onMouseMove(event) {
      moveAt(event.pageX, event.pageY);
    }
    
    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', () => {
      document.removeEventListener('mousemove', onMouseMove);
    }, { once: true });
  }
});

function renderLobby() {
  const dockItems = document.getElementById('dock-items');
  const moreMenu = document.getElementById('more-menu');
  if (!dockItems || !moreMenu) return;
  
  dockItems.innerHTML = '';
  moreMenu.innerHTML = '';
  
  const games = Object.keys(GAME_DEFINITIONS);
  const dockGames = games.slice(0, 8); 
  const moreGames = games.slice(8);    
  
  const createItemHTML = (gameId, def) => `
    <div class="dock-item" onclick="startGame('${gameId}')" data-tooltip="${def.title}">
      <div class="dock-icon">${def.icon}</div>
      <div class="dock-label">${def.title}</div>
    </div>
  `;
  
  dockGames.forEach(gameId => {
    dockItems.innerHTML += createItemHTML(gameId, GAME_DEFINITIONS[gameId]);
  });
  
  moreGames.forEach(gameId => {
    moreMenu.innerHTML += createItemHTML(gameId, GAME_DEFINITIONS[gameId]);
  });
}

function closeParentScreen(btn) {
  playClick();
  const screen = btn.closest('.screen');
  if (screen) {
    screen.classList.remove('active');
  }
}

function toggleMoreMenu(e) {
  if (e) {
    e.stopPropagation();
    playClick();
  }
  const menu = document.getElementById('more-menu');
  if (menu) {
    menu.classList.toggle('hidden');
  }
}

document.addEventListener('click', () => {
  const moreMenu = document.getElementById('more-menu');
  if (moreMenu && !moreMenu.classList.contains('hidden')) {
    moreMenu.classList.add('hidden');
  }
});

function startGame(game) {
  playClick();
  S.game = game; S.score = 0;
  showScreen(game);
  
  if (game === 'guess') startGuess();
  if (game === 'math') startMath();
  if (game === 'whack') startWhack();
  if (game === 'diff') startDiff();
  if (game === 'wheel') document.getElementById('wheel-result').textContent = 'ចុច "វិល" ដើម្បីចាប់ផ្តើម';
  if (game === 'dice') startDice();
  if (game === 'memory') startMemory();
  if (game === 'science') startScience();
  if (game === 'balloon') startBalloon();
  if (game === 'sort') startSort();
  if (game === 'bomb') startBomb();
  if (game === 'fishing') startFishing();
  if (game === 'color') startColor();
  if (game === 'tf') startTF();
  if (game === 'clap') startClap();
  if (game === 'scramble') startScramble();
  if (game === 'traffic') setTrafficLight('red');
  if (game === 'timer') startTimerGame();
  if (game === 'draw') setTimeout(startDraw, 100);
  if (game === 'clock') startClock();
  if (game === 'calendar') renderCalendar();
  if (game === 'stopwatch') resetStopwatch();
  if (game === 'groupmaker') document.getElementById('groupmaker-result').innerHTML = '';
  if (game === 'randomize') document.getElementById('randomize-result').textContent = 'អ្នកណាគេ?';
}

function goHome() {
  playClick();
  document.getElementById('modal-result').classList.add('hidden');
  if (S.whackTimer) { clearInterval(S.whackTimer); S.whackTimer = null; }
  if (S.whackPopTimer) { clearInterval(S.whackPopTimer); S.whackPopTimer = null; }
  if (S.bombInterval) { clearInterval(S.bombInterval); S.bombInterval = null; }
  if (S.balloonTimer) { clearInterval(S.balloonTimer); S.balloonTimer = null; }
  if (S.fishingIntervals) { S.fishingIntervals.forEach(clearInterval); S.fishingIntervals = []; }
  if (S.timerInterval) { clearInterval(S.timerInterval); S.timerInterval = null; }
  if (S.clockInterval) { clearInterval(S.clockInterval); S.clockInterval = null; }
  if (S.stopwatchInterval) { clearInterval(S.stopwatchInterval); S.stopwatchInterval = null; }
  
  showScreen('lobby');
  updateLobbyStars();
}

function playAgain() {
  playClick();
  document.getElementById('modal-result').classList.add('hidden');
  startGame(S.game);
}

// =====================================================
// ===== BATCH 3 (5 NEW PDF GAMES) =====
// =====================================================

// ===== 11. BOMB GAME (ហុចគ្រាប់បែក - ល្បែងទី ៨២) =====
function startBomb() {
  S.score = 0; document.getElementById('bomb-score').textContent = S.score;
  S.bombCat = BOMB_CATEGORIES[Math.floor(Math.random() * BOMB_CATEGORIES.length)];
  document.getElementById('bomb-category').textContent = S.bombCat.name;
  
  S.bombTime = 10;
  document.getElementById('bomb-timer').textContent = `⏱️ ${S.bombTime}`;
  document.getElementById('bomb-timer').classList.remove('bomb-shake');
  
  if (S.bombInterval) clearInterval(S.bombInterval);
  S.bombInterval = setInterval(() => {
    S.bombTime--;
    document.getElementById('bomb-timer').textContent = `⏱️ ${S.bombTime}`;
    if (S.bombTime <= 3) document.getElementById('bomb-timer').classList.add('bomb-shake');
    if (S.bombTime <= 0) {
      clearInterval(S.bombInterval);
      playWrong();
      document.getElementById('bomb-word').textContent = '💥 ផ្ទុះហើយ!';
      document.getElementById('bomb-timer').classList.remove('bomb-shake');
      setTimeout(() => showResult(S.score, 100, 'bomb'), 1500);
    }
  }, 1000);
  nextBombWord();
}

function nextBombWord() {
  const isCorrect = Math.random() > 0.5;
  S.bombIsCorrectWord = isCorrect;
  if (isCorrect) {
    S.currentBombWord = S.bombCat.words[Math.floor(Math.random() * S.bombCat.words.length)];
  } else {
    S.currentBombWord = S.bombCat.wrong[Math.floor(Math.random() * S.bombCat.wrong.length)];
  }
  document.getElementById('bomb-word').textContent = S.currentBombWord;
}

function answerBomb(userAnswer) {
  if (S.bombTime <= 0) return;
  if (userAnswer === S.bombIsCorrectWord) {
    playCorrect();
    S.score += 10; document.getElementById('bomb-score').textContent = S.score;
    S.bombTime += 2; // bonus time
    document.getElementById('bomb-word').innerHTML = '<span style="color:var(--success)">✔️</span>';
    setTimeout(nextBombWord, 300);
  } else {
    playWrong();
    S.bombTime -= 3; // penalty
    if (S.bombTime < 0) S.bombTime = 0;
    document.getElementById('bomb-timer').textContent = `⏱️ ${S.bombTime}`;
    document.getElementById('bomb-word').innerHTML = '<span style="color:var(--danger)">❌</span>';
    setTimeout(nextBombWord, 300);
  }
}

// ===== 12. FISHING GAME (ការនេសាទ - ល្បែងទី ៦៥) =====
function startFishing() {
  S.score = 0; document.getElementById('fishing-score').textContent = S.score;
  S.fishingTarget = FISHING_WORDS[Math.floor(Math.random() * FISHING_WORDS.length)];
  document.getElementById('fishing-target').textContent = S.fishingTarget;
  S.fishingCurrentIndex = 0;
  if (S.fishingIntervals) { S.fishingIntervals.forEach(clearInterval); }
  S.fishingIntervals = [];
  
  const container = document.getElementById('fishing-container');
  container.innerHTML = '';
  
  const letters = shuffleArr([...S.fishingTarget]);
  letters.forEach((letter, i) => {
    const fish = document.createElement('div');
    fish.className = 'fish';
    fish.textContent = letter;
    fish.dataset.letter = letter;
    // random position
    fish.style.left = Math.floor(Math.random() * 80) + '%';
    fish.style.top = Math.floor(Math.random() * 80) + '%';
    
    // float animation
    const t = setInterval(() => {
      if(!container.contains(fish)) return;
      const x = Math.floor(Math.random() * 80);
      const y = Math.floor(Math.random() * 80);
      fish.style.transition = 'all 2s ease-in-out';
      fish.style.left = x + '%';
      fish.style.top = y + '%';
    }, 2000);
    S.fishingIntervals.push(t);
    
    fish.onclick = () => {
      if (fish.dataset.letter === S.fishingTarget[S.fishingCurrentIndex]) {
        playClick();
        container.removeChild(fish);
        S.fishingCurrentIndex++;
        S.score += 10; document.getElementById('fishing-score').textContent = S.score;
        if (S.fishingCurrentIndex === S.fishingTarget.length) {
          playWin();
          document.getElementById('fishing-target').innerHTML = '<span style="color:var(--success)">✔️ ត្រឹមត្រូវ!</span>';
          setTimeout(() => showResult(S.score, S.fishingTarget.length * 10, 'fishing'), 1000);
        }
      } else {
        playWrong();
        fish.textContent = '❌';
        setTimeout(() => fish.textContent = letter, 500);
      }
    };
    container.appendChild(fish);
  });
}

// ===== 13. FIND COLOR GAME (ស្វែងរកពណ៌ - ល្បែងទី ៧៣) =====
function startColor() {
  S.score = 0; S.colorIndex = 0;
  S.colorList = shuffleArr([...COLORS_DATA]).slice(0, 5);
  document.getElementById('color-score').textContent = S.score;
  nextColor();
}

function nextColor() {
  if (S.colorIndex >= S.colorList.length) {
    showResult(S.score, S.colorList.length * 10, 'color');
    return;
  }
  const target = S.colorList[S.colorIndex];
  document.getElementById('color-target-name').textContent = target.name;
  
  const grid = document.getElementById('color-grid');
  grid.innerHTML = '';
  
  let options = [target];
  while(options.length < 8) {
    const c = COLORS_DATA[Math.floor(Math.random() * COLORS_DATA.length)];
    if (!options.find(o => o.name === c.name)) options.push(c);
  }
  options = shuffleArr(options);
  
  options.forEach(c => {
    const box = document.createElement('div');
    box.className = 'color-box';
    box.style.background = c.hex;
    box.style.display = 'flex'; box.style.alignItems = 'center'; box.style.justifyContent = 'center';
    box.onclick = () => {
      if (c.name === target.name) {
        playCorrect(); S.score += 10; document.getElementById('color-score').textContent = S.score;
        box.innerHTML = '<span style="font-size:40px">✔️</span>';
        S.colorIndex++; 
        setTimeout(nextColor, 500);
      } else {
        playWrong();
        box.innerHTML = '<span style="font-size:40px">❌</span>';
        setTimeout(() => box.innerHTML = '', 500);
      }
    };
    grid.appendChild(box);
  });
}

// ===== 14. TRUE / FALSE GAME (ត្រូវ ឬ ខុស - ល្បែងទី ៣០) =====
function startTF() {
  S.score = 0; S.tfIndex = 0;
  S.tfList = shuffleArr([...TRUE_FALSE_DATA]).slice(0, 5);
  document.getElementById('tf-score').textContent = S.score;
  nextTF();
}

function nextTF() {
  if (S.tfIndex >= S.tfList.length) {
    showResult(S.score, S.tfList.length * 10, 'tf');
    return;
  }
  document.getElementById('tf-statement').textContent = S.tfList[S.tfIndex].q;
}

function answerTF(answer) {
  const isTrue = S.tfList[S.tfIndex].isTrue;
  if (answer === isTrue) {
    playCorrect(); S.score += 10; document.getElementById('tf-score').textContent = S.score;
    document.getElementById('tf-statement').innerHTML = '<span style="color:var(--success)">✔️ ត្រឹមត្រូវ!</span>';
  } else {
    playWrong();
    document.getElementById('tf-statement').innerHTML = '<span style="color:var(--danger)">❌ ខុសហើយ!</span>';
  }
  S.tfIndex++;
  setTimeout(nextTF, 800);
}

// ===== 15. CLAP OR DON'T CLAP GAME (ទះដៃ ឬមិនទះដៃ - ល្បែងទី ៤៥) =====
function startClap() {
  S.score = 0; S.clapIndex = 0;
  S.clapList = shuffleArr([...CLAP_DATA]).slice(0, 5);
  document.getElementById('clap-score').textContent = S.score;
  nextClap();
}

function nextClap() {
  if (S.clapIndex >= S.clapList.length) {
    showResult(S.score, S.clapList.length * 10, 'clap');
    return;
  }
  document.getElementById('clap-word').textContent = S.clapList[S.clapIndex].word;
}

function answerClap(clap) {
  const shouldClap = S.clapList[S.clapIndex].canEat;
  if (clap === shouldClap) {
    playCorrect(); S.score += 10; document.getElementById('clap-score').textContent = S.score;
    document.getElementById('clap-word').innerHTML = '<span style="color:var(--success)">✔️ ត្រឹមត្រូវ!</span>';
  } else {
    playWrong();
    document.getElementById('clap-word').innerHTML = '<span style="color:var(--danger)">❌ ខុសហើយ!</span>';
  }
  S.clapIndex++;
  setTimeout(nextClap, 800);
}

// ===== STARS SYSTEM =====
function calcStars(score, total) {
  const p = score / total;
  if (p >= 0.8) return 3;
  if (p >= 0.5) return 2;
  if (p >= 0.2) return 1;
  return 0;
}

function starsStr(count) {
  return '⭐'.repeat(count) + '☆'.repeat(3 - count);
}

function saveScore(game, score, total) {
  const stars = calcStars(score, total);
  const key = `stars_${game}`;
  const current = parseInt(localStorage.getItem(key) || '0');
  if (stars > current) localStorage.setItem(key, stars);
  
  // Re-calculate total stars
  let sum = 0;
  ['guess','math','whack','diff'].forEach(g => {
    sum += parseInt(localStorage.getItem(`stars_${g}`) || '0');
  });
  localStorage.setItem('total_stars', sum);
}

function updateLobbyStars() {
  const total = parseInt(localStorage.getItem('total_stars')||0);
  document.getElementById('total-stars').textContent = total;
}

function showResult(score, total, game) {
  saveScore(game, score, total);
  const stars = calcStars(score, total);
  const msgs = {
    3: ['🎉 អស្ចារ្យណាស់!', 'អ្នកពូកែណាស់!'],
    2: ['👍 ល្អណាស់!', 'សូមបន្តប្រឹងប្រែង!'],
    1: ['💪 ព្យាយាមម្ដងទៀត!', 'អ្នកអាចធ្វើបានល្អជាងនេះ!'],
    0: ['😊 កុំបោះបង់!', 'ព្យាយាមលេងម្ដងទៀត!'],
  };
  const m = msgs[stars];
  document.getElementById('result-emoji').textContent = ['😢','😊','👍','🏆'][stars];
  document.getElementById('result-title').textContent = m[0];
  document.getElementById('result-stars').textContent = starsStr(stars);
  document.getElementById('result-score').textContent = `ពិន្ទុ: ${score} / ${total}`;
  document.getElementById('result-message').textContent = m[1];
  document.getElementById('modal-result').classList.remove('hidden');
  if (stars >= 2) { playWin(); launchConfetti(); }
}

function getWords() {
  const saved = localStorage.getItem('custom_khmer_words');
  if (saved) {
    try { return JSON.parse(saved); } catch(e) {}
  }
  return [...KHMER_WORDS];
}

// =====================================================
// ===== 1. GUESS LETTER (ទាយអក្សរ) =====
// =====================================================
function startGuess() {
  S.score = 0; S.guessIndex = 0;
  S.guessWords = shuffleArr(getWords()).slice(0, 10);
  document.getElementById('guess-score').textContent = S.score;
  showGuessWord();
}

function showGuessWord() {
  const q = S.guessWords[S.guessIndex];
  S.guessCurrent = q;
  document.getElementById('guess-emoji').innerHTML = getVisualHtml(q.emoji);
  
  // Pick a random letter to hide
  const wordChars = q.word.split('');
  S.guessMissingIndex = Math.floor(Math.random() * wordChars.length);
  const missingChar = wordChars[S.guessMissingIndex];
  
  // Render word
  let html = '';
  wordChars.forEach((char, i) => {
    if (i === S.guessMissingIndex) html += `<span class="guess-blank">_</span>`;
    else html += char;
  });
  document.getElementById('guess-word').innerHTML = html;
  
  // Generate options
  let options = [missingChar];
  const allConsonants = "កខគឃងចឆជឈញដឋឌឍណតថទធនបផពភមយរលវសហឡអ".split('');
  while(options.length < 4) {
    let r = allConsonants[Math.floor(Math.random() * allConsonants.length)];
    if (!options.includes(r)) options.push(r);
  }
  options = shuffleArr(options);
  
  const grid = document.getElementById('guess-letters-grid');
  grid.innerHTML = '';
  options.forEach(opt => {
    const btn = document.createElement('button');
    btn.className = 'letter-btn';
    btn.textContent = opt;
    btn.onclick = () => checkGuess(opt, missingChar);
    grid.appendChild(btn);
  });
}

function checkGuess(selected, correct) {
  if (selected === correct) {
    playCorrect();
    S.score += 10;
  } else {
    playWrong();
  }
  document.getElementById('guess-score').textContent = S.score;
  
  S.guessIndex++;
  if (S.guessIndex >= S.guessWords.length) {
    showResult(S.score, S.guessWords.length * 10, 'guess');
  } else {
    setTimeout(showGuessWord, 500);
  }
}

// =====================================================
// ===== 2. ADD NUMBERS (បូកលេខ) =====
// =====================================================
function startMath() {
  S.score = 0; S.mathQuestionsDone = 0; S.mathCorrect = 0;
  document.getElementById('math-score').textContent = S.score;
  nextMathQuestion();
}

function nextMathQuestion() {
  if (S.mathQuestionsDone >= 10) {
    showResult(S.score, 100, 'math');
    return;
  }
  
  const a = Math.floor(Math.random() * 20) + 1;
  const b = Math.floor(Math.random() * 20) + 1;
  const ans = a + b;
  
  document.getElementById('math-equation').textContent = `${a} + ${b} = ?`;
  
  let options = [ans];
  while(options.length < 4) {
    let r = ans + (Math.floor(Math.random() * 10) - 5);
    if (r > 0 && !options.includes(r)) options.push(r);
  }
  options = shuffleArr(options);
  
  const grid = document.getElementById('math-choices-grid');
  grid.innerHTML = '';
  options.forEach(opt => {
    const btn = document.createElement('button');
    btn.className = 'math-choice-btn';
    btn.textContent = opt;
    btn.onclick = () => checkMath(opt, ans);
    grid.appendChild(btn);
  });
}

function checkMath(selected, correct) {
  S.mathQuestionsDone++;
  if (selected === correct) {
    playCorrect();
    S.score += 10;
    S.mathCorrect++;
  } else {
    playWrong();
    // Fun penalty popup
    const mathMsg = document.getElementById('math-msg');
    if(mathMsg) {
      mathMsg.textContent = '❌ ខុសហើយ! ត្រូវធ្វើមុខក្រញូវ ៥ វិនាទី! 😠';
      setTimeout(() => mathMsg.textContent='', 2000);
    }
  }
  document.getElementById('math-score').textContent = S.score;
  nextMathQuestion();
}

// =====================================================
// ===== 3. WHACK-A-WORD (ទះពាក្យ) =====
// =====================================================
function startWhack() {
  S.score = 0; S.whackTimeLeft = 30;
  document.getElementById('whack-score').textContent = 0;
  document.getElementById('whack-timer').textContent = 30;
  document.getElementById('whack-timer-fill').style.width = '100%';
  
  for(let i=0; i<6; i++) {
    const m = document.getElementById(`mole-${i}`);
    if (m) { m.classList.remove('active'); m.dataset.word = ''; m.textContent = ''; }
  }

  if (S.whackTimer) clearInterval(S.whackTimer);
  S.whackTimer = setInterval(() => {
    S.whackTimeLeft--;
    document.getElementById('whack-timer').textContent = S.whackTimeLeft;
    document.getElementById('whack-timer-fill').style.width = `${(S.whackTimeLeft/30)*100}%`;
    if (S.whackTimeLeft <= 0) endWhack();
  }, 1000);

  nextWhackTarget();

  if (S.whackPopTimer) clearInterval(S.whackPopTimer);
  S.whackPopTimer = setInterval(popMole, 1000);
}

function nextWhackTarget() {
  const words = getWords();
  S.whackTarget = words[Math.floor(Math.random() * words.length)];
  document.getElementById('whack-target-emoji').textContent = S.whackTarget.emoji;
}

function popMole() {
  if (S.whackTimeLeft <= 0) return;
  const emptyHoles = [];
  for(let i=0; i<6; i++) {
    if (!document.getElementById(`mole-${i}`).classList.contains('active')) emptyHoles.push(i);
  }
  if (emptyHoles.length === 0) return;
  
  const randomHole = emptyHoles[Math.floor(Math.random() * emptyHoles.length)];
  const mole = document.getElementById(`mole-${randomHole}`);
  
  const isCorrect = Math.random() < 0.35; // 35% chance correct
  let popWord = '';
  
  if (isCorrect) {
    popWord = S.whackTarget.word;
  } else {
    const words = getWords();
    let wrongWords = words.filter(p => p.word !== S.whackTarget.word);
    popWord = wrongWords[Math.floor(Math.random() * wrongWords.length)].word;
  }

  mole.textContent = popWord;
  mole.dataset.word = popWord;
  mole.classList.add('active');
  
  setTimeout(() => {
    if (mole.classList.contains('active')) {
      mole.classList.remove('active');
      mole.dataset.word = '';
    }
  }, 1200);
}

function hitMole(index) {
  if (S.whackTimeLeft <= 0) return;
  const mole = document.getElementById(`mole-${index}`);
  if (!mole.classList.contains('active')) return;
  
  const word = mole.dataset.word;
  mole.classList.remove('active');
  
  if (word === S.whackTarget.word) {
    S.score += 10;
    playCorrect();
    nextWhackTarget();
  } else {
    S.score = Math.max(0, S.score - 5);
    playWrong();
  }
  document.getElementById('whack-score').textContent = S.score;
}

function endWhack() {
  clearInterval(S.whackTimer);
  clearInterval(S.whackPopTimer);
  showResult(S.score, 100, 'whack'); 
}

// =====================================================
// ===== 4. FIND DIFFERENCES (រកភាពខុសគ្នា) =====
// =====================================================
function startDiff() {
  S.score = 0; S.diffLevelIndex = 0;
  document.getElementById('diff-score').textContent = S.score;
  loadDiffLevel();
}

function loadDiffLevel() {
  if (S.diffLevelIndex >= DIFF_LEVELS.length) {
    showResult(S.score, DIFF_LEVELS.length * 10, 'diff');
    return;
  }
  
  const level = DIFF_LEVELS[S.diffLevelIndex];
  S.diffFoundCount = 0;
  S.diffTotalCount = level.targetDiffs;
  document.getElementById('diff-target-count').textContent = S.diffTotalCount;
  
  const p1 = document.getElementById('diff-panel-1');
  const p2 = document.getElementById('diff-panel-2');
  p1.innerHTML = ''; p2.innerHTML = '';
  
  // Render base items
  level.items.forEach(item => {
    const el1 = document.createElement('div');
    el1.className = 'diff-item';
    el1.textContent = item.emoji;
    el1.style.left = item.x + '%';
    el1.style.top = item.y + '%';
    p1.appendChild(el1);
    
    const el2 = el1.cloneNode(true);
    p2.appendChild(el2);
  });
  
  // Render diff items only in panel 2
  level.diffs.forEach((diff, i) => {
    const el = document.createElement('div');
    el.className = 'diff-item';
    el.textContent = diff.emoji;
    el.style.left = diff.x + '%';
    el.style.top = diff.y + '%';
    el.onclick = () => foundDiff(el);
    p2.appendChild(el);
  });
}

function foundDiff(el) {
  if (el.classList.contains('diff-found')) return;
  playCorrect();
  el.classList.add('diff-found');
  S.diffFoundCount++;
  
  if (S.diffFoundCount >= S.diffTotalCount) {
    S.score += 10;
    document.getElementById('diff-score').textContent = S.score;
    S.diffLevelIndex++;
    setTimeout(loadDiffLevel, 1000);
  }
}

// =====================================================
// ===== 5. WHEEL OF FORTUNE (កងវិលសំណាង) =====
// =====================================================
function spinWheel() {
  if (S.wheelSpinning) return;
  S.wheelSpinning = true;
  playClick();
  const wheel = document.getElementById('wheel-obj');
  const result = document.getElementById('wheel-result');
  result.textContent = 'កំពុងវិល...';
  
  const spinAngle = Math.floor(Math.random() * 360) + 1440; // min 4 spins
  wheel.style.transform = `rotate(${spinAngle}deg)`;
  
  setTimeout(() => {
    S.wheelSpinning = false;
    const finalAngle = spinAngle % 360;
    // 6 slices, 60deg each
    let sliceIndex = Math.floor((360 - finalAngle) / 60);
    if (sliceIndex === 6) sliceIndex = 0;
    const prizes = ['+១០ ផ្កាយ', 'សាកម្ដងទៀត', '-៥ ផ្កាយ', '+៥០ ផ្កាយ', 'រាំមួយបទ!', '+២០ ផ្កាយ'];
    const won = prizes[sliceIndex];
    result.textContent = `🎉 អ្នកទទួលបាន៖ ${won}`;
    playWin();
    S.score += 10;
    document.getElementById('wheel-score').textContent = S.score;
  }, 3000);
}

// =====================================================
// ===== 6. DICE GAME (ឡុកឡាក់) =====
// =====================================================
function startDice() {
  S.score = 0;
  document.getElementById('dice-score').textContent = S.score;
  document.getElementById('dice-eq').textContent = '? + ? = ?';
  document.getElementById('dice-choices-grid').innerHTML = '';
}

function rollDice() {
  playClick();
  const d1 = document.getElementById('die-1');
  const d2 = document.getElementById('die-2');
  d1.classList.add('dice-anim');
  d2.classList.add('dice-anim');
  document.getElementById('dice-choices-grid').innerHTML = '';
  document.getElementById('dice-eq').textContent = 'កំពុងក្រឡុក...';
  
  setTimeout(() => {
    d1.classList.remove('dice-anim');
    d2.classList.remove('dice-anim');
    const v1 = Math.floor(Math.random() * 6) + 1;
    const v2 = Math.floor(Math.random() * 6) + 1;
    d1.textContent = v1;
    d2.textContent = v2;
    
    const ans = v1 + v2;
    document.getElementById('dice-eq').textContent = `${v1} + ${v2} = ?`;
    
    let opts = [ans];
    while(opts.length < 4) {
      let r = ans + (Math.floor(Math.random() * 6) - 3);
      if (r > 0 && !opts.includes(r)) opts.push(r);
    }
    opts = shuffleArr(opts);
    
    const grid = document.getElementById('dice-choices-grid');
    opts.forEach(o => {
      const b = document.createElement('button');
      b.className = 'math-choice-btn';
      b.textContent = o;
      b.onclick = () => {
        if(o === ans) {
          playCorrect(); S.score += 10;
          document.getElementById('dice-score').textContent = S.score;
          grid.innerHTML = ''; document.getElementById('dice-eq').textContent = 'ត្រឹមត្រូវ!';
        } else {
          playWrong(); 
          const diceMsg = document.getElementById('dice-msg');
          if(diceMsg) {
            diceMsg.textContent = '❌ ខុសហើយ ព្យាយាមម្ដងទៀត!';
            setTimeout(() => diceMsg.textContent='', 2000);
          }
        }
      };
      grid.appendChild(b);
    });
  }, 500);
}

// =====================================================
// ===== 7. MEMORY GAME (ផ្គូផ្គងរូបភាព) =====
// =====================================================
function startMemory() {
  S.score = 0; S.memoryFlipped = []; S.memoryMatched = 0; S.memoryLocked = false;
  document.getElementById('memory-score').textContent = S.score;
  const grid = document.getElementById('memory-grid');
  grid.innerHTML = '';
  
  const items = [...MEMORY_ITEMS, ...MEMORY_ITEMS];
  shuffleArr(items);
  
  items.forEach((item, index) => {
    const card = document.createElement('div');
    card.className = 'memory-card';
    card.dataset.val = item;
    card.dataset.idx = index;
    card.onclick = () => flipMemoryCard(card);
    grid.appendChild(card);
  });
}

function flipMemoryCard(card) {
  if (S.memoryLocked || card.classList.contains('flipped') || card.classList.contains('matched')) return;
  playClick();
  card.classList.add('flipped');
  card.textContent = card.dataset.val;
  S.memoryFlipped.push(card);
  
  if (S.memoryFlipped.length === 2) {
    S.memoryLocked = true;
    const c1 = S.memoryFlipped[0];
    const c2 = S.memoryFlipped[1];
    
    if (c1.dataset.val === c2.dataset.val) {
      playCorrect();
      c1.classList.add('matched'); c2.classList.add('matched');
      S.score += 10;
      S.memoryMatched += 2;
      document.getElementById('memory-score').textContent = S.score;
      S.memoryFlipped = []; S.memoryLocked = false;
      if (S.memoryMatched === MEMORY_ITEMS.length * 2) {
        setTimeout(() => showResult(S.score, MEMORY_ITEMS.length * 10, 'memory'), 500);
      }
    } else {
      playWrong();
      setTimeout(() => {
        c1.classList.remove('flipped'); c1.textContent = '';
        c2.classList.remove('flipped'); c2.textContent = '';
        S.memoryFlipped = []; S.memoryLocked = false;
      }, 1000);
    }
  }
}

// =====================================================
// ===== 8. SCIENCE QUIZ (វិទ្យាសាស្ត្រ) =====
// =====================================================
function startScience() {
  S.score = 0; S.sciIndex = 0;
  S.sciQs = shuffleArr([...SCIENCE_QUESTIONS]).slice(0, 5);
  document.getElementById('science-score').textContent = S.score;
  nextScience();
}

function nextScience() {
  if (S.sciIndex >= S.sciQs.length) {
    showResult(S.score, S.sciQs.length * 10, 'science');
    return;
  }
  const q = S.sciQs[S.sciIndex];
  document.getElementById('science-emoji').innerHTML = getVisualHtml(q.emoji);
  document.getElementById('science-q').textContent = q.q;
  
  const grid = document.getElementById('science-choices');
  grid.innerHTML = '';
  q.choices.forEach((c, idx) => {
    const btn = document.createElement('button');
    btn.className = 'quiz-btn';
    btn.textContent = c;
    btn.onclick = () => {
      if (idx === q.answer) { playCorrect(); S.score += 10; }
      else { playWrong(); }
      document.getElementById('science-score').textContent = S.score;
      S.sciIndex++;
      nextScience();
    };
    grid.appendChild(btn);
  });
}

// =====================================================
// ===== 9. BALLOON WORDS (ប៉េងប៉ោងពាក្យ - PDF) =====
// =====================================================
function startBalloon() {
  S.score = 0; S.balloonIndex = 0; S.balloons = [];
  document.getElementById('balloon-score').textContent = S.score;
  S.words = shuffleArr(getWords()).slice(0, 5);
  
  if (S.balloonTimer) clearInterval(S.balloonTimer);
  nextBalloonTarget();
  S.balloonTimer = setInterval(spawnBalloon, 1500);
}

function nextBalloonTarget() {
  if (S.balloonIndex >= S.words.length) {
    clearInterval(S.balloonTimer);
    showResult(S.score, S.words.length * 10, 'balloon');
    return;
  }
  S.balloonTarget = S.words[S.balloonIndex];
  document.getElementById('balloon-target-word').textContent = S.balloonTarget.word;
}

function spawnBalloon() {
  const container = document.getElementById('balloon-container');
  const b = document.createElement('div');
  b.className = 'balloon';
  b.style.left = Math.floor(Math.random() * 80) + 10 + '%';
  
  const isCorrect = Math.random() < 0.4;
  let word = '';
  if(isCorrect) word = S.balloonTarget.word;
  else {
    const all = getWords().filter(w => w.word !== S.balloonTarget.word);
    word = all[Math.floor(Math.random() * all.length)].word;
  }
  
  b.textContent = word;
  container.appendChild(b);
  
  let pos = -50;
  const speed = 2;
  const move = setInterval(() => {
    pos += speed;
    b.style.bottom = pos + 'px';
    if (pos > 400) {
      clearInterval(move);
      if (container.contains(b)) container.removeChild(b);
    }
  }, 20);
  
  b.onmousedown = () => {
    clearInterval(move);
    if (container.contains(b)) container.removeChild(b);
    if (word === S.balloonTarget.word) {
      playCorrect();
      S.score += 10; document.getElementById('balloon-score').textContent = S.score;
      S.balloonIndex++;
      nextBalloonTarget();
    } else {
      playWrong();
    }
  };
}

// =====================================================
// ===== 10. SORT SENTENCE (តម្រៀបប្រយោគ - PDF) =====
// =====================================================
function startSort() {
  S.score = 0; S.sortIndex = 0;
  S.sortList = shuffleArr([...SORT_SENTENCES]).slice(0, 5);
  document.getElementById('sort-score').textContent = S.score;
  loadSortSentence();
}

function loadSortSentence() {
  if(S.sortIndex >= S.sortList.length) {
    showResult(S.score, S.sortList.length * 10, 'sort');
    return;
  }
  
  const sent = S.sortList[S.sortIndex].sentence;
  S.sortCurrent = [...sent];
  
  const pool = document.getElementById('sort-area-pool');
  const drop = document.getElementById('sort-area-drop');
  pool.innerHTML = ''; drop.innerHTML = '';
  
  const shuffled = shuffleArr([...sent]);
  shuffled.forEach(w => {
    const b = document.createElement('button');
    b.className = 'sort-word-btn';
    b.textContent = w;
    b.onclick = () => {
      playClick();
      if (b.parentElement === pool) drop.appendChild(b);
      else pool.appendChild(b);
    };
    pool.appendChild(b);
  });
}

function checkSortSentence() {
  const drop = document.getElementById('sort-area-drop');
  const msgEl = document.getElementById('sort-msg');
  const words = Array.from(drop.children).map(c => c.textContent);
  
  if(words.length < S.sortCurrent.length) {
    if(msgEl) msgEl.textContent = '⚠️ សូមតម្រៀបពាក្យឱ្យបានគ្រប់!';
    return;
  }
  
  let correct = true;
  for(let i=0; i<words.length; i++) {
    if(words[i] !== S.sortCurrent[i]) correct = false;
  }
  
  if (correct) {
    if(msgEl) msgEl.textContent = '';
    playCorrect(); S.score += 10;
    document.getElementById('sort-score').textContent = S.score;
    S.sortIndex++;
    loadSortSentence();
  } else {
    playWrong(); 
    if(msgEl) msgEl.textContent = '❌ ប្រយោគមិនទាន់ត្រឹមត្រូវទេ សូមសាកល្បងម្ដងទៀត!';
  }
}
// =====================================================
// ===== 16. WORD SCRAMBLE (រៀបអក្សរ) =====
// =====================================================
function startScramble() {
  S.score = 0; S.scrambleIndex = 0;
  document.getElementById('scramble-score').textContent = S.score;
  S.scrambleWords = shuffleArr(getWords()).filter(w => w.word.length >= 2 && w.word.length <= 6).slice(0, 5);
  if(S.scrambleWords.length === 0) S.scrambleWords = getWords().slice(0, 5);
  loadScramble();
}

function loadScramble() {
  if (S.scrambleIndex >= S.scrambleWords.length) {
    showResult(S.score, S.scrambleWords.length * 10, 'scramble');
    return;
  }
  
  document.getElementById('scramble-next-btn').style.display = 'none';
  const target = S.scrambleWords[S.scrambleIndex];
  document.getElementById('scramble-emoji').innerHTML = getVisualHtml(target.emoji);
  
  S.scrambleCurrentWord = target.word.split('');
  S.scrambleUserInput = [];
  S.scrambleShuffled = shuffleArr([...S.scrambleCurrentWord]);
  S.scrambleLetters = S.scrambleShuffled.map((char, id) => ({char, id, used: false}));
  
  renderScramble();
}

function renderScramble() {
  const slots = document.getElementById('scramble-slots');
  const lettersGrid = document.getElementById('scramble-letters');
  
  slots.innerHTML = '';
  for(let i=0; i<S.scrambleCurrentWord.length; i++) {
    const slot = document.createElement('div');
    slot.className = 'scramble-slot';
    const inputObj = S.scrambleUserInput[i];
    slot.textContent = inputObj ? inputObj.char : '';
    if(inputObj) {
       slot.onclick = () => {
         if (document.getElementById('scramble-next-btn').style.display === 'inline-block') return; // won
         inputObj.used = false;
         S.scrambleUserInput.splice(i, 1);
         playClick();
         renderScramble();
       };
       slot.style.cursor = 'pointer';
    }
    slots.appendChild(slot);
  }
  
  lettersGrid.innerHTML = '';
  S.scrambleLetters.forEach(letterObj => {
    const btn = document.createElement('button');
    btn.className = 'scramble-letter-btn';
    btn.textContent = letterObj.char;
    if (letterObj.used) {
       btn.classList.add('hidden-letter');
    } else {
       btn.onclick = () => {
         if (S.scrambleUserInput.length >= S.scrambleCurrentWord.length) return;
         playClick();
         letterObj.used = true;
         S.scrambleUserInput.push(letterObj);
         renderScramble();
         checkScramble();
       };
    }
    lettersGrid.appendChild(btn);
  });
}

function checkScramble() {
  if (S.scrambleUserInput.length === S.scrambleCurrentWord.length) {
    const userWord = S.scrambleUserInput.map(o => o.char).join('');
    const correctWord = S.scrambleCurrentWord.join('');
    if (userWord === correctWord) {
      playCorrect();
      S.score += 10;
      document.getElementById('scramble-score').textContent = S.score;
      document.getElementById('scramble-next-btn').style.display = 'inline-block';
      S.scrambleLetters.forEach(l => l.used = true);
      renderScramble();
    } else {
      playWrong();
      setTimeout(() => {
         S.scrambleUserInput.forEach(o => o.used = false);
         S.scrambleUserInput = [];
         renderScramble();
      }, 800);
    }
  }
}

function nextScramble() {
  S.scrambleIndex++;
  loadScramble();
}

// =====================================================
// ===== CLASSROOM TOOLS (Traffic, Timer, Draw) =====
// =====================================================
function setTrafficLight(color) {
  playClick();
  document.getElementById('tl-red').classList.remove('active-red');
  document.getElementById('tl-yellow').classList.remove('active-yellow');
  document.getElementById('tl-green').classList.remove('active-green');
  if (color === 'red') document.getElementById('tl-red').classList.add('active-red');
  if (color === 'yellow') document.getElementById('tl-yellow').classList.add('active-yellow');
  if (color === 'green') document.getElementById('tl-green').classList.add('active-green');
}

S.timerSeconds = 300;
S.timerInterval = null;
function updateTimerDisplay() {
  const m = Math.floor(S.timerSeconds / 60).toString().padStart(2, '0');
  const s = (S.timerSeconds % 60).toString().padStart(2, '0');
  document.getElementById('timer-display').textContent = `${m}:${s}`;
}
function adjustTimer(secs) {
  playClick();
  if (S.timerInterval) return; 
  S.timerSeconds += secs;
  if (S.timerSeconds < 0) S.timerSeconds = 0;
  updateTimerDisplay();
}
function toggleTimer() {
  playClick();
  const btn = document.getElementById('timer-start-btn');
  if (S.timerInterval) {
    clearInterval(S.timerInterval);
    S.timerInterval = null;
    btn.textContent = 'ចាប់ផ្តើម';
  } else {
    if (S.timerSeconds <= 0) return;
    btn.textContent = 'ផ្អាក';
    S.timerInterval = setInterval(() => {
      S.timerSeconds--;
      updateTimerDisplay();
      if (S.timerSeconds <= 0) {
        clearInterval(S.timerInterval);
        S.timerInterval = null;
        btn.textContent = 'ចាប់ផ្តើម';
        playWin();
      }
    }, 1000);
  }
}
function resetTimer() {
  playClick();
  if (S.timerInterval) { clearInterval(S.timerInterval); S.timerInterval = null; }
  document.getElementById('timer-start-btn').textContent = 'ចាប់ផ្តើម';
  S.timerSeconds = 300;
  updateTimerDisplay();
}
function startTimerGame() { resetTimer(); }

let drawCtx = null;
let isDrawing = false;
let drawColor = 'black';
let lastX = 0, lastY = 0;

function startDraw() {
  const canvas = document.getElementById('draw-canvas');
  const inner = document.getElementById('screen-draw');
  canvas.width = inner.clientWidth;
  canvas.height = inner.clientHeight;
  drawCtx = canvas.getContext('2d');
  drawCtx.lineJoin = 'round';
  drawCtx.lineCap = 'round';
  drawCtx.lineWidth = 5;
  setDrawColor('black', document.querySelector('.color-btn'));
  
  canvas.onmousedown = (e) => { isDrawing = true; [lastX, lastY] = [e.offsetX, e.offsetY]; };
  canvas.onmousemove = (e) => {
    if (!isDrawing) return;
    drawCtx.beginPath();
    drawCtx.moveTo(lastX, lastY);
    drawCtx.lineTo(e.offsetX, e.offsetY);
    drawCtx.stroke();
    [lastX, lastY] = [e.offsetX, e.offsetY];
  };
  canvas.onmouseup = () => isDrawing = false;
  canvas.onmouseout = () => isDrawing = false;
  
  canvas.ontouchstart = (e) => {
    isDrawing = true;
    const rect = canvas.getBoundingClientRect();
    lastX = e.touches[0].clientX - rect.left;
    lastY = e.touches[0].clientY - rect.top;
    e.preventDefault();
  };
  canvas.ontouchmove = (e) => {
    if (!isDrawing) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.touches[0].clientX - rect.left;
    const y = e.touches[0].clientY - rect.top;
    drawCtx.beginPath();
    drawCtx.moveTo(lastX, lastY);
    drawCtx.lineTo(x, y);
    drawCtx.stroke();
    [lastX, lastY] = [x, y];
    e.preventDefault();
  };
  canvas.ontouchend = () => isDrawing = false;
}
function setDrawColor(color, btn) {
  playClick();
  drawColor = color;
  if(drawCtx) {
    if (color === 'white') {
      drawCtx.strokeStyle = 'white';
      drawCtx.lineWidth = 30;
    } else {
      drawCtx.strokeStyle = color;
      drawCtx.lineWidth = 5;
    }
  }
  document.querySelectorAll('.color-btn').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
}
function clearCanvas() {
  playClick();
  if(drawCtx) drawCtx.clearRect(0, 0, drawCtx.canvas.width, drawCtx.canvas.height);
}

// ===== GROUP MAKER =====
function generateGroups() {
  playClick();
  const text = document.getElementById('groupmaker-names').value;
  let names = text.split('\n').map(n => n.trim()).filter(n => n !== '');
  const count = parseInt(document.getElementById('groupmaker-count').value) || 1;
  const resultDiv = document.getElementById('groupmaker-result');
  resultDiv.innerHTML = '';
  if (names.length === 0 || count < 1) return;
  
  names = shuffleArr(names);
  const groups = Array.from({length: count}, () => []);
  names.forEach((name, i) => {
    groups[i % count].push(name);
  });
  
  groups.forEach((g, i) => {
    let html = `<div class="group-card"><div class="group-title">ក្រុមទី ${i+1}</div>`;
    g.forEach(name => html += `<div class="group-member">${name}</div>`);
    html += `</div>`;
    resultDiv.innerHTML += html;
  });
}

// ===== RANDOMIZE =====
let randomizeInterval = null;
function startRandomize() {
  playClick();
  const btn = document.getElementById('randomize-btn');
  const resultDiv = document.getElementById('randomize-result');
  const textArea = document.getElementById('randomize-names');
  const removeChecked = document.getElementById('randomize-remove').checked;
  let names = textArea.value.split('\n').map(n => n.trim()).filter(n => n !== '');
  if (names.length === 0) return;
  
  btn.disabled = true;
  let ticks = 0;
  playWin();
  randomizeInterval = setInterval(() => {
    resultDiv.textContent = names[Math.floor(Math.random() * names.length)];
    ticks++;
    if (ticks > 20) {
      clearInterval(randomizeInterval);
      btn.disabled = false;
      if (removeChecked) {
        const chosen = resultDiv.textContent;
        names = names.filter(n => n !== chosen);
        textArea.value = names.join('\n');
      }
    }
  }, 100);
}

// ===== CLOCK =====
S.clockInterval = null;
function startClock() {
  if (S.clockInterval) clearInterval(S.clockInterval);
  const update = () => {
    const now = new Date();
    document.getElementById('clock-time').textContent = now.toLocaleTimeString('km-KH');
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    document.getElementById('clock-date').textContent = now.toLocaleDateString('km-KH', options);
  };
  update();
  S.clockInterval = setInterval(update, 1000);
}

// ===== CALENDAR =====
let currentCalDate = new Date();
function renderCalendar() {
  const monthNames = ['មករា', 'កុម្ភៈ', 'មីនា', 'មេសា', 'ឧសភា', 'មិថុនា', 'កក្កដា', 'សីហា', 'កញ្ញា', 'តុលា', 'វិច្ឆិកា', 'ធ្នូ'];
  const y = currentCalDate.getFullYear();
  const m = currentCalDate.getMonth();
  document.getElementById('calendar-month-year').textContent = `${monthNames[m]} ${y}`;
  
  const daysDiv = document.getElementById('calendar-days');
  daysDiv.innerHTML = '';
  
  const firstDay = new Date(y, m, 1).getDay();
  const daysInMonth = new Date(y, m + 1, 0).getDate();
  const today = new Date();
  
  for (let i = 0; i < firstDay; i++) {
    daysDiv.innerHTML += `<div class="cal-day empty"></div>`;
  }
  for (let d = 1; d <= daysInMonth; d++) {
    const isToday = (d === today.getDate() && m === today.getMonth() && y === today.getFullYear());
    daysDiv.innerHTML += `<div class="cal-day ${isToday ? 'today' : ''}">${d}</div>`;
  }
}
function changeMonth(dir) {
  playClick();
  currentCalDate.setMonth(currentCalDate.getMonth() + dir);
  renderCalendar();
}

// ===== STOPWATCH =====
S.stopwatchInterval = null;
S.stopwatchMs = 0;
function formatStopwatch(ms) {
  const date = new Date(ms);
  const m = date.getUTCMinutes().toString().padStart(2, '0');
  const s = date.getUTCSeconds().toString().padStart(2, '0');
  const mili = Math.floor(date.getUTCMilliseconds() / 10).toString().padStart(2, '0');
  return `${m}:${s}:${mili}`;
}
function toggleStopwatch() {
  playClick();
  const btn = document.getElementById('stopwatch-start-btn');
  if (S.stopwatchInterval) {
    clearInterval(S.stopwatchInterval);
    S.stopwatchInterval = null;
    btn.textContent = 'បន្ត';
  } else {
    btn.textContent = 'ផ្អាក';
    const startTime = Date.now() - S.stopwatchMs;
    S.stopwatchInterval = setInterval(() => {
      S.stopwatchMs = Date.now() - startTime;
      document.getElementById('stopwatch-display').textContent = formatStopwatch(S.stopwatchMs);
    }, 10);
  }
}
function resetStopwatch() {
  playClick();
  if (S.stopwatchInterval) {
    clearInterval(S.stopwatchInterval);
    S.stopwatchInterval = null;
  }
  S.stopwatchMs = 0;
  document.getElementById('stopwatch-start-btn').textContent = 'ចាប់ផ្តើម';
  document.getElementById('stopwatch-display').textContent = '00:00:00';
}

// ===== UTILITIES =====
function shuffleArr(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// ===== LIST MANAGER (Group Maker & Randomize) =====
function getLists() {
  const lists = localStorage.getItem('studentLists');
  return lists ? JSON.parse(lists) : { "បញ្ជីទី១": "សុខ\\nសៅ\\nម៉ៅ\\nចាន់\\nដារ៉ា\\nពិសិដ្ឋ" };
}
function saveLists(lists) {
  localStorage.setItem('studentLists', JSON.stringify(lists));
}
function updateListDropdowns() {
  const lists = getLists();
  const html = `<option value="">-- ជ្រើសរើស --</option>` + 
    Object.keys(lists).map(k => `<option value="${k}">${k}</option>`).join('');
  const gm = document.getElementById('list-selector-groupmaker');
  const rm = document.getElementById('list-selector-randomize');
  if(gm) gm.innerHTML = html;
  if(rm) rm.innerHTML = html;
}
function loadList(type) {
  const sel = document.getElementById(`list-selector-${type}`);
  const val = sel.value;
  if(val) {
    const lists = getLists();
    document.getElementById(`${type}-names`).value = lists[val] || '';
  }
}
function saveList(type) {
  let name = document.getElementById(`list-name-${type}`).value.trim();
  if(!name) {
    name = "បញ្ជីថ្មី " + Math.floor(Math.random() * 100);
  }
  const content = document.getElementById(`${type}-names`).value;
  const lists = getLists();
  lists[name] = content;
  saveLists(lists);
  updateListDropdowns();
  
  const gm = document.getElementById('list-selector-groupmaker');
  const rm = document.getElementById('list-selector-randomize');
  if(gm) gm.value = name;
  if(rm) rm.value = name;
  
  document.getElementById(`list-name-${type}`).value = '';
}

