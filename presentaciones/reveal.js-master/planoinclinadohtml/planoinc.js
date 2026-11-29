const canvas = document.getElementById('simCanvas');
const ctx = canvas.getContext('2d');

const G = 10;
let angle = 30, mass = 5, muE = 0.40, muC = 0.30;
// Iniciamos en 0.85 (arriba)
let blockPos = 0.85;
let velocity = 0;
let running = false;
let animId = null;

const angleSlider = document.getElementById('angleSlider');
const massSlider = document.getElementById('massSlider');
const muESlider = document.getElementById('muESlider');
const muCSlider = document.getElementById('muCSlider');

angleSlider.oninput = () => { angle = +angleSlider.value; updateDisplay(); if (!running) draw(); };
massSlider.oninput = () => { mass = +massSlider.value; updateDisplay(); if (!running) draw(); };
muESlider.oninput = () => { muE = +muESlider.value; if (muE < muC) { muC = muE; muCSlider.value = muC; } updateDisplay(); if (!running) draw(); };
muCSlider.oninput = () => { muC = +muCSlider.value; if (muC > muE) { muE = muC; muESlider.value = muE; } updateDisplay(); if (!running) draw(); };

document.getElementById('btnStart').onclick = () => {
    if (running) { pauseSim(); } else { startSim(); }
};
document.getElementById('btnReset').onclick = resetSim;

function getPhysics() {
    const rad = angle * Math.PI / 180;
    const W = mass * G;
    const N = W * Math.cos(rad);
    const Ppar = W * Math.sin(rad);
    const fEMax = muE * N;
    const fC = muC * N;

    let accel = 0, state = '', stateColor = '#aaa';

    if (Ppar > fEMax) {
        accel = G * (Math.sin(rad) - muC * Math.cos(rad));
        state = 'Desliza ↓';
        stateColor = '#10b981';
    } else {
        state = 'En reposo';
        stateColor = '#aaa';
    }

    return { rad, W, N, Ppar, fEMax, fC, accel, state, stateColor };
}

function updateDisplay() {
    const p = getPhysics();
    document.getElementById('angleVal').textContent = angle + '°';
    document.getElementById('massVal').textContent = mass.toFixed(1) + ' kg';
    document.getElementById('muEVal').textContent = muE.toFixed(2);
    document.getElementById('muCVal').textContent = muC.toFixed(2);

    document.getElementById('resWeight').textContent = p.W.toFixed(1) + ' N';
    document.getElementById('resNormal').textContent = p.N.toFixed(1) + ' N';
    document.getElementById('resParallel').textContent = p.Ppar.toFixed(1) + ' N';
    document.getElementById('resFStatic').textContent = p.fEMax.toFixed(1) + ' N';
    document.getElementById('resFKinetic').textContent = p.fC.toFixed(1) + ' N';
    document.getElementById('resAccel').textContent = p.accel.toFixed(2) + ' m/s²';

    const stateEl = document.getElementById('resState');
    stateEl.textContent = p.state;
    stateEl.style.color = p.stateColor;
}

function resizeCanvas() {
    const rect = canvas.parentElement.getBoundingClientRect();
    canvas.width = rect.width - 24;
    canvas.height = 500;
}
resizeCanvas();
window.addEventListener('resize', () => { resizeCanvas(); draw(); });

function draw() {
    const W = canvas.width, H = canvas.height;
    const p = getPhysics();
    const rad = p.rad;

    ctx.fillStyle = '#0a0d12';
    ctx.fillRect(0, 0, W, H);

    const groundY = H - 50;
    ctx.strokeStyle = '#333';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, groundY); ctx.lineTo(W, groundY); ctx.stroke();

    const baseLen = Math.min(W * 0.65, 450);
    const heightLen = baseLen * Math.tan(rad);
    const clampedHeight = Math.min(heightLen, groundY - 60);
    const actualBase = rad > 0 ? clampedHeight / Math.tan(rad) : baseLen;

    const triRight = W * 0.18 + actualBase;
    const triTopY = groundY - clampedHeight;
    const triLeft = W * 0.18;

    ctx.fillStyle = '#12171f';
    ctx.beginPath();
    ctx.moveTo(triLeft, groundY);
    ctx.lineTo(triRight, groundY);
    ctx.lineTo(triLeft, triTopY);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#2a3140';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(triLeft, groundY);
    ctx.lineTo(triRight, groundY);
    ctx.lineTo(triLeft, triTopY);
    ctx.closePath();
    ctx.stroke();

    if (rad > 0.02) {
        ctx.strokeStyle = '#00ffff';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(triRight, groundY, 40, Math.PI, Math.PI + rad, true);
        ctx.stroke();
        const labelAngle = Math.PI + rad / 2;
        ctx.fillStyle = '#00ffff';
        ctx.font = 'bold 13px Courier New';
        ctx.fillText(angle + '°', triRight + 46 * Math.cos(labelAngle) - 8, groundY + 46 * Math.sin(labelAngle) + 4);
    }

    const slopeLen = Math.sqrt(actualBase * actualBase + clampedHeight * clampedHeight);
    const blockSize = 36;

    // Posición a lo largo de la pendiente (0.85 es arriba, 0.05 es abajo)
    const bx = triLeft + (blockPos - 0.85) * actualBase;
    const by = triTopY + (blockPos - 0.85) * clampedHeight;

    const cosA = Math.cos(rad);
    const sinA = Math.sin(rad);
    const nx = sinA, ny = -cosA;
    const tx = cosA, ty = sinA;

    const cx = bx + nx * blockSize / 2;
    const cy = by + ny * blockSize / 2;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rad);
    ctx.fillStyle = 'rgba(0, 255, 255, 0.2)';
    ctx.fillRect(-blockSize / 2 + 4, -blockSize / 2 + 4, blockSize, blockSize);
    ctx.fillStyle = '#00ffff';
    ctx.fillRect(-blockSize / 2, -blockSize / 2, blockSize, blockSize);
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(-blockSize / 2, -blockSize / 2, blockSize, blockSize);
    ctx.fillStyle = '#000';
    ctx.font = 'bold 11px Courier New';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(mass + 'kg', 0, 0);
    ctx.restore();

    const forceScale = slopeLen > 100 ? 1.8 : 1.2;

    drawArrow(cx, cy, cx, cy + p.W * forceScale, '#ef4444', 2.5);
    ctx.fillStyle = '#ef4444';
    ctx.font = 'bold 12px Courier New';
    ctx.textAlign = 'left';
    ctx.fillText('mg', cx + 6, cy + p.W * forceScale + 4);

    const nLen = p.N * forceScale;
    drawArrow(cx, cy, cx + nx * nLen, cy + ny * nLen, '#3b82f6', 2.5);
    ctx.fillStyle = '#3b82f6';
    ctx.fillText('N', cx + nx * nLen + 6, cy + ny * nLen);

    const pParLen = p.Ppar * forceScale;
    drawArrow(cx, cy, cx + tx * pParLen, cy + ty * pParLen, '#f59e0b', 2.5);
    ctx.fillStyle = '#f59e0b';
    ctx.fillText('P∥', cx + tx * pParLen + 4, cy + ty * pParLen + 14);

    const fLen = p.state === 'En reposo' ? Math.min(p.Ppar, p.fEMax) * forceScale : p.fC * forceScale;
    if (fLen > 2) {
        drawArrow(cx, cy, cx - tx * fLen, cy - ty * fLen, '#10b981', 2.5);
        ctx.fillStyle = '#10b981';
        ctx.fillText('f', cx - tx * fLen - 10, cy - ty * fLen - 8);
    }

    if (rad > 0.05) {
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = '#4b5563';
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(cx, cy + p.W * forceScale); ctx.lineTo(cx + tx * pParLen, cy + ty * pParLen); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(cx, cy + p.W * forceScale); ctx.lineTo(cx + nx * nLen, cy + ny * nLen); ctx.stroke();
        ctx.setLineDash([]);
    }

    ctx.fillStyle = '#fff';
    ctx.font = 'bold 14px Courier New';
    ctx.textAlign = 'left';
    ctx.fillText('Plano Inclinado', 16, 28);

    if (running) {
        ctx.fillStyle = '#00ffff';
        ctx.font = '12px Courier New';
        ctx.fillText('v = ' + velocity.toFixed(2) + ' m/s', 16, 48);
    }
}

function drawArrow(x1, y1, x2, y2, color, width) {
    const headLen = 10;
    const dx = x2 - x1, dy = y2 - y1;
    const angle = Math.atan2(dy, dx);

    ctx.strokeStyle = color; ctx.fillStyle = color;
    ctx.lineWidth = width; ctx.lineCap = 'round';

    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - headLen * Math.cos(angle - Math.PI / 6), y2 - headLen * Math.sin(angle - Math.PI / 6));
    ctx.lineTo(x2 - headLen * Math.cos(angle + Math.PI / 6), y2 - headLen * Math.sin(angle + Math.PI / 6));
    ctx.closePath(); ctx.fill();
}

function startSim() {
    const p = getPhysics();
    if (p.state === 'En reposo') return;

    running = true;
    document.getElementById('btnStart').textContent = 'Pausar';
    angleSlider.disabled = true; massSlider.disabled = true;
    muESlider.disabled = true; muCSlider.disabled = true;

    let lastTime = null;
    function step(timestamp) {
        if (!running) return;
        if (!lastTime) lastTime = timestamp;
        const dt = Math.min((timestamp - lastTime) / 1000, 0.05);
        lastTime = timestamp;

        const phys = getPhysics();
        
        // CORRECCIÓN: Sumamos para que la velocidad sea positiva
        velocity -= phys.accel * dt;

        // CORRECCIÓN: Restamos para que el bloque baje (blockPos disminuye)
        blockPos -= (velocity * dt) / 5;

        // CORRECCIÓN: Condición de parada cuando llega abajo (0.05)
        if (blockPos <= 0.1) { 
            blockPos = 0.1; 
            pauseSim(); 
        }

        draw();
        animId = requestAnimationFrame(step);
    }
    animId = requestAnimationFrame(step);
}

function pauseSim() {
    running = false;
    if (animId) cancelAnimationFrame(animId);
    document.getElementById('btnStart').textContent = 'Iniciar';
    angleSlider.disabled = false; massSlider.disabled = false;
    muESlider.disabled = false; muCSlider.disabled = false;
}

function resetSim() {
    pauseSim();
    // Reiniciamos en la cima
    blockPos = 0.85;
    velocity = 0;
    draw();
}

// Init
updateDisplay();
draw();