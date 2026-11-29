const canvas = document.getElementById('simCanvas');
const ctx = canvas.getContext('2d');

// Elementos del DOM
const massInput = document.getElementById('massInput');
const lengthInput = document.getElementById('lengthInput');
const gravityInput = document.getElementById('gravityInput');
const massValue = document.getElementById('massValue');
const lengthValue = document.getElementById('lengthValue');
const gravityValue = document.getElementById('gravityValue');
const actionBtn = document.getElementById('actionBtn');

// Variables de estado
let mass = parseFloat(massInput.value);
let length = parseFloat(lengthInput.value);
let g = parseFloat(gravityInput.value);

let isRunning = false;
let angle = Math.PI / 3; // Ángulo inicial (60 grados)
let angularVelocity = 0;
let lastTime = 0;

// Colores
const COLORS = {
    string: '#ffffff',
    bob: '#00ffff',
    pivot: '#ffffff',
    ep: '#f59e0b', // Amarillo
    ec: '#10b981', // Verde
    total: '#00ffff', // Cian
    text: '#ffffff'
};

// Ajustar tamaño
function resizeCanvas() {
    canvas.width = canvas.parentElement.clientWidth;
    canvas.height = canvas.parentElement.clientHeight;
    draw();
}
window.addEventListener('resize', resizeCanvas);

// Física del péndulo
function updatePhysics(dt) {
    if (!isRunning) return;

    // Ecuación diferencial del péndulo simple: theta'' = -(g/L) * sin(theta)
    const angularAcceleration = -(g / length) * Math.sin(angle);

    // Integración de Euler (simple y efectiva para este caso)
    angularVelocity += angularAcceleration * dt;
    angle += angularVelocity * dt;
}

// Dibujo
function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const centerX = canvas.width / 2;
    const pivotY = 80; // El pivote está en la parte superior
    const scale = 80; // Escala de píxeles por metro

    // Dibujar el pivote (el techo)
    ctx.fillStyle = "#333";
    ctx.fillRect(centerX - 100, pivotY - 20, 200, 20);
    ctx.beginPath();
    ctx.arc(centerX, pivotY, 8, 0, Math.PI * 2);
    ctx.fillStyle = COLORS.pivot;
    ctx.fill();

    // Calcular posición de la masa
    const bobX = centerX + (length * scale) * Math.sin(angle);
    const bobY = pivotY + (length * scale) * Math.cos(angle);
    const bobRadius = 15 + (mass * 1.5); // El radio depende de la masa

    // Dibujar la cuerda
    ctx.beginPath();
    ctx.moveTo(centerX, pivotY);
    ctx.lineTo(bobX, bobY);
    ctx.strokeStyle = COLORS.string;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Dibujar la masa (bola)
    const gradient = ctx.createRadialGradient(bobX - 5, bobY - 5, 2, bobX, bobY, bobRadius);
    gradient.addColorStop(0, '#ffffff');
    gradient.addColorStop(0.3, COLORS.bob);
    gradient.addColorStop(1, '#007777');

    ctx.beginPath();
    ctx.arc(bobX, bobY, bobRadius, 0, Math.PI * 2);
    ctx.fillStyle = gradient;
    ctx.fill();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 1;
    ctx.stroke();

    // === CÁLCULOS DE ENERGÍA ===
    // Altura relativa (0 en el punto más bajo)
    const height = length - (length * Math.cos(angle));

    // Energías
    const ep = mass * g * height;
    const velocity = Math.abs(angularVelocity) * length;
    const ec = 0.5 * mass * velocity * velocity;
    const total = ep + ec;

    // === DIBUJAR GRÁFICO DE ENERGÍA ===
    // Máximo teórico de energía (cuando el péndulo está horizontal)
    const maxEnergy = mass * g * length;
    const barMaxHeight = 150; // Pixeles de altura máxima de la barra

    // Función para dibujar barras
    const drawBar = (x, energyValue, color, label) => {
        const h = (energyValue / maxEnergy) * barMaxHeight;
        const y = canvas.height - 50 - h;

        // Fondo de la barra
        ctx.fillStyle = "rgba(255, 255, 255, 0.1)";
        ctx.fillRect(x, canvas.height - 50 - barMaxHeight, 40, barMaxHeight);

        // Barra de energía
        ctx.fillStyle = color;
        ctx.fillRect(x, y, 40, h);

        // Texto
        ctx.fillStyle = "#fff";
        ctx.font = "12px Courier New";
        ctx.textAlign = "center";
        ctx.fillText(label, x + 20, canvas.height - 30);
        ctx.fillText(energyValue.toFixed(1) + " J", x + 20, y - 10);
    };

    // Dibujar las 3 barras en la parte derecha
    const startX = canvas.width - 200;
    drawBar(startX, ep, COLORS.ep, "EP");
    drawBar(startX + 60, ec, COLORS.ec, "EC");
    drawBar(startX + 120, total, COLORS.total, "Total");

    // Texto adicional (opcional)
    ctx.textAlign = "left";
    ctx.fillStyle = "#aaa";
    ctx.font = "14px Courier New";
    ctx.fillText(`Ángulo: ${(angle * 180 / Math.PI).toFixed(0)}°`, 20, 30);
    ctx.fillText(`Altura: ${height.toFixed(2)} m`, 20, 50);
}

// Bucle de animación
let lastFrameTime = 0;
function animate(time) {
    const dt = Math.min((time - lastFrameTime) / 1000, 0.05); // Limitamos dt para evitar saltos
    lastFrameTime = time;

    if (isRunning) {
        updatePhysics(dt);
    }
    draw();
    requestAnimationFrame(animate);
}

// Event Listeners
massInput.addEventListener('input', (e) => {
    mass = parseFloat(e.target.value);
    massValue.textContent = mass.toFixed(1);
    draw();
});

lengthInput.addEventListener('input', (e) => {
    length = parseFloat(e.target.value);
    lengthValue.textContent = length.toFixed(1);
    draw();
});

gravityInput.addEventListener('input', (e) => {
    g = parseFloat(e.target.value);
    gravityValue.textContent = g.toFixed(2);
    draw();
});

actionBtn.addEventListener('click', () => {
    isRunning = !isRunning;
    actionBtn.textContent = isRunning ? "Pausar Movimiento" : "Reanudar Movimiento";

    if (isRunning && lastFrameTime === 0) {
        lastFrameTime = performance.now();
    }
});

// Inicialización
resizeCanvas();
requestAnimationFrame(animate);