/* ===========================
         Game State
      =========================== */
const TOTAL_TIME = 60;

let timer = TOTAL_TIME;
let timerInterval = null;
let target = 0;
let score = 0;
let isPlaying = false;
let isPaused = false;

/* ===========================
         DOM References
      =========================== */
const gridBubbleBox = document.getElementById("grid-bubble-box");
const targetValueEl = document.getElementById("target-value");
const timerValueEl = document.getElementById("timer-value");
const scoreValueEl = document.getElementById("score-value");
const playBtn = document.getElementById("play-btn");
const playBtnText = document.getElementById("play-btn-text");
const playBtnIcon = document.getElementById("play-btn-icon");

/* ===========================
         Measure actual grid to compute exact bubble count
         → Minimum 3 full rows
         → +1 extra row for more bubbles
      =========================== */
function getMaxBubbles() {
  const vw = window.innerWidth;

  
  if (vw <= 320) {
    return 16;
  }
  if (vw <= 425) {
    return 30;
  }

  // Mobile
  if (vw <= 480) {
    return 20;
  }

  // Tablet
  if (vw <= 768) {
    return 36;
  }

  // Laptop
  if (vw <= 1024) {
    return 36;
  }

  // Desktop
  return 56;
}

/* ===========================
         Generate bubbles into the grid
         → overflow:visible on grid so bottom bubbles never clip
         → overflow:visible on each bubble so hover scale never clips
      =========================== */
function generateBubbles() {
  const maxBubbles = getMaxBubbles();
  const fragment = document.createDocumentFragment();

  /* Ensure grid itself doesn't clip bottom row */
  gridBubbleBox.style.overflow = "visible";

  for (let i = 0; i < maxBubbles; i++) {
    const randomNumber = Math.floor(Math.random() * 10);
    const div = document.createElement("div");
    div.className = "bubble";
    div.dataset.value = randomNumber;
    div.style.animationDelay = `${i * 12}ms`;
    /* Prevent hover scale from being clipped */
    div.style.overflow = "visible";
    div.innerHTML = `<span>${randomNumber}</span>`;
    fragment.appendChild(div);
  }

  gridBubbleBox.innerHTML = "";
  gridBubbleBox.appendChild(fragment);
}

/* ===========================
         Set a new target number
      =========================== */
function getNewTarget() {
  target = Math.floor(Math.random() * 10);
  targetValueEl.textContent = target;
  /* Pulse animation on new target */
  targetValueEl.classList.remove("target-pulse");
  void targetValueEl.offsetWidth; // force reflow
  targetValueEl.classList.add("target-pulse");
}

/* ===========================
         Increase score with float effect
      =========================== */
function increaseScore(x, y) {
  score += 1;
  scoreValueEl.textContent = score;

  /* Floating +1 effect */
  const float = document.createElement("div");
  float.className = "score-float";
  float.textContent = "+1";
  float.style.left = x + "px";
  float.style.top = y + "px";
  document.body.appendChild(float);
  float.addEventListener("animationend", () => float.remove());
}

/* ===========================
         Timer
      =========================== */
function runTimer() {
  clearInterval(timerInterval);

  timerInterval = setInterval(() => {
    if (timer > 0) {
      timer--;
      timerValueEl.textContent = timer;

      /* Warning state when ≤10 seconds */
      if (timer <= 10) {
        timerValueEl.classList.add("timer-warning");
      } else {
        timerValueEl.classList.remove("timer-warning");
      }
    } else {
      endGame();
    }
  }, 1000);
}

/* ===========================
         Play button UI states
      =========================== */
function updatePlayButton(state) {
  if (state === "playing") {
    playBtnText.textContent = "Pause";
    playBtnIcon.classList.remove("fa-play");
    playBtnIcon.classList.add("fa-pause");
    playBtn.setAttribute("aria-label", "Pause Game");
  } else if (state === "paused") {
    playBtnText.textContent = "Resume";
    playBtnIcon.classList.remove("fa-pause");
    playBtnIcon.classList.add("fa-play");
    playBtn.setAttribute("aria-label", "Resume Game");
  } else {
    playBtnText.textContent = "Start Game";
    playBtnIcon.classList.remove("fa-pause");
    playBtnIcon.classList.add("fa-play");
    playBtn.setAttribute("aria-label", "Start Game");
  }
}

/* ===========================
         Start / Restart game
      =========================== */
function startGame() {
  isPlaying = true;
  isPaused = false;

  score = 0;
  timer = TOTAL_TIME;

  scoreValueEl.textContent = score;
  timerValueEl.textContent = timer;
  timerValueEl.classList.remove("timer-warning");

  generateBubbles();
  getNewTarget();
  runTimer();
  updatePlayButton("playing");
}

/* ===========================
         Pause game
      =========================== */
function pauseGame() {
  isPaused = true;
  clearInterval(timerInterval);
  updatePlayButton("paused");
}

/* ===========================
         Resume game
      =========================== */
function resumeGame() {
  isPaused = false;
  runTimer();
  updatePlayButton("playing");
}

/* ===========================
         Game over
      =========================== */
function endGame() {
  isPlaying = false;
  isPaused = false;
  clearInterval(timerInterval);
  timerValueEl.classList.remove("timer-warning");

  /* Reset overflow for game-over message */
  gridBubbleBox.style.overflow = "";

  gridBubbleBox.innerHTML = `
          <div class="game-over-msg">
            <div class="go-title">Game Over</div>
            <div class="go-score">Your Score: <strong>${score}</strong></div>
          </div>
        `;

  updatePlayButton("idle");
}

/* ===========================
         Bubble click handling with pop/wrong feedback
      =========================== */
gridBubbleBox.addEventListener("click", (e) => {
  if (!isPlaying || isPaused) return;

  const clickedBubble = e.target.closest(".bubble");
  if (!clickedBubble) return;

  const clickedNum = Number(clickedBubble.dataset.value);

  if (clickedNum === target) {
    /* Correct — pop animation then regenerate */
    const rect = clickedBubble.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;

    clickedBubble.classList.add("pop");

    increaseScore(cx, cy);

    /* Wait for pop animation, then regenerate */
    setTimeout(() => {
      generateBubbles();
      getNewTarget();
    }, 250);
  } else {
    /* Wrong — shake */
    clickedBubble.classList.remove("wrong");
    void clickedBubble.offsetWidth;
    clickedBubble.classList.add("wrong");
  }
});

/* ===========================
         Play button click
      =========================== */
playBtn.addEventListener("click", () => {
  if (!isPlaying) {
    startGame();
  } else if (isPaused) {
    resumeGame();
  } else {
    pauseGame();
  }

  /* Smooth click animation */
  playBtn.animate(
    [
      { transform: "scale(1)" },
      { transform: "scale(0.92)" },
      { transform: "scale(1)" },
    ],
    {
      duration: 280,
      easing: "cubic-bezier(0.34, 1.56, 0.64, 1)",
    },
  );
});

/* Keyboard support for play button */
playBtn.addEventListener("keydown", (e) => {
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    playBtn.click();
  }
});

/* ===========================
         Resize — regenerate only during active gameplay
      =========================== */
let resizeTimer;
window.addEventListener("resize", () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    if (isPlaying && !isPaused) {
      generateBubbles();
    }
  }, 250);
});

/* ===========================
         Initial preview bubbles on load
      =========================== */
/* Use rAF to ensure the grid has been laid out first */
requestAnimationFrame(() => {
  requestAnimationFrame(() => {
    generateBubbles();
  });
});