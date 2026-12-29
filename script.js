const titleScreen = document.querySelector("#title-screen");
const gameScreen = document.querySelector("#game-screen");
const playButton = document.querySelector("#play-button");
const backButton = document.querySelector("#back-button");
const lockButton = document.querySelector("#lock-button");
const levelButton = document.querySelector("#level-button");
const levelMenu = document.querySelector("#level-menu");
const selectedLevelLabel = document.querySelector("#selected-level");
const levelOptions = document.querySelectorAll(".level-option");
const experimentLevel = document.querySelector("#experiment-level");
const instructionsButton = document.querySelector("#instructions-button");
const instructionsDialog = document.querySelector("#instructions-dialog");
const closeInstructionsButton = document.querySelector("#close-instructions");
const dialogPlayButton = document.querySelector("#dialog-play");
const phaseControl = document.querySelector("#phase-control");
const phaseValue = document.querySelector("#phase-value");
const gameMessage = document.querySelector("#game-message");
const meter = document.querySelector("#interference-meter");
const context = meter.getContext("2d");

const levels = [
  { number: "01", name: "FIRST LIGHT", target: 72 },
  { number: "02", name: "PHASE SHIFT", target: 34 },
  { number: "03", name: "DEEP FIELD", target: 87 },
];
let activeLevel = 0;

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

  const phase = ((value - targetPhase) / 100) * Math.PI * 2;
  const amplitude = 10 + (1 - Math.abs(value - targetPhase) / 100) * 55;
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

  const combinedAmplitude = Math.max(4, amplitude * (1 + Math.cos(phase)) / 2);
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

function showGame() {
  levelMenu.hidden = true;
  levelButton.setAttribute("aria-expanded", "false");
  titleScreen.hidden = true;
  gameScreen.hidden = false;
  experimentLevel.textContent = `SEQUENCE ${levels[activeLevel].number}`;
  phaseControl.value = "50";
  phaseValue.value = "50%";
  gameMessage.textContent = "Adjust the tension, then lock the fringe.";
  gameMessage.classList.remove("success");
  drawMeter(Number(phaseControl.value));
  phaseControl.focus();
}

playButton.addEventListener("click", showGame);

levelButton.addEventListener("click", () => {
  const isExpanded = levelButton.getAttribute("aria-expanded") === "true";
  levelButton.setAttribute("aria-expanded", String(!isExpanded));
  levelMenu.hidden = isExpanded;
});

levelOptions.forEach((option) => {
  option.addEventListener("click", () => {
    activeLevel = Number(option.dataset.level);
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
  gameScreen.hidden = true;
  titleScreen.hidden = false;
  playButton.focus();
});

phaseControl.addEventListener("input", () => {
  const value = Number(phaseControl.value);
  phaseValue.value = `${value}%`;
  gameMessage.textContent = "Adjust the tension, then lock the fringe.";
  gameMessage.classList.remove("success");
  drawMeter(value);
});

lockButton.addEventListener("click", () => {
  const difference = Math.abs(Number(phaseControl.value) - levels[activeLevel].target);
  if (difference <= 5) {
    gameMessage.textContent = `FRINGE LOCKED — ${levels[activeLevel].name} complete.`;
    gameMessage.classList.add("success");
  } else {
    gameMessage.textContent = "Not quite. Tune the filament until the waves align.";
    gameMessage.classList.remove("success");
  }
});

drawMeter(Number(phaseControl.value));
