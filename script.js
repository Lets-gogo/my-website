
const characters = Array.from({ length: 16 }, (_, i) => ({
  id: i + 1,
  name: `동료 ${String(i + 1).padStart(2, "0")}`,
  image: `assets/characters/${String(i + 1).padStart(2, "0")}.webp`
}));

const STORAGE_KEY = "letsgo_worldcup_v1";

const screens = {
  home: document.getElementById("home"),
  game: document.getElementById("game"),
  result: document.getElementById("result")
};

let currentRound = [];
let winners = [];
let matchIndex = 0;
let totalMatches = 0;
let completedMatches = 0;

function showScreen(name) {
  Object.values(screens).forEach(screen =>
    screen.classList.add("hidden")
  );
  screens[name].classList.remove("hidden");
}

function shuffle(items) {
  const result = [...items];

  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }

  return result;
}

function startWorldCup() {
  const previous = localStorage.getItem(STORAGE_KEY);

  if (previous) {
    const confirmed = confirm(
      "이 브라우저에서는 이미 월드컵을 완료했어요. 다시 참여할까요? (기존 결과는 유지되지 않습니다.)"
    );

    if (!confirmed) return;
  }

  currentRound = shuffle(characters);
  winners = [];
  matchIndex = 0;
  completedMatches = 0;
  totalMatches = 15;

  showScreen("game");
  renderMatch();
}

function getRoundName() {
  if (currentRound.length === 16) return "16강";
  if (currentRound.length === 8) return "8강";
  if (currentRound.length === 4) return "4강";
  return "결승";
}

function renderMatch() {
  const left = currentRound[matchIndex * 2];
  const right = currentRound[matchIndex * 2 + 1];

  document.getElementById("roundName").textContent = getRoundName();
  document.getElementById("matchNumber").textContent =
    `${matchIndex + 1} / ${currentRound.length / 2}`;

  document.getElementById("leftImage").src = left.image;
  document.getElementById("leftImage").alt = left.name;
  document.getElementById("leftName").textContent = left.name;

  document.getElementById("rightImage").src = right.image;
  document.getElementById("rightImage").alt = right.name;
  document.getElementById("rightName").textContent = right.name;

  const progress = completedMatches / totalMatches * 100;
  document.getElementById("progressBar").style.width =
    `${progress}%`;

  document.getElementById("leftChoice").onclick = () =>
    selectWinner(left);

  document.getElementById("rightChoice").onclick = () =>
    selectWinner(right);
}

function selectWinner(character) {
  winners.push(character);
  completedMatches++;
  matchIndex++;

  if (matchIndex < currentRound.length / 2) {
    renderMatch();
    return;
  }

  if (winners.length === 1) {
    finishWorldCup(winners[0]);
    return;
  }

  currentRound = winners;
  winners = [];
  matchIndex = 0;

  renderMatch();
}

function finishWorldCup(winner) {
  const record = {
    winnerId: winner.id,
    completedAt: new Date().toISOString()
  };

  localStorage.setItem(STORAGE_KEY, JSON.stringify(record));

  document.getElementById("winnerImage").src = winner.image;
  document.getElementById("winnerImage").alt = winner.name;
  document.getElementById("winnerName").textContent = winner.name;

  showScreen("result");
}

document.getElementById("startBtn").addEventListener(
  "click", startWorldCup
);

document.getElementById("restartBtn").addEventListener(
  "click", () => showScreen("home")
);

const previousEntry = localStorage.getItem(STORAGE_KEY);

if (previousEntry) {
  document.getElementById("previousEntry").textContent =
    "이 브라우저에는 이전 월드컵 완료 기록이 있습니다.";
}
