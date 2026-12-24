<<<<<<< HEAD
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
=======
let currentVideoId = "I0b88L53Gbg";
let currentPlaylistId = null;

const jukeboxTracks = [
  { title: "Bom Diggy Diggy", time: 21 },
  { title: "Abhi Toh Party Shuru Hui Hai", time: 245 },
  { title: "Teri Baaton Mein Aisa Uljha Jiya", time: 398 },
  { title: "Chammak Challo", time: 606 },
  { title: "Dilbar", time: 808 },
  { title: "Mere Mehboob", time: 982 },
  { title: "Gali Gali", time: 1126 },
  { title: "Chittiyan Kalaiyaan", time: 1371 },
  { title: "Payal", time: 1603 },
  { title: "Millionaire", time: 1778 },
  { title: "Aaye Haaye", time: 1945 },
  { title: "Pink Lips", time: 2120 },
  { title: "Baby Doll", time: 2328 },
  { title: "Nasha", time: 2602 },
  { title: "Laal Pari", time: 2783 },
  { title: "Dil Kaa Jo Haal Hai", time: 2950 },
  { title: "Munni Badnaam", time: 3200 },
  { title: "Fevicol Se", time: 3494 },
  { title: "Afghan Jalebi (Ya Baba)", time: 3740 },
  { title: "Mauja Hi Mauja", time: 3985 }
];

const defaultPrompts = [
  "Never have I ever re-gifted a present I received.",
  "Never have I ever fallen asleep during a movie in a theater.",
  "Never have I ever traveled to another country.",
  "Never have I ever eaten breakfast food for dinner.",
  "Never have I ever stayed up past 3:00 AM binge-watching a show.",
  "Never have I ever forgotten someone's name right after being introduced.",
  "Never have I ever sung karaoke in front of a crowd.",
  "Never have I ever locked myself out of my house or car.",
  "Never have I ever bought a gift for someone and kept it for myself.",
  "Never have I ever gone camping in a tent.",
  "Stand up if you are wearing red or green today.",
  "Stand up if you drank coffee or tea this morning.",
  "Stand up if your birthday is in the first half of the year (Jan–June).",
  "Stand up if you have a pet at home.",
  "Stand up if you wrapped your Secret Santa gift today.",
  "Stand up if you prefer sweet snacks over salty snacks.",
  "Stand up if you have lived in more than two cities.",
  "Stand up if you are the oldest child in your family.",
  "Stand up if you used an emoji in a text message today.",
  "Stand up if you are holding the gift you originally brought!"
];

let player = null;
let playerReady = false;
let usedTracks = new Set();
let prompts = [...defaultPrompts];
let usedPrompts = new Set();
let round = 1;
const maxRounds = 10;
let timeLeft = 30;
let timerId = null;

const timerDisplay = document.getElementById("timerDisplay");
const startBtn = document.getElementById("startBtn");
const resetBtn = document.getElementById("resetBtn");
const nextBtn = document.getElementById("nextBtn");
const shuffleBtn = document.getElementById("shuffleBtn");
const skipBtn = document.getElementById("skipBtn");
const promptDisplay = document.getElementById("promptDisplay");
const roundBadge = document.getElementById("roundBadge");
const promptEditor = document.getElementById("promptEditor");
const trackName = document.getElementById("trackName");
const statusMsg = document.getElementById("statusMsg");
const ytUrlInput = document.getElementById("ytUrlInput");
const loadUrlBtn = document.getElementById("loadUrlBtn");

promptEditor.value = prompts.join("\n");
showRandomPrompt();

// Load YouTube IFrame API dynamically so the path is never broken
const tag = document.createElement("script");
tag.src = "https://www.youtube.com" + "/iframe_api";
document.head.appendChild(tag);

if (window.location.protocol === "file:") {
  statusMsg.textContent = "⚠️ You opened via file:// — YouTube requires http://localhost or Netlify Drop to play.";
}

startBtn.addEventListener("click", toggleTimer);
resetBtn.addEventListener("click", resetTimer);
nextBtn.addEventListener("click", nextRound);
shuffleBtn.addEventListener("click", showRandomPrompt);
skipBtn.addEventListener("click", jumpToRandomSong);
promptEditor.addEventListener("change", updatePrompts);
loadUrlBtn.addEventListener("click", handleCustomUrl);

window.onYouTubeIframeAPIReady = function () {
  player = new YT.Player("player", {
    videoId: currentVideoId,
    playerVars: {
      playsinline: 1,
      rel: 0,
      modestbranding: 1
    },
    events: {
      onReady: () => {
        playerReady = true;
        cueRandomSong(false);
      },
      onError: (e) => {
        statusMsg.textContent = `YouTube Error (${e.data}): Video owner blocked embedding. Paste a DJ/mashup YouTube link above and tap Load!`;
      }
    }
  });
};

function handleCustomUrl() {
  const url = ytUrlInput.value.trim();
  if (!url || !playerReady) return;
  statusMsg.textContent = "";

  const listMatch = url.match(/[?&]list=([^&]+)/);
  const vidMatch = url.match(/(?:v=|youtu\.be\/|embed\/)([^&?/]+)/);

  if (listMatch && !listMatch[1].startsWith("RD")) {
    currentPlaylistId = listMatch[1];
    currentVideoId = null;
    player.cuePlaylist({ list: currentPlaylistId, listType: "playlist" });
    trackName.textContent = "🎵 Custom YouTube Playlist Loaded";
  } else if (vidMatch) {
    currentVideoId = vidMatch[1];
    currentPlaylistId = null;
    player.cueVideoById({ videoId: currentVideoId, startSeconds: 15 });
    trackName.textContent = "🎵 Custom YouTube Mix Loaded";
  } else {
    statusMsg.textContent = "Invalid YouTube link. Paste a standard youtube.com/watch?v=... or playlist link.";
  }
}

function cueRandomSong(autoPlay) {
  if (!playerReady || !player) return;

  if (currentPlaylistId) {
    player.nextVideo();
    if (!autoPlay) player.pauseVideo();
    trackName.textContent = "🎵 Playlist: Next Track";
    return;
  }

  if (currentVideoId === "I0b88L53Gbg") {
    if (usedTracks.size >= jukeboxTracks.length) usedTracks.clear();
    let idx;
    do {
      idx = Math.floor(Math.random() * jukeboxTracks.length);
    } while (usedTracks.has(idx) && usedTracks.size < jukeboxTracks.length);
    usedTracks.add(idx);

    const track = jukeboxTracks[idx];
    trackName.textContent = `🎵 Track: ${track.title}`;
    if (autoPlay) {
      player.loadVideoById({ videoId: currentVideoId, startSeconds: track.time });
    } else {
      player.cueVideoById({ videoId: currentVideoId, startSeconds: track.time });
    }
  } else {
    const randomStart = Math.floor(Math.random() * 1200) + 15;
    trackName.textContent = `🎵 Jumping to ${Math.floor(randomStart / 60)}:${String(randomStart % 60).padStart(2, "0")}`;
    if (autoPlay) {
      player.loadVideoById({ videoId: currentVideoId, startSeconds: randomStart });
    } else {
      player.cueVideoById({ videoId: currentVideoId, startSeconds: randomStart });
    }
  }
}

function jumpToRandomSong() {
  const isPlaying = timerId !== null;
  cueRandomSong(isPlaying);
}

function playBuzzer() {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return;
  const ctx = new AudioCtx();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "sawtooth";
  osc.frequency.setValueAtTime(220, ctx.currentTime);
  osc.frequency.exponentialRampToValueAtTime(110, ctx.currentTime + 0.6);
  gain.gain.setValueAtTime(0.4, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.6);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + 0.6);
}

function handleRoundEnd() {
  clearInterval(timerId);
  timerId = null;
  startBtn.textContent = "Start Timer & Music";
  if (playerReady && player) player.pauseVideo();
  playBuzzer();
}

function toggleTimer() {
  if (timerId) {
    clearInterval(timerId);
    timerId = null;
    startBtn.textContent = "Resume";
    if (playerReady && player) player.pauseVideo();
    return;
  }
  if (timeLeft <= 0) timeLeft = 30;
  startBtn.textContent = "Pause";
  if (playerReady && player) player.playVideo();

  timerId = setInterval(() => {
    timeLeft = timeLeft - 1;
    updateTimerUI();
    if (timeLeft === 0) {
      handleRoundEnd();
    }
  }, 1000);
}

function resetTimer() {
  clearInterval(timerId);
  timerId = null;
  timeLeft = 30;
  startBtn.textContent = "Start Timer & Music";
  if (playerReady && player) player.pauseVideo();
  updateTimerUI();
}

function updateTimerUI() {
  timerDisplay.textContent = timeLeft;
  timerDisplay.className = "timer";
  if (timeLeft <= 5 && timeLeft > 0) timerDisplay.classList.add("warning");
  if (timeLeft === 0) timerDisplay.classList.add("done");
}

function showRandomPrompt() {
  if (prompts.length === 0) {
    promptDisplay.textContent = "Add at least one prompt below!";
    return;
  }
  if (usedPrompts.size >= prompts.length) usedPrompts.clear();
  let idx;
  do {
    idx = Math.floor(Math.random() * prompts.length);
  } while (usedPrompts.has(idx) && usedPrompts.size < prompts.length);
  usedPrompts.add(idx);
  promptDisplay.textContent = prompts[idx];
}

function nextRound() {
  if (round < maxRounds) {
    round++;
    roundBadge.textContent = `Round ${round} of ${maxRounds}`;
    resetTimer();
    cueRandomSong(false);
    if (round === maxRounds) {
      promptDisplay.textContent = "FINAL ROUND: Stand up if you are holding the gift you originally brought and swap with someone else!";
    } else {
      showRandomPrompt();
    }
  } else {
    round = 1;
    usedPrompts.clear();
    roundBadge.textContent = `Round 1 of ${maxRounds}`;
    resetTimer();
    cueRandomSong(false);
    showRandomPrompt();
  }
}

function updatePrompts() {
  prompts = promptEditor.value.split("\n").map((p) => p.trim()).filter(Boolean);
  usedPrompts.clear();
}
>>>>>>> 356c3b92c94089b4e03428eaf80d4ef5757e410f
