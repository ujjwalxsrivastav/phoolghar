/* ==========================================================================
   Phoolghar Event Studio — Luxury Cost-Free 3D Event Designer
   Full color/texture customization, smart capacity, petals, JSON export/import
   & direct design sync to Admin Panel (localStorage + Firestore)
   ========================================================================== */

(() => {
  'use strict';

  const DATA = window.PG_PLANNER_DATA;
  const PG = window.PG;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));

  const STEPS = ['event', 'venue', 'template', 'planner', 'summary', 'preview'];
  const UNIT_TO_FT = 2.5;
  const MAX_HISTORY = 50;
  const SAVED_KEY = 'pg_saved_plans';
  const DESIGNS_KEY = 'pg_designs';

  const state = {
    step: 'event',
    eventTitle: '',
    eventType: DATA.EVENT_TYPES[0],
    venue: { id: 'lawn', name: 'Grand Wedding Lawn', wFt: 80, dFt: 100, surfaceId: 'lawn', guests: 300, wallH: 5 },
    templateId: 'royal-wedding',
    themeId: 'ivory-gold',
    time: 'evening',
    view: '3d',
    snap: true,
    showGrid: true,
    petalsOn: false,
    turntable: false,
    walking: false,
    pendingAssetId: null,
    selectedUid: null,
    activeCat: 'all',
    searchQuery: '',
    items: [], // { uid, id, label, x, z, rot, scale, locked, primaryColor, accentColor, textureId, roughness }
  };

  let historyStack = [];
  let redoStack = [];
  let uidCounter = 1;

  function toast(msg) {
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    $('#toasts').appendChild(el);
    setTimeout(() => el.remove(), 3000);
  }

  function getTheme() { return DATA.THEMES.find(t => t.id === state.themeId) || DATA.THEMES[0]; }
  function getAsset(id) { return DATA.ASSETS.find(a => a.id === id); }
  function getSurface(id) { return DATA.SURFACES.find(s => s.id === id) || DATA.SURFACES[0]; }
  function getCompTex(id) { return DATA.COMPONENT_TEXTURES.find(t => t.id === id) || DATA.COMPONENT_TEXTURES[0]; }
  function venueUnits() { return { w: Math.max(10, state.venue.wFt / UNIT_TO_FT), d: Math.max(12, state.venue.dFt / UNIT_TO_FT) }; }
  function totalSeats() {
    return state.items.reduce((sum, it) => {
      const a = getAsset(it.id);
      return sum + (a ? (a.seats || 0) : 0);
    }, 0);
  }

  /* ==========================================================================
     THREE.JS ENGINE SETUP
     ========================================================================== */
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xf4efe6);
  scene.fog = new THREE.Fog(0xf4efe6, 65, 175);

  const camera = new THREE.PerspectiveCamera(45, 1, 0.2, 340);
  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;
  $('#scene').appendChild(renderer.domElement);

  const ambient = new THREE.AmbientLight(0xffffff, 0.8);
  scene.add(ambient);
  const hemi = new THREE.HemisphereLight(0xfff9ee, 0x8f8572, 0.5);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight(0xffe7c2, 1.48);
  sun.position.set(22, 34, 18);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.near = 2; sun.shadow.camera.far = 110;
  const sc = 34;
  sun.shadow.camera.left = -sc; sun.shadow.camera.right = sc;
  sun.shadow.camera.top = sc; sun.shadow.camera.bottom = -sc;
  sun.shadow.bias = -0.0005;
  scene.add(sun);

  const texLoader = new THREE.TextureLoader();
  const texCache = {};
  function loadTexture(path, rx = 3, ry = 3) {
    if (!path) return null;
    const key = path;
    if (!texCache[key]) {
      const t = texLoader.load(path);
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.colorSpace = THREE.SRGBColorSpace;
      texCache[key] = t;
    }
    const t = texCache[key];
    t.repeat.set(rx, ry);
    return t;
  }

  let venueGroup = null;
  let gridHelper = null;
  let petalsPoints = null;
  const itemMeshes = new Map();

  const camState = {
    theta: 0.45, phi: 0.96, radius: 44,
    target: new THREE.Vector3(0, 0.8, 0),
    desiredTheta: 0.45, desiredPhi: 0.96, desiredRadius: 44,
    desiredTarget: new THREE.Vector3(0, 0.8, 0),
  };

  function updateCameraTransform() {
    const { theta, phi, radius, target } = camState;
    const s = Math.sin(phi);
    camera.position.set(
      target.x + radius * s * Math.sin(theta),
      target.y + radius * Math.cos(phi),
      target.z + radius * s * Math.cos(theta)
    );
    camera.lookAt(target);
  }
  function applyCameraImmediate() {
    camState.theta = camState.desiredTheta; camState.phi = camState.desiredPhi;
    camState.radius = camState.desiredRadius; camState.target.copy(camState.desiredTarget);
    updateCameraTransform();
  }

  function setTimeOfDay(t) {
    state.time = t;
    $$('#timeSeg button').forEach(b => b.classList.toggle('active', b.dataset.time === t));
    if (t === 'day') {
      scene.background.setHex(0xf3f6fa); scene.fog.color.setHex(0xf3f6fa);
      ambient.intensity = 0.88; sun.intensity = 1.65; sun.color.setHex(0xfff4e0);
      sun.position.set(24, 40, 20); renderer.toneMappingExposure = 1.08;
    } else if (t === 'evening') {
      scene.background.setHex(0xf4ece0); scene.fog.color.setHex(0xf4ece0);
      ambient.intensity = 0.72; sun.intensity = 1.48; sun.color.setHex(0xffcf94);
      sun.position.set(28, 16, 16); renderer.toneMappingExposure = 1.06;
    } else {
      scene.background.setHex(0x161d2e); scene.fog.color.setHex(0x161d2e);
      ambient.intensity = 0.38; sun.intensity = 0.56; sun.color.setHex(0x9cb4df);
      sun.position.set(-16, 28, -14); renderer.toneMappingExposure = 1.14;
    }
    rebuildAllMeshes();
  }

  /* ---------------- Ambient Floating Petals / Sparkles ---------------- */
  function buildPetals() {
    if (petalsPoints) { scene.remove(petalsPoints); petalsPoints = null; }
    if (!state.petalsOn) return;
    const { w, d } = venueUnits();
    const count = 220;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * w;
      pos[i * 3 + 1] = Math.random() * 10 + 0.5;
      pos[i * 3 + 2] = (Math.random() - 0.5) * d;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const th = getTheme();
    const matP = new THREE.PointsMaterial({
      color: state.time === 'night' ? 0xffe094 : th.floral,
      size: state.time === 'night' ? 0.28 : 0.34,
      transparent: true,
      opacity: 0.85,
    });
    petalsPoints = new THREE.Points(geo, matP);
    scene.add(petalsPoints);
  }

  /* ---------------- Material Helper (supports custom PBR texture + colors) ---------------- */
  function makeMat(color, opts = {}) {
    const m = new THREE.MeshStandardMaterial({
      color,
      roughness: opts.r ?? 0.65,
      metalness: opts.m ?? 0.06,
      emissive: opts.e ?? 0x000000,
      emissiveIntensity: opts.ei ?? 0,
    });
    if (opts.map) { m.map = opts.map; }
    return m;
  }
  function box(p, w, h, d, c, x, y, z, opts = {}) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), makeMat(c, opts));
    mesh.position.set(x, y, z);
    mesh.castShadow = opts.cast !== false;
    mesh.receiveShadow = true;
    p.add(mesh); return mesh;
  }
  function cyl(p, rt, rb, h, c, x, y, z, opts = {}) {
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, opts.seg || 20), makeMat(c, opts));
    mesh.position.set(x, y, z);
    mesh.castShadow = opts.cast !== false;
    mesh.receiveShadow = true;
    p.add(mesh); return mesh;
  }
  function ball(p, r, c, x, y, z, opts = {}) {
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 14), makeMat(c, opts));
    mesh.position.set(x, y, z);
    p.add(mesh); return mesh;
  }

  /* ---------------- Venue ---------------- */
  function buildVenue() {
    if (venueGroup) scene.remove(venueGroup);
    venueGroup = new THREE.Group();
    const { w, d } = venueUnits();
    const surf = getSurface(state.venue.surfaceId);
    const th = getTheme();

    const apron = new THREE.Mesh(new THREE.PlaneGeometry(280, 280), makeMat(state.time === 'night' ? 0x111726 : 0xeae3d7, { r: 0.96, m: 0 }));
    apron.rotation.x = -Math.PI / 2; apron.position.y = -0.32; apron.receiveShadow = true;
    venueGroup.add(apron);

    const floorMat = surf.texture
      ? new THREE.MeshStandardMaterial({ map: loadTexture(surf.texture, Math.max(2, w / 6), Math.max(2, d / 6)), roughness: 0.72, metalness: 0.04 })
      : makeMat(surf.color, { r: 0.92, m: 0.02 });
    const floor = new THREE.Mesh(new THREE.BoxGeometry(w, 0.3, d), floorMat);
    floor.position.y = -0.15; floor.receiveShadow = true; floor.name = 'venue-floor';
    venueGroup.add(floor);

    const maxDim = Math.max(w, d);
    gridHelper = new THREE.GridHelper(maxDim, Math.round(maxDim / 1.5), 0xffffff, 0xffffff);
    gridHelper.material.transparent = true;
    gridHelper.material.opacity = state.time === 'night' ? 0.14 : 0.22;
    gridHelper.position.y = 0.015;
    gridHelper.visible = state.showGrid;
    venueGroup.add(gridHelper);

    const wh = Math.min(state.venue.wallH || 4, 6) * 0.35;
    const wt = 0.36;
    box(venueGroup, w + wt, wh, wt, surf.wall, 0, wh / 2, -d / 2);
    box(venueGroup, w * 0.36, wh, wt, surf.wall, -w * 0.32, wh / 2, d / 2);
    box(venueGroup, w * 0.36, wh, wt, surf.wall, w * 0.32, wh / 2, d / 2);
    box(venueGroup, wt, wh, d, surf.wall, -w / 2, wh / 2, 0);
    box(venueGroup, wt, wh, d, surf.wall, w / 2, wh / 2, 0);
    box(venueGroup, w + wt, 0.08, wt + 0.08, th.accent, 0, wh + 0.04, -d / 2, { m: 0.55, r: 0.32 });

    const bulbCount = Math.min(20, Math.max(8, Math.floor(w / 2.2)));
    for (let i = 0; i < bulbCount; i++) {
      const x = -w / 2 + 1.5 + (i * (w - 3)) / (bulbCount - 1);
      ball(venueGroup, 0.18, state.time === 'night' ? 0xfff0be : th.floral, x, wh + 0.28, -d / 2, { e: 0xffd27a, ei: state.time === 'night' ? 1.6 : 0.25 });
    }
    scene.add(venueGroup);
    buildPetals();
  }

  /* ---------------- Build Customizable 3D Asset Mesh ---------------- */
  function buildAssetMesh(item) {
    const th = getTheme();
    const isNight = state.time === 'night';
    const texInfo = getCompTex(item.textureId || 'default');
    const customMap = texInfo.path ? loadTexture(texInfo.path, 2, 2) : null;
    const baseR = item.roughness !== undefined ? item.roughness : texInfo.roughness;
    const baseM = texInfo.metalness;

    const primary = item.primaryColor ? parseInt(item.primaryColor.replace('#', ''), 16) : th.primary;
    const accent = item.accentColor ? parseInt(item.accentColor.replace('#', ''), 16) : th.accent;
    const floral = th.floral;
    const secondary = th.secondary;
    const gold = 0xc59f4b;
    const pOpt = { map: customMap, r: baseR, m: baseM };
    const aOpt = { r: Math.max(0.18, baseR * 0.8), m: Math.max(0.12, baseM) };

    const g = new THREE.Group();
    g.userData.uid = item.uid;
    const id = item.id;

    if (id === 'stage' || id === 'sangeet-stage') {
      const w = id === 'sangeet-stage' ? 10.6 : 9.4;
      const d = id === 'sangeet-stage' ? 5.2 : 4.6;
      box(g, w, 0.72, d, primary, 0, 0.36, 0, pOpt);
      box(g, w + 0.35, 0.16, d + 0.35, accent, 0, 0.78, 0, aOpt);
      box(g, w + 0.1, 4.4, 0.36, primary, 0, 3.0, -d / 2 + 0.25, pOpt);
      box(g, w * 0.65, 3.5, 0.16, accent, 0, 2.75, -d / 2 + 0.46, aOpt);
      box(g, 3.2, 0.65, 1.1, 0xfaf6ef, 0, 1.2, -0.5);
      box(g, 3.2, 1.1, 0.3, accent, 0, 1.75, -0.95, aOpt);
      [-w / 2 + 0.6, w / 2 - 0.6].forEach(x => {
        cyl(g, 0.26, 0.32, 4.4, primary, x, 3.0, -d / 2 + 0.55, pOpt);
        ball(g, 0.48, floral, x, 5.3, -d / 2 + 0.55);
      });
      for (let i = 0; i < 9; i++) ball(g, 0.3, i % 2 ? floral : gold, -w * 0.42 + (i * w * 0.84) / 8, 5.15, -d / 2 + 0.5);
      if (id === 'sangeet-stage') {
        [-w / 2 - 0.3, w / 2 + 0.3].forEach(x => {
          box(g, 0.22, 5.2, 0.22, 0x2a3142, x, 2.6, 0.6);
          ball(g, 0.28, 0xffe49e, x, 5.3, 0.6, { e: 0xffd27a, ei: isNight ? 2.2 : 0.4 });
        });
      }
    } else if (id === 'mandap') {
      box(g, 5.6, 0.42, 5.6, primary, 0, 0.21, 0, pOpt);
      box(g, 5.8, 0.1, 5.8, gold, 0, 0.46, 0, { m: 0.6, r: 0.3 });
      [-2.2, 2.2].forEach(x => [-2.2, 2.2].forEach(z => {
        cyl(g, 0.16, 0.2, 4.2, accent, x, 2.5, z, aOpt);
        ball(g, 0.34, floral, x, 4.5, z);
      }));
      box(g, 5.2, 0.38, 5.2, primary, 0, 4.7, 0, pOpt);
      const dome = new THREE.Mesh(new THREE.ConeGeometry(3.5, 1.5, 4), makeMat(accent, aOpt));
      dome.position.y = 5.65; dome.rotation.y = Math.PI / 4; dome.castShadow = true; g.add(dome);
      box(g, 1.4, 0.42, 1.4, 0xc8a464, 0, 0.68, 0);
      ball(g, 0.22, 0xffaa33, 0, 1.0, 0, { e: 0xff8811, ei: isNight ? 1.8 : 0.5 });
    } else if (id === 'chairs') {
      for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) {
        const x = -2.4 + c * 1.2, z = -1.5 + r * 1.5;
        box(g, 0.68, 0.1, 0.68, primary, x, 0.48, z, pOpt);
        box(g, 0.68, 0.85, 0.1, primary, x, 0.92, z + 0.3, pOpt);
        box(g, 0.72, 0.32, 0.08, accent, x, 1.08, z + 0.35, aOpt);
      }
    } else if (id === 'sofa') {
      box(g, 3.4, 0.68, 1.15, primary, 0, 0.42, -0.7, pOpt);
      box(g, 3.4, 1.05, 0.32, accent, 0, 0.88, -1.16, aOpt);
      [-2.1, 2.1].forEach(x => box(g, 1.05, 0.68, 1.05, accent, x, 0.42, 0.2, aOpt));
      box(g, 1.65, 0.38, 0.85, 0xffffff, 0, 0.24, 0.95);
      box(g, 1.72, 0.05, 0.92, gold, 0, 0.44, 0.95, { m: 0.6, r: 0.28 });
    } else if (id === 'maharaja-lounge') {
      box(g, 4.8, 0.1, 3.8, accent, 0, 0.05, 0, aOpt);
      box(g, 3.6, 0.48, 1.4, primary, 0, 0.3, -0.7, pOpt);
      cyl(g, 0.24, 0.24, 1.0, floral, -1.5, 0.68, -0.7, { seg: 12 }).rotation.x = Math.PI / 2;
      cyl(g, 0.24, 0.24, 1.0, floral, 1.5, 0.68, -0.7, { seg: 12 }).rotation.x = Math.PI / 2;
      box(g, 1.4, 0.35, 0.9, gold, 0, 0.22, 0.8, { m: 0.5, r: 0.35 });
    } else if (id === 'table') {
      cyl(g, 1.12, 1.12, 0.14, primary, 0, 0.94, 0, pOpt);
      cyl(g, 0.12, 0.22, 0.92, accent, 0, 0.46, 0, aOpt);
      ball(g, 0.28, floral, 0, 1.24, 0);
      for (let a = 0; a < 6; a++) {
        const an = (a / 6) * Math.PI * 2;
        box(g, 0.52, 0.72, 0.52, primary, Math.cos(an) * 1.62, 0.36, Math.sin(an) * 1.62, pOpt);
      }
    } else if (id === 'long-table') {
      box(g, 6.4, 0.14, 1.7, primary, 0, 0.92, 0, pOpt);
      box(g, 6.4, 0.04, 0.42, accent, 0, 1.0, 0, aOpt);
      [-2.5, 2.5].forEach(x => box(g, 0.18, 0.88, 1.2, gold, x, 0.44, 0, { m: 0.55 }));
      [-2, 0, 2].forEach(x => ball(g, 0.22, floral, x, 1.2, 0));
      for (let i = 0; i < 5; i++) {
        const x = -2.4 + i * 1.2;
        box(g, 0.5, 0.7, 0.5, primary, x, 0.35, -1.25, pOpt);
        box(g, 0.5, 0.7, 0.5, primary, x, 0.35, 1.25, pOpt);
      }
    } else if (id === 'cocktail') {
      [-0.95, 0.95].forEach(x => {
        cyl(g, 0.52, 0.52, 0.1, primary, x, 1.38, 0, pOpt);
        cyl(g, 0.08, 0.26, 1.34, accent, x, 0.67, 0, aOpt);
        ball(g, 0.14, floral, x, 1.56, 0);
      });
    } else if (id === 'cake-table') {
      cyl(g, 0.9, 0.9, 0.95, primary, 0, 0.48, 0, pOpt);
      cyl(g, 0.96, 0.96, 0.06, accent, 0, 0.97, 0, aOpt);
      cyl(g, 0.42, 0.42, 0.3, 0xffffff, 0, 1.15, 0);
      cyl(g, 0.28, 0.28, 0.26, floral, 0, 1.43, 0);
    } else if (id === 'gate') {
      [-2.8, 2.8].forEach(x => box(g, 0.72, 4.8, 0.72, primary, x, 2.4, 0, pOpt));
      box(g, 7.0, 0.78, 0.84, accent, 0, 5.1, 0, aOpt);
      for (let i = 0; i < 9; i++) ball(g, 0.28, i % 2 ? floral : gold, -2.4 + i * 0.6, 4.6, 0.35);
    } else if (id === 'floral-arch') {
      const arch = new THREE.Mesh(new THREE.TorusGeometry(2.1, 0.26, 12, 32, Math.PI), makeMat(accent, aOpt));
      arch.position.y = 1.9; arch.castShadow = true; g.add(arch);
      [-2.1, 2.1].forEach(x => cyl(g, 0.14, 0.18, 1.95, gold, x, 0.98, 0, { m: 0.6 }));
    } else if (id === 'aisle-carpet') {
      box(g, 2.6, 0.08, 9.6, accent, 0, 0.04, 0, aOpt);
      box(g, 2.8, 0.04, 9.8, primary, 0, 0.02, 0, pOpt);
      [-1.55, 1.55].forEach(x => [-3.6, -1.2, 1.2, 3.6].forEach(z => {
        cyl(g, 0.09, 0.12, 0.85, gold, x, 0.43, z, { m: 0.6 });
        ball(g, 0.18, 0xfff0c2, x, 0.96, z, { e: 0xffd27a, ei: isNight ? 1.8 : 0.3 });
      }));
    } else if (id === 'led-wall') {
      box(g, 7.2, 3.9, 0.32, primary, 0, 2.25, 0, pOpt);
      box(g, 6.7, 3.4, 0.08, 0x26324d, 0, 2.25, 0.19, { e: accent, ei: isNight ? 0.55 : 0.18 });
      [-2.6, 2.6].forEach(x => box(g, 0.35, 0.4, 1.0, 0x1a2234, x, 0.2, 0));
    } else if (id === 'photo' || id === 'arch-backdrop') {
      box(g, 4.4, 3.2, 0.28, primary, 0, 1.6, 0, pOpt);
      if (id === 'arch-backdrop') {
        const a1 = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.0, 0.26, 20), makeMat(accent, aOpt));
        a1.rotation.x = Math.PI / 2; a1.position.set(0, 2.8, 0.12); g.add(a1);
      }
      for (let i = 0; i < 12; i++) ball(g, 0.22, i % 2 ? floral : gold, -1.9 + (i % 6) * 0.76, 0.5 + Math.floor(i / 6) * 2.35, 0.24);
    } else if (id === 'dance') {
      box(g, 6.2, 0.16, 6.2, secondary, 0, 0.08, 0, pOpt);
      for (let r = -1; r <= 1; r++) for (let c = -1; c <= 1; c++) {
        const glow = (r + c) % 2 === 0;
        box(g, 1.8, 0.04, 1.8, glow ? accent : primary, c * 1.95, 0.18, r * 1.95, { e: glow ? accent : 0xffffff, ei: isNight ? 0.7 : 0.12 });
      }
    } else if (id === 'dj') {
      box(g, 4.6, 1.15, 1.4, primary, 0, 0.58, 0, pOpt);
      box(g, 4.2, 0.12, 0.1, accent, 0, 0.9, 0.72, { e: accent, ei: isNight ? 1.2 : 0.2 });
      [-1.85, 1.85].forEach(x => { box(g, 0.95, 2.3, 0.95, 0x242e45, x, 1.15, 0); ball(g, 0.34, accent, x, 1.65, 0.5); });
      box(g, 4.8, 0.22, 0.22, gold, 0, 2.9, 0, { m: 0.6 });
    } else if (id === 'food' || id === 'welcome-desk') {
      const cnt = id === 'food' ? 3 : 1;
      for (let i = 0; i < cnt; i++) {
        const x = cnt === 1 ? 0 : -2.3 + i * 2.3;
        box(g, 2.05, 0.96, 1.05, primary, x, 0.48, 0, pOpt);
        box(g, 2.15, 0.12, 1.15, accent, x, 1.02, 0, aOpt);
        ball(g, 0.26, floral, x, 1.32, 0);
      }
    } else if (id === 'bar') {
      box(g, 5.0, 1.15, 1.5, primary, 0, 0.58, 0, pOpt);
      box(g, 5.2, 0.12, 1.7, accent, 0, 1.2, 0, aOpt);
      [-2.2, 2.2].forEach(x => cyl(g, 0.1, 0.1, 2.2, gold, x, 2.2, -0.45, { m: 0.6 }));
      box(g, 5.2, 0.18, 1.6, accent, 0, 3.3, -0.35, aOpt);
    } else if (id === 'lights') {
      [-1.2, 1.2].forEach(x => {
        cyl(g, 0.08, 0.1, 4.3, 0x2c3548, x, 2.15, 0);
        ball(g, 0.34, 0xfff0ba, x, 4.55, 0, { e: 0xffd27a, ei: isNight ? 2.6 : 0.45 });
      });
      if (isNight) { const pl = new THREE.PointLight(0xffd27a, 16, 18); pl.position.set(0, 4.5, 0); g.add(pl); }
    } else if (id === 'canopy') {
      [-4.6, 4.6].forEach(x => [-4.6, 4.6].forEach(z => cyl(g, 0.1, 0.12, 5.6, gold, x, 2.8, z, { m: 0.55, cast: false })));
      for (let i = -2; i <= 2; i++) {
        const drape = box(g, 9.4, 0.08, 0.75, primary, 0, 5.55, i * 1.9, { cast: false });
        drape.material.transparent = true; drape.material.opacity = 0.78;
      }
      for (let x = -4; x <= 4; x += 2) for (let z = -4; z <= 4; z += 2) {
        ball(g, 0.14, 0xfff0be, x, 5.4, z, { e: 0xffd27a, ei: isNight ? 2.0 : 0.35 });
      }
    } else if (id === 'chandelier') {
      cyl(g, 0.04, 0.04, 1.6, gold, 0, 5.2, 0, { cast: false });
      const ring = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.08, 10, 28), makeMat(accent, { r: 0.25, m: 0.8 }));
      ring.rotation.x = Math.PI / 2; ring.position.y = 4.4; g.add(ring);
      for (let a = 0; a < 8; a++) {
        const an = (a / 8) * Math.PI * 2;
        ball(g, 0.15, 0xfff6d8, Math.cos(an) * 1.1, 4.25, Math.sin(an) * 1.1, { e: 0xffe09c, ei: isNight ? 2.2 : 0.4 });
      }
    } else if (id === 'flowers' || id === 'plants') {
      cyl(g, 0.46, 0.32, 0.95, id === 'flowers' ? accent : primary, 0, 0.48, 0, id === 'flowers' ? aOpt : pOpt);
      if (id === 'flowers') {
        ball(g, 0.78, floral, 0, 1.48, 0);
        ball(g, 0.44, accent, 0.45, 1.85, 0.18);
        ball(g, 0.42, primary, -0.45, 1.8, -0.15);
      } else {
        ball(g, 0.72, 0x4f7348, 0, 1.85, 0);
        ball(g, 0.58, 0x5f8556, 0.48, 2.15, 0.2);
        ball(g, 0.55, 0x3f6139, -0.44, 2.1, -0.18);
      }
    } else if (id === 'elephant-entry') {
      [-1.9, 1.9].forEach(x => {
        box(g, 0.9, 1.0, 1.3, floral, x, 1.15, 0, pOpt);
        ball(g, 0.52, floral, x, 1.85, 0.55);
        cyl(g, 0.14, 0.1, 1.1, primary, x, 1.4, 1.0).rotation.x = Math.PI / 4;
        [-0.3, 0.3].forEach(dx => [-0.4, 0.4].forEach(dz => cyl(g, 0.16, 0.18, 0.85, primary, x + dx, 0.42, dz, pOpt)));
      });
    } else if (id === 'mirror-aisle') {
      box(g, 2.8, 0.08, 9.8, 0xe8edf5, 0, 0.04, 0, { r: 0.06, m: 0.82 });
      box(g, 3.1, 0.04, 10.0, accent, 0, 0.02, 0, aOpt);
    } else if (id === 'floral-curtain') {
      box(g, 5.8, 0.25, 0.35, accent, 0, 3.9, 0, aOpt);
      for (let i = 0; i < 11; i++) {
        const x = -2.5 + i * 0.5;
        cyl(g, 0.06, 0.06, 3.5, floral, x, 2.1, 0);
        ball(g, 0.18, i % 2 ? floral : primary, x, 0.55 + (i % 3) * 0.4, 0);
      }
    } else if (id === 'welcome-easel') {
      cyl(g, 0.05, 0.05, 2.4, gold, -0.45, 1.2, -0.2, { m: 0.65 });
      cyl(g, 0.05, 0.05, 2.4, gold, 0.45, 1.2, -0.2, { m: 0.65 });
      box(g, 1.35, 1.65, 0.08, primary, 0, 1.4, 0.05, pOpt);
      box(g, 1.42, 0.08, 0.1, accent, 0, 2.25, 0.05, aOpt);
    } else if (id === 'neon-frame') {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(1.65, 0.12, 12, 32), makeMat(accent, { e: accent, ei: isNight ? 2.2 : 0.6, r: 0.2 }));
      ring.position.y = 2.0; g.add(ring);
      box(g, 3.6, 0.45, 0.7, floral, 0, 0.22, 0);
    } else if (id === 'lantern-cluster') {
      [[-0.5, -0.3, 0.9], [0.45, -0.2, 1.2], [0, 0.45, 0.7]].forEach(p => {
        cyl(g, 0.2, 0.22, p[2], gold, p[0], p[2] / 2, p[1], { m: 0.65 });
        ball(g, 0.16, 0xfff0be, p[0], p[2] + 0.15, p[1], { e: 0xffd27a, ei: isNight ? 2.2 : 0.5 });
      });
    } else if (id === 'fountain') {
      cyl(g, 1.4, 1.5, 0.5, primary, 0, 0.25, 0, pOpt);
      cyl(g, 1.25, 1.25, 0.1, 0x9ac4dc, 0, 0.48, 0, { r: 0.08, m: 0.6 });
      cyl(g, 0.55, 0.28, 0.85, accent, 0, 0.95, 0, aOpt);
      cyl(g, 0.25, 0.12, 0.65, primary, 0, 1.55, 0, pOpt);
    } else if (id === 'custom-shape' && item.customSpec) {
      const sp = item.customSpec;
      const cw = Math.max(0.5, sp.w / UNIT_TO_FT);
      const ch = Math.max(0.3, sp.h / UNIT_TO_FT);
      const cd = Math.max(0.3, sp.d / UNIT_TO_FT);
      const cCol = item.primaryColor ? parseInt(item.primaryColor.replace('#', ''), 16) : parseInt((sp.color || '#B8964C').replace('#', ''), 16);
      const cOpt = { map: customMap, r: baseR, m: baseM };
      if (sp.shape === 'cylinder') cyl(g, cw / 2, cw / 2, ch, cCol, 0, ch / 2, 0, cOpt);
      else if (sp.shape === 'sphere') ball(g, cw / 2, cCol, 0, cw / 2, 0, cOpt);
      else if (sp.shape === 'arch') {
        const ar = new THREE.Mesh(new THREE.TorusGeometry(cw / 2, Math.max(0.18, cd / 4), 12, 32, Math.PI), makeMat(cCol, cOpt));
        ar.position.y = ch / 2; ar.castShadow = true; g.add(ar);
      } else if (sp.shape === 'dome') {
        const dm = new THREE.Mesh(new THREE.ConeGeometry(cw / 2, ch, 8), makeMat(cCol, cOpt));
        dm.position.y = ch / 2; dm.castShadow = true; g.add(dm);
      } else box(g, cw, ch, cd, cCol, 0, ch / 2, 0, cOpt);
    } else if (id === 'custom-image' && item.imageDataUrl) {
      const cw = Math.max(1.5, (item.imgW || 14) / UNIT_TO_FT);
      const ch = Math.max(1.2, (item.imgH || 9) / UNIT_TO_FT);
      const imgTex = texLoader.load(item.imageDataUrl);
      imgTex.colorSpace = THREE.SRGBColorSpace;
      box(g, cw + 0.25, ch + 0.25, 0.28, accent, 0, ch / 2 + 0.12, 0, aOpt);
      const front = new THREE.Mesh(new THREE.PlaneGeometry(cw, ch), new THREE.MeshBasicMaterial({ map: imgTex, side: THREE.DoubleSide }));
      front.position.set(0, ch / 2 + 0.12, 0.16);
      g.add(front);
    } else if (id === 'custom-glb' && item.glbObject) {
      g.add(item.glbObject.clone());
    } else {
      box(g, id === 'tent-utility' ? 4.2 : 4.8, id === 'tent-utility' ? 2.8 : 2.6, id === 'tent-utility' ? 4.2 : 0.4, primary, 0, 1.35, 0, pOpt);
      if (id === 'washroom-screen') {
        for (let i = -2; i <= 2; i++) ball(g, 0.28, 0x4f7348, i * 0.9, 2.7, 0);
      }
    }

    g.position.set(item.x, 0, item.z);
    g.rotation.y = item.rot || 0;
    const scVal = item.scale || 1;
    g.scale.set(item.flipX ? -scVal : scVal, scVal, scVal);
    return g;
  }

  function rebuildAllMeshes() {
    buildVenue();
    itemMeshes.forEach(m => scene.remove(m));
    itemMeshes.clear();
    state.items.forEach(item => {
      const m = buildAssetMesh(item);
      scene.add(m);
      itemMeshes.set(item.uid, m);
    });
    highlightSelection();
  }

  function highlightSelection() {
    itemMeshes.forEach((group, uid) => {
      const active = uid === state.selectedUid;
      group.traverse(child => {
        if (child.isMesh && child.material && child.material.emissive) {
          if (active && child.material.emissiveIntensity === 0) {
            child.material.emissive.setHex(0x3a2a10);
            child.material.emissiveIntensity = 0.28;
          } else if (!active && child.material.emissive.getHex() === 0x3a2a10) {
            child.material.emissive.setHex(0x000000);
            child.material.emissiveIntensity = 0;
          }
        }
      });
    });
  }

  /* ---------------- History ---------------- */
  function snapshot() {
    historyStack.push(JSON.stringify(state.items));
    if (historyStack.length > MAX_HISTORY) historyStack.shift();
    redoStack = [];
    updateHistoryButtons();
  }
  function undo() {
    if (!historyStack.length) return;
    redoStack.push(JSON.stringify(state.items));
    state.items = JSON.parse(historyStack.pop());
    state.selectedUid = null;
    rebuildAllMeshes(); updatePropPanel(); updateSummaryUI(); updateHistoryButtons();
    toast('Undid last change');
  }
  function redo() {
    if (!redoStack.length) return;
    historyStack.push(JSON.stringify(state.items));
    state.items = JSON.parse(redoStack.pop());
    state.selectedUid = null;
    rebuildAllMeshes(); updatePropPanel(); updateSummaryUI(); updateHistoryButtons();
    toast('Redid change');
  }
  function updateHistoryButtons() {
    $('#undoBtn').disabled = !historyStack.length;
    $('#redoBtn').disabled = !redoStack.length;
  }

  /* ---------------- Camera ---------------- */
  function setView(v) {
    state.view = v;
    $$('#viewSeg button').forEach(b => b.classList.toggle('active', b.dataset.view === v));
    const { w, d } = venueUnits();
    const s = Math.max(w, d);
    camState.desiredTarget.set(0, 0.8, -1);
    if (v === 'top') { camState.desiredTheta = 0; camState.desiredPhi = 0.08; camState.desiredRadius = s * 1.48; }
    else if (v === 'iso') { camState.desiredTheta = Math.PI / 4; camState.desiredPhi = 0.78; camState.desiredRadius = s * 1.4; }
    else { camState.desiredTheta = 0.25; camState.desiredPhi = 1.02; camState.desiredRadius = s * 1.25; }
  }

  function startWalkthrough() {
    if (state.walking) return;
    state.walking = true; state.turntable = false;
    const { d } = venueUnits();
    const start = performance.now();
    toast('Cinematic Gate-to-Stage Walkthrough');
    function anim(now) {
      const k = Math.min(1, (now - start) / 6500);
      const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      camera.position.set(Math.sin(e * 6) * 0.4, 2.2, d / 2 + 4 - e * (d * 0.88 + 4));
      camera.lookAt(0, 2.2, -d / 2);
      if (k < 1 && state.walking) requestAnimationFrame(anim);
      else { state.walking = false; setView('3d'); }
    }
    requestAnimationFrame(anim);
  }

  /* ---------------- Pointer Interactions ---------------- */
  const raycaster = new THREE.Raycaster();
  const ptr = new THREE.Vector2();
  const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  let dragMode = null, dragItem = null, lastX = 0, lastY = 0, moved = false;

  function getHit(e) {
    const r = renderer.domElement.getBoundingClientRect();
    ptr.x = ((e.clientX - r.left) / r.width) * 2 - 1;
    ptr.y = -((e.clientY - r.top) / r.height) * 2 + 1;
    raycaster.setFromCamera(ptr, camera);
    const hits = raycaster.intersectObjects(Array.from(itemMeshes.values()), true);
    if (hits.length) {
      let o = hits[0].object;
      while (o.parent && o.parent !== scene) o = o.parent;
      if (o.userData.uid) return { uid: o.userData.uid };
    }
    const pt = new THREE.Vector3();
    raycaster.ray.intersectPlane(groundPlane, pt);
    return { point: pt };
  }

  function clampSnap(x, z) {
    const { w, d } = venueUnits();
    let nx = state.snap ? Math.round(x * 2) / 2 : x;
    let nz = state.snap ? Math.round(z * 2) / 2 : z;
    nx = Math.max(-w / 2 + 1.2, Math.min(w / 2 - 1.2, nx));
    nz = Math.max(-d / 2 + 1.2, Math.min(d / 2 - 1.2, nz));
    return { x: nx, z: nz };
  }

  const canvasEl = renderer.domElement;
  canvasEl.addEventListener('pointerdown', e => {
    if (state.step === 'preview') { dragMode = 'orbit'; lastX = e.clientX; lastY = e.clientY; return; }
    lastX = e.clientX; lastY = e.clientY; moved = false;
    const hit = getHit(e);
    if (state.pendingAssetId && hit.point) {
      const p = clampSnap(hit.point.x, hit.point.z);
      placeAsset(state.pendingAssetId, p.x, p.z);
      return;
    }
    if (hit.uid) {
      const it = state.items.find(x => x.uid === hit.uid);
      selectItem(hit.uid);
      if (it && !it.locked) { dragMode = 'item'; dragItem = it; snapshot(); }
    } else dragMode = 'orbit';
  });
  window.addEventListener('pointermove', e => {
    if (!dragMode) return;
    const dx = e.clientX - lastX, dy = e.clientY - lastY;
    if (Math.abs(dx) > 2 || Math.abs(dy) > 2) moved = true;
    lastX = e.clientX; lastY = e.clientY;
    if (dragMode === 'orbit') {
      camState.desiredTheta -= dx * 0.0065;
      camState.desiredPhi = Math.max(0.08, Math.min(1.48, camState.desiredPhi - dy * 0.006));
    } else if (dragMode === 'item' && dragItem) {
      const hit = getHit(e);
      if (hit.point) {
        const p = clampSnap(hit.point.x, hit.point.z);
        dragItem.x = p.x; dragItem.z = p.z;
        const m = itemMeshes.get(dragItem.uid);
        if (m) { m.position.x = p.x; m.position.z = p.z; }
        syncPropCoords();
      }
    }
  });
  window.addEventListener('pointerup', () => {
    if (dragMode === 'orbit' && !moved && !state.pendingAssetId) selectItem(null);
    dragMode = null; dragItem = null;
  });
  canvasEl.addEventListener('wheel', e => {
    e.preventDefault();
    camState.desiredRadius = Math.max(10, Math.min(115, camState.desiredRadius + e.deltaY * 0.04));
  }, { passive: false });

  /* ---------------- Item Actions ---------------- */
  function placeAsset(id, x, z, rot = 0) {
    const asset = getAsset(id); if (!asset) return;
    snapshot();
    const item = { uid: 'i-' + (uidCounter++), id, label: asset.name, x, z, rot, scale: 1, flipX: false, locked: false, primaryColor: '', accentColor: '', textureId: 'default' };
    state.items.push(item);
    const mesh = buildAssetMesh(item);
    scene.add(mesh);
    itemMeshes.set(item.uid, mesh);
    state.pendingAssetId = null;
    $$('.asset-card').forEach(c => c.classList.remove('placing'));
    selectItem(item.uid);
    updateSummaryUI();
    $('#hintPill').textContent = `Placed ${asset.name} — customize colors & textures on the right`;
    toast(`Added ${asset.name}`);
  }
  function selectItem(uid) { state.selectedUid = uid; highlightSelection(); updatePropPanel(); }
  function duplicateSelected() {
    const item = state.items.find(i => i.uid === state.selectedUid); if (!item) return;
    snapshot();
    const p = clampSnap(item.x + 2, item.z + 2);
    const copy = Object.assign({}, item, { uid: 'i-' + (uidCounter++), x: p.x, z: p.z, locked: false });
    state.items.push(copy);
    const mesh = buildAssetMesh(copy); scene.add(mesh); itemMeshes.set(copy.uid, mesh);
    selectItem(copy.uid); updateSummaryUI(); toast('Duplicated');
  }
  function deleteSelected() {
    if (!state.selectedUid) return;
    snapshot();
    const m = itemMeshes.get(state.selectedUid); if (m) scene.remove(m);
    itemMeshes.delete(state.selectedUid);
    state.items = state.items.filter(i => i.uid !== state.selectedUid);
    selectItem(null); updateSummaryUI(); toast('Item removed');
  }
  function nudge(dx, dz) {
    const it = state.items.find(i => i.uid === state.selectedUid); if (!it || it.locked) return;
    snapshot();
    const p = clampSnap(it.x + dx, it.z + dz);
    it.x = p.x; it.z = p.z;
    const m = itemMeshes.get(it.uid); if (m) { m.position.x = p.x; m.position.z = p.z; }
    syncPropCoords();
  }
  window._pgNudge = nudge;
  function alignItem(mode) {
    const it = state.items.find(i => i.uid === state.selectedUid); if (!it || it.locked) return;
    snapshot();
    const { w } = venueUnits();
    if (mode === 'center') it.x = 0;
    else if (mode === 'left') it.x = -w / 2 + 4;
    else if (mode === 'right') it.x = w / 2 - 4;
    const m = itemMeshes.get(it.uid); if (m) m.position.x = it.x;
    syncPropCoords(); toast(`Aligned ${mode}`);
  }
  window._pgAlign = alignItem;

  /* ---------------- Contextual Property Panel (Colors + PBR Textures) ---------------- */
  function renderPropSwatches() {
    $('#primarySwatches').innerHTML = DATA.COMPONENT_COLORS.map(c =>
      `<button type="button" class="swatch-btn" title="${c.name}" data-pc="${c.hex}" style="background:${c.hex}"></button>`
    ).join('');
    $('#accentSwatches').innerHTML = DATA.COMPONENT_COLORS.map(c =>
      `<button type="button" class="swatch-btn" title="${c.name}" data-ac="${c.hex}" style="background:${c.hex}"></button>`
    ).join('');
    $('#texSwatches').innerHTML = DATA.COMPONENT_TEXTURES.map(t =>
      `<button type="button" class="tex-btn" title="${t.name}" data-tx="${t.id}" style="background:${t.path ? `url('${t.path}')` : t.preview}"></button>`
    ).join('');

    $$('#primarySwatches .swatch-btn').forEach(b => b.onclick = () => {
      const it = state.items.find(i => i.uid === state.selectedUid); if (!it) return;
      snapshot(); it.primaryColor = b.dataset.pc;
      rebuildAllMeshes(); updatePropPanel();
    });
    $$('#accentSwatches .swatch-btn').forEach(b => b.onclick = () => {
      const it = state.items.find(i => i.uid === state.selectedUid); if (!it) return;
      snapshot(); it.accentColor = b.dataset.ac;
      rebuildAllMeshes(); updatePropPanel();
    });
    $$('#texSwatches .tex-btn').forEach(b => b.onclick = () => {
      const it = state.items.find(i => i.uid === state.selectedUid); if (!it) return;
      snapshot(); it.textureId = b.dataset.tx;
      const tx = getCompTex(it.textureId); it.roughness = tx.roughness;
      rebuildAllMeshes(); updatePropPanel(); toast(`Finish: ${tx.name}`);
    });
  }

  function updatePropPanel() {
    const panel = $('#propDrawer');
    const item = state.items.find(i => i.uid === state.selectedUid);
    if (!item || state.step !== 'planner') { panel.classList.remove('open'); return; }
    const asset = getAsset(item.id);
    panel.classList.add('open');
    $('#propTitle').textContent = item.label || asset.name;
    $('#propSub').textContent = asset.seats ? `Seats ~${asset.seats} guests` : `${asset.cat} element`;
    $('#propLabel').value = item.label || asset.name;
    $('#propX').value = (item.x * UNIT_TO_FT).toFixed(1);
    $('#propZ').value = (item.z * UNIT_TO_FT).toFixed(1);
    $('#propRot').value = Math.round(((item.rot || 0) * 180) / Math.PI) % 360;
    $('#propRotVal').textContent = $('#propRot').value + '°';
    $('#propScale').value = item.scale || 1;
    $('#propScaleVal').textContent = Math.round((item.scale || 1) * 100) + '%';
    $('#propRough').value = item.roughness !== undefined ? item.roughness : 0.65;
    $('#propLock').checked = !!item.locked;
    $$('#primarySwatches .swatch-btn').forEach(b => b.classList.toggle('active', b.dataset.pc === item.primaryColor));
    $$('#accentSwatches .swatch-btn').forEach(b => b.classList.toggle('active', b.dataset.ac === item.accentColor));
    $$('#texSwatches .tex-btn').forEach(b => b.classList.toggle('active', b.dataset.tx === (item.textureId || 'default')));
  }
  function syncPropCoords() {
    const it = state.items.find(i => i.uid === state.selectedUid); if (!it) return;
    $('#propX').value = (it.x * UNIT_TO_FT).toFixed(1);
    $('#propZ').value = (it.z * UNIT_TO_FT).toFixed(1);
  }

  $('#propClose').onclick = () => selectItem(null);
  $('#propLabel').oninput = e => { const it = state.items.find(i => i.uid === state.selectedUid); if (it) { it.label = e.target.value; $('#propTitle').textContent = it.label; } };
  $('#propX').onchange = e => { const it = state.items.find(i => i.uid === state.selectedUid); if (!it) return; snapshot(); it.x = Number(e.target.value) / UNIT_TO_FT; const m = itemMeshes.get(it.uid); if (m) m.position.x = it.x; };
  $('#propZ').onchange = e => { const it = state.items.find(i => i.uid === state.selectedUid); if (!it) return; snapshot(); it.z = Number(e.target.value) / UNIT_TO_FT; const m = itemMeshes.get(it.uid); if (m) m.position.z = it.z; };
  $('#propRot').oninput = e => { const it = state.items.find(i => i.uid === state.selectedUid); if (!it) return; it.rot = (Number(e.target.value) * Math.PI) / 180; $('#propRotVal').textContent = e.target.value + '°'; const m = itemMeshes.get(it.uid); if (m) m.rotation.y = it.rot; };
  $('#propScale').oninput = e => { const it = state.items.find(i => i.uid === state.selectedUid); if (!it) return; it.scale = Number(e.target.value); $('#propScaleVal').textContent = Math.round(it.scale * 100) + '%'; const m = itemMeshes.get(it.uid); if (m) m.scale.set(it.flipX ? -it.scale : it.scale, it.scale, it.scale); };
  $('#propRough').oninput = e => { const it = state.items.find(i => i.uid === state.selectedUid); if (!it) return; it.roughness = Number(e.target.value); rebuildAllMeshes(); };
  $('#propLock').onchange = e => { const it = state.items.find(i => i.uid === state.selectedUid); if (it) { it.locked = e.target.checked; toast(it.locked ? 'Item locked' : 'Item unlocked'); } };
  $('#propFlip').onclick = () => { const it = state.items.find(i => i.uid === state.selectedUid); if (!it) return; snapshot(); it.flipX = !it.flipX; rebuildAllMeshes(); toast('Mirrored horizontally'); };
  $('#propDup').onclick = duplicateSelected;
  $('#propDel').onclick = deleteSelected;

  /* ---------------- Summary & Capacity UI (Zero Pricing) ---------------- */
  function getGroupedItems() {
    const groups = {};
    state.items.forEach(it => {
      const a = getAsset(it.id); if (!a) return;
      if (!groups[a.id]) groups[a.id] = { asset: a, qty: 0 };
      groups[a.id].qty++;
    });
    return Object.values(groups);
  }

  function updateSummaryUI() {
    const rows = getGroupedItems();
    const seats = totalSeats();
    const capChip = $('#headerCap');
    capChip.textContent = `${state.items.length} items · ${seats} seats`;
    capChip.classList.toggle('good', seats >= state.venue.guests);

    $('#sumItemCount').textContent = state.items.length;
    $('#sumSeatCount').textContent = seats;
    $('#sumGuestTarget').textContent = state.venue.guests;

    $('#summaryGrid').innerHTML = rows.map(r => `
      <div class="summary-item-card">
        <div style="display:flex;align-items:center;gap:10px;min-width:0">
          <div style="width:40px;height:40px;flex-shrink:0">${DATA.thumbSVG(r.asset.icon)}</div>
          <div style="min-width:0"><b style="display:block;font-size:12.5px">${r.asset.name}</b><small style="color:var(--muted)">${r.asset.seats ? `~${r.asset.seats * r.qty} seats` : r.asset.cat}</small></div>
        </div>
        <div style="display:inline-flex;align-items:center;gap:5px;flex-shrink:0">
          <button class="btn-icon" style="width:26px;height:26px" type="button" onclick="window._pgQty('${r.asset.id}',-1)">−</button>
          <b style="min-width:18px;text-align:center">${r.qty}</b>
          <button class="btn-icon" style="width:26px;height:26px" type="button" onclick="window._pgQty('${r.asset.id}',1)">+</button>
        </div>
      </div>`).join('') || '<p style="color:var(--muted);padding:20px">No elements placed yet. Add items from the 3D Studio!</p>';

    $('#pvEvent').textContent = state.eventTitle || state.eventType.name;
    $('#pvVenue').textContent = state.venue.name;
    $('#pvSize').textContent = `${state.venue.wFt} × ${state.venue.dFt} ft`;
    $('#pvGuests').textContent = `${seats} / ${state.venue.guests} seated`;
    $('#pvTheme').textContent = getTheme().name;
    $('#pvItems').textContent = `${state.items.length} elements`;
  }

  window._pgQty = (assetId, delta) => {
    if (delta > 0) placeAsset(assetId, (Math.random() - 0.5) * 6, (Math.random() - 0.5) * 6);
    else {
      const idx = state.items.map(i => i.id).lastIndexOf(assetId);
      if (idx >= 0) {
        snapshot();
        const removed = state.items.splice(idx, 1)[0];
        const m = itemMeshes.get(removed.uid); if (m) scene.remove(m);
        itemMeshes.delete(removed.uid); updateSummaryUI();
      }
    }
  };

  /* ---------------- Save / Load / Export / Import JSON ---------------- */
  function serializeDesign() {
    return {
      eventTitle: state.eventTitle,
      eventTypeId: state.eventType.id,
      eventTypeName: state.eventType.name,
      venue: state.venue,
      themeId: state.themeId,
      themeName: getTheme().name,
      time: state.time,
      petalsOn: state.petalsOn,
      items: state.items,
      seats: totalSeats(),
    };
  }

  function loadSerializedDesign(d) {
    if (!d || !d.venue) return;
    state.eventTitle = d.eventTitle || '';
    state.eventType = DATA.EVENT_TYPES.find(e => e.id === d.eventTypeId) || state.eventType;
    state.venue = d.venue;
    state.themeId = d.themeId || 'ivory-gold';
    state.time = d.time || 'evening';
    state.petalsOn = !!d.petalsOn;
    state.items = Array.isArray(d.items) ? d.items : [];
    uidCounter = state.items.length + 20;
    $('#petalsBtn').classList.toggle('active', state.petalsOn);
    setTimeOfDay(state.time);
    syncThemeDots();
    syncVenueInputs();
    rebuildAllMeshes();
    updateSummaryUI();
  }

  function savePlanLocal() {
    const plans = JSON.parse(localStorage.getItem(SAVED_KEY) || '[]');
    const name = prompt('Save design as:', state.eventTitle || `${state.eventType.name} — ${new Date().toLocaleDateString('en-IN')}`);
    if (!name) return;
    plans.unshift({ id: Date.now(), name, at: new Date().toISOString(), design: serializeDesign() });
    localStorage.setItem(SAVED_KEY, JSON.stringify(plans.slice(0, 20)));
    toast('Design saved locally!');
  }

  function openSavedModal() {
    const plans = JSON.parse(localStorage.getItem(SAVED_KEY) || '[]');
    $('#savedList').innerHTML = plans.map((p, i) => `
      <div class="saved-item">
        <div><b>${p.name}</b><br><small style="color:var(--muted)">${p.design.items.length} elements · ${p.design.themeName}</small></div>
        <div style="display:flex;gap:6px">
          <button class="btn btn-gold btn-sm" type="button" onclick="window._pgLoad(${i})">Load</button>
          <button class="btn btn-danger btn-sm" type="button" onclick="window._pgDelSaved(${i})">✕</button>
        </div>
      </div>`).join('') || '<p style="color:var(--muted);font-size:13px">No saved designs yet.</p>';
    $('#savedModal').classList.add('open');
  }
  window._pgLoad = i => {
    const p = JSON.parse(localStorage.getItem(SAVED_KEY) || '[]')[i]; if (!p) return;
    loadSerializedDesign(p.design);
    $('#savedModal').classList.remove('open');
    goToStep('planner');
    toast(`Loaded "${p.name}"`);
  };
  window._pgDelSaved = i => {
    const plans = JSON.parse(localStorage.getItem(SAVED_KEY) || '[]');
    plans.splice(i, 1); localStorage.setItem(SAVED_KEY, JSON.stringify(plans)); openSavedModal();
  };

  $('#exportJsonBtn').onclick = () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(serializeDesign(), null, 2)], { type: 'application/json' }));
    a.download = `phoolghar-design-${Date.now()}.json`;
    a.click(); toast('Design JSON exported');
  };
  $('#importJsonInput').onchange = e => {
    const file = e.target.files[0]; if (!file) return;
    const r = new FileReader();
    r.onload = () => {
      try { loadSerializedDesign(JSON.parse(r.result)); goToStep('planner'); toast('Design imported!'); }
      catch (_) { toast('Invalid design file'); }
    };
    r.readAsText(file);
  };

  /* ---------------- Template Loader ---------------- */
  function applyTemplate(tplId) {
    const tpl = DATA.TEMPLATES.find(t => t.id === tplId); if (!tpl) return;
    state.templateId = tpl.id;
    const v = DATA.VENUES.find(x => x.id === tpl.venueId);
    if (v) state.venue = { id: v.id, name: v.name, wFt: v.w, dFt: v.d, surfaceId: v.surface, guests: v.guests, wallH: v.wallH };
    state.themeId = tpl.themeId; state.time = tpl.time;
    state.items = tpl.items.map(it => {
      const a = getAsset(it.id);
      return { uid: 'i-' + (uidCounter++), id: it.id, label: a ? a.name : it.id, x: it.x, z: it.z, rot: it.rot || 0, scale: 1, flipX: false, locked: false, primaryColor: '', accentColor: '', textureId: 'default' };
    });
    historyStack = []; redoStack = []; updateHistoryButtons();
    setTimeOfDay(state.time); syncThemeDots(); syncVenueInputs(); updateSummaryUI();
  }

  /* ---------------- Guided Navigation ---------------- */
  function goToStep(step) {
    state.step = step;
    const idx = STEPS.indexOf(step);
    $$('.step-pill').forEach((el, i) => { el.classList.toggle('active', i === idx); el.classList.toggle('done', i < idx); });
    $$('.step-overlay').forEach(el => el.classList.toggle('active', el.dataset.step === step));
    $('#plannerHud').classList.toggle('active', step === 'planner');
    $('#previewHud').classList.toggle('active', step === 'preview');
    state.turntable = false;
    if (step === 'planner' || step === 'preview') { resize(); updatePropPanel(); if (step === 'preview') setView('3d'); }
    if (step === 'summary' || step === 'preview') updateSummaryUI();
  }
  window.goToStep = goToStep;

  /* ---------------- Render Guided Steps ---------------- */
  function renderEventStep() {
    $('#eventGrid').innerHTML = DATA.EVENT_TYPES.map(ev => `
      <button type="button" class="select-card${state.eventType.id === ev.id ? ' selected' : ''}" data-ev="${ev.id}">
        <span class="select-check">✓</span>
        <div class="card-icon">${ev.icon}</div>
        <h3>${ev.name}</h3>
        <p>${ev.desc}</p>
        <span class="hint">${ev.tag}</span>
      </button>`).join('');
    $$('#eventGrid .select-card').forEach(b => b.onclick = () => {
      const ev = DATA.EVENT_TYPES.find(x => x.id === b.dataset.ev);
      state.eventType = ev; state.themeId = ev.theme; state.time = ev.time;
      renderEventStep(); syncThemeDots(); setTimeOfDay(ev.time); updateSummaryUI();
    });
  }

  function renderVenueStep() {
    $('#venuePresets').innerHTML = DATA.VENUES.map(v => `
      <button type="button" class="select-card${state.venue.id === v.id ? ' selected' : ''}" data-v="${v.id}">
        <span class="select-check">✓</span>
        <h3>${v.name}</h3>
        <p>${v.desc}</p>
        <span class="hint">${v.w} × ${v.d} ft</span>
      </button>`).join('');
    $$('#venuePresets .select-card').forEach(b => b.onclick = () => {
      const v = DATA.VENUES.find(x => x.id === b.dataset.v);
      state.venue = { id: v.id, name: v.name, wFt: v.w, dFt: v.d, surfaceId: v.surface, guests: v.guests, wallH: v.wallH };
      renderVenueStep(); syncVenueInputs(); rebuildAllMeshes(); setView('3d');
    });
    $('#surfacePills').innerHTML = DATA.SURFACES.map(s => `
      <button type="button" class="surface-pill${state.venue.surfaceId === s.id ? ' active' : ''}" data-sf="${s.id}">
        <span class="dot" style="background:${s.texture ? `url('${s.texture}') center/cover` : '#' + s.color.toString(16).padStart(6, '0')}"></span>
        ${s.name}
      </button>`).join('');
    $$('#surfacePills .surface-pill').forEach(b => b.onclick = () => {
      state.venue.surfaceId = b.dataset.sf; renderVenueStep(); buildVenue();
    });
  }

  function syncVenueInputs() {
    $('#vWidth').value = state.venue.wFt; $('#vWidthVal').textContent = state.venue.wFt + ' ft';
    $('#vDepth').value = state.venue.dFt; $('#vDepthVal').textContent = state.venue.dFt + ' ft';
    $('#vGuests').value = state.venue.guests; $('#vGuestsVal').textContent = state.venue.guests + ' guests';
  }
  $('#vWidth').oninput = e => { state.venue.wFt = Number(e.target.value); $('#vWidthVal').textContent = state.venue.wFt + ' ft'; rebuildAllMeshes(); };
  $('#vDepth').oninput = e => { state.venue.dFt = Number(e.target.value); $('#vDepthVal').textContent = state.venue.dFt + ' ft'; rebuildAllMeshes(); };
  $('#vGuests').oninput = e => { state.venue.guests = Number(e.target.value); $('#vGuestsVal').textContent = state.venue.guests + ' guests'; updateSummaryUI(); };
  $('#vEventTitle').oninput = e => { state.eventTitle = e.target.value.trim(); updateSummaryUI(); };

  function renderTemplatesStep() {
    $('#templateGrid').innerHTML = DATA.TEMPLATES.map(t => `
      <button type="button" class="select-card${state.templateId === t.id ? ' selected' : ''}" data-tpl="${t.id}">
        <span class="select-check">✓</span>
        <h3>${t.name}</h3>
        <p>${t.desc}</p>
        <span class="hint">${t.items.length ? t.items.length + ' curated elements' : 'Start from scratch'}</span>
      </button>`).join('');
    $$('#templateGrid .select-card').forEach(b => b.onclick = () => {
      applyTemplate(b.dataset.tpl); renderTemplatesStep();
      toast(`Applied "${DATA.TEMPLATES.find(t => t.id === b.dataset.tpl).name}"`);
    });
  }

  function renderAssetLibrary() {
    $('#catStrip').innerHTML = DATA.CATEGORIES.map(c => `<button type="button" class="cat-chip${state.activeCat === c.id ? ' active' : ''}" data-cat="${c.id}">${c.name}</button>`).join('');
    $$('#catStrip .cat-chip').forEach(b => b.onclick = () => { state.activeCat = b.dataset.cat; renderAssetLibrary(); });
    const q = state.searchQuery.toLowerCase();
    const filtered = DATA.ASSETS.filter(a => (state.activeCat === 'all' || a.cat === state.activeCat) && (!q || a.name.toLowerCase().includes(q) || a.desc.toLowerCase().includes(q)));
    $('#assetList').innerHTML = filtered.map(a => `
      <button type="button" class="asset-card${state.pendingAssetId === a.id ? ' placing' : ''}" data-id="${a.id}">
        <div class="asset-thumb">${DATA.thumbSVG(a.icon)}</div>
        <b>${a.name}</b>
        <span>${a.seats ? `~${a.seats} seats` : a.cat}</span>
      </button>`).join('');
    $$('#assetList .asset-card').forEach(card => card.onclick = () => {
      state.pendingAssetId = card.dataset.id;
      const a = getAsset(state.pendingAssetId);
      renderAssetLibrary();
      $('#assetDrawer').classList.remove('mobile-open');
      $('#hintPill').textContent = `Tap inside the venue to place ${a.name}`;
    });
  }

  function syncThemeDots() {
    $('#themeDots').innerHTML = DATA.THEMES.map(t =>
      `<button type="button" class="theme-dot${state.themeId === t.id ? ' active' : ''}" title="${t.name}" data-th="${t.id}" style="background:linear-gradient(135deg,${t.swatch[0]} 33%,${t.swatch[1]} 33% 66%,${t.swatch[2]} 66%)"></button>`
    ).join('');
    $$('#themeDots .theme-dot').forEach(b => b.onclick = () => {
      state.themeId = b.dataset.th; syncThemeDots(); rebuildAllMeshes(); updateSummaryUI();
      toast(`Theme: ${getTheme().name}`);
    });
  }

  /* ---------------- Custom 3D Element Builder / Photo Backdrop / GLB Importer ---------------- */
  $('#openCustomModalBtn').onclick = () => $('#customModal').classList.add('open');
  $('#customClose').onclick = () => $('#customModal').classList.remove('open');
  $$('#customTabs button').forEach(btn => btn.onclick = () => {
    $$('#customTabs button').forEach(b => b.classList.toggle('active', b === btn));
    $$('#customModal [data-cpane]').forEach(p => p.style.display = p.dataset.cpane === btn.dataset.ctab ? 'block' : 'none');
  });

  $('#customShapeForm').onsubmit = e => {
    e.preventDefault();
    snapshot();
    const item = {
      uid: 'i-' + (uidCounter++),
      id: 'custom-shape',
      label: $('#csName').value.trim() || 'Custom Element',
      x: 0, z: 0, rot: 0, scale: 1, flipX: false, locked: false,
      primaryColor: $('#csColor').value,
      accentColor: '',
      textureId: $('#csTex').value,
      customSpec: {
        shape: $('#csShape').value,
        w: Number($('#csW').value) || 8,
        h: Number($('#csH').value) || 4,
        d: Number($('#csD').value) || 4,
        color: $('#csColor').value,
      },
    };
    state.items.push(item);
    const m = buildAssetMesh(item); scene.add(m); itemMeshes.set(item.uid, m);
    selectItem(item.uid); updateSummaryUI();
    $('#customModal').classList.remove('open');
    toast(`Added "${item.label}" to canvas!`);
  };

  $('#ciFile').onchange = e => {
    const file = e.target.files[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      snapshot();
      const item = {
        uid: 'i-' + (uidCounter++),
        id: 'custom-image',
        label: $('#ciName').value.trim() || 'Photo Backdrop',
        x: 0, z: -6, rot: 0, scale: 1, flipX: false, locked: false,
        primaryColor: '', accentColor: '', textureId: 'default',
        imageDataUrl: reader.result,
        imgW: Number($('#ciW').value) || 14,
        imgH: Number($('#ciH').value) || 9,
      };
      state.items.push(item);
      const m = buildAssetMesh(item); scene.add(m); itemMeshes.set(item.uid, m);
      selectItem(item.uid); updateSummaryUI();
      $('#customModal').classList.remove('open');
      toast('Photo backdrop added in 3D!');
    };
    reader.readAsDataURL(file);
  };

  $('#cgFile').onchange = async e => {
    const file = e.target.files[0]; if (!file) return;
    toast('Loading 3D model...');
    try {
      const mod = await import('https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/loaders/GLTFLoader.js');
      const loader = new mod.GLTFLoader();
      const url = URL.createObjectURL(file);
      loader.load(url, gltf => {
        const obj = gltf.scene;
        const box3 = new THREE.Box3().setFromObject(obj);
        const size = new THREE.Vector3(); box3.getSize(size);
        const maxD = Math.max(size.x, size.y, size.z) || 1;
        const s = 5 / maxD;
        obj.scale.setScalar(s);
        box3.setFromObject(obj);
        obj.position.y -= box3.min.y;
        snapshot();
        const item = {
          uid: 'i-' + (uidCounter++),
          id: 'custom-glb',
          label: $('#cgName').value.trim() || file.name,
          x: 0, z: 0, rot: 0, scale: 1, flipX: false, locked: false,
          primaryColor: '', accentColor: '', textureId: 'default',
          glbObject: obj,
        };
        state.items.push(item);
        const m = buildAssetMesh(item); scene.add(m); itemMeshes.set(item.uid, m);
        selectItem(item.uid); updateSummaryUI();
        $('#customModal').classList.remove('open');
        toast(`Imported "${item.label}"!`);
        URL.revokeObjectURL(url);
      }, undefined, () => toast('Could not parse .GLB/.GLTF file'));
    } catch (_) {
      toast('GLTF importer unavailable offline');
    }
  };

  /* ---------------- Toolbar Controls ---------------- */
  $('#assetSearch').oninput = e => { state.searchQuery = e.target.value; renderAssetLibrary(); };
  $('#undoBtn').onclick = undo; $('#redoBtn').onclick = redo;
  $('#saveBtn').onclick = savePlanLocal; $('#loadBtn').onclick = openSavedModal;
  $('#snapBtn').onclick = e => { state.snap = !state.snap; e.currentTarget.classList.toggle('active', state.snap); toast(state.snap ? 'Magnetic snap ON' : 'Free move'); };
  $('#gridBtn').onclick = e => { state.showGrid = !state.showGrid; e.currentTarget.classList.toggle('active', state.showGrid); if (gridHelper) gridHelper.visible = state.showGrid; };
  $('#petalsBtn').onclick = e => { state.petalsOn = !state.petalsOn; e.currentTarget.classList.toggle('active', state.petalsOn); buildPetals(); toast(state.petalsOn ? 'Ambient petals ON' : 'Ambient petals OFF'); };
  $('#clearBtn').onclick = () => { if (!confirm('Clear all items?')) return; snapshot(); state.items = []; selectItem(null); rebuildAllMeshes(); updateSummaryUI(); toast('Venue cleared'); };
  $('#mobileAssetToggle').onclick = () => $('#assetDrawer').classList.toggle('mobile-open');
  $('#savedClose').onclick = () => $('#savedModal').classList.remove('open');
  $$('#viewSeg button').forEach(b => b.onclick = () => setView(b.dataset.view));
  $$('#timeSeg button').forEach(b => b.onclick = () => setTimeOfDay(b.dataset.time));

  $('#snapshotBtn').onclick = () => {
    renderer.render(scene, camera);
    const a = document.createElement('a');
    a.download = `phoolghar-design-${Date.now()}.png`;
    a.href = renderer.domElement.toDataURL('image/png');
    a.click(); toast('PNG snapshot saved');
  };
  $('#turntableBtn').onclick = e => { state.turntable = !state.turntable; e.currentTarget.classList.toggle('active', state.turntable); };
  $('#walkBtn').onclick = startWalkthrough;

  /* ---------------- Send Design Directly to Admin Panel + WhatsApp ---------------- */
  $('#openSendModalBtn').onclick = () => {
    $('#sendFormBox').style.display = 'block';
    $('#sendSuccessBox').style.display = 'none';
    $('#sendModal').classList.add('open');
  };
  $('#sendClose').onclick = () => $('#sendModal').classList.remove('open');

  function captureThumbDataUrl() {
    renderer.render(scene, camera);
    const src = renderer.domElement;
    const c = document.createElement('canvas');
    c.width = 480; c.height = 270;
    c.getContext('2d').drawImage(src, 0, 0, c.width, c.height);
    try { return c.toDataURL('image/jpeg', 0.68); } catch (_) { return ''; }
  }

  $('#sendForm').addEventListener('submit', async e => {
    e.preventDefault();
    const design = serializeDesign();
    const thumb = captureThumbDataUrl();
    const summaryItems = getGroupedItems().map(r => `${r.asset.name} ×${r.qty}`).join(', ');
    const designId = 'dsn-' + Date.now();

    const record = {
      id: designId,
      customerName: $('#sName').value.trim(),
      phone: $('#sPhone').value.trim(),
      date: $('#sDate').value,
      city: $('#sCity').value.trim(),
      notes: $('#sNotes').value.trim(),
      thumb,
      design,
      createdAt: new Date().toISOString(),
    };

    // 1. Save full customer 3D design into pg_designs for Admin Panel "3D Designs" tab
    try {
      const list = JSON.parse(localStorage.getItem(DESIGNS_KEY) || '[]');
      list.unshift(record);
      localStorage.setItem(DESIGNS_KEY, JSON.stringify(list.slice(0, 40)));
    } catch (_) {}

    // 2. Also create CRM Lead in localStorage + Firestore (admin.html fetches automatically!)
    const lead = {
      name: record.customerName,
      phone: record.phone,
      event: state.eventTitle || state.eventType.name,
      date: record.date,
      city: record.city,
      budget: 0,
      status: 'New',
      notes: `[3D Design #${designId}] ${state.venue.name} (${state.venue.wFt}×${state.venue.dFt}ft, ${totalSeats()} seats) · Theme: ${getTheme().name} · Items: ${summaryItems || 'Custom'}` + (record.notes ? ` · ${record.notes}` : ''),
      at: record.createdAt,
      createdAt: record.createdAt,
    };

    if (PG) {
      const local = PG.getLocalLeads();
      local.push(PG.normalizeLead(lead));
      PG.saveLocalLeads(local);
      PG.createRemoteLead(lead);
    }

    // 3. Also send to Firestore phoolgharDesigns collection so cross-device Admin sees it
    fetch('https://firestore.googleapis.com/v1/projects/klinixy-68521/databases/(default)/documents/phoolgharDesigns', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fields: {
          designId: { stringValue: designId },
          customerName: { stringValue: record.customerName },
          phone: { stringValue: record.phone },
          date: { stringValue: record.date || '' },
          city: { stringValue: record.city || '' },
          notes: { stringValue: record.notes || '' },
          eventName: { stringValue: state.eventTitle || state.eventType.name },
          venueName: { stringValue: state.venue.name },
          themeName: { stringValue: getTheme().name },
          itemsCount: { integerValue: String(state.items.length) },
          designJson: { stringValue: JSON.stringify(design) },
          createdAt: { stringValue: record.createdAt },
        },
      }),
    }).catch(() => {});

    const cfg = PG ? PG.getConfig() : { business: { waNumber: '919770083866', name: 'Phoolghar' } };
    const waMsg = [
      `Hello ${cfg.business.name}! I created my event design in your 3D Studio:`,
      `Design ID: ${designId}`,
      `Event: ${state.eventTitle || state.eventType.name}`,
      `Venue: ${state.venue.name} (${state.venue.wFt} × ${state.venue.dFt} ft, ${totalSeats()} seats)`,
      `Theme: ${getTheme().name}`,
      `Date: ${record.date || 'TBD'} | City: ${record.city || 'TBD'}`,
      `Elements: ${summaryItems || 'Custom'}`,
      `Name: ${record.customerName} | Phone: ${record.phone}`,
    ].join('\n');

    const waUrl = `https://wa.me/${cfg.business.waNumber || '919770083866'}?text=${encodeURIComponent(waMsg)}`;
    $('#sendFormBox').style.display = 'none';
    $('#sendSuccessBox').style.display = 'block';
    $('#sendWaLink').href = waUrl;
    window.open(waUrl, '_blank', 'noopener');
    toast('Design sent directly to Phoolghar Admin!');
  });

  /* ---------------- Keyboard Shortcuts ---------------- */
  window.addEventListener('keydown', e => {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT') return;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); undo(); }
    else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') { e.preventDefault(); redo(); }
    else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'd' && state.selectedUid) { e.preventDefault(); duplicateSelected(); }
    else if ((e.key === 'Delete' || e.key === 'Backspace') && state.selectedUid) deleteSelected();
    else if (e.key.toLowerCase() === 'r' && state.selectedUid) {
      const it = state.items.find(i => i.uid === state.selectedUid);
      if (it) { snapshot(); it.rot = (it.rot || 0) + Math.PI / 4; const m = itemMeshes.get(it.uid); if (m) m.rotation.y = it.rot; updatePropPanel(); }
    } else if (e.key === 'Escape') { state.pendingAssetId = null; selectItem(null); renderAssetLibrary(); }
  });

  /* ---------------- Resize & Animation ---------------- */
  function resize() {
    const wrap = $('.viewport-wrap'); if (!wrap) return;
    const w = wrap.clientWidth || window.innerWidth;
    const h = wrap.clientHeight || window.innerHeight;
    renderer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  window.addEventListener('resize', resize);

  function animate() {
    requestAnimationFrame(animate);
    if (!state.walking) {
      if (state.turntable) camState.desiredTheta += 0.0045;
      camState.theta += (camState.desiredTheta - camState.theta) * 0.1;
      camState.phi += (camState.desiredPhi - camState.phi) * 0.1;
      camState.radius += (camState.desiredRadius - camState.radius) * 0.1;
      camState.target.lerp(camState.desiredTarget, 0.1);
      updateCameraTransform();
    }
    if (petalsPoints) {
      const arr = petalsPoints.geometry.attributes.position.array;
      for (let i = 1; i < arr.length; i += 3) {
        arr[i] -= 0.015;
        if (arr[i] < 0.2) arr[i] = 10.5;
      }
      petalsPoints.geometry.attributes.position.needsUpdate = true;
      petalsPoints.rotation.y += 0.0012;
    }
    renderer.render(scene, camera);
  }

  /* ---------------- Boot (+ Support Admin "Open in 3D Planner" ?loadDesign=id) ---------------- */
  renderPropSwatches();
  renderEventStep();
  renderVenueStep();
  renderTemplatesStep();
  renderAssetLibrary();
  applyTemplate('royal-wedding');

  const params = new URLSearchParams(location.search);
  const loadId = params.get('loadDesign');
  if (loadId) {
    const list = JSON.parse(localStorage.getItem(DESIGNS_KEY) || '[]');
    const found = list.find(d => d.id === loadId);
    if (found && found.design) {
      loadSerializedDesign(found.design);
      goToStep('planner');
      toast(`Loaded customer design: ${found.customerName}`);
    }
  }

  setView('3d');
  applyCameraImmediate();
  resize();
  animate();
})();
