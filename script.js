// ---- Stopwatch Logic ----
let startTime = 0;        // epoch when started
let elapsed = 0;          // accumulated ms when paused
let rafId = null;         // requestAnimationFrame id
let lastLapTime = 0;      // elapsed at last lap
const display = document.getElementById("display");
const lapsList = document.getElementById("lapsList");

const startBtn = document.getElementById("startBtn");
const pauseBtn = document.getElementById("pauseBtn");
const lapBtn = document.getElementById("lapBtn");
const resetBtn = document.getElementById("resetBtn");

function format(ms){
  const totalCentis = Math.floor(ms / 10);
  const centis = totalCentis % 100;
  const totalSecs = Math.floor(totalCentis / 100);
  const secs = totalSecs % 60;
  const mins = Math.floor(totalSecs / 60);
  const pad = (n, l=2) => String(n).padStart(l, "0");
  return `${pad(mins)}:${pad(secs)}.${pad(centis)}`;
}

function update(){
  const now = performance.now();
  const current = now - startTime + elapsed;
  display.textContent = format(current);
  rafId = requestAnimationFrame(update);
}

function start(){
  if (rafId !== null) return; // already running
  startTime = performance.now();
  rafId = requestAnimationFrame(update);
  toggleButtons({ running: true });
}

function pause(){
  if (rafId === null) return;
  cancelAnimationFrame(rafId);
  rafId = null;
  elapsed = (performance.now() - startTime) + elapsed;
  toggleButtons({ running: false });
}

function reset(){
  if (rafId !== null) cancelAnimationFrame(rafId);
  startTime = 0; elapsed = 0; lastLapTime = 0; rafId = null;
  display.textContent = "00:00.00";
  lapsList.innerHTML = "";
  toggleButtons({ running: false, reset: true });
}

function lap(){
  const current = rafId ? (performance.now() - startTime + elapsed) : elapsed;
  const lapTime = current - lastLapTime;
  lastLapTime = current;

  const li = document.createElement("li");
  const idx = lapsList.children.length + 1;
  li.innerHTML = `
    <span class="chip">#${idx}</span>
    <span>${format(lapTime)}</span>
    <span>${format(current)}</span>
  `;
  lapsList.prepend(li); // newest first
}

function toggleButtons({ running, reset = false }){
  if (running){
    startBtn.textContent = "Resume"; // will be used after pause
    startBtn.disabled = true;
    pauseBtn.disabled = false;
    lapBtn.disabled = false;
    resetBtn.disabled = false;
  } else {
    startBtn.disabled = false;
    pauseBtn.disabled = true;
    lapBtn.disabled = false;
    resetBtn.disabled = false;
    if (reset){
      startBtn.textContent = "Start";
      pauseBtn.disabled = true;
      lapBtn.disabled = false;
      resetBtn.disabled = false;
    }
  }
}

// Button events
startBtn.addEventListener("click", () => {
  // If already elapsed but not running -> resume
  if (rafId === null && (elapsed > 0 || display.textContent !== "00:00.00")){
    start(); // resume
  } else if (rafId === null) {
    start(); // first start
  }
});

pauseBtn.addEventListener("click", pause);
resetBtn.addEventListener("click", reset);
lapBtn.addEventListener("click", lap);

// Keyboard Shortcuts: S(start/resume), P(pause), L(lap), R(reset)
window.addEventListener("keydown", (e) => {
  const k = e.key.toLowerCase();
  if (k === "s") start();
  if (k === "p") pause();
  if (k === "l") lap();
  if (k === "r") reset();
});

// Navbar scroll style
const navbar = document.getElementById("navbar");
function onScroll(){
  if (window.scrollY > 8){
    document.body.classList.add("scrolled");
  } else {
    document.body.classList.remove("scrolled");
  }
}
window.addEventListener("scroll", onScroll);
onScroll();

// Initialize state
reset();
