
/* =====================================
   레츠고! 레전드! 최애 동료 월드컵
===================================== */

// 캐릭터 데이터
const characters = Array.from({ length: 16 }, (_, i) => ({
  id: i + 1,
  name: `동료 ${String(i + 1).padStart(2, "0")}`,
  image: `assets/characters/${String(i + 1).padStart(2, "0")}.webp`
}));

// 저장 키
const STORAGE_KEY = "letsgo_worldcup_v1";

// 시연용 참여자 수
// 실제 참여 데이터가 아니며 고정된 숫자입니다.
const DEMO_COUNT = 1258;

// 보상 목표
const REWARD_TARGETS = [500, 1000, 2000, 3000];

// 화면
const screens = {
  home: document.getElementById("home"),
  game: document.getElementById("game"),
  result: document.getElementById("result")
};

// 월드컵 상태
let currentRound = [];
let winners = [];
let matchIndex = 0;
let completedMatches = 0;
const totalMatches = 15;

// 라운드별 탈락자
let eliminated = {
  16: [],
  8: [],
  4: [],
  2: []
};


/* =====================================
   화면 전환
===================================== */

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


/* =====================================
   캐릭터 섞기
===================================== */

function shuffle(items) {

  const result = [...items];

  for (let i = result.length - 1; i > 0; i--) {

    const j = Math.floor(Math.random() * (i + 1));

    [result[i], result[j]] =
      [result[j], result[i]];

  }

  return result;

}


/* =====================================
   메인 화면 참여자 및 보상 게이지
===================================== */

function renderParticipantCount() {

  const count = DEMO_COUNT;

  document.getElementById("participantCount")
    .textContent = count.toLocaleString("ko-KR");

  REWARD_TARGETS.forEach(target => {

    const percentage = Math.min(
      count / target * 100,
      100
    );

    document.getElementById(
      `rewardBar${target}`
    ).style.width = `${percentage}%`;

    document.getElementById(
      `rewardPercent${target}`
    ).textContent = `${percentage.toFixed(1)}%`;

    const remaining = Math.max(target - count, 0);

    const status = document.getElementById(
      `rewardStatus${target}`
    );

    if (remaining === 0) {

      status.textContent = "🎉 달성 완료!";

      status.classList.add("achieved");

    } else {

      status.textContent =
        `${remaining.toLocaleString("ko-KR")}명 남았습니다.`;

      status.classList.remove("achieved");

    }

  });

  const nextTarget = REWARD_TARGETS.find(
    target => count < target
  );

  const message = document.getElementById("rewardMessage");

  if (nextTarget) {

    const remaining = nextTarget - count;

    message.textContent =
      `🎁 다음 목표 ${nextTarget.toLocaleString("ko-KR")}명까지 ${remaining.toLocaleString("ko-KR")}명 남았습니다!`;

  } else {

    message.textContent =
      "🎉 모든 보상 목표를 달성했습니다!";

  }

}


/* =====================================
   월드컵 시작
===================================== */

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


/* =====================================
   라운드 이름
===================================== */

function getRoundName() {

  if (currentRound.length === 16) return "16강";

  if (currentRound.length === 8) return "8강";

  if (currentRound.length === 4) return "4강";

  return "결승";

}


/* =====================================
   대결 화면
===================================== */

function renderMatch() {

  const left = currentRound[matchIndex * 2];

  const right = currentRound[matchIndex * 2 + 1];

  document.getElementById("roundName").textContent =
    getRoundName();

  document.getElementById("matchNumber").textContent =
    `${matchIndex + 1} / ${currentRound.length / 2}`;

  // 왼쪽 캐릭터
  const leftImage = document.getElementById("leftImage");

  leftImage.src = left.image;

  leftImage.alt = left.name;

  leftImage.onerror = function() {

    this.onerror = null;

    this.src = createFallbackImage(left.id);

  };

  document.getElementById("leftName").textContent =
    left.name;

  // 오른쪽 캐릭터
  const rightImage = document.getElementById("rightImage");

  rightImage.src = right.image;

  rightImage.alt = right.name;

  rightImage.onerror = function() {

    this.onerror = null;

    this.src = createFallbackImage(right.id);

  };

  document.getElementById("rightName").textContent =
    right.name;

  // 진행률
  const progress =
    completedMatches / totalMatches * 100;

  document.getElementById("progressBar").style.width =
    `${progress}%`;

  // 선택 버튼
  document.getElementById("leftChoice").onclick = () =>
    selectWinner(left);

  document.getElementById("rightChoice").onclick = () =>
    selectWinner(right);

}


/* =====================================
   이미지 대체 기능
===================================== */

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

      <rect width="400" height="500"
        rx="30" fill="url(#bg)"/>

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


/* =====================================
   캐릭터 선택
===================================== */

function selectWinner(character) {

  const loser =
    currentRound[matchIndex * 2] === character
      ? currentRound[matchIndex * 2 + 1]
      : currentRound[matchIndex * 2];

  winners.push(character);

  eliminated[currentRound.length].push(loser);

  completedMatches++;

  matchIndex++;

  // 현재 라운드 진행 중
  if (matchIndex < currentRound.length / 2) {

    renderMatch();

    return;

  }

  // 최종 우승자 결정
  if (winners.length === 1) {

    finishWorldCup(winners[0]);

    return;

  }

  // 다음 라운드
  currentRound = winners;

  winners = [];

  matchIndex = 0;

  renderMatch();

}


/* =====================================
   최종 순위 계산
===================================== */

function createRanking(winner) {

  const ranking = [];

  // 1위
  ranking.push({
    character: winner,
    rank: 1
  });

  // 2위
  eliminated[2].forEach(character => {

    ranking.push({
      character,
      rank: 2
    });

  });

  // 3~4위
  eliminated[4].forEach(character => {

    ranking.push({
      character,
      rank: "3~4"
    });

  });

  // 5~8위
  eliminated[8].forEach(character => {

    ranking.push({
      character,
      rank: "5~8"
    });

  });

  // 9~16위
  eliminated[16].forEach(character => {

    ranking.push({
      character,
      rank: "9~16"
    });

  });

  return ranking;

}


/* =====================================
   최종 결과 화면
===================================== */

function finishWorldCup(winner) {

  const ranking = createRanking(winner);

  const record = {
    winnerId: winner.id,

    ranking: ranking.map(item => ({
      id: item.character.id,
      rank: item.rank
    })),

    completedAt: new Date().toISOString()
  };

  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(record)
  );

  // 우승 이미지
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

  // 전체 순위 출력
  renderRanking(ranking);

  // 진행률 100%
  document.getElementById("progressBar").style.width =
    "100%";

  showScreen("result");

}


/* =====================================
   최종 순위표 출력
===================================== */

function renderRanking(ranking) {

  const container =
    document.getElementById("rankingList");

  container.innerHTML = "";

  ranking.forEach(item => {

    const character = item.character;

    const rank = item.rank;

    const row = document.createElement("div");

    row.className = "ranking-item";

    if (rank === 1) {
      row.classList.add("rank-1");
    } else if (rank === 2) {
      row.classList.add("rank-2");
    } else if (rank === "3~4") {
      row.classList.add("rank-3");
    }

    const image = document.createElement("img");

    image.src = character.image;

    image.alt = character.name;

    image.onerror = function() {

      this.onerror = null;

      this.src = createFallbackImage(character.id);

    };

    const rankLabel = document.createElement("strong");

    if (rank === 1) {
      rankLabel.textContent = "🥇 1위";
    } else if (rank === 2) {
      rankLabel.textContent = "🥈 2위";
    } else if (rank === "3~4") {
      rankLabel.textContent = "🥉 3~4위";
    } else if (rank === "5~8") {
      rankLabel.textContent = "5~8위";
    } else {
      rankLabel.textContent = "9~16위";
    }

    const name = document.createElement("span");

    name.textContent = character.name;

    row.append(image, rankLabel, name);

    container.appendChild(row);

  });

}


/* =====================================
   버튼 연결
===================================== */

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


/* =====================================
   이전 참여 기록
===================================== */

const previousEntry =
  localStorage.getItem(STORAGE_KEY);

if (previousEntry) {

  document.getElementById("previousEntry").textContent =
    "이 브라우저에는 이전 월드컵 완료 기록이 있습니다.";

}


/* =====================================
   최초 실행
===================================== */

renderParticipantCount();
