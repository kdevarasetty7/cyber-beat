const TRACKS = ['KICK', 'SNARE', 'HI-HAT', 'BASS'];
const STEPS = 16;
let grid = Array.from({ length: 4 }, () => Array(STEPS).fill(0));
let presets = {};
let isPlaying = false;
let currentStep = 0;
let bpm = 115;
let timerId = null;

const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

function triggerSound(row) {
  if (audioCtx.state === 'suspended') audioCtx.resume();
  const now = audioCtx.currentTime;

  if (row === 0) {
    // Kick
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.frequency.setValueAtTime(150, now);
    osc.frequency.exponentialRampToValueAtTime(35, now + 0.18);
    gain.gain.setValueAtTime(0.8, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.2);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.2);
  } else if (row === 1) {
    // Snare
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(70, now + 0.12);
    gain.gain.setValueAtTime(0.4, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.15);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.15);
  } else if (row === 2) {
    // Hi-Hat
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(800, now);
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.005, now + 0.05);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.05);
  } else if (row === 3) {
    // Synth Bass
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(65.41, now);
    gain.gain.setValueAtTime(0.25, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.22);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.22);
  }
}

function buildSequencer() {
  const board = document.getElementById('sequencer');
  board.innerHTML = '';

  TRACKS.forEach((name, r) => {
    const rowEl = document.createElement('div');
    rowEl.className = 'row';

    const label = document.createElement('div');
    label.className = 'track-label';
    label.textContent = name;
    rowEl.appendChild(label);

    for (let c = 0; c < STEPS; c++) {
      const pad = document.createElement('div');
      pad.className = `pad ${grid[r][c] ? 'active' : ''}`;
      pad.dataset.row = r;
      pad.dataset.col = c;
      pad.addEventListener('click', () => {
        grid[r][c] = grid[r][c] ? 0 : 1;
        pad.classList.toggle('active');
        if (grid[r][c]) triggerSound(r);
      });
      rowEl.appendChild(pad);
    }
    board.appendChild(rowEl);
  });
}

function stepLoop() {
  document.querySelectorAll('.pad.current').forEach(p => p.classList.remove('current'));

  for (let r = 0; r < 4; r++) {
    const pad = document.querySelector(`.pad[data-row="${r}"][data-col="${currentStep}"]`);
    if (pad) pad.classList.add('current');
    if (grid[r][currentStep]) triggerSound(r);
  }

  currentStep = (currentStep + 1) % STEPS;
}

function togglePlay() {
  const btn = document.getElementById('play-btn');
  if (isPlaying) {
    clearInterval(timerId);
    isPlaying = false;
    btn.textContent = '▶ PLAY';
    btn.classList.remove('playing');
    document.querySelectorAll('.pad.current').forEach(p => p.classList.remove('current'));
  } else {
    isPlaying = true;
    currentStep = 0;
    btn.textContent = '■ STOP';
    btn.classList.add('playing');
    const stepMs = (60 / bpm / 4) * 1000;
    stepLoop();
    timerId = setInterval(stepLoop, stepMs);
  }
}

function loadPreset(name) {
  if (!presets[name]) return;
  bpm = presets[name].bpm;
  document.getElementById('bpm-slider').value = bpm;
  document.getElementById('bpm-val').textContent = bpm;
  grid = presets[name].grid.map(row => [...row]);
  buildSequencer();
  if (isPlaying) {
    togglePlay();
    togglePlay();
  }
}

async function init() {
  try {
    const res = await fetch('./presets.json');
    presets = await res.json();
    loadPreset('synthwave');
  } catch {
    buildSequencer();
  }
}

document.getElementById('play-btn').addEventListener('click', togglePlay);
document.getElementById('clear-btn').addEventListener('click', () => {
  grid = Array.from({ length: 4 }, () => Array(STEPS).fill(0));
  buildSequencer();
});
document.getElementById('preset-select').addEventListener('change', e => loadPreset(e.target.value));
document.getElementById('bpm-slider').addEventListener('input', e => {
  bpm = parseInt(e.target.value);
  document.getElementById('bpm-val').textContent = bpm;
  if (isPlaying) {
    togglePlay();
    togglePlay();
  }
});

init();
