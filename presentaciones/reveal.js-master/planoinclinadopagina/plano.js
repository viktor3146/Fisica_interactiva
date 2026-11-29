lucide.createIcons();

    // Mobile menu
    const menuToggle = document.getElementById('menuToggle');
    const mobileMenu = document.getElementById('mobileMenu');
    let menuOpen = false;
    menuToggle.addEventListener('click', () => {
      menuOpen = !menuOpen;
      mobileMenu.classList.toggle('open', menuOpen);
      const icon = menuToggle.querySelector('i');
      icon.setAttribute('data-lucide', menuOpen ? 'x' : 'menu');
      lucide.createIcons();
    });
    mobileMenu.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        menuOpen = false; mobileMenu.classList.remove('open');
        const icon = menuToggle.querySelector('i');
        icon.setAttribute('data-lucide', 'menu');
        lucide.createIcons();
      });
    });

    // =================== SIMULATION ===================
    const canvas = document.getElementById('simCanvas');
    const ctx = canvas.getContext('2d');

    const G = 10;
    let angle = 30, mass = 5, muE = 0.40, muC = 0.30;
    let blockPos = 0.15; // fraction along the slope (0=top, 1=bottom)
    let velocity = 0;
    let running = false;
    let animId = null;

    // Sliders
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
      const critAngle = Math.atan(muE) * 180 / Math.PI;

      let accel = 0, state = '', stateClass = '';
      if (Ppar <= fEMax) {
        state = 'En reposo';
        stateClass = 'bg-slate-100 text-slate-700';
      } else {
        accel = (Ppar - fC) / mass;
        state = 'Desliza ↓';
        stateClass = 'bg-red-100 text-red-700';
      }

      return { rad, W, N, Ppar, fEMax, fC, accel, state, stateClass, critAngle };
    }

    function updateDisplay() {
      const p = getPhysics();
      document.getElementById('angleVal').textContent = angle + '°';
      document.getElementById('massVal').textContent = mass + ' kg';
      document.getElementById('muEVal').textContent = muE.toFixed(2);
      document.getElementById('muCVal').textContent = muC.toFixed(2);
      document.getElementById('resWeight').textContent = p.W.toFixed(1) + ' N';
      document.getElementById('resNormal').textContent = p.N.toFixed(1) + ' N';
      document.getElementById('resParallel').textContent = p.Ppar.toFixed(1) + ' N';
      document.getElementById('resFStatic').textContent = p.fEMax.toFixed(1) + ' N';
      document.getElementById('resFKinetic').textContent = p.fC.toFixed(1) + ' N';
      document.getElementById('resAccel').textContent = p.accel.toFixed(2) + ' m/s²';
      document.getElementById('resCritAngle').textContent = p.critAngle.toFixed(1) + '°';
      const stateEl = document.getElementById('resState');
      stateEl.textContent = p.state;
      stateEl.className = 'font-semibold text-sm px-2.5 py-1 rounded-full ' + p.stateClass;
    }

    // =================== DRAWING ===================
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

      ctx.clearRect(0, 0, W, H);

      // Background
      ctx.fillStyle = '#F8FAFC';
      ctx.fillRect(0, 0, W, H);

      // Ground
      const groundY = H - 50;
      ctx.fillStyle = '#E2E8F0';
      ctx.fillRect(0, groundY, W, H - groundY);
      ctx.strokeStyle = '#CBD5E1';
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(0, groundY); ctx.lineTo(W, groundY); ctx.stroke();

      // Triangle
      const baseLen = Math.min(W * 0.65, 450);
      const heightLen = baseLen * Math.tan(rad);
      const clampedHeight = Math.min(heightLen, groundY - 60);
      const actualBase = rad > 0 ? clampedHeight / Math.tan(rad) : baseLen;

      const triRight = W * 0.18 + actualBase;
      const triTopY = groundY - clampedHeight;
      const triLeft = W * 0.18;

      // Fill triangle
      ctx.fillStyle = '#EEF2FF';
      ctx.beginPath();
      ctx.moveTo(triLeft, groundY);
      ctx.lineTo(triRight, groundY);
      ctx.lineTo(triLeft, triTopY);
      ctx.closePath();
      ctx.fill();

      // Triangle outline
      ctx.strokeStyle = '#A5B4FC';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(triLeft, groundY);
      ctx.lineTo(triRight, groundY);
      ctx.lineTo(triLeft, triTopY);
      ctx.closePath();
      ctx.stroke();

      // Angle arc
      if (rad > 0.02) {
        ctx.strokeStyle = '#4F46E5';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(triRight, groundY, 40, Math.PI, Math.PI + rad, true);
        ctx.stroke();
        // Angle label
        const labelAngle = Math.PI + rad / 2;
        ctx.fillStyle = '#4F46E5';
        ctx.font = 'bold 13px Inter, sans-serif';
        ctx.fillText(angle + '°', triRight + 46 * Math.cos(labelAngle) - 8, groundY + 46 * Math.sin(labelAngle) + 4);
      }

      // Block on the slope
      const slopeLen = Math.sqrt(actualBase * actualBase + clampedHeight * clampedHeight);
      const blockSize = 36;

      // Position along slope: blockPos 0=top, 1=bottom
      const bx = triLeft + (1 - blockPos) * actualBase;
      const by = triTopY + (1 - blockPos) * clampedHeight;

      // Block corners (rotated square)
      const cosA = Math.cos(rad);
      const sinA = Math.sin(rad);
      const nx = sinA; // normal direction x (pointing away from slope)
      const ny = -cosA; // normal direction y
      const tx = cosA; // tangent direction x (down the slope)
      const ty = sinA; // tangent direction y

      // Block center offset from slope surface
      const cx = bx + nx * blockSize / 2;
      const cy = by + ny * blockSize / 2;

      // Draw block
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rad);
      ctx.fillStyle = '#4F46E5';
      ctx.shadowColor = 'rgba(79,70,229,0.3)';
      ctx.shadowBlur = 12;
      ctx.fillRect(-blockSize / 2, -blockSize / 2, blockSize, blockSize);
      ctx.shadowBlur = 0;
      ctx.strokeStyle = '#3730A3';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(-blockSize / 2, -blockSize / 2, blockSize, blockSize);
      // Mass label
      ctx.fillStyle = 'white';
      ctx.font = 'bold 11px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(mass + 'kg', 0, 0);
      ctx.restore();

      // Force scale
      const forceScale = slopeLen > 100 ? 1.8 : 1.2;

      // Weight (straight down from center)
      drawArrow(cx, cy, cx, cy + p.W * forceScale, '#EF4444', 2.5);
      ctx.fillStyle = '#EF4444';
      ctx.font = 'bold 12px Inter, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('mg=' + p.W.toFixed(1) + 'N', cx + 6, cy + p.W * forceScale + 4);

      // Normal (perpendicular to slope, away from surface)
      const nLen = p.N * forceScale;
      drawArrow(cx, cy, cx + nx * nLen, cy + ny * nLen, '#3B82F6', 2.5);
      ctx.fillStyle = '#3B82F6';
      ctx.fillText('N=' + p.N.toFixed(1) + 'N', cx + nx * nLen + 6, cy + ny * nLen);

      // P_parallel (down the slope)
      const pParLen = p.Ppar * forceScale;
      drawArrow(cx, cy, cx + tx * pParLen, cy + ty * pParLen, '#F97316', 2.5);
      ctx.fillStyle = '#F97316';
      ctx.font = 'bold 11px Inter, sans-serif';
      ctx.fillText('P∥=' + p.Ppar.toFixed(1) + 'N', cx + tx * pParLen + 4, cy + ty * pParLen + 14);

      // Friction (up the slope, only if block is sliding or at rest with force applied)
      const fLen = p.state === 'En reposo' ? Math.min(p.Ppar, p.fEMax) * forceScale : p.fC * forceScale;
      if (fLen > 2) {
        drawArrow(cx, cy, cx - tx * fLen, cy - ty * fLen, '#22C55E', 2.5);
        ctx.fillStyle = '#22C55E';
        const fLabel = p.state === 'En reposo' ? 'fe=' + Math.min(p.Ppar, p.fEMax).toFixed(1) + 'N' : 'fc=' + p.fC.toFixed(1) + 'N';
        ctx.fillText(fLabel, cx - tx * fLen - 50, cy - ty * fLen - 8);
      }

      // Dashed lines for weight decomposition
      if (rad > 0.05) {
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = '#94A3B8';
        ctx.lineWidth = 1;
        // P_parallel component line
        ctx.beginPath();
        ctx.moveTo(cx, cy + p.W * forceScale);
        ctx.lineTo(cx + tx * pParLen, cy + ty * pParLen);
        ctx.stroke();
        // Normal component line
        ctx.beginPath();
        ctx.moveTo(cx, cy + p.W * forceScale);
        ctx.lineTo(cx + nx * nLen, cy + ny * nLen);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // Status text at top
      ctx.fillStyle = '#1E293B';
      ctx.font = 'bold 14px Inter, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('Plano Inclinado — θ = ' + angle + '°', 16, 28);

      if (running) {
        ctx.fillStyle = '#4F46E5';
        ctx.font = '12px Inter, sans-serif';
        ctx.fillText('v = ' + velocity.toFixed(2) + ' m/s', 16, 48);
      }
    }

    function drawArrow(x1, y1, x2, y2, color, width) {
      const headLen = 10;
      const dx = x2 - x1;
      const dy = y2 - y1;
      const angle = Math.atan2(dy, dx);

      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      ctx.lineWidth = width;
      ctx.lineCap = 'round';

      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(x2, y2);
      ctx.lineTo(x2 - headLen * Math.cos(angle - Math.PI / 6), y2 - headLen * Math.sin(angle - Math.PI / 6));
      ctx.lineTo(x2 - headLen * Math.cos(angle + Math.PI / 6), y2 - headLen * Math.sin(angle + Math.PI / 6));
      ctx.closePath();
      ctx.fill();
    }

    // =================== ANIMATION ===================
    function startSim() {
      const p = getPhysics();
      if (p.state === 'En reposo') return;

      running = true;
      const btn = document.getElementById('btnStart');
      btn.innerHTML = '<i data-lucide="pause" class="w-4 h-4"></i> Pausar';
      lucide.createIcons();

      // Disable sliders
      angleSlider.disabled = true;
      massSlider.disabled = true;
      muESlider.disabled = true;
      muCSlider.disabled = true;

      let lastTime = null;
      function step(timestamp) {
        if (!running) return;
        if (!lastTime) lastTime = timestamp;
        const dt = Math.min((timestamp - lastTime) / 1000, 0.05);
        lastTime = timestamp;

        const phys = getPhysics();
        velocity += phys.accel * dt;
        blockPos += (velocity * dt) / 5; // scale for visual

        if (blockPos >= 0.95) {
          blockPos = 0.95;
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
      const btn = document.getElementById('btnStart');
      btn.innerHTML = '<i data-lucide="play" class="w-4 h-4"></i> Iniciar';
      lucide.createIcons();
      angleSlider.disabled = false;
      massSlider.disabled = false;
      muESlider.disabled = false;
      muCSlider.disabled = false;
    }

    function resetSim() {
      pauseSim();
      blockPos = 0.15;
      velocity = 0;
      draw();
    }

    // Init
    updateDisplay();
    draw();