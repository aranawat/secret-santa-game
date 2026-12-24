let allTasks = [...namingChallenges, ...groupSwapTasks];
let usedTaskIndices = new Set();
let usedPowerUpIndices = new Set();

let round = 1;
let maxRounds = 10;
let timeLeft = 30;
let timerId = null;
let currentPhase = "pass";

let beatEnabled = true;
let beatInterval = null;
let beatStep = 0;

const roundBadge = document.getElementById("roundBadge");
const addRoundBtn = document.getElementById("addRoundBtn");
const phasePill = document.getElementById("phasePill");
const timerDisplay = document.getElementById("timerDisplay");
const startBtn = document.getElementById("startBtn");
const resetBtn = document.getElementById("resetBtn");
const challengeTimerBtn = document.getElementById("challengeTimerBtn");
const finalCheckBtn = document.getElementById("finalCheckBtn");
const nextBtn = document.getElementById("nextBtn");

const taskTypeLabel = document.getElementById("taskTypeLabel");
const promptDisplay = document.getElementById("promptDisplay");
const subRuleDisplay = document.getElementById("subRuleDisplay");
const powerupBtn = document.getElementById("powerupBtn");
const powerupBox = document.getElementById("powerupBox");
const powerupTitle = document.getElementById("powerupTitle");
const powerupDesc = document.getElementById("powerupDesc");
const newMiniGameBtn = document.getElementById("newMiniGameBtn");
const newGroupTaskBtn = document.getElementById("newGroupTaskBtn");
const beatStatus = document.getElementById("beatStatus");
const muteBeatBtn = document.getElementById("muteBeatBtn");
const promptEditor = document.getElementById("promptEditor");

promptEditor.value = allTasks.map((t) => `${t.text} | ${t.rule}`).join("\n");

startBtn.addEventListener("click", () => toggleTimer("pass"));
challengeTimerBtn.addEventListener("click", startChallengeCountdown);
resetBtn.addEventListener("click", resetTimer);
nextBtn.addEventListener("click", nextRound);
addRoundBtn.addEventListener("click", addExtraRound);
finalCheckBtn.addEventListener("click", showOriginalGiftCheck);
powerupBtn.addEventListener("click", drawPowerUp);
newMiniGameBtn.addEventListener("click", () => pickSpecificTask(namingChallenges));
newGroupTaskBtn.addEventListener("click", () => pickSpecificTask(groupSwapTasks));

muteBeatBtn.addEventListener("click", () => {
  beatEnabled = !beatEnabled;
  muteBeatBtn.textContent = beatEnabled ? "🔊 Beat ON" : "🔇 Beat OFF";
  beatStatus.textContent = beatEnabled ? "🎶 Party Beat: Ready (Ad-Free)" : "🔇 Party Beat: Muted";
  if (!beatEnabled) {
    stopBeat();
  } else if (timerId && currentPhase === "pass") {
    startBeat();
  }
});

promptEditor.addEventListener("change", () => {
  const lines = promptEditor.value.split("\n").map((l) => l.trim()).filter(Boolean);
  allTasks = lines.map((line) => {
    const parts = line.split("|");
    return {
      type: "🎲 Custom Task",
      text: parts[0].trim(),
      rule: parts[1] ? parts[1].trim() : "Winner draws a Power-Up or trades gifts 1-for-1!"
    };
  });
  usedTaskIndices.clear();
});

function startBeat() {
  if (!beatEnabled) return;
  stopBeat();
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return;
  const ctx = new AudioCtx();
  const notes = [261.63, 329.63, 392.0, 523.25, 392.0, 329.63, 293.66, 392.0];
  beatStep = 0;

  beatInterval = setInterval(() => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = beatStep % 2 === 0 ? "triangle" : "sine";
    osc.frequency.setValueAtTime(notes[beatStep % notes.length], ctx.currentTime);
    gain.gain.setValueAtTime(0.22, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.22);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.23);
    beatStep++;
  }, 250);
}

function stopBeat() {
  if (beatInterval) {
    clearInterval(beatInterval);
    beatInterval = null;
  }
}

function playBuzzer() {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return;
  const ctx = new AudioCtx();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "sawtooth";
  osc.frequency.setValueAtTime(240, ctx.currentTime);
  osc.frequency.exponentialRampToValueAtTime(110, ctx.currentTime + 0.65);
  gain.gain.setValueAtTime(0.45, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.65);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + 0.65);
}

function setPhaseUI(phase) {
  currentPhase = phase;
  if (phase === "pass") {
    phasePill.textContent = "Phase 1: Simultaneous Pass";
    phasePill.className = "phase-pill phase-pass";
  } else {
    phasePill.textContent = "Phase 2: 30s Mini-Game / Task";
    phasePill.className = "phase-pill phase-game";
  }
}

function finishTimerCycle() {
  clearInterval(timerId);
  timerId = null;
  startBtn.textContent = "▶ Start 30s Pass";
  stopBeat();
  playBuzzer();
  if (currentPhase === "pass") {
    revealNextTask();
  }
}

function toggleTimer(mode) {
  if (timerId) {
    clearInterval(timerId);
    timerId = null;
    startBtn.textContent = "▶ Resume";
    stopBeat();
    return;
  }
  setPhaseUI(mode);
  if (timeLeft <= 0) timeLeft = 30;
  startBtn.textContent = "⏸ Pause";
  if (mode === "pass") startBeat();

  timerId = setInterval(() => {
    timeLeft = timeLeft - 1;
    updateTimerUI();
    if (timeLeft === 0) {
      finishTimerCycle();
    }
  }, 1000);
}

function startChallengeCountdown() {
  clearInterval(timerId);
  timerId = null;
  stopBeat();
  timeLeft = 30;
  updateTimerUI();
  setPhaseUI("challenge");
  startBtn.textContent = "⏸ Pause";

  timerId = setInterval(() => {
    timeLeft = timeLeft - 1;
    updateTimerUI();
    if (timeLeft === 0) {
      finishTimerCycle();
    }
  }, 1000);
}

function resetTimer() {
  clearInterval(timerId);
  timerId = null;
  stopBeat();
  timeLeft = 30;
  startBtn.textContent = "▶ Start 30s Pass";
  setPhaseUI("pass");
  updateTimerUI();
}

function updateTimerUI() {
  timerDisplay.textContent = timeLeft;
  timerDisplay.className = "timer";
  if (timeLeft <= 5 && timeLeft > 0) timerDisplay.classList.add("warning");
  if (timeLeft === 0) timerDisplay.classList.add("done");
}

function revealNextTask() {
  powerupBox.style.display = "none";
  if (round === maxRounds) {
    showOriginalGiftCheck();
    return;
  }
  if (allTasks.length === 0) return;
  if (usedTaskIndices.size >= allTasks.length) usedTaskIndices.clear();

  let idx;
  do {
    idx = Math.floor(Math.random() * allTasks.length);
  } while (usedTaskIndices.has(idx) && usedTaskIndices.size < allTasks.length);
  usedTaskIndices.add(idx);

  const task = allTasks[idx];
  taskTypeLabel.textContent = task.type;
  promptDisplay.textContent = task.text;
  subRuleDisplay.textContent = task.rule;
}

function pickSpecificTask(pool) {
  powerupBox.style.display = "none";
  const task = pool[Math.floor(Math.random() * pool.length)];
  taskTypeLabel.textContent = task.type;
  promptDisplay.textContent = task.text;
  subRuleDisplay.textContent = task.rule;
}

function drawPowerUp() {
  if (usedPowerUpIndices.size >= powerUps.length) usedPowerUpIndices.clear();
  let idx;
  do {
    idx = Math.floor(Math.random() * powerUps.length);
  } while (usedPowerUpIndices.has(idx) && usedPowerUpIndices.size < powerUps.length);
  usedPowerUpIndices.add(idx);

  const card = powerUps[idx];
  powerupTitle.textContent = card.title;
  powerupDesc.textContent = card.desc;
  powerupBox.style.display = "block";
}

function showOriginalGiftCheck() {
  powerupBox.style.display = "none";
  taskTypeLabel.textContent = "🔍 End-of-Game Verification";
  promptDisplay.textContent = "ORIGINAL GIFT CHECK: Everyone check your gift! Anyone holding the gift they originally brought must stand up and swap 1-for-1!";
  subRuleDisplay.textContent = "If 2+ people still have their original gifts, they trade with each other. If only 1 person does, they trade 1-for-1 with any player!";
}

function updateRoundBadge() {
  roundBadge.textContent = `Round ${round} of ${maxRounds}`;
  if (maxRounds > 10) {
    roundBadge.classList.add("overtime");
  } else {
    roundBadge.classList.remove("overtime");
  }
}

function addExtraRound() {
  maxRounds++;
  updateRoundBadge();
}

function nextRound() {
  powerupBox.style.display = "none";
  if (round < maxRounds) {
    round++;
    updateRoundBadge();
    resetTimer();
    taskTypeLabel.textContent = "Phase 1: Simultaneous Pass";
    promptDisplay.textContent = "Everyone passes their gift + the Hot Seat Token left until the 30s buzzer!";
    subRuleDisplay.textContent = round === maxRounds
      ? "Final Round! When the buzzer goes off, we'll run the Original Gift Check."
      : "When the buzzer hits 0, whoever holds the Hot Seat Token plays the challenge (or everyone does a group swap).";
  } else {
    maxRounds++;
    round++;
    updateRoundBadge();
    resetTimer();
    taskTypeLabel.textContent = "🔥 Overtime Round!";
    promptDisplay.textContent = "Bonus Round! Everyone passes their gift + the Hot Seat Token until the buzzer!";
    subRuleDisplay.textContent = "Tap 'Original Gift Check' anytime you're ready to wrap up the game.";
  }
}
