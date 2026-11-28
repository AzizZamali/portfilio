import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

// ============================================================================
// 1. AMBIENT DIGITAL WAVE & FLOATING CUBES BACKGROUND (Matches reference wave floor)
// ============================================================================
const bgCanvas = document.getElementById('bgCanvas');
if (bgCanvas) {
  const ctx = bgCanvas.getContext('2d');
  let w = (bgCanvas.width = window.innerWidth);
  let h = (bgCanvas.height = window.innerHeight);

  const cubes = Array.from({ length: 18 }, () => ({
    x: Math.random() * w,
    y: Math.random() * h * 0.75,
    size: 6 + Math.random() * 14,
    speedY: 0.15 + Math.random() * 0.35,
    alpha: 0.08 + Math.random() * 0.22,
    rot: Math.random() * Math.PI
  }));

  let t = 0;
  function renderBg() {
    ctx.clearRect(0, 0, w, h);
    t += 0.012;

    // Floating translucent cyber cubes
    cubes.forEach((c) => {
      c.y -= c.speedY;
      c.rot += 0.005;
      if (c.y < -30) {
        c.y = h * 0.85;
        c.x = Math.random() * w;
      }
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.rotate(c.rot);
      ctx.strokeStyle = `rgba(45, 165, 255, ${c.alpha})`;
      ctx.fillStyle = `rgba(20, 110, 240, ${c.alpha * 0.35})`;
      ctx.lineWidth = 1;
      ctx.fillRect(-c.size / 2, -c.size / 2, c.size, c.size);
      ctx.strokeRect(-c.size / 2, -c.size / 2, c.size, c.size);
      ctx.restore();
    });

    // Bottom luminous wireframe wave ribbons
    const baseY = h * 0.91;
    for (let line = 0; line < 14; line++) {
      ctx.beginPath();
      const alpha = 0.03 + (line / 14) * 0.14;
      ctx.strokeStyle = line % 2 === 0
        ? `rgba(20, 215, 255, ${alpha})`
        : `rgba(38, 118, 255, ${alpha})`;
      ctx.lineWidth = 1.1;

      for (let x = 0; x <= w; x += 24) {
        const wave1 = Math.sin(x * 0.0045 + t + line * 0.22) * (18 + line * 1.4);
        const wave2 = Math.cos(x * 0.009 - t * 0.7 + line * 0.15) * 10;
        const y = baseY + wave1 + wave2 + (line - 7) * 4.5;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    requestAnimationFrame(renderBg);
  }
  renderBg();

  window.addEventListener('resize', () => {
    w = bgCanvas.width = window.innerWidth;
    h = bgCanvas.height = window.innerHeight;
  });
}

// ============================================================================
// 2. HERO THREE.JS HOLOGRAPHIC GLOBE + CYBER PEDESTAL + ORBITING ARCS
// ============================================================================
const mount = document.querySelector('#globe');
if (mount) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(
    36,
    mount.clientWidth / mount.clientHeight,
    0.1,
    100
  );
  camera.position.set(0, 0.32, 6.2);
  camera.lookAt(0, -0.08, 0);

  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(mount.clientWidth, mount.clientHeight);
  renderer.setClearColor(0x000000, 0);
  mount.appendChild(renderer.domElement);

  const root = new THREE.Group();
  root.position.y = -0.05;
  scene.add(root);

  // --- A. Holographic Globe Group ---
  const globeGroup = new THREE.Group();
  globeGroup.position.y = 0.42;
  root.add(globeGroup);

  const R = 1.16;

  // Inner deep blue energy core
  const coreSphere = new THREE.Mesh(
    new THREE.SphereGeometry(R * 0.96, 48, 48),
    new THREE.MeshBasicMaterial({
      color: 0x062966,
      transparent: true,
      opacity: 0.72
    })
  );
  globeGroup.add(coreSphere);

  // Subtle wireframe geodesic grid
  const wireSphere = new THREE.Mesh(
    new THREE.SphereGeometry(R * 0.995, 32, 32),
    new THREE.MeshBasicMaterial({
      color: 0x1e88ff,
      wireframe: true,
      transparent: true,
      opacity: 0.14
    })
  );
  globeGroup.add(wireSphere);

  // Procedural Continent Point-Cloud + Glowing City Nodes
  function isLand(lat, lon) {
    // Stylized geographic approximations for recognizable continents (Africa, Europe, Americas, Asia, Australia)
    // Africa
    if (lat > -35 && lat < 37 && lon > -18 && lon < 52) {
      if (lat > 5 || (lon > 8 && lon < 42)) return true;
    }
    // Europe
    if (lat >= 36 && lat < 71 && lon > -10 && lon < 60) return true;
    // Asia
    if (lat > 8 && lat < 72 && lon >= 60 && lon < 145) return true;
    // North America
    if (lat > 14 && lat < 72 && lon > -165 && lon < -52) return true;
    // South America
    if (lat > -55 && lat <= 14 && lon > -82 && lon < -34) return true;
    // Australia
    if (lat > -40 && lat < -11 && lon > 112 && lon < 154) return true;
    return false;
  }

  const landPositions = [];
  const cityPositions = [];
  const samples = 5200;
  const goldenRatio = (1 + Math.sqrt(5)) / 2;

  for (let i = 0; i < samples; i++) {
    const theta = (2 * Math.PI * i) / goldenRatio;
    const phi = Math.acos(1 - (2 * (i + 0.5)) / samples);
    const lat = 90 - (phi * 180) / Math.PI;
    const lon = ((theta * 180) / Math.PI) % 360 - 180;

    if (isLand(lat, lon)) {
      const x = R * Math.sin(phi) * Math.cos(theta);
      const y = R * Math.cos(phi);
      const z = R * Math.sin(phi) * Math.sin(theta);
      landPositions.push(x, y, z);

      if (Math.random() < 0.085) {
        cityPositions.push(x * 1.008, y * 1.008, z * 1.008);
      }
    }
  }

  const landGeo = new THREE.BufferGeometry();
  landGeo.setAttribute('position', new THREE.Float32BufferAttribute(landPositions, 3));
  const landPoints = new THREE.Points(
    landGeo,
    new THREE.PointsMaterial({
      color: 0x38bdf8,
      size: 0.022,
      transparent: true,
      opacity: 0.85
    })
  );
  globeGroup.add(landPoints);

  const cityGeo = new THREE.BufferGeometry();
  cityGeo.setAttribute('position', new THREE.Float32BufferAttribute(cityPositions, 3));
  const cityPoints = new THREE.Points(
    cityGeo,
    new THREE.PointsMaterial({
      color: 0xe0f7ff,
      size: 0.036,
      transparent: true,
      opacity: 0.95
    })
  );
  globeGroup.add(cityPoints);

  // Atmospheric Fresnel Rim Glow
  const fresnelMat = new THREE.ShaderMaterial({
    uniforms: {
      c: { value: 0.35 },
      p: { value: 3.4 },
      glowColor: { value: new THREE.Color(0x18c8ff) }
    },
    vertexShader: `
      varying vec3 vNormal;
      void main() {
        vNormal = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float c;
      uniform float p;
      uniform vec3 glowColor;
      varying vec3 vNormal;
      void main() {
        float intensity = pow(c - dot(vNormal, vec3(0.0, 0.0, 1.0)), p);
        gl_FragColor = vec4(glowColor, clamp(intensity, 0.0, 0.95));
      }
    `,
    side: THREE.FrontSide,
    blending: THREE.AdditiveBlending,
    transparent: true,
    depthWrite: false
  });
  const rimGlow = new THREE.Mesh(new THREE.SphereGeometry(R * 1.04, 48, 48), fresnelMat);
  globeGroup.add(rimGlow);

  // --- B. Inclined Orbital Rings & Traveling Data Nodes ---
  const orbitConfigs = [
    { rx: 1.72, ry: 1.72, rotX: 1.24, rotY: 0.28, color: 0x22d3ee, speed: 0.008 },
    { rx: 1.88, ry: 1.88, rotX: 1.32, rotY: -0.25, color: 0x3b82f6, speed: -0.006 }
  ];

  const orbiters = [];
  orbitConfigs.forEach((cfg) => {
    const orbitPivot = new THREE.Group();
    orbitPivot.rotation.set(cfg.rotX, cfg.rotY, 0);
    globeGroup.add(orbitPivot);

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(cfg.rx, 0.009, 8, 140),
      new THREE.MeshBasicMaterial({
        color: cfg.color,
        transparent: true,
        opacity: 0.65
      })
    );
    orbitPivot.add(ring);

    // Glowing data pulse bead riding the orbit
    const bead = new THREE.Mesh(
      new THREE.SphereGeometry(0.036, 12, 12),
      new THREE.MeshBasicMaterial({ color: 0xffffff })
    );
    const beadHalo = new THREE.Mesh(
      new THREE.SphereGeometry(0.08, 12, 12),
      new THREE.MeshBasicMaterial({
        color: 0x22d3ee,
        transparent: true,
        opacity: 0.55
      })
    );
    bead.add(beadHalo);
    orbitPivot.add(bead);

    orbiters.push({ pivot: orbitPivot, bead, radius: cfg.rx, angle: Math.random() * Math.PI * 2, speed: cfg.speed });
  });

  // --- C. Multi-Tiered Cyber Pedestal Base (Matches reference base) ---
  const pedestal = new THREE.Group();
  pedestal.position.y = -1.16;
  root.add(pedestal);

  // Base platform tiers
  const tiers = [
    { rTop: 1.48, rBot: 1.62, h: 0.14, y: 0.0, color: 0x071a3c },
    { rTop: 1.22, rBot: 1.34, h: 0.13, y: 0.13, color: 0x0a2554 },
    { rTop: 0.94, rBot: 1.06, h: 0.11, y: 0.25, color: 0x0d316e }
  ];

  tiers.forEach((tier) => {
    const mesh = new THREE.Mesh(
      new THREE.CylinderGeometry(tier.rTop, tier.rBot, tier.h, 64),
      new THREE.MeshBasicMaterial({
        color: tier.color,
        transparent: true,
        opacity: 0.92
      })
    );
    mesh.position.y = tier.y;
    pedestal.add(mesh);
  });

  // Neon cyan & electric blue energy rings on the pedestal
  const neonRings = [
    { r: 1.56, y: 0.06, tube: 0.016, color: 0x1d74ff },
    { r: 1.29, y: 0.19, tube: 0.02, color: 0x14e0ff },
    { r: 1.01, y: 0.30, tube: 0.018, color: 0x38bdf8 },
    { r: 0.72, y: 0.32, tube: 0.014, color: 0x7dd3fc }
  ];

  neonRings.forEach((nr) => {
    const rMesh = new THREE.Mesh(
      new THREE.TorusGeometry(nr.r, nr.tube, 10, 128),
      new THREE.MeshBasicMaterial({
        color: nr.color,
        transparent: true,
        opacity: 0.9
      })
    );
    rMesh.rotation.x = Math.PI / 2;
    rMesh.position.y = nr.y;
    pedestal.add(rMesh);
  });

  // Upward holographic projection beam cone from pedestal to globe
  const beamGeo = new THREE.CylinderGeometry(1.05, 0.78, 0.85, 48, 1, true);
  const beamMat = new THREE.MeshBasicMaterial({
    color: 0x14b8ff,
    transparent: true,
    opacity: 0.12,
    side: THREE.DoubleSide,
    depthWrite: false
  });
  const beam = new THREE.Mesh(beamGeo, beamMat);
  beam.position.y = 0.72;
  pedestal.add(beam);

  // Ambient floating holographic dust around the globe
  const dustCount = 90;
  const dustPos = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i++) {
    dustPos[i * 3] = (Math.random() - 0.5) * 4.2;
    dustPos[i * 3 + 1] = (Math.random() - 0.4) * 3.0;
    dustPos[i * 3 + 2] = (Math.random() - 0.5) * 2.5;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  const dustPoints = new THREE.Points(
    dustGeo,
    new THREE.PointsMaterial({ color: 0x38bdf8, size: 0.025, transparent: true, opacity: 0.65 })
  );
  root.add(dustPoints);

  // Initial rotation so Europe / Africa / Atlantic faces viewer like reference
  globeGroup.rotation.y = -0.35;
  globeGroup.rotation.x = 0.14;

  // Interactive pointer drag & hover tilt
  let targetRotX = 0.14;
  let targetRotY = -0.35;
  let isDragging = false;
  let prevX = 0;
  let prevY = 0;

  mount.addEventListener('pointerdown', (e) => {
    isDragging = true;
    prevX = e.clientX;
    prevY = e.clientY;
  });

  window.addEventListener('pointerup', () => {
    isDragging = false;
  });

  window.addEventListener('pointermove', (e) => {
    if (isDragging) {
      const dx = e.clientX - prevX;
      const dy = e.clientY - prevY;
      targetRotY += dx * 0.008;
      targetRotX = Math.max(-0.5, Math.min(0.6, targetRotX + dy * 0.006));
      prevX = e.clientX;
      prevY = e.clientY;
    } else {
      const r = mount.getBoundingClientRect();
      if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) {
        const nx = (e.clientX - r.left) / r.width - 0.5;
        const ny = (e.clientY - r.top) / r.height - 0.5;
        targetRotX = 0.14 + ny * 0.28;
        targetRotY += nx * 0.015;
      }
    }
  });

  let clock = 0;
  function animate() {
    requestAnimationFrame(animate);
    clock += 0.016;

    if (!isDragging) {
      targetRotY += 0.0032;
    }

    globeGroup.rotation.y += (targetRotY - globeGroup.rotation.y) * 0.06;
    globeGroup.rotation.x += (targetRotX - globeGroup.rotation.x) * 0.06;

    // Gentle levitation of the globe above the pedestal
    globeGroup.position.y = 0.42 + Math.sin(clock * 1.8) * 0.035;

    // Update orbital beads
    orbiters.forEach((o) => {
      o.angle += o.speed * 2.2;
      o.bead.position.set(
        Math.cos(o.angle) * o.radius,
        Math.sin(o.angle) * o.radius,
        0
      );
    });

    dustPoints.rotation.y -= 0.0012;

    renderer.render(scene, camera);
  }
  animate();

  window.addEventListener('resize', () => {
    const w = mount.clientWidth;
    const h = mount.clientHeight;
    if (!w || !h) return;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  });
}

// ============================================================================
// 3. UI INTERACTIONS (Navigation, Theme Toggle, Modals, Activity Filters)
// ============================================================================
const menuBtn = document.querySelector('.menu-btn');
const navLinks = document.querySelector('.nav-links');
menuBtn?.addEventListener('click', () => {
  const open = navLinks.classList.toggle('open');
  menuBtn.setAttribute('aria-expanded', String(open));
});
navLinks?.querySelectorAll('a').forEach((a) =>
  a.addEventListener('click', () => {
    navLinks.classList.remove('open');
    menuBtn?.setAttribute('aria-expanded', 'false');
  })
);

// Active section observer
const sections = document.querySelectorAll('main section[id]');
const links = document.querySelectorAll('.nav-links a');
const navObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        links.forEach((a) =>
          a.classList.toggle('active', a.getAttribute('href') === '#' + entry.target.id)
        );
      }
    });
  },
  { rootMargin: '-35% 0px -55% 0px' }
);
sections.forEach((s) => navObserver.observe(s));

// Reveal on scroll
const revealObserver = new IntersectionObserver(
  (entries) =>
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        revealObserver.unobserve(e.target);
      }
    }),
  { threshold: 0.1 }
);
document.querySelectorAll('.reveal').forEach((el) => revealObserver.observe(el));

// Theme toggle
document.querySelector('#themeToggle')?.addEventListener('click', () => {
  document.body.classList.toggle('light');
});

// Watch Demo Modal
const demoDialog = document.querySelector('#demoDialog');
document.querySelector('#watchDemoBtn')?.addEventListener('click', () => demoDialog?.showModal());
document.querySelector('#closeDemo')?.addEventListener('click', () => demoDialog?.close());
document.querySelector('#demoExploreLink')?.addEventListener('click', () => demoDialog?.close());

// Portfolio filters
document.querySelectorAll('.filter').forEach((btn) =>
  btn.addEventListener('click', () => {
    document.querySelectorAll('.filter').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    document.querySelectorAll('.activity-card').forEach((card) => {
      card.classList.toggle(
        'hidden',
        btn.dataset.filter !== 'all' && card.dataset.category !== btn.dataset.filter
      );
    });
  })
);

// Add Activity Modal
const activityDialog = document.querySelector('#activityDialog');
document.querySelector('#addActivity')?.addEventListener('click', () => activityDialog?.showModal());
document.querySelector('#closeActivity')?.addEventListener('click', () => activityDialog?.close());

document.querySelector('#activityForm')?.addEventListener('submit', (e) => {
  e.preventDefault();
  const fd = new FormData(e.currentTarget);
  const card = document.createElement('article');
  card.className = 'activity-card visible';
  card.dataset.category = fd.get('category');

  const safe = (v) =>
    String(v).replace(/[&<>"']/g, (c) =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])
    );
  const link = String(fd.get('link') || '').trim();

  card.innerHTML = `
    <span class="activity-number">NEW ACTIVITY</span>
    <span class="activity-category">${safe(fd.get('category').toUpperCase())}</span>
    <h3>${safe(fd.get('title'))}</h3>
    <p>${safe(fd.get('description'))}</p>
    ${
      link
        ? `<a class="text-link" href="${safe(link)}" target="_blank" rel="noreferrer">Open evidence ↗</a>`
        : '<div class="activity-proof">✓ Added to session portfolio</div>'
    }
  `;
  document.querySelector('#activityGrid')?.prepend(card);
  activityDialog?.close();
  e.currentTarget.reset();
});
