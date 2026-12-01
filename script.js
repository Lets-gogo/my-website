
const characters = Array.from({ length: 16 }, (_, i) => ({
  id: i + 1,
  name: `동료 ${String(i + 1).padStart(2, "0")}`,
  image: `assets/characters/${String(i + 1).padStart(2, "0")}.webp`
}));

const STORAGE_KEY = "letsgo_worldcup_v1";

// 시연용 표시 수치
// 실제 참여자 통계가 아니며 Supabase와 연결되지 않습니다.
const DEMO_COUNT = 1258;
const GOAL_COUNT = 2000;

const screens = {
  home: document.getElementById("home"),
  game: document.getElementById("game"),
  result: document.getElementById("result")
};

let currentRound = [];
let winners = [];
let matchIndex = 0;
let totalMatches = 15;
let completedMatches = 0;

// 라운드별 탈락자 저장
let eliminated = {
  16: [],
  8: [],
  4: [],
  2: []
};

function showScreen(name) {
  Object.values(screens).forEach(screen => {
    screen.classList.add("hidden");
  });

  screens[name].classList.remove("hidden");

  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });
}

function shuffle(items) {
  const result = [...items];

  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }

  return result;
}

// 메인 화면 참여자 수 연출
function renderParticipantCount() {
  const count = DEMO_COUNT;

  document.getElementById("participantCount")
    .textContent = count.toLocaleString("ko-KR");

  const percentage = Math.min(
    count / GOAL_COUNT * 100,
    100
  );

  document.getElementById("goalProgress")
    .style.width = `${percentage}%`;

  document.getElementById("goalText")
    .textContent =
      `${count.toLocaleString("ko-KR")} / ${GOAL_COUNT.toLocaleString("ko-KR")}명`;
}

// 월드컵 시작
function startWorldCup() {
  const previous = localStorage.getItem(STORAGE_KEY);

  if (previous) {
    const confirmed = confirm(
      "이 브라우저에는 이전 월드컵 완료 기록이 있습니다. 다시 참여할까요?"
    );

    if (!confirmed) return;
  }

  currentRound = shuffle(characters);
  winners = [];
  matchIndex = 0;
  completedMatches = 0;

  eliminated = {
    16: [],
    8: [],
    4: [],
    2: []
  };

  showScreen("game");
  renderMatch();
}

// 라운드 이름
function getRoundName() {
  if (currentRound.length === 16) return "16강";
  if (currentRound.length === 8) return "8강";
  if (currentRound.length === 4) return "4강";

  return "결승";
}

// 대결 화면 표시
function renderMatch() {
  const left = currentRound[matchIndex * 2];
  const right = currentRound[matchIndex * 2 + 1];

  document.getElementById("roundName").textContent =
    getRoundName();

  document.getElementById("matchNumber").textContent =
    `${matchIndex + 1} / ${currentRound.length / 2}`;

  const leftImage = document.getElementById("leftImage");
  const rightImage = document.getElementById("rightImage");

  leftImage.src = left.image;
  leftImage.alt = left.name;
  leftImage.onerror = function() {
    this.onerror = null;
    this.src = createFallbackImage(left.id);
  };

  rightImage.src = right.image;
  rightImage.alt = right.name;
  rightImage.onerror = function() {
    this.onerror = null;
    this.src = createFallbackImage(right.id);
  };

  document.getElementById("leftName").textContent =
    left.name;

  document.getElementById("rightName").textContent =
    right.name;

  const progress =
    completedMatches / totalMatches * 100;

  document.getElementById("progressBar").style.width =
    `${progress}%`;

  document.getElementById("leftChoice").onclick = () =>
    selectWinner(left);

  document.getElementById("rightChoice").onclick = () =>
    selectWinner(right);
}

// 이미지 누락 시 대체 이미지
function createFallbackImage(id) {
  const animals = [
    "🐉", "🦄", "🐿️", "🦊",
    "🐻", "🐰", "🐱", "🐼",
    "🐸", "🦉", "🐺", "🐯",
    "🐧", "🐥", "🦋", "🐲"
  ];

  const emoji = animals[(id - 1) % animals.length];

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg"
      width="400" height="500">
      <defs>
        <linearGradient id="bg" x1="0" y1="0"
          x2="1" y2="1">
          <stop stop-color="#75669b"/>
          <stop offset="1" stop-color="#29233b"/>
        </linearGradient>
      </defs>
      <rect width="400" height="500" rx="30"
        fill="url(#bg)"/>
      <text x="200" y="270"
        text-anchor="middle"
        font-size="155">${emoji}</text>
      <text x="200" y="440"
        text-anchor="middle"
        font-size="30"
        fill="#ffe9a5"
        font-weight="bold">
        COMPANION ${id}
      </text>
    </svg>
  `;

  return "data:image/svg+xml;charset=UTF-8," +
    encodeURIComponent(svg);
}

// 캐릭터 선택
function selectWinner(character) {
  const loser = currentRound[matchIndex * 2] === character
    ? currentRound[matchIndex * 2 + 1]
    : currentRound[matchIndex * 2];

  winners.push(character);
  eliminated[currentRound.length].push(loser);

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

// 순위 계산
function createRanking(winner) {
  return [
    winner,
    ...eliminated[2],
    ...eliminated[4],
    ...eliminated[8],
    ...eliminated[16]
  ];
}

// 최종 결과
function finishWorldCup(winner) {
  const ranking = createRanking(winner);

  const record = {
    winnerId: winner.id,
    ranking: ranking.map(character => character.id),
    completedAt: new Date().toISOString()
  };

  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(record)
  );

  const winnerImage =
    document.getElementById("winnerImage");

  winnerImage.src = winner.image;
  winnerImage.alt = winner.name;

  winnerImage.onerror = function() {
    this.onerror = null;
    this.src = createFallbackImage(winner.id);
  };

  document.getElementById("winnerName").textContent =
    winner.name;

  renderRanking(ranking);

  document.getElementById("progressBar").style.width =
    "100%";

  showScreen("result");
}

// 순위표 표시
function renderRanking(ranking) {
  const container = document.getElementById("rankingList");

  container.innerHTML = "";

  ranking.forEach((character, index) => {
    const rank = index + 1;

    const item = document.createElement("div");
    item.className = "ranking-item";

    if (rank <= 3) {
      item.classList.add(`rank-${rank}`);
    }

    const medal =
      rank === 1 ? "🥇" :
      rank === 2 ? "🥈" :
      rank === 3 ? "🥉" :
      `${rank}위`;

    const image = document.createElement("img");
    image.src = character.image;
    image.alt = character.name;

    image.onerror = function() {
      this.onerror = null;
      this.src = createFallbackImage(character.id);
    };

    const rankLabel = document.createElement("strong");
    rankLabel.textContent = medal;

    const name = document.createElement("span");
    name.textContent = character.name;

    item.append(image, rankLabel, name);
    container.appendChild(item);
  });
}

// 버튼 연결
document.getElementById("startBtn").addEventListener(
  "click",
  startWorldCup
);

document.getElementById("restartBtn").addEventListener(
  "click",
  () => {
    showScreen("home");
  }
);

// 이전 참여 기록
const previousEntry = localStorage.getItem(STORAGE_KEY);

if (previousEntry) {
  document.getElementById("previousEntry").textContent =
    "이 브라우저에는 이전 월드컵 완료 기록이 있습니다.";
}

// 최초 실행
renderParticipantCount();
