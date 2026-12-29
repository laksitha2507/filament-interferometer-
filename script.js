const titleScreen = document.querySelector("#title-screen");
const gameScreen = document.querySelector("#game-screen");
const playButton = document.querySelector("#play-button");
const backButton = document.querySelector("#back-button");
const lockButton = document.querySelector("#lock-button");
const cancelButton = document.querySelector("#cancel-button");
const levelButton = document.querySelector("#level-button");
const levelMenu = document.querySelector("#level-menu");
const selectedLevelLabel = document.querySelector("#selected-level");
const levelOptions = document.querySelectorAll(".level-option");
const experimentLevel = document.querySelector("#experiment-level");
const experimentCopy = document.querySelector("#experiment-copy");
const defaultExperimentCopy = experimentCopy.textContent;
const phaseGoal = document.querySelector("#phase-goal");
const defaultPhaseGoal = phaseGoal.textContent;
const instructionsButton = document.querySelector("#instructions-button");
const instructionsDialog = document.querySelector("#instructions-dialog");
const closeInstructionsButton = document.querySelector("#close-instructions");
const dialogPlayButton = document.querySelector("#dialog-play");
const phaseControl = document.querySelector("#phase-control");
const phaseValue = document.querySelector("#phase-value");
const gameMessage = document.querySelector("#game-message");
const meter = document.querySelector("#interference-meter");
const context = meter.getContext("2d");
const labCanvas = document.querySelector("#lab-canvas");
const labViewport = document.querySelector(".lab-viewport");
const labContext = labCanvas.getContext("2d");
const beamIntensity = document.querySelector("#beam-intensity");
const scoreValue = document.querySelector("#score-value");
const highScoreValue = document.querySelector("#high-score-value");
const scoreStorageWarning = document.querySelector("#score-storage-warning");
const timerValue = document.querySelector("#timer-value");
const livesValue = document.querySelector("#lives-value");
const gameOverDialog = document.querySelector("#game-over-dialog");
const gameOverMessage = document.querySelector("#game-over-message");
const restartGameButton = document.querySelector("#restart-game-button");
const returnTitleButton = document.querySelector("#return-title-button");
const finalVictoryDialog = document.querySelector("#final-victory-dialog");
const victoryScore = document.querySelector("#victory-score");
const victoryTime = document.querySelector("#victory-time");
const victoryLives = document.querySelector("#victory-lives");
const victoryPulses = document.querySelector("#victory-pulses");
const replayFinalButton = document.querySelector("#replay-final-button");
const victoryReturnButton = document.querySelector("#victory-return-button");
const tutorialGuide = document.querySelector("#tutorial-guide");
const tutorialLevelLabel = document.querySelector("#tutorial-level-label");
const tutorialStepNumber = document.querySelector("#tutorial-step-number");
const tutorialStepTitle = document.querySelector("#tutorial-step-title");
const tutorialStepCopy = document.querySelector("#tutorial-step-copy");
const tutorialNextButton = document.querySelector("#tutorial-next");
const tutorialSkipButton = document.querySelector("#tutorial-skip");
const pathDifferenceDisplay = document.querySelector("#path-difference");
const phaseDifferenceDisplay = document.querySelector("#phase-difference");
const selectedNodeLabel = document.querySelector("#selected-node-label");
const waveDirection = document.querySelector("#wave-direction");
const waveSpeed = document.querySelector("#wave-speed");
const waveSpeedValue = document.querySelector("#wave-speed-value");
const phaseShift = document.querySelector("#phase-shift");
const phaseShiftValue = document.querySelector("#phase-shift-value");
const upperFlowSwitch = document.querySelector("#upper-flow-switch");
const lowerFlowSwitch = document.querySelector("#lower-flow-switch");
const branchFlowSwitch = document.querySelector("#branch-flow-switch");
const empStatus = document.querySelector("#emp-status");
const empStatusMessage = document.querySelector("#emp-status-message");
const empCountdown = document.querySelector("#emp-countdown");
const anodeMonitor = document.querySelector("#anode-monitor");
const upperAnodeTemperature = document.querySelector("#anode-temp-upper");
const lowerAnodeTemperature = document.querySelector("#anode-temp-lower");
const extraAnodeTemperatureC = document.querySelector("#anode-temp-c");
const extraAnodeTemperatureD = document.querySelector("#anode-temp-d");
const extraAnodeReadingC = document.querySelector("#anode-reading-c");
const extraAnodeReadingD = document.querySelector("#anode-reading-d");
const anodeWarning = document.querySelector("#anode-warning");

const EMP_INTERVAL = 18;
const EMP_WARNING_DURATION = 3;
const EMP_LOCK_DURATION = 5;
const EMP_FLASH_DURATION = 0.8;
const ANODE_START_TEMPERATURE = 22;
const ANODE_WARNING_TEMPERATURE = 75;
const ANODE_DANGER_TEMPERATURE = 100;
const ANODE_MAX_TEMPERATURE = 120;
const anodeDefinitions = [
  { key: "upper", label: "ANODE A", output: upperAnodeTemperature, x: 0.37, expandedX: 0.29, height: 0.19, baseRate: 0.72, expandedHeat: 1 },
  { key: "lower", label: "ANODE B", output: lowerAnodeTemperature, x: 0.63, expandedX: 0.43, height: 0.22, baseRate: 0.76, expandedHeat: 1.08 },
  { key: "left", label: "ANODE C", output: extraAnodeTemperatureC, row: extraAnodeReadingC, x: 0.46, expandedX: 0.57, height: 0.17, baseRate: 0.78, expandedHeat: 1.18 },
  { key: "right", label: "ANODE D", output: extraAnodeTemperatureD, row: extraAnodeReadingD, x: 0.54, expandedX: 0.71, height: 0.2, baseRate: 0.82, expandedHeat: 1.3 },
];
const MISSION_DURATION = 120;
const STARTING_LIVES = 3;
const HIGH_SCORE_STORAGE_KEY = "filament-interferometer-high-score";

function formatScore(value) {
  return String(value).padStart(4, "0");
}

function markScoreStorageUnavailable(action, error) {
  scoreStorageAvailable = false;
  scoreStorageWarning.hidden = false;
  scoreStorageWarning.textContent = "High score storage unavailable — best score lasts this session only.";
  console.error(`Unable to ${action} the high score.`, error);
}

function loadHighScore() {
  try {
    const storedScore = window.localStorage.getItem(HIGH_SCORE_STORAGE_KEY);
    if (storedScore === null) return 0;
    if (!/^\d+$/.test(storedScore)) {
      throw new Error("Stored high score is not a non-negative integer.");
    }
    const parsedScore = Number(storedScore);
    if (!Number.isSafeInteger(parsedScore) || parsedScore < 0) {
      throw new Error("Stored high score is not a non-negative integer.");
    }
    return parsedScore;
  } catch (error) {
    markScoreStorageUnavailable("read", error);
    return 0;
  }
}

function saveHighScore(value) {
  if (!scoreStorageAvailable) return;
  try {
    window.localStorage.setItem(HIGH_SCORE_STORAGE_KEY, String(value));
  } catch (error) {
    markScoreStorageUnavailable("save", error);
  }
}

function updateScoreDisplay() {
  scoreValue.textContent = formatScore(score);
  highScoreValue.textContent = formatScore(highScore);
}

function awardPoints(points) {
  score += points;
  if (score > highScore) {
    highScore = score;
    saveHighScore(highScore);
  }
  updateScoreDisplay();
}

function formatTime(seconds) {
  const totalSeconds = Math.max(0, Math.ceil(seconds));
  const minutes = Math.floor(totalSeconds / 60);
  const remainingSeconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(remainingSeconds).padStart(2, "0")}`;
}

function updateRunHud() {
  const formattedTime = formatTime(timeRemaining);
  if (timerValue.textContent !== formattedTime) timerValue.textContent = formattedTime;
  timerValue.classList.toggle("is-low", timeRemaining <= 15);
  livesValue.textContent = String(lives);
  livesValue.classList.toggle("is-low", lives === 1);
}

function endGame(reason) {
  if (gameOver) return;
  gameOver = true;
  heldMovementKeys.clear();
  if (animationFrame) cancelAnimationFrame(animationFrame);
  animationFrame = 0;
  lastAnimationTime = 0;
  gameOverMessage.textContent = reason === "time"
    ? "The mission timer expired before the experiment was complete."
    : "All three lives have been lost. The laboratory is shutting down.";
  gameOverDialog.showModal();
}

function showFinalVictory() {
  if (gameOver) return;
  gameOver = true;
  heldMovementKeys.clear();
  if (animationFrame) cancelAnimationFrame(animationFrame);
  animationFrame = 0;
  lastAnimationTime = 0;
  victoryScore.textContent = formatScore(score);
  victoryTime.textContent = formatTime(timeRemaining);
  victoryLives.textContent = String(lives);
  victoryPulses.textContent = String(Math.floor(empCycleElapsed / getEmpInterval()));
  finalVictoryDialog.showModal();
}

function loseLife(reason) {
  if (gameOver) return;
  lives = Math.max(0, lives - 1);
  updateRunHud();
  gameMessage.textContent = `${reason} ${lives} ${lives === 1 ? "life" : "lives"} remain.`;
  gameMessage.classList.remove("success");
  if (lives === 0) endGame("lives");
}

const levels = [
  {
    number: "01", name: "GUIDED LABORATORY", target: 72,
    tutorial: [
      {
        title: "Split the incoming wave",
        copy: "The amber beam reaches BS 01 and splits automatically into cyan and violet arms. Drag the splitter or use WASD / arrows to move it; both paths follow.",
      },
      {
        title: "Guide both arms",
        copy: "Move MIRROR A and MIRROR B to steer each color through the wide channel gaps. This first level has only a few easy wall bars. Watch ARM Δ as you adjust them.",
      },
      {
        title: "Make an interference pattern",
        copy: "Tune the filament and phase shift. When PHASE reaches 180°, trigger ripple cancellation to erase the waves and earn 100 points.",
      },
    ],
    layout: {
      walls: [
        { x: 0.62, blocks: [[0.14, 0.25], [0.38, 0.64], [0.84, 0.9]] },
        { x: 0.78, blocks: [[0.14, 0.2], [0.38, 0.64], [0.84, 0.9]] },
      ],
      upperIn: [{ x: 0.58, y: 0.52 }, { x: 0.58, y: 0.3 }],
      upperOut: [{ x: 0.78, y: 0.3 }],
      lowerIn: [{ x: 0.58, y: 0.52 }, { x: 0.58, y: 0.74 }],
      lowerOut: [{ x: 0.78, y: 0.74 }],
      splitterBounds: { minX: 0.38, maxX: 0.58, minY: 0.4, maxY: 0.64 },
      recombinerBounds: { minX: 0.81, maxX: 0.88, minY: 0.42, maxY: 0.62 },
      upperMirrorBounds: { minX: 0.68, maxX: 0.76, minY: 0.25, maxY: 0.36 },
      lowerMirrorBounds: { minX: 0.68, maxX: 0.76, minY: 0.68, maxY: 0.8 },
    },
  },
  {
    number: "02", name: "MULTI-WAVE ARRAY", target: 34,
    description: "Route the cyan upper arm through BS 03 to create a third path. Steer MIRROR C, operate all three arm switches, and time your moves around EMP warnings.",
    tutorial: [
      {
        title: "Split the upper arm again",
        copy: "BS 03 forks the cyan upper arm into a second route. Drag the amber splitter and MIRROR C to inspect the branch path alongside the main arms.",
      },
      {
        title: "Use the branch switch",
        copy: "The BRANCH C switch reverses pulses on the extra path. Upper, lower, and branch switches can be operated independently.",
      },
      {
        title: "Watch for EMP interference",
        copy: "Using a switch arms the EMP cycle. The warning appears before the pulse; the most recently used switch locks briefly. Use the countdown to plan around it.",
      },
    ],
    layout: {
      walls: [
        { x: 0.58, blocks: [[0.14, 0.21], [0.35, 0.67], [0.82, 0.9]] },
        { x: 0.67, blocks: [[0.14, 0.35], [0.46, 0.57], [0.69, 0.9]] },
        { x: 0.76, blocks: [[0.14, 0.2], [0.36, 0.63], [0.82, 0.9]] },
      ],
      upperIn: [
        { x: 0.54, y: 0.52 }, { x: 0.54, y: 0.28 }, { x: 0.64, y: 0.28 },
      ],
      upperBranchMain: [{ x: 0.72, y: 0.4 }],
      branchRoute: [{ x: 0.72, y: 0.7 }, { x: 0.76, y: 0.7 }],
      branchSplitterBounds: { minX: 0.62, maxX: 0.655, minY: 0.36, maxY: 0.44 },
      branchMirrorBounds: { minX: 0.69, maxX: 0.75, minY: 0.36, maxY: 0.44 },
      upperOut: [{ x: 0.76, y: 0.3 }],
      lowerIn: [
        { x: 0.54, y: 0.52 }, { x: 0.54, y: 0.76 }, { x: 0.64, y: 0.76 }, { x: 0.64, y: 0.63 }, { x: 0.72, y: 0.63 },
      ],
      lowerOut: [{ x: 0.76, y: 0.74 }],
      splitterBounds: { minX: 0.38, maxX: 0.54, minY: 0.4, maxY: 0.64 },
      recombinerBounds: { minX: 0.81, maxX: 0.88, minY: 0.42, maxY: 0.62 },
      upperMirrorBounds: { minX: 0.69, maxX: 0.75, minY: 0.25, maxY: 0.35 },
      lowerMirrorBounds: { minX: 0.69, maxX: 0.75, minY: 0.68, maxY: 0.8 },
    },
  },
  {
    number: "03", name: "EMP LABORATORY", target: 87,
    empInterval: 12,
    cancellationTolerance: 0.14,
    description: "Navigate the tight Deep Field channels under frequent EMP pulses. The latest switch locks for 5 seconds after each pulse; cancellation requires PHASE within about 8° of 180°.",
    phaseGoal: "EMP Laboratory: set PHASE within 8° of 180°, then cancel. EMP repeats every 12s with a 3s warning and 5s switch lock.",
    tutorial: [
      {
        title: "EMP cycle accelerated",
        copy: "The EMP repeats every 12 seconds after your first switch use. It warns for 3 seconds, then locks the most recently used switch for 5 seconds.",
      },
      {
        title: "Plan around the lock",
        copy: "Follow the warning and lock countdown. The other controls remain available while the targeted switch is locked, but the next pulse arrives quickly.",
      },
      {
        title: "Narrow cancellation window",
        copy: "Cancellation succeeds only when PHASE is within about 8° of 180°. A mistimed attempt costs a life, so tune carefully before triggering it.",
      },
    ],
    layout: {
      walls: [
        { x: 0.57, blocks: [[0.14, 0.22], [0.32, 0.72], [0.82, 0.9]] },
        { x: 0.64, blocks: [[0.14, 0.38], [0.48, 0.56], [0.66, 0.9]] },
        { x: 0.71, blocks: [[0.14, 0.22], [0.32, 0.72], [0.82, 0.9]] },
        { x: 0.78, blocks: [[0.14, 0.38], [0.49, 0.55], [0.66, 0.9]] },
      ],
      upperIn: [
        { x: 0.53, y: 0.52 }, { x: 0.53, y: 0.27 }, { x: 0.62, y: 0.27 },
        { x: 0.62, y: 0.43 }, { x: 0.69, y: 0.43 }, { x: 0.69, y: 0.27 },
      ],
      upperOut: [{ x: 0.75, y: 0.43 }],
      lowerIn: [
        { x: 0.53, y: 0.52 }, { x: 0.53, y: 0.77 }, { x: 0.62, y: 0.77 },
        { x: 0.62, y: 0.61 }, { x: 0.69, y: 0.61 }, { x: 0.69, y: 0.77 },
      ],
      lowerOut: [{ x: 0.75, y: 0.61 }],
      splitterBounds: { minX: 0.38, maxX: 0.53, minY: 0.4, maxY: 0.64 },
      recombinerBounds: { minX: 0.81, maxX: 0.88, minY: 0.42, maxY: 0.62 },
      upperMirrorBounds: { minX: 0.72, maxX: 0.75, minY: 0.27, maxY: 0.31 },
      lowerMirrorBounds: { minX: 0.72, maxX: 0.75, minY: 0.73, maxY: 0.77 },
    },
  },
  {
    number: "04", name: "OVERHEATING CHAMBER", target: 56,
    description: "Route both waves through a tight alternating maze while monitoring four separate glass anodes. High speed heats them quickly; drop below 0.55× to cool them.",
    phaseGoal: "Weave through the narrow channel gaps, cool hot anodes below 0.55× speed, and cancel the waves before any anode reaches critical heat.",
    anodeHeatMultiplier: 1.25,
    anodeCoolingSpeed: 0.55,
    anodeCoolingRate: 0.65,
    tutorial: [
      {
        title: "Four anodes, four temperatures",
        copy: "Watch anodes A–D independently. Their hot zones turn amber, then red; reaching critical temperature costs a life.",
      },
      {
        title: "Cool down before critical",
        copy: "Wave speed heats the glass. Drop below 0.55× to cool the anodes, then raise speed again when the danger has passed.",
      },
      {
        title: "Move through the maze",
        copy: "Guide both arms through staggered narrow gaps by moving the mirrors quickly. Balance the paths and cancel the waves before the chamber overheats.",
      },
    ],
    layout: {
      walls: [
        { x: 0.55, blocks: [[0.14, 0.24], [0.32, 0.68], [0.79, 0.9]] },
        { x: 0.62, blocks: [[0.14, 0.39], [0.47, 0.53], [0.7, 0.9]] },
        { x: 0.69, blocks: [[0.14, 0.28], [0.36, 0.63], [0.78, 0.9]] },
        { x: 0.76, blocks: [[0.14, 0.37], [0.45, 0.53], [0.68, 0.9]] },
      ],
      upperIn: [
        { x: 0.52, y: 0.52 }, { x: 0.52, y: 0.28 }, { x: 0.59, y: 0.28 },
        { x: 0.59, y: 0.43 }, { x: 0.67, y: 0.43 }, { x: 0.67, y: 0.32 }, { x: 0.74, y: 0.32 },
      ],
      upperOut: [{ x: 0.78, y: 0.41 }],
      lowerIn: [
        { x: 0.52, y: 0.52 }, { x: 0.52, y: 0.75 }, { x: 0.59, y: 0.75 },
        { x: 0.59, y: 0.61 }, { x: 0.67, y: 0.61 }, { x: 0.67, y: 0.7 }, { x: 0.74, y: 0.7 },
      ],
      lowerOut: [{ x: 0.78, y: 0.6 }],
      splitterBounds: { minX: 0.38, maxX: 0.52, minY: 0.4, maxY: 0.64 },
      recombinerBounds: { minX: 0.81, maxX: 0.88, minY: 0.42, maxY: 0.62 },
      upperMirrorBounds: { minX: 0.7, maxX: 0.77, minY: 0.28, maxY: 0.44 },
      lowerMirrorBounds: { minX: 0.7, maxX: 0.77, minY: 0.58, maxY: 0.76 },
    },
  },
  {
    number: "05", name: "FINAL INTERFEROMETER CHALLENGE", target: 43,
    empInterval: 9,
    cancellationTolerance: 0.08,
    anodeHeatMultiplier: 1.55,
    anodeCoolingSpeed: 0.65,
    anodeCoolingRate: 0.55,
    description: "Use all three arm switches, survive an EMP pulse, cool four anodes, cancel one ripple, then lock the fringe through the final branching maze.",
    phaseGoal: "Final sequence: use every switch, survive one EMP pulse, cancel a ripple, keep anodes below critical, then lock the fringe.",
    tutorial: [
      {
        title: "Bring every path online",
        copy: "BS 03 splits a third route. Use the upper, lower, and BRANCH C switches; steer the paths through the maze and balance the main arms.",
      },
      {
        title: "Survive the EMP cycle",
        copy: "After a switch is used, EMP pulses every 9 seconds. It warns for 3 seconds, then locks the most recently used switch for 5 seconds.",
      },
      {
        title: "Keep four anodes under control",
        copy: "All four anodes heat quickly. Drop wave speed below 0.65× to cool them; critical heat costs a life.",
      },
      {
        title: "Cancel, then lock",
        copy: "First cancel a ripple within the narrow phase window. Then align the fringe and lock it before time or lives run out.",
      },
    ],
    layout: {
      walls: [
        { x: 0.53, blocks: [[0.14, 0.2], [0.29, 0.7], [0.79, 0.9]] },
        { x: 0.6, blocks: [[0.14, 0.36], [0.43, 0.5], [0.68, 0.9]] },
        { x: 0.67, blocks: [[0.14, 0.26], [0.34, 0.62], [0.77, 0.9]] },
        { x: 0.74, blocks: [[0.14, 0.35], [0.43, 0.51], [0.69, 0.9]] },
        { x: 0.79, blocks: [[0.14, 0.21], [0.31, 0.72], [0.8, 0.9]] },
      ],
      upperIn: [
        { x: 0.5, y: 0.25 }, { x: 0.57, y: 0.25 }, { x: 0.57, y: 0.62 }, { x: 0.61, y: 0.62 },
      ],
      upperBranchMain: [
        { x: 0.65, y: 0.68 }, { x: 0.71, y: 0.68 }, { x: 0.71, y: 0.6 },
        { x: 0.77, y: 0.6 }, { x: 0.77, y: 0.25 },
      ],
      branchRoute: [
        { x: 0.72, y: 0.6 }, { x: 0.77, y: 0.6 }, { x: 0.77, y: 0.76 }, { x: 0.81, y: 0.76 },
      ],
      branchSplitterBounds: { minX: 0.62, maxX: 0.66, minY: 0.59, maxY: 0.66 },
      branchMirrorBounds: { minX: 0.68, maxX: 0.73, minY: 0.63, maxY: 0.73 },
      upperOut: [{ x: 0.81, y: 0.25 }, { x: 0.81, y: 0.52 }],
      lowerIn: [
        { x: 0.5, y: 0.75 }, { x: 0.57, y: 0.75 }, { x: 0.57, y: 0.6 },
        { x: 0.61, y: 0.6 }, { x: 0.64, y: 0.6 }, { x: 0.64, y: 0.3 },
        { x: 0.71, y: 0.3 }, { x: 0.71, y: 0.6 }, { x: 0.77, y: 0.6 }, { x: 0.77, y: 0.76 },
      ],
      lowerOut: [{ x: 0.81, y: 0.76 }],
      splitterBounds: { minX: 0.38, maxX: 0.51, minY: 0.4, maxY: 0.64 },
      recombinerBounds: { minX: 0.81, maxX: 0.88, minY: 0.42, maxY: 0.62 },
      upperMirrorBounds: { minX: 0.76, maxX: 0.8, minY: 0.21, maxY: 0.29 },
      lowerMirrorBounds: { minX: 0.76, maxX: 0.8, minY: 0.72, maxY: 0.79 },
    },
  },
];
const splitter = { x: 0.5, y: 0.52, targetX: 0.5, targetY: 0.52 };
const upperMirror = { x: 0.72, y: 0.3, targetX: 0.72, targetY: 0.3 };
const lowerMirror = { x: 0.72, y: 0.74, targetX: 0.72, targetY: 0.74 };
const recombiner = { x: 0.82, y: 0.52, targetX: 0.82, targetY: 0.52 };
const branchSplitter = { x: 0.64, y: 0.4, targetX: 0.64, targetY: 0.4 };
const branchMirror = { x: 0.72, y: 0.4, targetX: 0.72, targetY: 0.4 };
const opticalNodes = [
  { node: splitter, label: "BS 01", type: "splitter", color: "#77f6e1", bounds: { minX: 0.38, maxX: 0.62, minY: 0.4, maxY: 0.64 } },
  { node: upperMirror, label: "MIRROR A", type: "mirror", color: "#ad8bff", bounds: { minX: 0.55, maxX: 0.77, minY: 0.2, maxY: 0.41 } },
  { node: lowerMirror, label: "MIRROR B", type: "mirror", color: "#ffc879", bounds: { minX: 0.55, maxX: 0.77, minY: 0.63, maxY: 0.83 } },
  { node: recombiner, label: "BS 02", type: "splitter", color: "#77f6e1", bounds: { minX: 0.75, maxX: 0.88, minY: 0.42, maxY: 0.62 } },
  { node: branchSplitter, label: "BS 03", type: "splitter", color: "#ffc879", levelIndices: [1, 4], bounds: { minX: 0.62, maxX: 0.655, minY: 0.36, maxY: 0.44 } },
  { node: branchMirror, label: "MIRROR C", type: "mirror", color: "#ffc879", levelIndices: [1, 4], bounds: { minX: 0.69, maxX: 0.75, minY: 0.36, maxY: 0.44 } },
];
let activeNode = splitter;
const channelPhases = [0, 0.23, 0.46, 0.69];
const armWavePhases = { upper: 0.18, lower: 0.43, branch: 0.61 };
const heldMovementKeys = new Set();
let activeLevel = 0;
let animationFrame = 0;
let lastAnimationTime = 0;
let sceneElapsed = 0;
let pointerDragging = false;
let upperArmReversed = false;
let lowerArmReversed = false;
let branchArmReversed = false;
let lastUsedArm = null;
const usedArmSwitches = new Set();
let finalCancellationAchieved = false;
let empCycleArmed = false;
let empCycleElapsed = 0;
let empLockedArm = null;
let empLockRemaining = 0;
let empWarning = false;
let empPulseRemaining = 0;
let empUiSignature = "";
let anodeTemperatures = {
  upper: ANODE_START_TEMPERATURE,
  lower: ANODE_START_TEMPERATURE,
  left: ANODE_START_TEMPERATURE,
  right: ANODE_START_TEMPERATURE,
};
let anodeUiSignature = "";
let score = 0;
let scoreStorageAvailable = true;
let highScore = loadHighScore();
let cancellationAwarded = false;
let cancellationRipple = null;
let timeRemaining = MISSION_DURATION;
let lives = STARTING_LIVES;
let gameOver = false;
let anodeLifePenaltyApplied = false;
let tutorialStepIndex = 0;
updateScoreDisplay();
updateRunHud();

const laboratorySwitches = [
  { arm: "upper", x: 0.25, y: 0.8, label: "ARM A" },
  { arm: "lower", x: 0.42, y: 0.8, label: "ARM B" },
];

function getLaboratorySwitchRect(labSwitch, width, height) {
  const panelWidth = Math.max(42, width * 0.085);
  const panelHeight = Math.max(34, height * 0.13);
  return {
    left: labSwitch.x * width - panelWidth / 2,
    top: labSwitch.y * height - panelHeight / 2,
    width: panelWidth,
    height: panelHeight,
  };
}

function getLaboratorySwitchAtPointer(event, rect) {
  const x = event.clientX - rect.left;
  const y = event.clientY - rect.top;
  return laboratorySwitches.find((labSwitch) => {
    const bounds = getLaboratorySwitchRect(labSwitch, rect.width, rect.height);
    return x >= bounds.left && x <= bounds.left + bounds.width
      && y >= bounds.top && y <= bounds.top + bounds.height;
  });
}

function syncArmSwitchState(arm) {
  const reversed = arm === "upper" ? upperArmReversed : arm === "lower" ? lowerArmReversed : branchArmReversed;
  const control = arm === "upper" ? upperFlowSwitch : arm === "lower" ? lowerFlowSwitch : branchFlowSwitch;
  const armName = arm === "branch" ? "branch C" : `${arm} arm`;
  const locked = isEmpSwitchLocked(arm);
  control.setAttribute("aria-pressed", String(reversed));
  control.disabled = locked;
  control.setAttribute(
    "aria-label",
    locked
      ? `${armName} wave direction switch locked by EMP for ${Math.ceil(empLockRemaining)} seconds`
      : `Toggle ${armName} wave direction; currently ${reversed ? "reversed, active" : "forward, inactive"}`,
  );
  control.querySelector(".flow-state").textContent = locked
    ? `LOCKED ${Math.ceil(empLockRemaining)}s`
    : reversed ? "ACTIVE" : "INACTIVE";
}

function isEmpSwitchLocked(arm) {
  return empLockRemaining > 0 && empLockedArm === arm;
}

function getEmpInterval() {
  return levels[activeLevel].empInterval || EMP_INTERVAL;
}

function updateEmpMonitor() {
  let state;
  let message;
  let countdown;
  const empInterval = getEmpInterval();
  const cycleProgress = empCycleElapsed % empInterval;

  if (!empCycleArmed) {
    state = "standby";
    message = "ACTIVATE AN ARM SWITCH TO ARM THE EMP CYCLE";
    countdown = "--";
  } else if (empLockRemaining > 0) {
    state = "locked";
    message = `${empLockedArm === "branch" ? "BRANCH C" : empLockedArm.toUpperCase()} ${empLockedArm === "branch" ? "" : "ARM "}SWITCH LOCKED`;
    countdown = `${Math.ceil(empLockRemaining)}s`;
  } else if (empWarning) {
    state = "warning";
    message = "WARNING — EMP PULSE IMMINENT";
    countdown = `PULSE IN ${Math.ceil(empInterval - cycleProgress)}s`;
  } else {
    state = "armed";
    message = "EMP CYCLE ARMED";
    countdown = `${Math.ceil(empInterval - EMP_WARNING_DURATION - cycleProgress)}s TO WARNING`;
  }

  const signature = `${state}|${message}|${countdown}`;
  if (signature === empUiSignature) return;
  empUiSignature = signature;
  empStatus.classList.toggle("is-warning", state === "warning");
  empStatus.classList.toggle("is-locked", state === "locked");
  empStatusMessage.textContent = message;
  empCountdown.value = countdown;
  syncArmSwitchState("upper");
  syncArmSwitchState("lower");
  syncArmSwitchState("branch");
}

function updateEmpPulse(delta) {
  if (!empCycleArmed) return;

  const empInterval = getEmpInterval();
  const previousCycle = Math.floor(empCycleElapsed / empInterval);
  empCycleElapsed += delta;
  const currentCycle = Math.floor(empCycleElapsed / empInterval);
  const cycleProgress = empCycleElapsed % empInterval;
  if (currentCycle > previousCycle && currentCycle > 0) {
    empLockedArm = lastUsedArm;
    const lockedName = empLockedArm === "branch" ? "BRANCH C" : `${empLockedArm.toUpperCase()} ARM`;
    gameMessage.textContent = `EMP PULSE — ${lockedName} SWITCH LOCKED.`;
    gameMessage.classList.remove("success");
  }

  empWarning = cycleProgress >= empInterval - EMP_WARNING_DURATION;
  empPulseRemaining = currentCycle > 0 && cycleProgress < EMP_FLASH_DURATION
    ? EMP_FLASH_DURATION - cycleProgress
    : 0;
  if (currentCycle > 0 && cycleProgress < EMP_LOCK_DURATION) {
    empLockRemaining = EMP_LOCK_DURATION - cycleProgress;
  } else {
    empLockRemaining = 0;
    empLockedArm = null;
  }
  updateEmpMonitor();
}

function getActiveAnodes() {
  return activeLevel >= 3 ? anodeDefinitions : anodeDefinitions.slice(0, 2);
}

function getAnodeSeverity() {
  const maximum = Math.max(...getActiveAnodes().map(({ key }) => anodeTemperatures[key]));
  if (maximum >= ANODE_DANGER_TEMPERATURE) return "danger";
  if (maximum >= ANODE_WARNING_TEMPERATURE) return "warning";
  return "normal";
}

function updateAnodeMonitor() {
  const severity = getAnodeSeverity();
  const activeAnodes = getActiveAnodes();
  const multipleAnodes = activeLevel >= 3;
  extraAnodeReadingC.hidden = !multipleAnodes;
  extraAnodeReadingD.hidden = !multipleAnodes;
  const values = activeAnodes.map(({ key, output, row, label }) => {
    const temperature = anodeTemperatures[key];
    if (row) row.hidden = !multipleAnodes;
    output.value = `${Math.round(temperature)}°C`;
    output.style.color = getAnodeColor(temperature);
    return `${label}:${Math.round(temperature)}`;
  });
  const criticalCount = activeAnodes.filter(({ key }) => anodeTemperatures[key] >= ANODE_DANGER_TEMPERATURE).length;
  const hotCount = activeAnodes.filter(({ key }) => anodeTemperatures[key] >= ANODE_WARNING_TEMPERATURE).length;
  const warningText = multipleAnodes && criticalCount > 0
    ? `DANGER — CRITICAL ANODES × ${criticalCount}`
    : multipleAnodes && hotCount > 0
      ? `WARNING — HOT ANODES × ${hotCount}`
      : severity === "danger"
        ? "DANGER — ANODES CRITICAL"
        : severity === "warning" ? "WARNING — ANODES HOT" : "THERMAL NOMINAL";
  const signature = `${severity}|${values.join("|")}`;
  anodeMonitor.classList.toggle("has-extra-anodes", multipleAnodes);
  if (signature === anodeUiSignature) return;
  anodeUiSignature = signature;
  anodeWarning.textContent = warningText;
  anodeMonitor.classList.toggle("is-warning", severity === "warning");
  anodeMonitor.classList.toggle("is-danger", severity === "danger");
}

function updateAnodeTemperatures(delta, speed) {
  const previousSeverity = getAnodeSeverity();
  const level = levels[activeLevel];
  getActiveAnodes().forEach((anode) => {
    const expandedHeat = activeLevel >= 3 ? anode.expandedHeat : 1;
    const cooling = level.anodeCoolingSpeed !== undefined && speed < level.anodeCoolingSpeed;
    const rate = cooling
      ? -level.anodeCoolingRate * expandedHeat
      : (anode.baseRate + speed * 0.52) * (level.anodeHeatMultiplier || 1) * expandedHeat;
    anodeTemperatures[anode.key] = constrain(
      anodeTemperatures[anode.key] + delta * rate,
      ANODE_START_TEMPERATURE,
      ANODE_MAX_TEMPERATURE,
    );
  });
  const severity = getAnodeSeverity();
  if (severity !== previousSeverity) {
    if (severity === "danger") {
      gameMessage.textContent = "DANGER — GLASS ANODES ARE CRITICAL. REDUCE WAVE SPEED.";
      gameMessage.classList.remove("success");
    } else if (severity === "warning") {
      gameMessage.textContent = "THERMAL WARNING — GLASS ANODES ARE RUNNING HOT.";
      gameMessage.classList.remove("success");
    }
  }
  if (severity === "danger" && !anodeLifePenaltyApplied) {
    anodeLifePenaltyApplied = true;
    loseLife("Critical anode overheating.");
  }
  updateAnodeMonitor();
}

function getAnodeColor(temperature) {
  const progress = Math.max(0, Math.min(
    1,
    (temperature - ANODE_START_TEMPERATURE) / (ANODE_MAX_TEMPERATURE - ANODE_START_TEMPERATURE),
  ));
  const blue = [54, 145, 255];
  const yellow = [255, 215, 72];
  const red = [255, 55, 66];
  let start;
  let end;
  let amount;
  if (progress < 0.42) {
    start = blue;
    end = yellow;
    amount = progress / 0.42;
  } else if (progress < 0.68) {
    start = yellow;
    end = red;
    amount = (progress - 0.42) / 0.26;
  } else {
    start = red;
    end = red;
    amount = 0;
  }
  const rgb = start.map((component, index) => Math.round(component + (end[index] - component) * amount));
  return `rgb(${rgb.join(", ")})`;
}

function setArmWaveDirection(arm, reversed) {
  if (isEmpSwitchLocked(arm)) {
    gameMessage.textContent = "EMP FIELD ACTIVE — THIS SWITCH IS TEMPORARILY LOCKED.";
    gameMessage.classList.remove("success");
    return;
  }
  if (arm === "upper") upperArmReversed = reversed;
  else if (arm === "lower") lowerArmReversed = reversed;
  else branchArmReversed = reversed;
  usedArmSwitches.add(arm);
  lastUsedArm = arm;
  if (!empCycleArmed) {
    empCycleArmed = true;
    empCycleElapsed = 0;
  }
  syncArmSwitchState(arm);
  updateEmpMonitor();
  const armName = arm === "branch" ? "Branch C" : `${arm[0].toUpperCase()}${arm.slice(1)} arm`;
  gameMessage.textContent = `${armName} switch ${reversed ? "active — waves reversed." : "inactive — waves forward."}`;
  gameMessage.classList.remove("success");
  drawLabScene(Number(phaseControl.value), sceneElapsed);
  drawMeter(Number(phaseControl.value));
}

function toggleArmWaveDirection(arm) {
  const reversed = arm === "upper" ? upperArmReversed : arm === "lower" ? lowerArmReversed : branchArmReversed;
  setArmWaveDirection(arm, !reversed);
}

function measureArmDifference() {
  const width = Math.max(labViewport.clientWidth, 1);
  const height = Math.max(labViewport.clientHeight, 1);
  const distance = (first, second) => Math.hypot(
    (first.x - second.x) * width,
    (first.y - second.y) * height,
  ) / width;
  const pathLength = (points) => points.slice(1).reduce((total, point, index) => total + distance(points[index], point), 0);
  const layout = levels[activeLevel].layout;
  const upperPoints = [splitter, ...layout.upperIn];
  if (layout.upperBranchMain) upperPoints.push(branchSplitter, ...layout.upperBranchMain);
  upperPoints.push(upperMirror, ...layout.upperOut, recombiner);
  const upperLength = pathLength(upperPoints);
  const lowerLength = pathLength([splitter, ...layout.lowerIn, lowerMirror, ...layout.lowerOut, recombiner]);
  return upperLength - lowerLength;
}

function getVisibleOpticalNodes() {
  return opticalNodes.filter((item) => item.levelIndex === undefined
    || item.levelIndex === activeLevel
    || item.levelIndices && item.levelIndices.includes(activeLevel));
}

function configureLevelNodeBounds() {
  const layout = levels[activeLevel].layout;
  opticalNodes.find((item) => item.node === splitter).bounds = layout.splitterBounds;
  opticalNodes.find((item) => item.node === upperMirror).bounds = layout.upperMirrorBounds;
  opticalNodes.find((item) => item.node === lowerMirror).bounds = layout.lowerMirrorBounds;
  opticalNodes.find((item) => item.node === recombiner).bounds = layout.recombinerBounds;
  if (layout.branchSplitterBounds) {
    opticalNodes.find((item) => item.node === branchSplitter).bounds = layout.branchSplitterBounds;
    opticalNodes.find((item) => item.node === branchMirror).bounds = layout.branchMirrorBounds;
  }
}

function renderTutorialStep() {
  const steps = levels[activeLevel].tutorial;
  const step = steps[tutorialStepIndex];
  tutorialLevelLabel.textContent = `LEVEL ${levels[activeLevel].number} · FIELD GUIDE`;
  tutorialStepNumber.textContent = `${String(tutorialStepIndex + 1).padStart(2, "0")} / ${String(steps.length).padStart(2, "0")}`;
  tutorialStepTitle.textContent = step.title;
  tutorialStepCopy.textContent = step.copy;
  tutorialNextButton.textContent = tutorialStepIndex === steps.length - 1 ? "START PRACTICE" : "NEXT INSTRUCTION";
}

function startTutorial() {
  const hasTutorial = Array.isArray(levels[activeLevel].tutorial);
  tutorialGuide.hidden = !hasTutorial;
  tutorialStepIndex = 0;
  if (hasTutorial) renderTutorialStep();
}

function calculatePhaseError(value, targetPhase) {
  return ((value - targetPhase) / 100) * Math.PI * 2
    + measureArmDifference() * Math.PI * 4
    + Number(phaseShift.value) * Math.PI / 180;
}

function getDestructivePhaseError() {
  const phaseError = calculatePhaseError(Number(phaseControl.value), levels[activeLevel].target);
  const normalizedPhase = Math.atan2(Math.sin(phaseError), Math.cos(phaseError));
  return Math.abs(Math.PI - Math.abs(normalizedPhase));
}

function getCancellationTolerance() {
  return levels[activeLevel].cancellationTolerance || 0.3;
}

function setActiveNode(node) {
  activeNode = node;
  const opticalNode = opticalNodes.find((item) => item.node === node);
  selectedNodeLabel.textContent = opticalNode.label;
  drawLabScene(Number(phaseControl.value), sceneElapsed);
}

function drawMeter(value, targetPhase = levels[activeLevel].target) {
  const { width, height } = meter;
  context.clearRect(0, 0, width, height);

  context.strokeStyle = "rgba(146, 174, 177, 0.12)";
  context.lineWidth = 1;
  for (let x = 0; x <= width; x += 40) {
    context.beginPath();
    context.moveTo(x, 0);
    context.lineTo(x, height);
    context.stroke();
  }
  for (let y = 20; y < height; y += 40) {
    context.beginPath();
    context.moveTo(0, y);
    context.lineTo(width, y);
    context.stroke();
  }

  const phase = calculatePhaseError(value, targetPhase);
  const match = (1 + Math.cos(phase)) / 2;
  const amplitude = 10 + match * 55;
  for (let wave = 0; wave < 2; wave += 1) {
    context.beginPath();
    context.lineWidth = 2;
    context.strokeStyle = wave === 0 ? "rgba(115, 211, 191, 0.7)" : "rgba(188, 240, 218, 0.55)";
    for (let x = 0; x <= width; x += 2) {
      const y = height / 2 + Math.sin((x / width) * Math.PI * 6 + (wave * phase)) * amplitude;
      if (x === 0) context.moveTo(x, y);
      else context.lineTo(x, y);
    }
    context.stroke();
  }

  const combinedAmplitude = amplitude * match;
  context.beginPath();
  context.lineWidth = 2.5;
  context.strokeStyle = "#91e8cb";
  context.shadowColor = "#91e8cb";
  context.shadowBlur = 12;
  for (let x = 0; x <= width; x += 2) {
    const y = height / 2 + Math.sin((x / width) * Math.PI * 6) * combinedAmplitude;
    if (x === 0) context.moveTo(x, y);
    else context.lineTo(x, y);
  }
  context.stroke();
  context.shadowBlur = 0;

  const targetX = (targetPhase / 100) * width;
  context.setLineDash([3, 5]);
  context.strokeStyle = "rgba(119, 246, 225, 0.35)";
  context.beginPath();
  context.moveTo(targetX, 0);
  context.lineTo(targetX, height);
  context.stroke();
  context.setLineDash([]);
}

function drawLabScene(tension = Number(phaseControl.value), elapsed = sceneElapsed) {
  const width = labViewport.clientWidth;
  const height = labViewport.clientHeight;
  if (!width || !height) return;

  const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  const pixelWidth = Math.round(width * pixelRatio);
  const pixelHeight = Math.round(height * pixelRatio);
  if (labCanvas.width !== pixelWidth || labCanvas.height !== pixelHeight) {
    labCanvas.width = pixelWidth;
    labCanvas.height = pixelHeight;
  }
  labContext.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

  const ctx = labContext;
  const w = width;
  const h = height;
  const level = levels[activeLevel];
  const target = level.target;
  const phaseError = calculatePhaseError(tension, target);
  const match = (1 + Math.cos(phaseError)) / 2;
  const beamColor = match > 0.72 ? "#77f6e1" : "#ad8bff";
  beamIntensity.textContent = `${Math.round(match * 100)}%`;
  const pathDifference = measureArmDifference();
  pathDifferenceDisplay.textContent = `${pathDifference >= 0 ? "+" : ""}${pathDifference.toFixed(3)}`;
  const phaseDegrees = Math.round(((phaseError % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2)) * 180 / Math.PI) % 360;
  phaseDifferenceDisplay.textContent = `${phaseDegrees}°`;
  ctx.clearRect(0, 0, w, h);

  const wallGradient = ctx.createLinearGradient(0, 0, 0, h);
  wallGradient.addColorStop(0, "#17223c");
  wallGradient.addColorStop(0.58, "#111b31");
  wallGradient.addColorStop(1, "#080e1d");
  ctx.fillStyle = wallGradient;
  ctx.fillRect(0, 0, w, h);

  const polygon = (points, fill, stroke) => {
    ctx.beginPath();
    points.forEach(([x, y], index) => {
      if (index === 0) ctx.moveTo(x * w, y * h);
      else ctx.lineTo(x * w, y * h);
    });
    ctx.closePath();
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.stroke();
    }
  };

  const leftWallGradient = ctx.createLinearGradient(0, 0, w * 0.27, h * 0.5);
  leftWallGradient.addColorStop(0, "#182743");
  leftWallGradient.addColorStop(1, "#10182c");
  polygon([[0, 0], [0.26, 0.14], [0.26, 0.66], [0, 0.84]], leftWallGradient, null);
  polygon([[0.74, 0.14], [1, 0], [1, 0.84], [0.74, 0.66]], "#111d36", null);
  polygon([[0.26, 0.14], [0.74, 0.14], [0.74, 0.66], [0.26, 0.66]], "rgba(12, 21, 39, 0.58)", "rgba(163, 190, 255, 0.16)");

  ctx.lineWidth = 1;
  for (let index = 1; index < 6; index += 1) {
    const x = 0.26 + index * 0.08;
    ctx.strokeStyle = "rgba(178, 200, 255, 0.07)";
    ctx.beginPath();
    ctx.moveTo(x * w, 0.15 * h);
    ctx.lineTo(x * w, 0.65 * h);
    ctx.stroke();
  }

  const channels = [
    { x: 0.045, color: "#77f6e1" }, { x: 0.105, color: "#ad8bff" },
    { x: 0.895, color: "#ad8bff" }, { x: 0.955, color: "#77f6e1" },
  ];
  channels.forEach(({ x, color }, index) => {
    const glow = ctx.createLinearGradient((x - 0.012) * w, 0, (x + 0.012) * w, 0);
    glow.addColorStop(0, "rgba(8, 14, 29, 0)");
    glow.addColorStop(0.5, color);
    glow.addColorStop(1, "rgba(8, 14, 29, 0)");
    ctx.save();
    ctx.globalAlpha = 0.52 + match * 0.36;
    ctx.shadowColor = color;
    ctx.shadowBlur = 12;
    ctx.fillStyle = glow;
    ctx.fillRect((x - 0.009) * w, 0.18 * h, 0.018 * w, 0.43 * h);
    ctx.restore();

    const progress = channelPhases[index];
    const pulseY = (0.18 + progress * 0.43) * h;
    const pulseRadius = Math.max(3, w * 0.007);
    const pulseGlow = ctx.createRadialGradient(x * w, pulseY, 0, x * w, pulseY, pulseRadius * 3);
    pulseGlow.addColorStop(0, "#f2fffc");
    pulseGlow.addColorStop(0.2, color);
    pulseGlow.addColorStop(1, "rgba(119, 246, 225, 0)");
    ctx.save();
    ctx.globalAlpha = 0.72 + match * 0.28;
    ctx.fillStyle = pulseGlow;
    ctx.beginPath();
    ctx.arc(x * w, pulseY, pulseRadius * 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.5;
    ctx.shadowColor = color;
    ctx.shadowBlur = 9;
    ctx.beginPath();
    ctx.arc(x * w, pulseY, pulseRadius, 0, Math.PI * 2);
    ctx.fillStyle = "#f2fffc";
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  });

  const floorGradient = ctx.createLinearGradient(0, h * 0.62, 0, h);
  floorGradient.addColorStop(0, "#18243a");
  floorGradient.addColorStop(1, "#0b1120");
  polygon([[0, 0.68], [0.25, 0.62], [0.75, 0.62], [1, 0.68], [1, 1], [0, 1]], floorGradient, null);
  ctx.strokeStyle = "rgba(133, 171, 230, 0.14)";
  ctx.lineWidth = 1;
  for (let index = 0; index <= 8; index += 1) {
    const x = index / 8;
    ctx.beginPath();
    ctx.moveTo(w * (0.5 + (x - 0.5) * 0.5), h * 0.64);
    ctx.lineTo(w * x, h);
    ctx.stroke();
  }
  for (let index = 1; index <= 3; index += 1) {
    const y = 0.64 + index * 0.09;
    ctx.beginPath();
    ctx.moveTo(w * (0.5 - (y - 0.64) * 1.65), h * y);
    ctx.lineTo(w * (0.5 + (y - 0.64) * 1.65), h * y);
    ctx.stroke();
  }

  level.layout.walls.forEach(({ x, blocks }) => {
    blocks.forEach(([start, end]) => {
      const wallX = x * w;
      const wallY = start * h;
      const wallWidth = Math.max(4, w * 0.012);
      const wallHeight = (end - start) * h;
      const wallGradient = ctx.createLinearGradient(wallX - wallWidth / 2, 0, wallX + wallWidth / 2, 0);
      wallGradient.addColorStop(0, "#111a2d");
      wallGradient.addColorStop(0.5, "#64718c");
      wallGradient.addColorStop(1, "#111a2d");
      ctx.save();
      ctx.shadowColor = "rgba(119, 246, 225, 0.32)";
      ctx.shadowBlur = 7;
      ctx.fillStyle = wallGradient;
      ctx.fillRect(wallX - wallWidth / 2, wallY, wallWidth, wallHeight);
      ctx.strokeStyle = "rgba(173, 139, 255, 0.42)";
      ctx.lineWidth = 1;
      ctx.strokeRect(wallX - wallWidth / 2, wallY, wallWidth, wallHeight);
      ctx.restore();
    });
  });

  polygon([[0.17, 0.62], [0.83, 0.62], [0.89, 0.68], [0.11, 0.68]],
    "#29334b", "rgba(176, 202, 255, 0.32)");
  ctx.strokeStyle = "rgba(119, 246, 225, 0.46)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(w * 0.13, h * 0.68);
  ctx.lineTo(w * 0.87, h * 0.68);
  ctx.stroke();

  ctx.save();
  ctx.setLineDash([4, 5]);
  ctx.strokeStyle = "rgba(119, 246, 225, 0.3)";
  ctx.lineWidth = 1;
  ctx.strokeRect(w * 0.32, h * 0.33, w * 0.36, h * 0.3);
  ctx.setLineDash([]);
  ctx.strokeStyle = "rgba(255, 200, 121, 0.75)";
  ctx.shadowColor = "#ffc879";
  ctx.shadowBlur = 9;
  ctx.beginPath();
  ctx.arc(w * 0.5, h * 0.52, Math.max(8, w * 0.018), 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(w * 0.5 - 4, h * 0.52);
  ctx.lineTo(w * 0.5 + 4, h * 0.52);
  ctx.moveTo(w * 0.5, h * 0.52 - 4);
  ctx.lineTo(w * 0.5, h * 0.52 + 4);
  ctx.stroke();
  ctx.restore();

  function drawTube(x, color, glow, tubeHeight, temperature) {
    const tubeWidth = w * 0.035;
    const base = h * 0.615;
    const tubeTop = base - tubeHeight;
    const left = x * w - tubeWidth / 2;
    const heat = Math.max(0, Math.min(1, (temperature - ANODE_START_TEMPERATURE) / (ANODE_MAX_TEMPERATURE - ANODE_START_TEMPERATURE)));
    const tubeGradient = ctx.createLinearGradient(left, 0, left + tubeWidth, 0);
    tubeGradient.addColorStop(0, "rgba(194, 221, 255, 0.04)");
    tubeGradient.addColorStop(0.5, "rgba(198, 225, 255, 0.23)");
    tubeGradient.addColorStop(1, "rgba(194, 221, 255, 0.04)");
    ctx.beginPath();
    ctx.moveTo(left, base);
    ctx.lineTo(left, tubeTop + tubeWidth * 0.48);
    ctx.quadraticCurveTo(left, tubeTop, x * w, tubeTop);
    ctx.quadraticCurveTo(left + tubeWidth, tubeTop, left + tubeWidth, tubeTop + tubeWidth * 0.48);
    ctx.lineTo(left + tubeWidth, base);
    ctx.closePath();
    ctx.fillStyle = tubeGradient;
    ctx.fill();
    ctx.save();
    ctx.globalAlpha = 0.08 + heat * 0.24;
    ctx.fillStyle = color;
    ctx.fillRect(left + tubeWidth * 0.2, tubeTop + tubeWidth * 0.55, tubeWidth * 0.6, base - tubeTop - tubeWidth * 0.55);
    ctx.restore();
    ctx.strokeStyle = "rgba(207, 231, 255, 0.5)";
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.save();
    ctx.shadowColor = glow;
    ctx.shadowBlur = 13 + heat * 15;
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x * w, tubeTop + tubeWidth * 0.5);
    ctx.lineTo(x * w, base - h * 0.025);
    ctx.stroke();
    ctx.restore();
    ctx.fillStyle = "#242d42";
    ctx.fillRect(left - 3, base, tubeWidth + 6, h * 0.035);
  }

  getActiveAnodes().forEach((anode) => {
    const temperature = anodeTemperatures[anode.key];
    const x = activeLevel >= 3 ? anode.expandedX : anode.x;
    const color = getAnodeColor(temperature);
    if (activeLevel >= 3 && temperature >= ANODE_WARNING_TEMPERATURE) {
      const heat = Math.min(1, (temperature - ANODE_WARNING_TEMPERATURE)
        / (ANODE_DANGER_TEMPERATURE - ANODE_WARNING_TEMPERATURE));
      ctx.save();
      ctx.globalAlpha = 0.08 + heat * 0.15;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.ellipse(x * w, h * 0.67, w * 0.045, h * 0.035, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 0.35 + heat * 0.4;
      ctx.setLineDash([4, 3]);
      ctx.strokeStyle = color;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(x * w, h * 0.67, w * 0.045, h * 0.035, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    drawTube(x, color, color, h * anode.height, temperature);
    if (activeLevel >= 3) {
      ctx.fillStyle = color;
      ctx.font = `${Math.max(6, Math.round(w * 0.01))}px monospace`;
      ctx.textAlign = "center";
      ctx.fillText(anode.label.slice(-1), x * w, h * 0.72);
    }
  });

  function drawInstrument(x, label, accent) {
    const boxWidth = w * 0.085;
    const boxHeight = h * 0.13;
    const left = x * w - boxWidth / 2;
    const top = h * 0.47;
    const caseGradient = ctx.createLinearGradient(left, top, left + boxWidth, top + boxHeight);
    caseGradient.addColorStop(0, "#37435d");
    caseGradient.addColorStop(1, "#131b2e");
    ctx.fillStyle = caseGradient;
    ctx.fillRect(left, top, boxWidth, boxHeight);
    ctx.strokeStyle = "rgba(190, 212, 255, 0.43)";
    ctx.lineWidth = 1;
    ctx.strokeRect(left, top, boxWidth, boxHeight);
    ctx.fillStyle = "#091321";
    ctx.fillRect(left + boxWidth * 0.14, top + boxHeight * 0.16, boxWidth * 0.72, boxHeight * 0.42);
    ctx.save();
    ctx.shadowColor = accent;
    ctx.shadowBlur = label === "TUNGSTEN" ? 14 : 9;
    ctx.fillStyle = accent;
    if (label === "TUNGSTEN") {
      ctx.strokeStyle = accent;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(left + boxWidth * 0.2, top + boxHeight * 0.37);
      for (let coil = 0; coil < 6; coil += 1) {
        ctx.lineTo(left + boxWidth * (0.25 + coil * 0.1), top + boxHeight * (coil % 2 === 0 ? 0.24 : 0.48));
      }
      ctx.lineTo(left + boxWidth * 0.8, top + boxHeight * 0.37);
      ctx.stroke();
    } else {
      ctx.fillRect(left + boxWidth * 0.2, top + boxHeight * 0.28, boxWidth * 0.6, 2);
    }
    ctx.restore();
    for (let dial = 0; dial < 3; dial += 1) {
      ctx.beginPath();
      ctx.arc(left + boxWidth * (0.24 + dial * 0.26), top + boxHeight * 0.77, Math.max(2, w * 0.004), 0, Math.PI * 2);
      ctx.fillStyle = dial === 1 ? accent : "#8795b2";
      ctx.fill();
    }
    ctx.fillStyle = "rgba(220, 232, 255, 0.72)";
    ctx.font = `${Math.max(6, Math.round(w * 0.012))}px monospace`;
    ctx.textAlign = "center";
    ctx.fillText(label, x * w, top + boxHeight + h * 0.05);
  }

  drawInstrument(0.16, "TUNGSTEN", "#ffc879");
  drawInstrument(0.92, "DETECTOR", "#77f6e1");

  const source = { x: 0.205, y: 0.52 };
  const detector = { x: 0.875, y: 0.52 };
  const upperArmPoints = [splitter, ...level.layout.upperIn];
  if (level.layout.upperBranchMain) upperArmPoints.push(branchSplitter, ...level.layout.upperBranchMain);
  upperArmPoints.push(upperMirror, ...level.layout.upperOut, recombiner);
  const opticalPaths = [
    { points: [source, splitter], color: "#ffc879", offset: 0 },
    { points: upperArmPoints, color: "#77f6e1", offset: 0.18, arm: "upper" },
    { points: [splitter, ...level.layout.lowerIn, lowerMirror, ...level.layout.lowerOut, recombiner], color: "#ad8bff", offset: 0.43, arm: "lower" },
    { points: [recombiner, detector], color: beamColor, offset: 0.67, output: true },
  ];
  if (level.layout.branchRoute) {
    opticalPaths.splice(opticalPaths.length - 1, 0, {
      points: [branchSplitter, branchMirror, ...level.layout.branchRoute, recombiner],
      color: "#ffc879",
      offset: armWavePhases.branch,
      arm: "branch",
    });
  }

  opticalPaths.forEach(({ points, color, offset, arm, output }) => {
    const outputVisibility = output ? 0.02 + match * 0.98 : 1;
    ctx.save();
    ctx.globalAlpha = (0.3 + match * 0.58) * outputVisibility;
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.beginPath();
    points.forEach((point, index) => {
      if (index === 0) ctx.moveTo(point.x * w, point.y * h);
      else ctx.lineTo(point.x * w, point.y * h);
    });
    ctx.strokeStyle = "rgba(5, 11, 22, 0.92)";
    ctx.lineWidth = Math.max(9, w * 0.038);
    ctx.stroke();
    ctx.strokeStyle = "rgba(145, 171, 215, 0.2)";
    ctx.lineWidth = Math.max(1, w * 0.002);
    ctx.stroke();
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.5 + match * 1.5;
    ctx.shadowColor = color;
    ctx.shadowBlur = 8 + match * 12;
    ctx.beginPath();
    points.forEach((point, index) => {
      if (index === 0) ctx.moveTo(point.x * w, point.y * h);
      else ctx.lineTo(point.x * w, point.y * h);
    });
    ctx.stroke();
    ctx.restore();

    const segments = [];
    let totalLength = 0;
    for (let index = 0; index < points.length - 1; index += 1) {
      const start = points[index];
      const end = points[index + 1];
      const length = Math.hypot((end.x - start.x) * w, (end.y - start.y) * h);
      segments.push({ start, end, length, startDistance: totalLength });
      totalLength += length;
    }

    [0, 0.5].forEach((pulseOffset) => {
      const pulsePhase = arm ? armWavePhases[arm] : elapsed * 0.32 + offset;
      const travelFraction = ((pulsePhase + pulseOffset) % 1 + 1) % 1;
      const remaining = travelFraction * totalLength;
      const segment = segments.find((item) => remaining <= item.startDistance + item.length) || segments[segments.length - 1];
      const localProgress = constrain((remaining - segment.startDistance) / segment.length, 0, 1);
      const pulseX = segment.start.x + (segment.end.x - segment.start.x) * localProgress;
      const pulseY = segment.start.y + (segment.end.y - segment.start.y) * localProgress;
      const radius = Math.max(3, w * 0.007);
      ctx.save();
      ctx.globalAlpha = (0.55 + match * 0.45) * outputVisibility;
      ctx.shadowColor = color;
      ctx.shadowBlur = 15;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(pulseX * w, pulseY * h, radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
  });

  laboratorySwitches.forEach((labSwitch) => {
    const { left, top, width: panelWidth, height: panelHeight } = getLaboratorySwitchRect(labSwitch, w, h);
    const reversed = labSwitch.arm === "upper" ? upperArmReversed : lowerArmReversed;
    const locked = isEmpSwitchLocked(labSwitch.arm);
    const accent = locked ? "#ff8296" : labSwitch.arm === "upper" ? "#77f6e1" : "#ad8bff";
    const railY = top + panelHeight * 0.77;
    const railLeft = left + panelWidth * 0.2;
    const railRight = left + panelWidth * 0.8;
    ctx.save();
    ctx.fillStyle = "rgba(8, 15, 29, 0.94)";
    ctx.fillRect(left, top, panelWidth, panelHeight);
    ctx.strokeStyle = locked || reversed ? accent : "rgba(164, 183, 219, 0.45)";
    ctx.lineWidth = 1;
    ctx.shadowColor = reversed ? accent : "transparent";
    ctx.shadowBlur = reversed ? 10 : 0;
    ctx.strokeRect(left, top, panelWidth, panelHeight);
    ctx.shadowBlur = 0;
    ctx.fillStyle = "rgba(230, 239, 255, 0.84)";
    ctx.font = `${Math.max(6, Math.round(w * 0.009))}px monospace`;
    ctx.textAlign = "center";
    ctx.fillText(labSwitch.label, left + panelWidth / 2, top + panelHeight * 0.27);
    ctx.fillStyle = locked || reversed ? accent : "rgba(169, 184, 209, 0.8)";
    ctx.fillText(locked ? `LOCKED ${Math.ceil(empLockRemaining)}s` : reversed ? "ACTIVE" : "INACTIVE", left + panelWidth / 2, top + panelHeight * 0.46);
    ctx.fillText(locked ? "EMP HOLD" : reversed ? "REVERSED" : "FORWARD", left + panelWidth / 2, top + panelHeight * 0.63);
    ctx.strokeStyle = "rgba(148, 166, 199, 0.65)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(railLeft, railY);
    ctx.lineTo(railRight, railY);
    ctx.stroke();
    const leverX = reversed ? railRight : railLeft;
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(leverX, railY);
    ctx.lineTo(leverX + (reversed ? -2 : 2), railY - panelHeight * 0.13);
    ctx.stroke();
    ctx.fillStyle = locked || reversed ? accent : "#a9b8d1";
    ctx.beginPath();
    ctx.arc(leverX, railY, Math.max(2, w * 0.003), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });

  if (empWarning || empPulseRemaining > 0) {
    const pulseActive = empPulseRemaining > 0;
    const flash = pulseActive ? 0.28 : 0.07 + (Math.sin(sceneElapsed * 11) + 1) * 0.045;
    ctx.save();
    ctx.fillStyle = `rgba(113, 24, 43, ${flash})`;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = pulseActive ? "#ff8296" : "#ffc879";
    ctx.lineWidth = pulseActive ? 4 : 2;
    ctx.setLineDash(pulseActive ? [] : [9, 7]);
    ctx.shadowColor = pulseActive ? "#ff526f" : "#ffc879";
    ctx.shadowBlur = pulseActive ? 22 : 12;
    ctx.strokeRect(5, 5, w - 10, h - 10);
    ctx.setLineDash([]);
    ctx.fillStyle = pulseActive ? "#ffdce3" : "#ffe2b5";
    ctx.font = `${Math.max(9, Math.round(w * 0.017))}px monospace`;
    ctx.textAlign = "center";
    ctx.fillText(pulseActive ? "EMP DISCHARGE" : "EMP WARNING", w * 0.5, h * 0.16);
    ctx.restore();
  }

  if (cancellationRipple) {
    const progress = (performance.now() - cancellationRipple.startedAt) / cancellationRipple.duration;
    if (progress >= 1) {
      cancellationRipple = null;
    } else {
      [0, 0.34, 0.68].forEach((offset) => {
        const ringProgress = Math.max(0, Math.min(1, (progress - offset * 0.22) / (1 - offset * 0.22)));
        const radius = w * (0.015 + ringProgress * 0.23);
        ctx.save();
        ctx.globalAlpha = (1 - ringProgress) * 0.8;
        ctx.strokeStyle = ringProgress < 0.5 ? "#fff0c8" : "#77f6e1";
        ctx.lineWidth = 2 - ringProgress;
        ctx.shadowColor = "#ffc879";
        ctx.shadowBlur = 18;
        ctx.beginPath();
        ctx.arc(recombiner.x * w, recombiner.y * h, radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      });
    }
  }

  getVisibleOpticalNodes().forEach(({ node, label, type, color }) => {
    const x = node.x * w;
    const y = node.y * h;
    const radius = Math.max(8, w * 0.016);
    const selected = node === activeNode;
    ctx.save();
    ctx.globalAlpha = 0.48;
    ctx.fillStyle = color;
    ctx.shadowColor = color;
    ctx.shadowBlur = selected ? 24 : 15;
    ctx.beginPath();
    ctx.arc(x, y, radius * 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.shadowColor = color;
    ctx.shadowBlur = selected ? 20 : 13;
    ctx.fillStyle = "#111a2b";
    ctx.strokeStyle = color;
    ctx.lineWidth = selected ? 2.5 : 1.75;
    ctx.beginPath();
    if (type === "splitter") {
      ctx.moveTo(x, y - radius);
      ctx.lineTo(x + radius * 0.72, y);
      ctx.lineTo(x, y + radius);
      ctx.lineTo(x - radius * 0.72, y);
      ctx.closePath();
    } else {
      ctx.rect(x - radius * 0.82, y - radius * 0.35, radius * 1.64, radius * 0.7);
    }
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    if (selected) {
      ctx.save();
      ctx.setLineDash([3, 3]);
      ctx.strokeStyle = "rgba(255, 255, 255, 0.7)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(x, y, radius * 1.45, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    ctx.fillStyle = "rgba(231, 240, 255, 0.83)";
    ctx.font = `${Math.max(6, Math.round(w * 0.011))}px monospace`;
    ctx.textAlign = "center";
    ctx.fillText(label, x, y + radius * 2.1);
  });
}

function constrain(value, minimum, maximum) {
  return Math.min(maximum, Math.max(minimum, value));
}

function getChannelDirection(index) {
  switch (waveDirection.value) {
    case "top-down":
      return 1;
    case "bottom-up":
      return -1;
    case "counterflow":
      return index < 2 ? 1 : -1;
    default:
      return index % 2 === 0 ? 1 : -1;
  }
}

function animateSplitter(timestamp) {
  const delta = lastAnimationTime
    ? Math.min((timestamp - lastAnimationTime) / 1000, 0.05)
    : 1 / 60;
  lastAnimationTime = timestamp;
  const speed = Number(waveSpeed.value);
  updateEmpPulse(delta);
  updateAnodeTemperatures(delta, speed);
  if (!gameOver) {
    timeRemaining = Math.max(0, timeRemaining - delta);
    updateRunHud();
    if (timeRemaining === 0) endGame("time");
  }
  sceneElapsed += delta * speed;
  channelPhases.forEach((phase, index) => {
    channelPhases[index] = ((phase + delta * speed * 0.42 * getChannelDirection(index)) % 1 + 1) % 1;
  });
  armWavePhases.upper = ((armWavePhases.upper + delta * speed * 0.32 * (upperArmReversed ? -1 : 1)) % 1 + 1) % 1;
  armWavePhases.lower = ((armWavePhases.lower + delta * speed * 0.32 * (lowerArmReversed ? -1 : 1)) % 1 + 1) % 1;
  armWavePhases.branch = ((armWavePhases.branch + delta * speed * 0.32 * (branchArmReversed ? -1 : 1)) % 1 + 1) % 1;

  const right = heldMovementKeys.has("arrowright") || heldMovementKeys.has("d");
  const left = heldMovementKeys.has("arrowleft") || heldMovementKeys.has("a");
  const down = heldMovementKeys.has("arrowdown") || heldMovementKeys.has("s");
  const up = heldMovementKeys.has("arrowup") || heldMovementKeys.has("w");
  const xDirection = Number(right) - Number(left);
  const yDirection = Number(down) - Number(up);
  const directionLength = Math.hypot(xDirection, yDirection) || 1;
  const activeBounds = opticalNodes.find((item) => item.node === activeNode).bounds;
  activeNode.targetX = constrain(activeNode.targetX + (xDirection / directionLength) * delta * 0.42, activeBounds.minX, activeBounds.maxX);
  activeNode.targetY = constrain(activeNode.targetY + (yDirection / directionLength) * delta * 0.42, activeBounds.minY, activeBounds.maxY);

  const easing = 1 - Math.exp(-14 * delta);
  getVisibleOpticalNodes().forEach(({ node }) => {
    node.x += (node.targetX - node.x) * easing;
    node.y += (node.targetY - node.y) * easing;
  });
  if (cancellationAwarded && getDestructivePhaseError() > 0.45) cancellationAwarded = false;
  drawLabScene(Number(phaseControl.value), sceneElapsed);
  drawMeter(Number(phaseControl.value));

  if (!gameScreen.hidden && !gameOver) {
    animationFrame = requestAnimationFrame(animateSplitter);
  } else {
    animationFrame = 0;
    lastAnimationTime = 0;
  }
}

function requestSplitterAnimation() {
  if (!animationFrame) animationFrame = requestAnimationFrame(animateSplitter);
}

function setNodeTargetFromPointer(event) {
  const rect = labCanvas.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  const opticalNode = opticalNodes.find((item) => item.node === activeNode);
  activeNode.targetX = constrain((event.clientX - rect.left) / rect.width, opticalNode.bounds.minX, opticalNode.bounds.maxX);
  activeNode.targetY = constrain((event.clientY - rect.top) / rect.height, opticalNode.bounds.minY, opticalNode.bounds.maxY);
  requestSplitterAnimation();
}

labCanvas.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  if (["arrowup", "arrowdown", "arrowleft", "arrowright", "w", "a", "s", "d"].includes(key)) {
    event.preventDefault();
    heldMovementKeys.add(key);
    requestSplitterAnimation();
  }
});

labCanvas.addEventListener("keyup", (event) => {
  heldMovementKeys.delete(event.key.toLowerCase());
});

labCanvas.addEventListener("blur", () => heldMovementKeys.clear());
labCanvas.addEventListener("pointerdown", (event) => {
  const rect = labCanvas.getBoundingClientRect();
  const pointerX = (event.clientX - rect.left) / rect.width;
  const pointerY = (event.clientY - rect.top) / rect.height;
  const hitSwitch = getLaboratorySwitchAtPointer(event, rect);
  if (hitSwitch) {
    toggleArmWaveDirection(hitSwitch.arm);
    labCanvas.focus();
    return;
  }
  const nearestNode = getVisibleOpticalNodes()
    .map(({ node }) => ({
      node,
      distance: Math.hypot((node.x - pointerX) * rect.width, (node.y - pointerY) * rect.height),
    }))
    .sort((first, second) => first.distance - second.distance)[0];
  if (!nearestNode || nearestNode.distance > Math.max(24, rect.width * 0.04)) return;

  setActiveNode(nearestNode.node);
  pointerDragging = true;
  labCanvas.classList.add("is-dragging");
  labCanvas.setPointerCapture(event.pointerId);
  labCanvas.focus();
  setNodeTargetFromPointer(event);
});
labCanvas.addEventListener("pointermove", (event) => {
  if (pointerDragging) {
    setNodeTargetFromPointer(event);
  } else {
    const rect = labCanvas.getBoundingClientRect();
    const labSwitch = getLaboratorySwitchAtPointer(event, rect);
    labCanvas.style.cursor = labSwitch
      ? isEmpSwitchLocked(labSwitch.arm) ? "not-allowed" : "pointer"
      : "";
  }
});
labCanvas.addEventListener("pointerup", (event) => {
  if (pointerDragging) setNodeTargetFromPointer(event);
  pointerDragging = false;
  labCanvas.classList.remove("is-dragging");
});
labCanvas.addEventListener("pointercancel", () => {
  pointerDragging = false;
  labCanvas.classList.remove("is-dragging");
});
labCanvas.addEventListener("pointerleave", () => {
  if (!pointerDragging) labCanvas.style.cursor = "";
});
window.addEventListener("blur", () => heldMovementKeys.clear());

function resizeLabCanvas() {
  drawLabScene(Number(phaseControl.value), sceneElapsed);
}

if ("ResizeObserver" in window) {
  const labResizeObserver = new ResizeObserver(resizeLabCanvas);
  labResizeObserver.observe(labViewport);
} else {
  window.addEventListener("resize", resizeLabCanvas);
}

function showGame() {
  configureLevelNodeBounds();
  levelMenu.hidden = true;
  levelButton.setAttribute("aria-expanded", "false");
  titleScreen.hidden = true;
  gameScreen.hidden = false;
  experimentLevel.textContent = `SEQUENCE ${levels[activeLevel].number}`;
  experimentCopy.textContent = levels[activeLevel].description || defaultExperimentCopy;
  phaseGoal.textContent = levels[activeLevel].phaseGoal || defaultPhaseGoal;
  phaseControl.value = "50";
  phaseValue.value = "50%";
  const branchNodeStarts = activeLevel === 4
    ? [[branchSplitter, 0.64, 0.62], [branchMirror, 0.7, 0.68]]
    : [[branchSplitter, 0.64, 0.4], [branchMirror, 0.72, 0.4]];
  const mirrorNodeStarts = activeLevel === 4
    ? [[upperMirror, 0.78, 0.25], [lowerMirror, 0.78, 0.76]]
    : [[upperMirror, 0.72, 0.3], [lowerMirror, 0.72, 0.74]];
  [
    [splitter, 0.5, 0.52],
    ...mirrorNodeStarts,
    [recombiner, 0.82, 0.52],
    ...branchNodeStarts,
  ].forEach(([node, x, y]) => {
    node.x = x;
    node.y = y;
    node.targetX = x;
    node.targetY = y;
  });
  activeNode = splitter;
  selectedNodeLabel.textContent = "BS 01";
  phaseShift.value = "0";
  phaseShiftValue.value = "0°";
  upperArmReversed = false;
  lowerArmReversed = false;
  branchArmReversed = false;
  branchFlowSwitch.hidden = activeLevel !== 1 && activeLevel !== 4;
  lastUsedArm = null;
  usedArmSwitches.clear();
  finalCancellationAchieved = false;
  empCycleArmed = false;
  empCycleElapsed = 0;
  empLockedArm = null;
  empLockRemaining = 0;
  empWarning = false;
  empPulseRemaining = 0;
  empUiSignature = "";
  anodeTemperatures = {
    upper: ANODE_START_TEMPERATURE,
    lower: ANODE_START_TEMPERATURE,
    left: ANODE_START_TEMPERATURE,
    right: ANODE_START_TEMPERATURE,
  };
  anodeUiSignature = "";
  score = 0;
  timeRemaining = MISSION_DURATION;
  lives = STARTING_LIVES;
  gameOver = false;
  anodeLifePenaltyApplied = false;
  updateScoreDisplay();
  updateRunHud();
  cancellationAwarded = false;
  cancellationRipple = null;
  startTutorial();
  syncArmSwitchState("upper");
  syncArmSwitchState("lower");
  syncArmSwitchState("branch");
  updateEmpMonitor();
  updateAnodeMonitor();
  armWavePhases.upper = 0.18;
  armWavePhases.lower = 0.43;
  armWavePhases.branch = 0.61;
  sceneElapsed = 0;
  channelPhases[0] = 0;
  channelPhases[1] = 0.23;
  channelPhases[2] = 0.46;
  channelPhases[3] = 0.69;
  gameMessage.textContent = activeLevel === 0
    ? "Guided Laboratory ready — follow the three-step field guide."
    : activeLevel === 1
      ? "Multi-wave Array ready — route all three optical paths and watch for EMP warnings."
      : activeLevel === 2
        ? "EMP Laboratory ready — watch the faster pulse cycle and align cancellation precisely."
        : activeLevel === 3
          ? "Overheating Chamber ready — monitor four anodes and adjust wave speed before they go critical."
          : "Final Interferometer Challenge ready — engage every path and survive the chamber systems.";
  gameMessage.classList.remove("success");
  resizeLabCanvas();
  drawMeter(Number(phaseControl.value));
  requestSplitterAnimation();
  labCanvas.focus();
}

playButton.addEventListener("click", showGame);
tutorialNextButton.addEventListener("click", () => {
  const steps = levels[activeLevel].tutorial;
  if (!steps || tutorialStepIndex >= steps.length - 1) {
    tutorialGuide.hidden = true;
    gameMessage.textContent = "Guide complete — experiment with the wave splitter and channel mirrors.";
    return;
  }
  tutorialStepIndex += 1;
  renderTutorialStep();
});
tutorialSkipButton.addEventListener("click", () => {
  tutorialGuide.hidden = true;
  gameMessage.textContent = "Guide skipped — experiment with the wave splitter and channel mirrors.";
});
restartGameButton.addEventListener("click", () => {
  gameOverDialog.close();
  showGame();
});
returnTitleButton.addEventListener("click", () => {
  gameOverDialog.close();
  backButton.click();
});

levelButton.addEventListener("click", () => {
  const isExpanded = levelButton.getAttribute("aria-expanded") === "true";
  levelButton.setAttribute("aria-expanded", String(!isExpanded));
  levelMenu.hidden = isExpanded;
});

levelOptions.forEach((option) => {
  option.addEventListener("click", () => {
    activeLevel = Number(option.dataset.level);
    configureLevelNodeBounds();
    selectedLevelLabel.textContent = levels[activeLevel].number;
    levelOptions.forEach((levelOption) => {
      levelOption.classList.toggle("is-selected", levelOption === option);
    });
    levelButton.setAttribute("aria-expanded", "false");
    levelMenu.hidden = true;
    levelButton.focus();
  });
});

instructionsButton.addEventListener("click", () => {
  levelMenu.hidden = true;
  levelButton.setAttribute("aria-expanded", "false");
  instructionsDialog.showModal();
});
closeInstructionsButton.addEventListener("click", () => instructionsDialog.close());
dialogPlayButton.addEventListener("click", () => {
  instructionsDialog.close();
  showGame();
});
instructionsDialog.addEventListener("click", (event) => {
  if (event.target === instructionsDialog) instructionsDialog.close();
});

backButton.addEventListener("click", () => {
  if (animationFrame) cancelAnimationFrame(animationFrame);
  animationFrame = 0;
  lastAnimationTime = 0;
  heldMovementKeys.clear();
  gameScreen.hidden = true;
  titleScreen.hidden = false;
  playButton.focus();
});

waveSpeed.addEventListener("input", () => {
  waveSpeedValue.value = `${Number(waveSpeed.value).toFixed(1)}×`;
});

phaseShift.addEventListener("input", () => {
  phaseShiftValue.value = `${Number(phaseShift.value)}°`;
  drawLabScene(Number(phaseControl.value), sceneElapsed);
  drawMeter(Number(phaseControl.value));
});

cancelButton.addEventListener("click", () => {
  const phaseError = getDestructivePhaseError();
  if (phaseError > getCancellationTolerance()) {
    loseLife("Mistimed cancellation attempt.");
    return;
  }
  if (cancellationAwarded) {
    gameMessage.textContent = "This wave pair was already cancelled. Shift phase away, then align it again.";
    gameMessage.classList.remove("success");
    return;
  }

  cancellationAwarded = true;
  if (activeLevel === 4) finalCancellationAchieved = true;
  cancellationRipple = { startedAt: performance.now(), duration: 1100 };
  awardPoints(100);
  gameMessage.textContent = "RIPPLE CANCELLED — +100 POINTS.";
  gameMessage.classList.add("success");
  drawLabScene(Number(phaseControl.value), sceneElapsed);
});

upperFlowSwitch.addEventListener("click", () => {
  toggleArmWaveDirection("upper");
});

lowerFlowSwitch.addEventListener("click", () => {
  toggleArmWaveDirection("lower");
});

branchFlowSwitch.addEventListener("click", () => {
  toggleArmWaveDirection("branch");
});

phaseControl.addEventListener("input", () => {
  const value = Number(phaseControl.value);
  phaseValue.value = `${value}%`;
  gameMessage.textContent = "Balance both optical arms, align BS 01, then tune the filament.";
  gameMessage.classList.remove("success");
  drawLabScene(value, sceneElapsed);
  drawMeter(value);
});

lockButton.addEventListener("click", () => {
  const phaseError = Math.abs(calculatePhaseError(Number(phaseControl.value), levels[activeLevel].target));
  const splitterAligned = Math.abs(splitter.x - 0.5) <= 0.03 && Math.abs(splitter.y - 0.52) <= 0.04;
  const pathsBalanced = Math.abs(measureArmDifference()) <= 0.025;
  if (!splitterAligned) {
    gameMessage.textContent = "Move beam splitter 01 back to the central alignment reticle.";
    gameMessage.classList.remove("success");
  } else if (!pathsBalanced) {
    gameMessage.textContent = "Adjust the mirror nodes until both optical arms are balanced.";
    gameMessage.classList.remove("success");
  } else if (phaseError <= 0.3) {
    const allSwitchesUsed = ["upper", "lower", "branch"].every((arm) => usedArmSwitches.has(arm));
    if (activeLevel === 4 && !allSwitchesUsed) {
      gameMessage.textContent = "Activate the upper, lower, and BRANCH C switches before the final lock.";
      gameMessage.classList.remove("success");
    } else if (activeLevel === 4 && empCycleElapsed < getEmpInterval()) {
      gameMessage.textContent = "Survive one complete EMP pulse before locking the final fringe.";
      gameMessage.classList.remove("success");
    } else if (activeLevel === 4 && !finalCancellationAchieved) {
      gameMessage.textContent = "Cancel one ripple successfully before locking the final fringe.";
      gameMessage.classList.remove("success");
    } else if (activeLevel === 4 && getAnodeSeverity() === "danger") {
      gameMessage.textContent = "Cool the critical anodes below 100°C before locking the final fringe.";
      gameMessage.classList.remove("success");
    } else {
      gameMessage.textContent = `FRINGE LOCKED — ${levels[activeLevel].name} complete.`;
      gameMessage.classList.add("success");
      if (activeLevel === 4) showFinalVictory();
    }
  } else {
    gameMessage.textContent = "Not quite. Tune the filament until the waves align.";
    gameMessage.classList.remove("success");
  }
});

replayFinalButton.addEventListener("click", () => {
  finalVictoryDialog.close();
  showGame();
});

victoryReturnButton.addEventListener("click", () => {
  finalVictoryDialog.close();
  backButton.click();
});

finalVictoryDialog.addEventListener("cancel", (event) => {
  event.preventDefault();
});

drawMeter(Number(phaseControl.value));
