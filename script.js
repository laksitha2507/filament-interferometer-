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
const labCanvas = document.querySelector("#lab-canvas");
const labViewport = document.querySelector(".lab-viewport");
const labContext = labCanvas.getContext("2d");
const beamIntensity = document.querySelector("#beam-intensity");
const waveDirection = document.querySelector("#wave-direction");
const waveSpeed = document.querySelector("#wave-speed");
const waveSpeedValue = document.querySelector("#wave-speed-value");

const levels = [
  { number: "01", name: "FIRST LIGHT", target: 72 },
  { number: "02", name: "PHASE SHIFT", target: 34 },
  { number: "03", name: "DEEP FIELD", target: 87 },
];
const splitter = { x: 0.38, y: 0.42, targetX: 0.38, targetY: 0.42 };
const splitterBounds = { minX: 0.35, maxX: 0.65, minY: 0.39, maxY: 0.58 };
const channelPhases = [0, 0.23, 0.46, 0.69];
const heldMovementKeys = new Set();
let activeLevel = 0;
let animationFrame = 0;
let lastAnimationTime = 0;
let sceneElapsed = 0;
let pointerDragging = false;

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
  const target = levels[activeLevel].target;
  const match = Math.max(0, 1 - Math.abs(tension - target) / 50);
  const beamColor = match > 0.72 ? "#77f6e1" : "#ad8bff";
  const splitterX = splitter.x * w;
  const splitterY = splitter.y * h;
  beamIntensity.textContent = `${Math.round(match * 100)}%`;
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

  function drawTube(x, color, glow, tubeHeight) {
    const tubeWidth = w * 0.035;
    const base = h * 0.615;
    const tubeTop = base - tubeHeight;
    const left = x * w - tubeWidth / 2;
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
    ctx.strokeStyle = "rgba(207, 231, 255, 0.5)";
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.save();
    ctx.shadowColor = glow;
    ctx.shadowBlur = 13;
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

  drawTube(0.37, "#77f6e1", "rgba(70, 255, 221, 0.8)", h * 0.19);
  drawTube(0.63, "#ad8bff", "rgba(155, 100, 255, 0.8)", h * 0.22);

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
    ctx.shadowBlur = 9;
    ctx.fillStyle = accent;
    ctx.fillRect(left + boxWidth * 0.2, top + boxHeight * 0.28, boxWidth * 0.6, 2);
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

  drawInstrument(0.2, "EMITTER", "#77f6e1");
  drawInstrument(0.8, "SENSOR", "#ffc879");

  ctx.save();
  ctx.globalAlpha = 0.55 + match * 0.45;
  ctx.strokeStyle = beamColor;
  ctx.lineWidth = 1.5 + match * 2;
  ctx.shadowColor = beamColor;
  ctx.shadowBlur = 7 + match * 16;
  ctx.beginPath();
  ctx.moveTo(w * 0.2425, h * 0.52);
  ctx.lineTo(splitterX, splitterY);
  ctx.lineTo(w * 0.7575, h * 0.52);
  ctx.stroke();
  ctx.restore();

  const beamSegments = [
    { from: [0.2425, 0.52], to: [splitter.x, splitter.y] },
    { from: [splitter.x, splitter.y], to: [0.7575, 0.52] },
  ];
  const beamProgress = (elapsed * 0.3) % 1;
  const beamSegmentIndex = beamProgress < 0.5 ? 0 : 1;
  const segmentProgress = beamProgress < 0.5 ? beamProgress * 2 : (beamProgress - 0.5) * 2;
  const beamSegment = beamSegments[beamSegmentIndex];
  const particleX = beamSegment.from[0] + (beamSegment.to[0] - beamSegment.from[0]) * segmentProgress;
  const particleY = beamSegment.from[1] + (beamSegment.to[1] - beamSegment.from[1]) * segmentProgress;
  const particleRadius = Math.max(3, w * 0.008);
  ctx.save();
  ctx.globalAlpha = 0.55 + match * 0.45;
  ctx.shadowColor = beamColor;
  ctx.shadowBlur = 18;
  ctx.fillStyle = beamColor;
  ctx.beginPath();
  ctx.arc(w * particleX, h * particleY, particleRadius, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  [[0.2, "#77f6e1"], [0.8, "#ffc879"]].forEach(([x, color]) => {
    ctx.beginPath();
    ctx.arc(w * x, h * 0.52, Math.max(3, w * 0.008), 0, Math.PI * 2);
    ctx.fillStyle = "#0b1325";
    ctx.fill();
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.5;
    ctx.shadowColor = color;
    ctx.shadowBlur = 9;
    ctx.stroke();
    ctx.shadowBlur = 0;
  });

  const splitterRadius = Math.max(9, w * 0.019);
  const splitterGlow = ctx.createRadialGradient(splitterX, splitterY, 0, splitterX, splitterY, splitterRadius * 2.8);
  splitterGlow.addColorStop(0, "rgba(119, 246, 225, 0.38)");
  splitterGlow.addColorStop(1, "rgba(119, 246, 225, 0)");
  ctx.fillStyle = splitterGlow;
  ctx.fillRect(splitterX - splitterRadius * 3, splitterY - splitterRadius * 3, splitterRadius * 6, splitterRadius * 6);

  const crystalGradient = ctx.createLinearGradient(splitterX - splitterRadius, splitterY - splitterRadius, splitterX + splitterRadius, splitterY + splitterRadius);
  crystalGradient.addColorStop(0, "#e1fff7");
  crystalGradient.addColorStop(0.48, "#77f6e1");
  crystalGradient.addColorStop(1, "#ad8bff");
  ctx.save();
  ctx.shadowColor = beamColor;
  ctx.shadowBlur = 16 + match * 12;
  ctx.beginPath();
  ctx.moveTo(splitterX, splitterY - splitterRadius);
  ctx.lineTo(splitterX + splitterRadius * 0.72, splitterY);
  ctx.lineTo(splitterX, splitterY + splitterRadius);
  ctx.lineTo(splitterX - splitterRadius * 0.72, splitterY);
  ctx.closePath();
  ctx.fillStyle = crystalGradient;
  ctx.fill();
  ctx.strokeStyle = "#e3fff8";
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.restore();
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
  sceneElapsed += delta * speed;
  channelPhases.forEach((phase, index) => {
    channelPhases[index] = ((phase + delta * speed * 0.42 * getChannelDirection(index)) % 1 + 1) % 1;
  });

  const right = heldMovementKeys.has("arrowright") || heldMovementKeys.has("d");
  const left = heldMovementKeys.has("arrowleft") || heldMovementKeys.has("a");
  const down = heldMovementKeys.has("arrowdown") || heldMovementKeys.has("s");
  const up = heldMovementKeys.has("arrowup") || heldMovementKeys.has("w");
  const xDirection = Number(right) - Number(left);
  const yDirection = Number(down) - Number(up);
  const directionLength = Math.hypot(xDirection, yDirection) || 1;
  splitter.targetX = constrain(splitter.targetX + (xDirection / directionLength) * delta * 0.42, splitterBounds.minX, splitterBounds.maxX);
  splitter.targetY = constrain(splitter.targetY + (yDirection / directionLength) * delta * 0.42, splitterBounds.minY, splitterBounds.maxY);

  const easing = 1 - Math.exp(-14 * delta);
  splitter.x += (splitter.targetX - splitter.x) * easing;
  splitter.y += (splitter.targetY - splitter.y) * easing;
  drawLabScene(Number(phaseControl.value), sceneElapsed);

  if (!gameScreen.hidden) {
    animationFrame = requestAnimationFrame(animateSplitter);
  } else {
    animationFrame = 0;
    lastAnimationTime = 0;
  }
}

function requestSplitterAnimation() {
  if (!animationFrame) animationFrame = requestAnimationFrame(animateSplitter);
}

function setSplitterTargetFromPointer(event) {
  const rect = labCanvas.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  splitter.targetX = constrain((event.clientX - rect.left) / rect.width, splitterBounds.minX, splitterBounds.maxX);
  splitter.targetY = constrain((event.clientY - rect.top) / rect.height, splitterBounds.minY, splitterBounds.maxY);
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
  pointerDragging = true;
  labCanvas.classList.add("is-dragging");
  labCanvas.setPointerCapture(event.pointerId);
  setSplitterTargetFromPointer(event);
});
labCanvas.addEventListener("pointermove", (event) => {
  if (pointerDragging) setSplitterTargetFromPointer(event);
});
labCanvas.addEventListener("pointerup", (event) => {
  if (pointerDragging) setSplitterTargetFromPointer(event);
  pointerDragging = false;
  labCanvas.classList.remove("is-dragging");
});
labCanvas.addEventListener("pointercancel", () => {
  pointerDragging = false;
  labCanvas.classList.remove("is-dragging");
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
  levelMenu.hidden = true;
  levelButton.setAttribute("aria-expanded", "false");
  titleScreen.hidden = true;
  gameScreen.hidden = false;
  experimentLevel.textContent = `SEQUENCE ${levels[activeLevel].number}`;
  phaseControl.value = "50";
  phaseValue.value = "50%";
  splitter.x = 0.38;
  splitter.y = 0.42;
  splitter.targetX = splitter.x;
  splitter.targetY = splitter.y;
  sceneElapsed = 0;
  channelPhases[0] = 0;
  channelPhases[1] = 0.23;
  channelPhases[2] = 0.46;
  channelPhases[3] = 0.69;
  gameMessage.textContent = "Align the splitter with the reticle, then tune the filament.";
  gameMessage.classList.remove("success");
  resizeLabCanvas();
  drawMeter(Number(phaseControl.value));
  requestSplitterAnimation();
  labCanvas.focus();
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

phaseControl.addEventListener("input", () => {
  const value = Number(phaseControl.value);
  phaseValue.value = `${value}%`;
  gameMessage.textContent = "Align the splitter with the reticle, then tune the filament.";
  gameMessage.classList.remove("success");
  drawLabScene(value, sceneElapsed);
  drawMeter(value);
});

lockButton.addEventListener("click", () => {
  const difference = Math.abs(Number(phaseControl.value) - levels[activeLevel].target);
  const splitterAligned = Math.abs(splitter.x - 0.5) <= 0.03 && Math.abs(splitter.y - 0.52) <= 0.04;
  if (!splitterAligned) {
    gameMessage.textContent = "Move the wave splitter into the center reticle first.";
    gameMessage.classList.remove("success");
  } else if (difference <= 5) {
    gameMessage.textContent = `FRINGE LOCKED — ${levels[activeLevel].name} complete.`;
    gameMessage.classList.add("success");
  } else {
    gameMessage.textContent = "Not quite. Tune the filament until the waves align.";
    gameMessage.classList.remove("success");
  }
});

drawMeter(Number(phaseControl.value));
