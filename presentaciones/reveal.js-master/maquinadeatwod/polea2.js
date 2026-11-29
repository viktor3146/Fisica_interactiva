// ============ INICIALIZACION DE VARIABLES ============
const canvas = document.getElementById('simulationCanvas');
const ctx = canvas.getContext('2d');

// Elementos del DOM
const mass1Input = document.getElementById('mass1');
const mass2Input = document.getElementById('mass2');
const gravityInput = document.getElementById('gravity');
const ropeLengthInput = document.getElementById('ropeLength');
const mass1Value = document.getElementById('mass1Value');
const mass2Value = document.getElementById('mass2Value');
const gravityValue = document.getElementById('gravityValue');
const ropeLengthValue = document.getElementById('ropeLengthValue');
const startBtn = document.getElementById('startBtn');
const resetBtn = document.getElementById('resetBtn');

// BOTON DCL
const toggleDclBtn = document.getElementById('toggleDclBtn');
let showDCL = false;

// Resultados
const accelerationResult = document.getElementById('accelerationResult');
const tensionResult = document.getElementById('tensionResult');
const velocityResult = document.getElementById('velocityResult');
const displacementResult = document.getElementById('displacementResult');
const directionText = document.getElementById('directionText');
const mass1Arrow = document.getElementById('mass1Arrow');
const mass2Arrow = document.getElementById('mass2Arrow');

// Variables de simulacion
let isRunning = false;
let animationId = null;
let pulleyAngle = 0;
let velocity = 0;
let displacement = 0;
let lastTime = 0;

// Constantes de visualizacion
const PULLEY_RADIUS = 60;
const ROPE_WIDTH = 6;
const MASS_WIDTH = 70;
const MASS_HEIGHT_FACTOR = 4;

// Colores
const COLORS = {
    pulleyOuter: '#4a5568',
    pulleyInner: '#2d3748',
    pulleyHighlight: '#718096',
    pulleyAccent: '#f59e0b',
    rope: '#8b7355',
    ropeHighlight: '#a89070',
    mass1: '#ef4444',
    mass2: '#3b82f6',
    massHighlight: 'rgba(255,255,255,0.3)',
    background: '#0a0d12',
    grid: 'rgba(245, 158, 11, 0.05)',
    tension: '#10b981',
    weight: '#f43f5e',
    text: '#ffffff'
};

// ============ CONFIGURACION DEL CANVAS ============
function resizeCanvas() {
    const container = document.getElementById('canvas-container');
    const rect = container.getBoundingClientRect();
    canvas.width = rect.width * window.devicePixelRatio;
    canvas.height = rect.height * window.devicePixelRatio;
    ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

// ============ FUNCIONES DE FISICA ============
function calculatePhysics() {
    const m1 = parseFloat(mass1Input.value);
    const m2 = parseFloat(mass2Input.value);
    const g = parseFloat(gravityInput.value);
    const acceleration = Math.abs(m1 - m2) * g / (m1 + m2);
    const tension = 2 * m1 * m2 * g / (m1 + m2);
    return { acceleration, tension, m1, m2, g };
}

function updateResults() {
    const physics = calculatePhysics();
    accelerationResult.textContent = physics.acceleration.toFixed(3) + ' m/s²';
    tensionResult.textContent = physics.tension.toFixed(2) + ' N';
    velocityResult.textContent = Math.abs(velocity).toFixed(2) + ' m/s';
    displacementResult.textContent = Math.abs(displacement).toFixed(3) + ' m';

    if (physics.m1 > physics.m2) {
        directionText.textContent = 'Masa 1 desciende';
        mass1Arrow.style.opacity = '1';
        mass2Arrow.style.opacity = '0.3';
        mass1Arrow.textContent = '↓';
        mass2Arrow.textContent = '↑';
    } else if (physics.m2 > physics.m1) {
        directionText.textContent = 'Masa 2 desciende';
        mass2Arrow.style.opacity = '1';
        mass1Arrow.style.opacity = '0.3';
        mass2Arrow.textContent = '↓';
        mass1Arrow.textContent = '↑';
    } else {
        directionText.textContent = 'Equilibrio';
        mass1Arrow.style.opacity = '0.5';
        mass2Arrow.style.opacity = '0.5';
        mass1Arrow.textContent = '—';
        mass2Arrow.textContent = '—';
    }
}

// ============ FUNCIONES DE DIBUJO ============
function drawBackground() {
    const w = canvas.width / window.devicePixelRatio;
    const h = canvas.height / window.devicePixelRatio;
    const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
    bgGrad.addColorStop(0, '#0f1318');
    bgGrad.addColorStop(1, '#0a0d12');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = COLORS.grid;
    ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 30) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
    }
    for (let y = 0; y < h; y += 30) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
    }
}

function drawPulleySupport(centerX, y) {
    ctx.fillStyle = '#2d3748';
    ctx.fillRect(centerX - 80, 0, 160, y - PULLEY_RADIUS + 10);
    ctx.fillStyle = '#4a5568';
    ctx.fillRect(centerX - 70, 10, 140, 20);
    ctx.fillRect(centerX - 60, 35, 120, 15);
    ctx.fillStyle = '#718096';
    for (let i = -50; i <= 50; i += 50) {
        ctx.beginPath(); ctx.arc(centerX + i, 45, 5, 0, Math.PI * 2); ctx.fill();
    }
    const barGrad = ctx.createLinearGradient(centerX - 100, 0, centerX + 100, 0);
    barGrad.addColorStop(0, '#4a5568');
    barGrad.addColorStop(0.5, '#718096');
    barGrad.addColorStop(1, '#4a5568');
    ctx.fillStyle = barGrad;
    ctx.fillRect(centerX - 100, y - PULLEY_RADIUS - 20, 200, 25);
}

function drawPulley(centerX, centerY) {
    ctx.beginPath();
    ctx.arc(centerX + 5, centerY + 5, PULLEY_RADIUS + 10, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(centerX, centerY, PULLEY_RADIUS + 8, 0, Math.PI * 2);
    const outerGrad = ctx.createRadialGradient(centerX - 20, centerY - 20, 0, centerX, centerY, PULLEY_RADIUS + 8);
    outerGrad.addColorStop(0, '#5a6577');
    outerGrad.addColorStop(0.5, '#3d4452');
    outerGrad.addColorStop(1, '#2d333d');
    ctx.fillStyle = outerGrad;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(centerX, centerY, PULLEY_RADIUS, 0, Math.PI * 2);
    ctx.strokeStyle = '#1a1f2a';
    ctx.lineWidth = ROPE_WIDTH + 4;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(centerX, centerY, PULLEY_RADIUS - 8, 0, Math.PI * 2);
    const bodyGrad = ctx.createRadialGradient(centerX - 15, centerY - 15, 0, centerX, centerY, PULLEY_RADIUS - 8);
    bodyGrad.addColorStop(0, '#8492a6');
    bodyGrad.addColorStop(0.3, '#5a6577');
    bodyGrad.addColorStop(0.7, '#3d4452');
    bodyGrad.addColorStop(1, '#2d333d');
    ctx.fillStyle = bodyGrad;
    ctx.fill();
    ctx.save();
    ctx.translate(centerX, centerY);
    ctx.rotate(pulleyAngle);
    for (let i = 0; i < 8; i++) {
        const angle = (i / 8) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(15 * Math.cos(angle), 15 * Math.sin(angle));
        ctx.lineTo((PULLEY_RADIUS - 12) * Math.cos(angle), (PULLEY_RADIUS - 12) * Math.sin(angle));
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
        ctx.lineWidth = 3;
        ctx.stroke();
    }
    ctx.restore();
    ctx.beginPath();
    ctx.arc(centerX, centerY, 25, 0, Math.PI * 2);
    const innerRingGrad = ctx.createRadialGradient(centerX - 5, centerY - 5, 0, centerX, centerY, 25);
    innerRingGrad.addColorStop(0, '#f59e0b');
    innerRingGrad.addColorStop(0.5, '#d97706');
    innerRingGrad.addColorStop(1, '#92400e');
    ctx.fillStyle = innerRingGrad;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(centerX, centerY, 12, 0, Math.PI * 2);
    const axleGrad = ctx.createRadialGradient(centerX - 3, centerY - 3, 0, centerX, centerY, 12);
    axleGrad.addColorStop(0, '#a0aec0');
    axleGrad.addColorStop(0.5, '#718096');
    axleGrad.addColorStop(1, '#4a5568');
    ctx.fillStyle = axleGrad;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(centerX - 3, centerY - 3, 4, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(centerX - 15, centerY - 25, 8, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.fill();
}

function drawRope(centerX, centerY, leftY, rightY) {
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.3)';
    ctx.lineWidth = ROPE_WIDTH + 2;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(centerX - PULLEY_RADIUS + 3, centerY + 3); ctx.lineTo(centerX - PULLEY_RADIUS + 3, leftY + 3); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(centerX + PULLEY_RADIUS + 3, centerY + 3); ctx.lineTo(centerX + PULLEY_RADIUS + 3, rightY + 3); ctx.stroke();

    const ropeGradLeft = ctx.createLinearGradient(centerX - PULLEY_RADIUS - 10, 0, centerX - PULLEY_RADIUS + 10, 0);
    ropeGradLeft.addColorStop(0, '#5a4a3a'); ropeGradLeft.addColorStop(0.3, '#8b7355'); ropeGradLeft.addColorStop(0.5, '#a89070'); ropeGradLeft.addColorStop(0.7, '#8b7355'); ropeGradLeft.addColorStop(1, '#5a4a3a');
    ctx.strokeStyle = ropeGradLeft; ctx.lineWidth = ROPE_WIDTH;
    ctx.beginPath(); ctx.moveTo(centerX - PULLEY_RADIUS, centerY); ctx.lineTo(centerX - PULLEY_RADIUS, leftY); ctx.stroke();

    const ropeGradRight = ctx.createLinearGradient(centerX + PULLEY_RADIUS - 10, 0, centerX + PULLEY_RADIUS + 10, 0);
    ropeGradRight.addColorStop(0, '#5a4a3a'); ropeGradRight.addColorStop(0.3, '#8b7355'); ropeGradRight.addColorStop(0.5, '#a89070'); ropeGradRight.addColorStop(0.7, '#8b7355'); ropeGradRight.addColorStop(1, '#5a4a3a');
    ctx.strokeStyle = ropeGradRight;
    ctx.beginPath(); ctx.moveTo(centerX + PULLEY_RADIUS, centerY); ctx.lineTo(centerX + PULLEY_RADIUS, rightY); ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)'; ctx.lineWidth = 1;
    for (let y = centerY + 20; y < leftY - 20; y += 15) { ctx.beginPath(); ctx.moveTo(centerX - PULLEY_RADIUS - 2, y); ctx.lineTo(centerX - PULLEY_RADIUS + 2, y + 5); ctx.stroke(); }
    for (let y = centerY + 20; y < rightY - 20; y += 15) { ctx.beginPath(); ctx.moveTo(centerX + PULLEY_RADIUS - 2, y); ctx.lineTo(centerX + PULLEY_RADIUS + 2, y + 5); ctx.stroke(); }

    ctx.save();
    ctx.beginPath(); ctx.arc(centerX, centerY, PULLEY_RADIUS, Math.PI, 0, true); ctx.strokeStyle = '#8b7355'; ctx.lineWidth = ROPE_WIDTH; ctx.stroke();
    ctx.beginPath(); ctx.arc(centerX, centerY, PULLEY_RADIUS, Math.PI * 1.2, Math.PI * 1.8); ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.restore();
}

function drawMass(x, y, mass, color, baseColor, label) {
    const height = 40 + mass * MASS_HEIGHT_FACTOR;
    const width = MASS_WIDTH;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
    ctx.fillRect(x - width / 2 + 5, y + 5, width, height);
    const massGrad = ctx.createLinearGradient(x - width / 2, y, x + width / 2, y);
    massGrad.addColorStop(0, baseColor); massGrad.addColorStop(0.3, color); massGrad.addColorStop(0.7, color); massGrad.addColorStop(1, baseColor);
    ctx.fillStyle = massGrad;
    ctx.beginPath(); ctx.roundRect(x - width / 2, y, width, height, 8); ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
    ctx.beginPath(); ctx.roundRect(x - width / 2 + 5, y + 5, width - 10, 15, 4); ctx.fill();
    ctx.fillStyle = '#4a5568';
    ctx.beginPath(); ctx.arc(x, y - 5, 8, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#718096'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y - 5, 8, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 14px "Orbitron", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(label, x, y + height / 2);
    ctx.font = '11px "IBM Plex Sans", sans-serif'; ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
    ctx.fillText(mass.toFixed(1) + ' kg', x, y + height / 2 + 18);
    return height;
}

// ============ FUNCION PARA DIBUJAR EL DCL ============
function drawDCL(x, y, mass, color, label, isLeft) {
    const physics = calculatePhysics();
    const scale = 3;
    const weightForce = mass * physics.g;
    const tensionForce = physics.tension;

    // Peso (Hacia abajo)
    const weightLength = weightForce * scale;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + weightLength);
    ctx.strokeStyle = COLORS.weight; ctx.lineWidth = 3; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x, y + weightLength); ctx.lineTo(x - 6, y + weightLength - 10); ctx.lineTo(x + 6, y + weightLength - 10);
    ctx.fillStyle = COLORS.weight; ctx.fill();
    ctx.fillStyle = COLORS.weight; ctx.font = 'bold 12px "IBM Plex Sans"'; ctx.textAlign = 'center';
    ctx.fillText(`W = ${weightForce.toFixed(1)} N`, x, y + weightLength + 15);

    // Tensión (Hacia arriba)
    const tensionLength = tensionForce * scale;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - tensionLength);
    ctx.strokeStyle = COLORS.tension; ctx.lineWidth = 3; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x, y - tensionLength); ctx.lineTo(x - 6, y - tensionLength + 10); ctx.lineTo(x + 6, y - tensionLength + 10);
    ctx.fillStyle = COLORS.tension; ctx.fill();
    ctx.fillStyle = COLORS.tension; ctx.font = 'bold 12px "IBM Plex Sans"'; ctx.textAlign = 'center';
    ctx.fillText(`T = ${tensionForce.toFixed(1)} N`, x, y - tensionLength - 10);
}

function draw() {
    const w = canvas.width / window.devicePixelRatio;
    const h = canvas.height / window.devicePixelRatio;
    const centerX = w / 2;
    const pulleyY = h * 0.22;
    const m1 = parseFloat(mass1Input.value);
    const m2 = parseFloat(mass2Input.value);
    const maxOffset = 80;
    const offset1 = Math.max(-maxOffset, Math.min(maxOffset, displacement * 50));
    const offset2 = -offset1;

    ctx.clearRect(0, 0, w, h);
    drawBackground();
    drawPulleySupport(centerX, pulleyY);

    const ropeLength = parseInt(ropeLengthInput.value);
    const baseY = pulleyY + PULLEY_RADIUS + ropeLength;
    const mass1Y = baseY + offset1;
    const mass2Y = baseY + offset2;

    drawRope(centerX, pulleyY, mass1Y - 10, mass2Y - 10);
    drawPulley(centerX, pulleyY);

    const mass1Height = drawMass(centerX - PULLEY_RADIUS, mass1Y, m1, COLORS.mass1, '#991b1b', 'M1');
    const mass2Height = drawMass(centerX + PULLEY_RADIUS, mass2Y, m2, COLORS.mass2, '#1e40af', 'M2');

    if (showDCL) {
        const m1CenterX = centerX - PULLEY_RADIUS;
        const m1CenterY = mass1Y + mass1Height / 2;
        const m2CenterX = centerX + PULLEY_RADIUS;
        const m2CenterY = mass2Y + mass2Height / 2;
        drawDCL(m1CenterX, m1CenterY, m1, COLORS.mass1, 'M1', true);
        drawDCL(m2CenterX, m2CenterY, m2, COLORS.mass2, 'M2', false);
    }

    if (isRunning || velocity !== 0) {
        const arrowLength = Math.min(50, Math.abs(velocity) * 20 + 20);
        const dir1 = m1 > m2 ? 1 : -1;
        ctx.fillStyle = '#f59e0b';
        ctx.beginPath(); ctx.moveTo(centerX - PULLEY_RADIUS, mass1Y + mass1Height + 10 + (dir1 > 0 ? arrowLength : 0)); ctx.lineTo(centerX - PULLEY_RADIUS - 10, mass1Y + mass1Height + 10 + (dir1 > 0 ? arrowLength - 15 : 15)); ctx.lineTo(centerX - PULLEY_RADIUS + 10, mass1Y + mass1Height + 10 + (dir1 > 0 ? arrowLength - 15 : 15)); ctx.fill();

        const dir2 = m2 > m1 ? 1 : -1;
        ctx.beginPath(); ctx.moveTo(centerX + PULLEY_RADIUS, mass2Y + mass2Height + 10 + (dir2 > 0 ? arrowLength : 0)); ctx.lineTo(centerX + PULLEY_RADIUS - 10, mass2Y + mass2Height + 10 + (dir2 > 0 ? arrowLength - 15 : 15)); ctx.lineTo(centerX + PULLEY_RADIUS + 10, mass2Y + mass2Height + 10 + (dir2 > 0 ? arrowLength - 15 : 15)); ctx.fill();
    }

    ctx.fillStyle = 'rgba(255, 255, 255, 0.5)'; ctx.font = '12px "IBM Plex Sans", sans-serif'; ctx.textAlign = 'left';
    ctx.fillText(isRunning ? 'Simulacion en curso...' : 'Simulacion pausada', 15, h - 15);
}

// ============ ANIMACION ============
function animate(currentTime) {
    if (!lastTime) lastTime = currentTime;
    const deltaTime = (currentTime - lastTime) / 1000;
    lastTime = currentTime;

    if (isRunning) {
        const physics = calculatePhysics();
        const direction = physics.m1 > physics.m2 ? 1 : -1;
        velocity += physics.acceleration * direction * deltaTime;
        displacement += velocity * deltaTime;

        const maxDisplacement = 1.5;
        if (Math.abs(displacement) >= maxDisplacement) {
            displacement = Math.sign(displacement) * maxDisplacement;
            velocity = 0;
            isRunning = false;
            startBtn.textContent = 'Iniciar';
        }

        const pulleyCircumference = 2 * Math.PI * PULLEY_RADIUS;
        pulleyAngle -= (velocity * deltaTime * 50 / pulleyCircumference) * Math.PI * 2;
    }

    updateResults();
    draw();
    animationId = requestAnimationFrame(animate);
}

// ============ EVENT LISTENERS ============
mass1Input.addEventListener('input', () => { mass1Value.textContent = parseFloat(mass1Input.value).toFixed(1) + ' kg'; updateResults(); draw(); });
mass2Input.addEventListener('input', () => { mass2Value.textContent = parseFloat(mass2Input.value).toFixed(1) + ' kg'; updateResults(); draw(); });
gravityInput.addEventListener('input', () => { gravityValue.textContent = parseFloat(gravityInput.value).toFixed(2) + ' m/s²'; updateResults(); draw(); });
ropeLengthInput.addEventListener('input', () => { ropeLengthValue.textContent = ropeLengthInput.value + ' px'; draw(); });

startBtn.addEventListener('click', () => {
    const physics = calculatePhysics();
    if (Math.abs(physics.m1 - physics.m2) < 0.01) return;
    isRunning = !isRunning;
    startBtn.textContent = isRunning ? 'Pausar' : 'Iniciar';
});

resetBtn.addEventListener('click', () => {
    isRunning = false; velocity = 0; displacement = 0; pulleyAngle = 0; lastTime = 0;
    startBtn.textContent = 'Iniciar'; updateResults(); draw();
});

toggleDclBtn.addEventListener('click', () => {
    showDCL = !showDCL;
    if (showDCL) {
        toggleDclBtn.textContent = 'Ocultar Vectores (DCL)';
        toggleDclBtn.style.background = 'var(--accent)';
        toggleDclBtn.style.color = '#000';
    } else {
        toggleDclBtn.textContent = 'Mostrar Vectores (DCL)';
        toggleDclBtn.style.background = 'transparent';
        toggleDclBtn.style.color = 'var(--accent)';
    }
    draw();
});

// ============ INICIALIZACION ============
updateResults();
animationId = requestAnimationFrame(animate);

window.addEventListener('resize', () => {
    resizeCanvas();
    draw();
});