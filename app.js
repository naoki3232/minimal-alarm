const clockEl = document.getElementById('clock');
const alarmTimeInput = document.getElementById('alarmTime');
const setBtn = document.getElementById('setBtn');
const alarmList = document.getElementById('alarmList');
const modal = document.getElementById('modal');
const modalTime = document.getElementById('modalTime');
const stopBtn = document.getElementById('stopBtn');

let alarms = [];
let ringingAlarm = null;

// Use Web Audio API to generate beep instead of external audio file
const AudioContext = window.AudioContext || window.webkitAudioContext;
let audioCtx = null;
let beepInterval = null;

function startBeep() {
  audioCtx = new AudioContext();
  beepInterval = setInterval(() => {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.frequency.value = 880;
    osc.type = 'sine';
    gain.gain.setValueAtTime(0.5, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.4);
    osc.start(audioCtx.currentTime);
    osc.stop(audioCtx.currentTime + 0.4);
  }, 600);
}

function stopBeep() {
  clearInterval(beepInterval);
  if (audioCtx) {
    audioCtx.close();
    audioCtx = null;
  }
}

function updateClock() {
  const now = new Date();
  const h = String(now.getHours()).padStart(2, '0');
  const m = String(now.getMinutes()).padStart(2, '0');
  const s = String(now.getSeconds()).padStart(2, '0');
  clockEl.textContent = `${h}:${m}:${s}`;

  const hm = `${h}:${m}`;
  if (s === '00') {
    const match = alarms.find(a => a.time === hm && !a.fired);
    if (match) {
      match.fired = true;
      triggerAlarm(match);
    }
  }
}

function triggerAlarm(alarm) {
  ringingAlarm = alarm;
  modalTime.textContent = alarm.time;
  modal.classList.remove('hidden');
  startBeep();
}

function renderAlarms() {
  alarmList.innerHTML = '';
  alarms.forEach((alarm, i) => {
    const item = document.createElement('div');
    item.className = 'alarm-item';
    item.innerHTML = `
      <span class="time">${alarm.time}</span>
      <button class="delete" data-index="${i}">✕</button>
    `;
    alarmList.appendChild(item);
  });
}

setBtn.addEventListener('click', () => {
  const time = alarmTimeInput.value;
  if (!time) return;
  if (alarms.some(a => a.time === time)) return;
  alarms.push({ time, fired: false });
  alarms.sort((a, b) => a.time.localeCompare(b.time));
  renderAlarms();
  alarmTimeInput.value = '';
});

alarmList.addEventListener('click', (e) => {
  if (e.target.classList.contains('delete')) {
    const i = Number(e.target.dataset.index);
    alarms.splice(i, 1);
    renderAlarms();
  }
});

stopBtn.addEventListener('click', () => {
  stopBeep();
  modal.classList.add('hidden');
  ringingAlarm = null;
});

setInterval(updateClock, 1000);
updateClock();
