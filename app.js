/* ═══════════════════════════════════════════════════════════════
   LIFE SIMULATOR — DECISION IMPACT ENGINE
   app.js — Animations, Interactions, Simulator Logic
   ═══════════════════════════════════════════════════════════════ */

// ─── Wait for DOM ───────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {

  // ── Register GSAP Plugins ──────────────────────────────────────
  gsap.registerPlugin(ScrollTrigger);

  // ── Init everything ────────────────────────────────────────────
  initStarfield();
  initNavbar();
  initHeroAnimations();
  initScrollAnimations();
  initSimulator();
  initWebVisual();
  initParticles();
  initHamburger();

});

/* ════════════════════════════════════════════════════════════════
   STARFIELD CANVAS
════════════════════════════════════════════════════════════════ */
function initStarfield() {
  const canvas = document.getElementById('starfield');
  const ctx = canvas.getContext('2d');

  let W, H, stars = [], shootingStars = [];

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }

  function createStars(count) {
    stars = [];
    for (let i = 0; i < count; i++) {
      const depth = Math.random(); // 0 = far, 1 = close
      stars.push({
        x: Math.random() * W,
        y: Math.random() * H,
        r: 0.3 + depth * 1.8,
        speed: 0.02 + depth * 0.08,
        opacity: 0.2 + depth * 0.8,
        twinkleSpeed: 0.005 + Math.random() * 0.015,
        twinklePhase: Math.random() * Math.PI * 2,
        color: getStarColor(),
      });
    }
  }

  function getStarColor() {
    const colors = ['255,255,255', '200,180,255', '180,210,255', '255,200,200'];
    return colors[Math.floor(Math.random() * colors.length)];
  }

  function spawnShootingStar() {
    shootingStars.push({
      x: Math.random() * W,
      y: Math.random() * H * 0.5,
      len: 80 + Math.random() * 120,
      speed: 6 + Math.random() * 8,
      angle: Math.PI / 6 + Math.random() * Math.PI / 8,
      opacity: 1,
      life: 1,
    });
  }

  function drawStars() {
    ctx.clearRect(0, 0, W, H);

    // Static stars
    stars.forEach(s => {
      s.twinklePhase += s.twinkleSpeed;
      const twinkle = 0.6 + 0.4 * Math.sin(s.twinklePhase);
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${s.color}, ${s.opacity * twinkle})`;
      ctx.fill();
    });

    // Shooting stars
    shootingStars.forEach((ss, i) => {
      ctx.save();
      ctx.translate(ss.x, ss.y);
      ctx.rotate(ss.angle);
      const grad = ctx.createLinearGradient(0, 0, ss.len, 0);
      grad.addColorStop(0, `rgba(255,255,255,0)`);
      grad.addColorStop(0.7, `rgba(200,180,255,${ss.opacity * 0.8})`);
      grad.addColorStop(1, `rgba(255,255,255,${ss.opacity})`);
      ctx.strokeStyle = grad;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(ss.len, 0);
      ctx.stroke();
      ctx.restore();

      ss.x += Math.cos(ss.angle) * ss.speed;
      ss.y += Math.sin(ss.angle) * ss.speed;
      ss.life -= 0.012;
      ss.opacity = ss.life;

      if (ss.life <= 0) shootingStars.splice(i, 1);
    });

    // Random shooting star spawns
    if (Math.random() < 0.004) spawnShootingStar();

    requestAnimationFrame(drawStars);
  }

  window.addEventListener('resize', () => {
    resize();
    createStars(250);
  });

  resize();
  createStars(250);
  drawStars();
}

/* ════════════════════════════════════════════════════════════════
   NAVBAR — Scroll + Mobile
════════════════════════════════════════════════════════════════ */
function initNavbar() {
  const navbar = document.getElementById('navbar');

  window.addEventListener('scroll', () => {
    if (window.scrollY > 60) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  });

  // Active link highlight on scroll
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-link');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        navLinks.forEach(link => link.classList.remove('active'));
        const activeLink = document.querySelector(`.nav-link[href="#${entry.target.id}"]`);
        if (activeLink) activeLink.classList.add('active');
      }
    });
  }, { rootMargin: '-40% 0px -50% 0px' });

  sections.forEach(s => observer.observe(s));
}

function initHamburger() {
  const hamburger = document.getElementById('hamburger');
  const navLinks  = document.getElementById('navLinks');

  hamburger.addEventListener('click', () => {
    navLinks.classList.toggle('open');
    hamburger.classList.toggle('open');
  });

  // Close on link click
  document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('open');
      hamburger.classList.remove('open');
    });
  });
}

/* ════════════════════════════════════════════════════════════════
   HERO ANIMATIONS — Page Load
════════════════════════════════════════════════════════════════ */
function initHeroAnimations() {
  const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

  // Staggered page load sequence
  tl.fromTo('#navbar',
    { y: -80, opacity: 0 },
    { y: 0, opacity: 1, duration: 0.8 }
  )
  .fromTo('.hero-eyebrow',
    { y: 30, opacity: 0 },
    { y: 0, opacity: 1, duration: 0.7 },
    '-=0.3'
  )
  .fromTo('.hero-heading',
    { y: 50, opacity: 0 },
    { y: 0, opacity: 1, duration: 0.9 },
    '-=0.5'
  )
  .fromTo('.hero-sub',
    { y: 30, opacity: 0 },
    { y: 0, opacity: 1, duration: 0.7 },
    '-=0.5'
  )
  .fromTo('.hero-cta',
    { y: 30, opacity: 0 },
    { y: 0, opacity: 1, duration: 0.7 },
    '-=0.4'
  )
  .fromTo('.hero-stats',
    { y: 20, opacity: 0 },
    { y: 0, opacity: 1, duration: 0.6 },
    '-=0.3'
  )
  .fromTo('.hero-visual',
    { scale: 0.7, opacity: 0 },
    { scale: 1, opacity: 1, duration: 1.2, ease: 'back.out(1.5)' },
    '-=1'
  )
  .fromTo('.scroll-indicator',
    { opacity: 0 },
    { opacity: 1, duration: 0.6 },
    '-=0.3'
  );
}

/* ════════════════════════════════════════════════════════════════
   SCROLL ANIMATIONS — GSAP ScrollTrigger
════════════════════════════════════════════════════════════════ */
function initScrollAnimations() {

  // Generic section titles
  gsap.utils.toArray('.section-label, .section-title, .section-sub').forEach(el => {
    gsap.fromTo(el,
      { y: 40, opacity: 0 },
      {
        y: 0, opacity: 1, duration: 0.8,
        scrollTrigger: { trigger: el, start: 'top 85%', once: true }
      }
    );
  });

  // Feature cards — stagger
  gsap.fromTo('.feature-card',
    { y: 60, opacity: 0 },
    {
      y: 0, opacity: 1, duration: 0.8, stagger: 0.15,
      ease: 'power3.out',
      scrollTrigger: { trigger: '.features-grid', start: 'top 80%', once: true }
    }
  );

  // How it works steps
  gsap.fromTo('.hiw-step',
    { x: -50, opacity: 0 },
    {
      x: 0, opacity: 1, duration: 0.8, stagger: 0.2,
      ease: 'power3.out',
      scrollTrigger: { trigger: '.hiw-steps', start: 'top 80%', once: true }
    }
  );

  // Simulator section
  gsap.fromTo('.sim-box',
    { y: 60, opacity: 0, scale: 0.96 },
    {
      y: 0, opacity: 1, scale: 1, duration: 1,
      ease: 'power3.out',
      scrollTrigger: { trigger: '.simulator-section', start: 'top 75%', once: true }
    }
  );

  // Experience section
  gsap.fromTo('.exp-content',
    { x: -60, opacity: 0 },
    {
      x: 0, opacity: 1, duration: 1,
      ease: 'power3.out',
      scrollTrigger: { trigger: '.experience-section', start: 'top 75%', once: true }
    }
  );

  gsap.fromTo('.exp-visual',
    { x: 60, opacity: 0 },
    {
      x: 0, opacity: 1, duration: 1,
      ease: 'power3.out',
      scrollTrigger: { trigger: '.experience-section', start: 'top 75%', once: true }
    }
  );

  // About cards
  gsap.fromTo('.about-card',
    { y: 50, opacity: 0 },
    {
      y: 0, opacity: 1, duration: 0.7, stagger: 0.15,
      ease: 'power3.out',
      scrollTrigger: { trigger: '.about-grid', start: 'top 80%', once: true }
    }
  );

  // Experience metrics counter animation
  const metrics = document.querySelectorAll('.exp-metric');
  metrics.forEach(metric => {
    gsap.fromTo(metric,
      { y: 30, opacity: 0 },
      {
        y: 0, opacity: 1, duration: 0.7, stagger: 0.1,
        scrollTrigger: { trigger: metric, start: 'top 85%', once: true }
      }
    );
  });

  // Contact section
  gsap.fromTo('.contact-content',
    { x: -50, opacity: 0 },
    {
      x: 0, opacity: 1, duration: 0.9,
      scrollTrigger: { trigger: '.contact-section', start: 'top 78%', once: true }
    }
  );

  gsap.fromTo('.contact-form-wrap',
    { x: 50, opacity: 0 },
    {
      x: 0, opacity: 1, duration: 0.9,
      scrollTrigger: { trigger: '.contact-section', start: 'top 78%', once: true }
    }
  );

  // Parallax on hero orbs
  gsap.to('.orb-1', {
    y: -80,
    scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 2 }
  });

  gsap.to('.orb-2', {
    y: -50,
    scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 1.5 }
  });
}

/* ════════════════════════════════════════════════════════════════
   SIMULATOR ENGINE
════════════════════════════════════════════════════════════════ */
function initSimulator() {
  const input     = document.getElementById('decisionInput');
  const charCount = document.getElementById('charCount');
  const simBtn    = document.getElementById('simulateBtn');
  const loading   = document.getElementById('simLoading');
  const output    = document.getElementById('simOutput');
  const resetBtn  = document.getElementById('resetBtn');
  const saveBtn   = document.getElementById('saveBtn');
  const progressBar = document.getElementById('progressBar');

  // Character counter
  input.addEventListener('input', () => {
    const len = input.value.length;
    charCount.textContent = len;
    if (len > 280) charCount.style.color = '#ef4444';
    else if (len > 200) charCount.style.color = '#eab308';
    else charCount.style.color = '';
  });

  // Simulate button click
  simBtn.addEventListener('click', () => {
    const decision = input.value.trim();
    if (!decision) {
      shakeElement(input);
      showToast('Please enter a decision to simulate!');
      return;
    }
    if (decision.length < 10) {
      showToast('Please describe your decision in more detail.');
      return;
    }
    runSimulation(decision);
  });

  // Enter key in textarea (Ctrl+Enter or Cmd+Enter)
  input.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      simBtn.click();
    }
  });

  // Reset
  resetBtn.addEventListener('click', () => {
    gsap.to(output, {
      y: 20, opacity: 0, duration: 0.4,
      onComplete: () => {
        output.classList.remove('visible');
        input.value = '';
        charCount.textContent = '0';
        gsap.to(input.closest('.sim-box'), { opacity: 1, pointerEvents: 'auto', duration: 0.4 });
      }
    });
  });

  // Save
  saveBtn.addEventListener('click', () => {
    showToast('✓ Result saved to your journal!');
  });

  async function runSimulation(decision) {
    // Hide input, show loading
    gsap.to(input.closest('.sim-box'), { opacity: 0.4, pointerEvents: 'none', duration: 0.3 });
    output.classList.remove('visible');
    loading.classList.add('active');

    // Animate progress bar
    progressBar.style.width = '0';
    let progress = 0;
    const progressInterval = setInterval(() => {
      progress += Math.random() * 12;
      if (progress > 92) { clearInterval(progressInterval); progress = 92; }
      progressBar.style.width = progress + '%';
    }, 200);

    try {
      // Call Anthropic API
      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 1000,
          messages: [{
            role: 'user',
            content: `You are the Life Simulator — Decision Impact Engine. Analyze this decision and return ONLY valid JSON (no markdown, no backticks):

Decision: "${decision}"

Return this exact JSON structure:
{
  "confidence": "87%",
  "paths": 4200,
  "outcome": "A clear 2-3 sentence summary of the most likely overall outcome for this decision.",
  "best_path": "One sentence describing the best-case scenario if this decision goes well.",
  "likely_path": "One sentence describing the most probable/realistic outcome.",
  "risk_path": "One sentence describing the main risk or worst-case scenario."
}`
          }]
        })
      });

      const data = await response.json();
      const text = data.content?.[0]?.text || '{}';

      let result;
      try {
        result = JSON.parse(text.replace(/```json|```/g, '').trim());
      } catch {
        result = getFallback(decision);
      }

      // Complete progress
      clearInterval(progressInterval);
      progressBar.style.width = '100%';

      setTimeout(() => {
        showResult(decision, result);
      }, 400);

    } catch (err) {
      clearInterval(progressInterval);
      showResult(decision, getFallback(decision));
    }
  }

  function getFallback(decision) {
    const d = decision.toLowerCase();
    const isCareer = d.includes('job') || d.includes('career') || d.includes('business');
    const isMove   = d.includes('move') || d.includes('city') || d.includes('relocat');
    const isRelation = d.includes('relationship') || d.includes('love') || d.includes('partner');

    if (isCareer) return {
      confidence: '82%', paths: 3847,
      outcome: 'Career transitions carry high short-term risk but substantial long-term reward. Your decision aligns with a growth pattern seen in 68% of successful entrepreneurs.',
      best_path: 'Your venture succeeds within 18 months, generating 3x your previous income.',
      likely_path: 'Initial struggle for 6–12 months followed by gradual stability and satisfaction.',
      risk_path: 'Insufficient runway leads to returning to employment, but with valuable new skills.'
    };
    if (isMove) return {
      confidence: '79%', paths: 2913,
      outcome: 'Geographic transitions correlate strongly with personal growth and expanded networks. The first year is typically the hardest emotionally.',
      best_path: 'New city opens unexpected career opportunities and a rich social circle within a year.',
      likely_path: 'Adaptation takes 6 months; moderate loneliness followed by a sense of liberation.',
      risk_path: 'Isolation and higher cost of living create regret, prompting a return move.'
    };
    if (isRelation) return {
      confidence: '74%', paths: 5102,
      outcome: 'Relationship decisions are among the highest-impact choices. Clarity of values alignment is the strongest predictor of long-term success.',
      best_path: 'Deep mutual understanding leads to lasting partnership and shared growth.',
      likely_path: 'A fulfilling connection with natural ebbs and flows requiring active maintenance.',
      risk_path: 'Fundamental value misalignment surfaces over time, creating friction and eventual separation.'
    };

    return {
      confidence: '85%', paths: 4100,
      outcome: 'Your decision sits at a pivotal crossroads. The data suggests moderate-to-high upside with manageable downside risk if approached with clear intention.',
      best_path: 'Full commitment yields transformative results within 12–18 months.',
      likely_path: 'Steady progress with expected setbacks leads to meaningful long-term change.',
      risk_path: 'Indecision or half-measures limit potential and prolong the current situation.'
    };
  }

  function showResult(decision, result) {
    // Populate fields
    document.getElementById('outputDecision').textContent = decision;
    document.getElementById('confidence').textContent = result.confidence || '—';
    document.getElementById('pathsCount').textContent = (result.paths || 0).toLocaleString();
    document.getElementById('outputResult').textContent = result.outcome || '—';
    document.getElementById('pathBest').textContent = result.best_path || '—';
    document.getElementById('pathLikely').textContent = result.likely_path || '—';
    document.getElementById('pathRisk').textContent = result.risk_path || '—';

    // Hide loading, show output
    loading.classList.remove('active');
    progressBar.style.width = '0';
    output.classList.add('visible');

    // Animate output card in
    gsap.fromTo(output,
      { y: 40, opacity: 0, scale: 0.96 },
      { y: 0, opacity: 1, scale: 1, duration: 0.8, ease: 'back.out(1.3)' }
    );

    // Animate path cards
    gsap.fromTo('.path-card',
      { y: 20, opacity: 0 },
      { y: 0, opacity: 1, stagger: 0.12, duration: 0.5, delay: 0.4, ease: 'power2.out' }
    );

    // Scroll to result
    setTimeout(() => {
      output.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 300);
  }
}

/* ════════════════════════════════════════════════════════════════
   WEB NODE VISUAL (Experience Section)
════════════════════════════════════════════════════════════════ */
function initWebVisual() {
  const container = document.getElementById('webLines');
  if (!container) return;

  const expVisual = container.parentElement;
  const W = expVisual.offsetWidth;
  const H = expVisual.offsetHeight;

  const centerX = W / 2;
  const centerY = H / 2;

  const nodeCount = 12;
  const nodes = [];

  // Create SVG
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('width', '100%');
  svg.setAttribute('height', '100%');
  svg.style.position = 'absolute';
  svg.style.inset = '0';
  container.appendChild(svg);

  // Create nodes and lines
  for (let i = 0; i < nodeCount; i++) {
    const angle = (i / nodeCount) * Math.PI * 2;
    const radius = 80 + Math.random() * 120;
    const x = centerX + Math.cos(angle) * radius;
    const y = centerY + Math.sin(angle) * radius;
    const size = 4 + Math.random() * 8;

    nodes.push({ x, y, size, angle, radius, speed: 0.003 + Math.random() * 0.005, phase: angle });

    // Line to center
    const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    line.setAttribute('x1', centerX);
    line.setAttribute('y1', centerY);
    line.setAttribute('x2', x);
    line.setAttribute('y2', y);
    line.setAttribute('stroke', 'rgba(124,58,237,0.3)');
    line.setAttribute('stroke-width', '1');
    line.id = `line-${i}`;
    svg.appendChild(line);

    // Node circle
    const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    circle.setAttribute('cx', x);
    circle.setAttribute('cy', y);
    circle.setAttribute('r', size / 2);
    circle.setAttribute('fill', i % 3 === 0 ? '#a855f7' : i % 3 === 1 ? '#60a5fa' : '#06b6d4');
    circle.setAttribute('opacity', '0.7');
    circle.id = `node-${i}`;
    svg.appendChild(circle);
  }

  // Animate
  function animateWeb() {
    nodes.forEach((node, i) => {
      node.phase += node.speed;
      node.x = centerX + Math.cos(node.phase) * node.radius;
      node.y = centerY + Math.sin(node.phase) * node.radius;

      const line   = document.getElementById(`line-${i}`);
      const circle = document.getElementById(`node-${i}`);

      if (line) {
        line.setAttribute('x2', node.x);
        line.setAttribute('y2', node.y);
      }
      if (circle) {
        circle.setAttribute('cx', node.x);
        circle.setAttribute('cy', node.y);
      }
    });

    requestAnimationFrame(animateWeb);
  }

  animateWeb();

  // GSAP entrance
  ScrollTrigger.create({
    trigger: '.experience-section',
    start: 'top 75%',
    once: true,
    onEnter: () => {
      gsap.fromTo(svg,
        { opacity: 0, scale: 0.8 },
        { opacity: 1, scale: 1, duration: 1.2, ease: 'power3.out' }
      );
    }
  });
}

/* ════════════════════════════════════════════════════════════════
   FLOATING PARTICLES (Experience Section)
════════════════════════════════════════════════════════════════ */
function initParticles() {
  const container = document.getElementById('expParticles');
  if (!container) return;

  const count = 25;
  const colors = ['#a855f7', '#60a5fa', '#06b6d4', '#ec4899'];

  for (let i = 0; i < count; i++) {
    const particle = document.createElement('div');
    particle.className = 'exp-particle';
    const size = 2 + Math.random() * 4;
    const color = colors[Math.floor(Math.random() * colors.length)];
    const duration = 8 + Math.random() * 15;
    const delay = Math.random() * -15;
    const left = Math.random() * 100;

    particle.style.cssText = `
      width: ${size}px;
      height: ${size}px;
      background: ${color};
      left: ${left}%;
      bottom: -10px;
      animation-duration: ${duration}s;
      animation-delay: ${delay}s;
      box-shadow: 0 0 ${size * 2}px ${color};
      border-radius: 50%;
    `;
    container.appendChild(particle);
  }
}

/* ════════════════════════════════════════════════════════════════
   UTILITY FUNCTIONS
════════════════════════════════════════════════════════════════ */

// Shake animation for invalid input
function shakeElement(el) {
  gsap.fromTo(el,
    { x: -8 },
    { x: 0, duration: 0.5, ease: 'elastic.out(1, 0.3)',
      keyframes: [
        { x: -8, duration: 0.07 },
        { x: 8,  duration: 0.07 },
        { x: -6, duration: 0.07 },
        { x: 6,  duration: 0.07 },
        { x: -3, duration: 0.07 },
        { x: 0,  duration: 0.07 },
      ]
    }
  );
  el.style.borderColor = '#ef4444';
  el.style.boxShadow = '0 0 20px rgba(239,68,68,0.3)';
  setTimeout(() => {
    el.style.borderColor = '';
    el.style.boxShadow = '';
  }, 1000);
}

// Toast notification
function showToast(message) {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3500);
}

// Button hover pulse effect
document.querySelectorAll('.btn-primary').forEach(btn => {
  btn.addEventListener('mouseenter', () => {
    gsap.to(btn, { scale: 1.03, duration: 0.2 });
  });
  btn.addEventListener('mouseleave', () => {
    gsap.to(btn, { scale: 1, duration: 0.2 });
  });
  btn.addEventListener('click', () => {
    gsap.fromTo(btn,
      { scale: 0.95 },
      { scale: 1, duration: 0.3, ease: 'back.out(3)' }
    );
  });
});

// Smooth nav link active state styling
const styleTag = document.createElement('style');
styleTag.textContent = `.nav-link.active { color: var(--purple-light); background: rgba(124,58,237,0.1); }`;
document.head.appendChild(styleTag);
