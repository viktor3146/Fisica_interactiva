const canvas = document.getElementById('simCanvas');
const ctx = canvas.getContext('2d');

// Elementos del DOM
const massInput = document.getElementById('massInput');
const heightInput = document.getElementById('heightInput');
const massValue = document.getElementById('massValue');
const heightValue = document.getElementById('heightValue');
const actionBtn = document.getElementById('actionBtn');

// Constantes físicas
const g = 9.81;

// Variables de estado
let mass = parseFloat(massInput.value);
let height = parseFloat(heightInput.value);
let isFalling = false;
let velocity = 0;
let currentHeight = height;
let animationId = null;

// Configuración del dibujo
const SCALE = 40; // Pixeles por metro
const PIVOT_Y = 50; // Posición Y de la polea
const PIVOT_X = canvas.width / 2;

// Ajustar tamaño del canvas al contenedor
function resizeCanvas() {
    canvas.width = canvas.parentElement.clientWidth;
    canvas.height = canvas.parentElement.clientHeight;
    draw();
}
window.addEventListener('resize', resizeCanvas);

// Lógica de la física
function updatePhysics(dt) {
    if (isFalling) {
        velocity += g * dt; // v = g*t
        currentHeight -= velocity * dt; // y = y0 - v*t

        if (currentHeight <= 0) {
            currentHeight = 0;
            isFalling = false;
            velocity = 0;
            actionBtn.disabled = false;
            actionBtn.textContent = "Subir Pilón";
        }
    }
}

// Dibujo de la escena
function draw() {
    // Limpiar canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const centerX = canvas.width / 2;
    const floorY = canvas.height - 50;
    const baseY = floorY - 20;

    // Dibujar el piso (líneas de garabato)
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(50, floorY);
    ctx.lineTo(canvas.width - 50, floorY);
    ctx.stroke();
    for (let i = 50; i < canvas.width - 50; i += 10) {
        ctx.beginPath();
        ctx.moveTo(i, floorY);
        ctx.lineTo(i + 5, floorY + 5);
        ctx.stroke();
    }

    // Dibujar la polea
    ctx.beginPath();
    ctx.arc(centerX, PIVOT_Y, 15, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(centerX, PIVOT_Y, 5, 0, Math.PI * 2);
    ctx.fill();

    // Posiciones
    // El pilón está a la izquierda, el contrapeso a la derecha
    const pilonX = centerX - 100;
    const contrapesoX = centerX + 100;

    // Altura actual del pilón
    const pilonY = baseY - (currentHeight * SCALE);

    // La cuerda
    ctx.beginPath();
    ctx.moveTo(centerX - 15, PIVOT_Y);
    ctx.lineTo(pilonX, pilonY);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(centerX + 15, PIVOT_Y);
    ctx.lineTo(contrapesoX, baseY); // El contrapeso se queda abajo
    ctx.stroke();

    // Dibujar el pilón (un rectángulo con textura de madera/metal)
    ctx.fillStyle = "rgba(255, 255, 255, 0.2)";
    ctx.fillRect(pilonX - 25, pilonY, 50, 80);
    ctx.strokeRect(pilonX - 25, pilonY, 50, 80);

    // Rayas de sombreado del pilón
    ctx.strokeStyle = "rgba(255, 255, 255, 0.5)";
    for (let i = 0; i < 80; i += 10) {
        ctx.beginPath();
        ctx.moveTo(pilonX - 25, pilonY + i);
        ctx.lineTo(pilonX + 25, pilonY + i + 10);
        ctx.stroke();
    }

    // Etiquetas de Energía
    ctx.font = "bold 24px Courier New";
    ctx.textAlign = "center";

    if (currentHeight > 0 && !isFalling) {
        // Estado inicial: Solo EP
        ctx.fillStyle = "#f59e0b"; // Amarillo
        ctx.fillText("EP", pilonX, pilonY - 20);
    } else if (isFalling) {
        // Cayendo: Mezcla
        ctx.fillStyle = "#f59e0b"; // Amarillo
        ctx.fillText("EP", pilonX, pilonY - 20);
        ctx.fillStyle = "#10b981"; // Verde
        ctx.fillText("EC", pilonX + 50, pilonY - 20);
    } else {
        // En el suelo: Solo EC (antes de explotar)
        ctx.fillStyle = "#10b981"; // Verde
        ctx.fillText("EC", pilonX, pilonY - 20);
    }

    // Dibujar la flecha de conversión
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.moveTo(centerX, canvas.height / 2);
    ctx.lineTo(centerX + 20, canvas.height / 2);
    ctx.lineTo(centerX + 20, canvas.height / 2 + 15);
    ctx.lineTo(centerX + 30, canvas.height / 2 + 15);
    ctx.lineTo(centerX + 15, canvas.height / 2 + 30);
    ctx.lineTo(centerX, canvas.height / 2 + 15);
    ctx.lineTo(centerX + 10, canvas.height / 2 + 15);
    ctx.lineTo(centerX + 10, canvas.height / 2);
    ctx.fill();

    // Fórmulas (opcional, para dar contexto)
    ctx.fillStyle = "#fff";
    ctx.font = "16px Courier New";
    ctx.textAlign = "left";
    ctx.fillText(`EP = ${(mass * g * currentHeight).toFixed(1)} J`, 20, 30);
    ctx.fillText(`EC = ${(0.5 * mass * velocity * velocity).toFixed(1)} J`, 20, 55);
}

// Bucle de animación
let lastTime = 0;
function animate(time) {
    const dt = (time - lastTime) / 1000;
    lastTime = time;

    if (dt < 0.1) { // Evitar saltos si la pestaña pierde el foco
        updatePhysics(dt);
        draw();
    }

    if (isFalling) {
        animationId = requestAnimationFrame(animate);
    }
}

// Event Listeners
massInput.addEventListener('input', (e) => {
    mass = parseFloat(e.target.value);
    massValue.textContent = mass;
    draw();
});

heightInput.addEventListener('input', (e) => {
    height = parseFloat(e.target.value);
    heightValue.textContent = height;
    if (!isFalling) {
        currentHeight = height;
        draw();
    }
});

actionBtn.addEventListener('click', () => {
    if (actionBtn.textContent === "Subir Pilón") {
        currentHeight = height;
        velocity = 0;
        isFalling = false;
        draw();
        actionBtn.textContent = "Soltar";
    } else {
        isFalling = true;
        actionBtn.disabled = true;
        actionBtn.textContent = "Cayendo...";
        lastTime = performance.now();
        requestAnimationFrame(animate);
    }
});

// Inicialización
resizeCanvas();