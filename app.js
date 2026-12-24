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
