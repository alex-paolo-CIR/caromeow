// Christmas Gift Box, 3D Laughing Poop (x2!), 3D SKYN Elite Fake-Out, Multi-Wave Fireworks,
// Helical Light Ribbons, WebAudio Epic Fanfare & Grand Hero Vase Reveal for Caro
window.AppSurprise = (function () {
  // =========================================================================
  // 1. WEB AUDIO SYNTHESIZER (100% offline, shared iOS/Android-safe AudioContext!)
  // =========================================================================
  let fallbackAudioCtx = null;
  function getAudio() {
    if (window.AppAudio) return window.AppAudio.getContext();
    try {
      if (!fallbackAudioCtx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) fallbackAudioCtx = new AC();
      }
      if (fallbackAudioCtx && fallbackAudioCtx.state === 'suspended') fallbackAudioCtx.resume();
    } catch (e) {}
    return fallbackAudioCtx;
  }

  function playTone(freq, startOffset, duration, type = 'sine', gainVal = 0.12, slideTo = null) {
    const ctx = getAudio();
    if (!ctx) return;
    const now = ctx.currentTime + startOffset;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(gainVal, now + 0.02);
    g.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function playGiftOpenSound() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98];
    notes.forEach((f, i) => playTone(f, i * 0.075, 0.38, 'triangle', 0.11));
    playTone(220, 0.35, 0.45, 'sine', 0.16, 880);
  }

  function playPoopLaughSound(round) {
    // Playful cartoon boing + hilarious rhythmic "ha-ha-ha-ha-ha!" staccato laugh
    const pitchBoost = round === 2 ? 1.15 : 1.0;
    playTone(150 * pitchBoost, 0.0, 0.25, 'sawtooth', 0.10, 540 * pitchBoost);
    const laughFreqs = round === 2
      ? [460, 560, 440, 580, 420, 620, 490, 680, 520, 650, 560, 740]
      : [420, 510, 400, 520, 380, 540, 440, 620, 460, 580];
    const step = round === 2 ? 0.15 : 0.18;
    laughFreqs.forEach((f, i) => {
      playTone(f, 0.22 + i * step, 0.125, 'triangle', 0.12, f * 0.72);
    });
  }

  function playSkynLuxuryRevealSound() {
    // Hilariously over-the-top sultry luxury perfume commercial reveal chord (smooth Fm9)!
    playTone(130.81, 0.0, 0.55, 'sine', 0.14, 261.63);
    const sultryChord = [174.61, 207.65, 261.63, 329.63, 392.0, 523.25, 622.25];
    sultryChord.forEach((f, i) => {
      playTone(f, 0.14 + i * 0.075, 1.35, 'triangle', 0.085);
    });
    // Cheeky glossy sparkle ping at the end
    playTone(1244.5, 0.72, 0.55, 'sine', 0.07);
    playTone(1567.98, 0.85, 0.65, 'sine', 0.06);
  }

  function playFireworkPopSound(delayOffset) {
    // Crisp celebratory firework burst shimmer + soft boom
    playTone(145, delayOffset, 0.28, 'sine', 0.14, 48);
    const sparkles = [1046.5, 1318.5, 1567.98, 2093.0, 2637.0];
    sparkles.forEach((f, idx) => {
      playTone(f, delayOffset + 0.04 + idx * 0.04, 0.42, 'sine', 0.055);
    });
  }

  function playEpicVaseRevealSound() {
    // 1. Deep cinematic riser crescendo during vortex implosion (0.0 -> 0.95s)
    playTone(73.42, 0.0, 0.92, 'sawtooth', 0.08, 293.66);
    playTone(110.0, 0.0, 0.95, 'sine', 0.16, 523.25);
    const riserNotes = [261.63, 329.63, 392.0, 493.88, 587.33, 783.99, 987.77, 1174.66];
    riserNotes.forEach((f, i) => playTone(f, 0.10 + i * 0.095, 0.28, 'triangle', 0.075));

    // 2. Supernova drop & majestic radiant Cmaj13 crystal harp fanfare at t=0.95s!
    playTone(130.81, 0.95, 1.8, 'sine', 0.18, 65.41);
    const grandChord1 = [261.63, 329.63, 392.0, 493.88, 587.33, 783.99, 1046.5, 1318.5, 1567.98, 1975.53];
    grandChord1.forEach((f, i) => {
      playTone(f, 0.95 + i * 0.048, 2.0, 'sine', 0.09);
    });

    // 3. Second triumphant soaring chord swell at t=2.05s + aerial firework pops!
    playFireworkPopSound(2.0);
    const grandChord2 = [349.23, 440.0, 523.25, 659.25, 783.99, 1046.5, 1318.5, 1760.0];
    grandChord2.forEach((f, i) => {
      playTone(f, 2.05 + i * 0.05, 1.75, 'triangle', 0.075);
    });

    // 4. Final sparkling crystal resolution at t=3.1s!
    playFireworkPopSound(3.1);
    const grandFinale = [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98, 2093.0];
    grandFinale.forEach((f, i) => {
      playTone(f, 3.15 + i * 0.055, 1.9, 'sine', 0.08);
    });
  }

  // =========================================================================
  // 2. PROCEDURAL WRAPPING PAPER & GIFT TAG TEXTURES
  // =========================================================================
  function createWrappingPaperTexture() {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext('2d');

    const grad = ctx.createLinearGradient(0, 0, 512, 512);
    grad.addColorStop(0, '#b51828');
    grad.addColorStop(0.5, '#9e1322');
    grad.addColorStop(1, '#c41e2e');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    ctx.strokeStyle = 'rgba(255, 225, 180, 0.08)';
    ctx.lineWidth = 10;
    for (let x = -512; x < 1024; x += 36) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + 512, 512);
      ctx.stroke();
    }

    function drawStar(cx, cy, r) {
      ctx.fillStyle = '#f6d272';
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const rad = i % 2 === 0 ? r : r * 0.38;
        const px = cx + Math.cos(a) * rad;
        const py = cy + Math.sin(a) * rad;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
    }

    for (let y = 32; y < 512; y += 64) {
      for (let x = 32; x < 512; x += 64) {
        const ox = ((y / 64) % 2) * 32;
        drawStar((x + ox) % 512, y, (x + y) % 128 === 0 ? 13 : 8);
      }
    }

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    return tex;
  }

  function createGiftTagTexture() {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 128;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#faf3e3';
    ctx.fillRect(0, 0, 256, 128);
    ctx.strokeStyle = '#c89b3c';
    ctx.lineWidth = 8;
    ctx.strokeRect(8, 8, 240, 112);
    ctx.fillStyle = '#b51828';
    ctx.font = 'bold 34px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('Pour Caro', 128, 62);
    ctx.fillStyle = '#2d6a4f';
    ctx.font = 'bold 20px Arial, sans-serif';
    ctx.fillText('Joyeux Noël !', 128, 98);
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  // =========================================================================
  // 3. 3D WRAPPED CHRISTMAS GIFT BOX (sits over the Vase Goldfish!)
  // =========================================================================
  function createGiftBox() {
    const root = new THREE.Group();
    root.name = 'ChristmasGiftBox';
    root.userData = {
      interactable: true,
      isGiftBox: true,
      label: 'Cadeau de Noël pour Caro 🎁',
      detail: 'Clique ou touche pour ouvrir la surprise !'
    };

    const W = 0.25, H = 0.28, D = 0.25;
    const paperMat = new THREE.MeshStandardMaterial({
      map: createWrappingPaperTexture(),
      roughness: 0.36,
      metalness: 0.08
    });
    const goldRibbonMat = new THREE.MeshStandardMaterial({
      color: 0xf0be48,
      emissive: 0x3b2600,
      emissiveIntensity: 0.15,
      roughness: 0.24,
      metalness: 0.78
    });

    const base = new THREE.Mesh(new THREE.BoxGeometry(W, 0.012, D), paperMat);
    base.position.y = 0.006;
    base.castShadow = true;
    root.add(base);

    const sidePanels = [];
    const panelSpecs = [
      { px: 0, pz: D / 2, ry: 0, axis: 'x', dir: 1 },
      { px: 0, pz: -D / 2, ry: Math.PI, axis: 'x', dir: -1 },
      { px: W / 2, pz: 0, ry: Math.PI / 2, axis: 'z', dir: -1 },
      { px: -W / 2, pz: 0, ry: -Math.PI / 2, axis: 'z', dir: 1 }
    ];
    panelSpecs.forEach((sp) => {
      const pivot = new THREE.Group();
      pivot.position.set(sp.px, 0.01, sp.pz);
      pivot.userData.foldAxis = sp.axis;
      pivot.userData.foldDir = sp.dir;

      const panel = new THREE.Mesh(new THREE.BoxGeometry(W, H, 0.012), paperMat);
      panel.position.set(0, H / 2, 0);
      panel.rotation.y = sp.ry;
      panel.castShadow = true;
      pivot.add(panel);

      const rib = new THREE.Mesh(new THREE.BoxGeometry(0.036, H + 0.004, 0.018), goldRibbonMat);
      rib.position.set(0, H / 2, 0);
      rib.rotation.y = sp.ry;
      pivot.add(rib);

      root.add(pivot);
      sidePanels.push(pivot);
    });

    const lidGroup = new THREE.Group();
    lidGroup.position.set(0, H + 0.012, 0);

    const lidBox = new THREE.Mesh(new THREE.BoxGeometry(W + 0.022, 0.052, D + 0.022), paperMat);
    lidBox.position.y = 0.01;
    lidBox.castShadow = true;
    lidGroup.add(lidBox);

    const lidRib1 = new THREE.Mesh(new THREE.BoxGeometry(W + 0.028, 0.058, 0.038), goldRibbonMat);
    lidRib1.position.y = 0.012;
    lidGroup.add(lidRib1);
    const lidRib2 = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.058, D + 0.028), goldRibbonMat);
    lidRib2.position.y = 0.012;
    lidGroup.add(lidRib2);

    const bowCenter = new THREE.Mesh(new THREE.SphereGeometry(0.022, 14, 14), goldRibbonMat);
    bowCenter.position.y = 0.054;
    lidGroup.add(bowCenter);

    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2;
      const loop = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.010, 10, 22), goldRibbonMat);
      loop.scale.set(1.25, 0.65, 1.0);
      loop.position.set(Math.cos(ang) * 0.034, 0.068, Math.sin(ang) * 0.034);
      loop.rotation.set(0.55, -ang, 0.25);
      loop.castShadow = true;
      lidGroup.add(loop);
    }

    const tagMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.095, 0.004, 0.048),
      new THREE.MeshStandardMaterial({ map: createGiftTagTexture(), roughness: 0.5 })
    );
    tagMesh.position.set(0.065, 0.042, 0.075);
    tagMesh.rotation.set(0.18, -0.45, -0.12);
    lidGroup.add(tagMesh);

    root.add(lidGroup);

    const auraMat = new THREE.MeshBasicMaterial({
      color: 0xffd56b,
      transparent: true,
      opacity: 0.55,
      side: THREE.DoubleSide
    });
    const auraRing = new THREE.Mesh(new THREE.RingGeometry(0.17, 0.21, 36), auraMat);
    auraRing.rotation.x = -Math.PI / 2;
    auraRing.position.y = 0.005;
    root.add(auraRing);

    const hitBox = new THREE.Mesh(
      new THREE.BoxGeometry(0.38, 0.42, 0.38),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hitBox.position.y = 0.18;
    root.add(hitBox);

    root.userData.hitBox = hitBox;
    root.userData.lidGroup = lidGroup;
    root.userData.sidePanels = sidePanels;
    root.userData.auraRing = auraRing;
    root.userData.auraMat = auraMat;
    return root;
  }

  // =========================================================================
  // 4. HILARIOUS 3D LAUGHING POOP SCULPTURE (💩😂)
  // =========================================================================
  function createLaughingPoop() {
    const root = new THREE.Group();
    root.name = 'LaughingPoop3D';

    const poopMat = new THREE.MeshPhysicalMaterial({
      color: 0x4b260e,
      roughness: 0.30,
      metalness: 0.03,
      clearcoat: 0.72,
      clearcoatRoughness: 0.16
    });

    const tiers = [
      { y: 0.042, r: 0.078, tube: 0.040 },
      { y: 0.100, r: 0.058, tube: 0.036 },
      { y: 0.152, r: 0.036, tube: 0.029 }
    ];
    tiers.forEach((tr) => {
      const torus = new THREE.Mesh(new THREE.TorusGeometry(tr.r, tr.tube, 18, 36), poopMat);
      torus.rotation.x = Math.PI / 2;
      torus.position.y = tr.y;
      torus.castShadow = true;
      root.add(torus);
    });
    const core = new THREE.Mesh(new THREE.ConeGeometry(0.095, 0.19, 24), poopMat);
    core.position.y = 0.098;
    root.add(core);

    const tipCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.165, 0),
      new THREE.Vector3(0.012, 0.195, 0.008),
      new THREE.Vector3(-0.006, 0.222, -0.004),
      new THREE.Vector3(0.014, 0.238, 0.006)
    ]);
    const tipMesh = new THREE.Mesh(new THREE.TubeGeometry(tipCurve, 16, 0.014, 12, false), poopMat);
    root.add(tipMesh);
    const tipDot = new THREE.Mesh(new THREE.SphereGeometry(0.013, 12, 12), poopMat);
    tipDot.position.set(0.014, 0.238, 0.006);
    root.add(tipDot);

    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2 });
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x161210, roughness: 0.15 });
    const mouthInnerMat = new THREE.MeshStandardMaterial({ color: 0x450912, roughness: 0.4 });
    const tongueMat = new THREE.MeshStandardMaterial({ color: 0xff5a78, roughness: 0.35 });
    const tearMat = new THREE.MeshPhysicalMaterial({
      color: 0x4ecbff,
      emissive: 0x126ea8,
      emissiveIntensity: 0.35,
      roughness: 0.08,
      clearcoat: 1.0
    });

    const leftEyeGroup = new THREE.Group();
    const rightEyeGroup = new THREE.Group();
    [-1, 1].forEach((side) => {
      const eg = side < 0 ? leftEyeGroup : rightEyeGroup;
      eg.position.set(side * 0.036, 0.132, 0.086);
      const arch = new THREE.Mesh(new THREE.TorusGeometry(0.018, 0.0052, 10, 18, Math.PI), darkMat);
      arch.rotation.z = side * -0.18;
      eg.add(arch);
      const brow = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.005, 0.006), darkMat);
      brow.position.set(0, 0.022, 0.004);
      brow.rotation.z = side * 0.28;
      eg.add(brow);
      const tear = new THREE.Mesh(new THREE.SphereGeometry(0.014, 12, 12), tearMat);
      tear.scale.set(1.5, 0.72, 0.85);
      tear.position.set(side * 0.032, -0.008, 0.004);
      tear.rotation.z = side * -0.35;
      eg.add(tear);
      eg.userData.tear = tear;
      root.add(eg);
    });

    const mouthGroup = new THREE.Group();
    mouthGroup.position.set(0, 0.088, 0.106);

    const mouthShape = new THREE.Shape();
    mouthShape.moveTo(-0.044, 0.012);
    mouthShape.lineTo(0.044, 0.012);
    mouthShape.quadraticCurveTo(0.040, -0.042, 0, -0.044);
    mouthShape.quadraticCurveTo(-0.040, -0.042, -0.044, 0.012);
    const mouthGeo = new THREE.ExtrudeGeometry(mouthShape, { depth: 0.012, bevelEnabled: true, bevelSize: 0.002, bevelThickness: 0.002 });
    const mouthMesh = new THREE.Mesh(mouthGeo, mouthInnerMat);
    mouthMesh.position.z = -0.006;
    mouthGroup.add(mouthMesh);

    const teeth = new THREE.Mesh(new THREE.BoxGeometry(0.074, 0.012, 0.012), whiteMat);
    teeth.position.set(0, 0.007, 0.004);
    mouthGroup.add(teeth);

    const tongue = new THREE.Mesh(new THREE.SphereGeometry(0.019, 14, 12), tongueMat);
    tongue.scale.set(1.3, 0.65, 0.7);
    tongue.position.set(0, -0.022, 0.007);
    mouthGroup.add(tongue);

    root.add(mouthGroup);

    const cheekMat = new THREE.MeshStandardMaterial({ color: 0xff7c8c, roughness: 0.6, transparent: true, opacity: 0.75 });
    [-0.056, 0.056].forEach((cx) => {
      const ch = new THREE.Mesh(new THREE.SphereGeometry(0.011, 10, 10), cheekMat);
      ch.scale.set(1.2, 0.7, 0.5);
      ch.position.set(cx, 0.098, 0.078);
      root.add(ch);
    });

    root.userData.mouthGroup = mouthGroup;
    root.userData.leftTear = leftEyeGroup.userData.tear;
    root.userData.rightTear = rightEyeGroup.userData.tear;
    return root;
  }

  // =========================================================================
  // 5. EPIC 3D PARTICLE SYSTEM (Multi-Wave Fireworks, Vortex, Purple Luxury & Gold!)
  // =========================================================================
  function createParticleSystem(parent) {
    const isMob = !!(window.AppMobile && window.AppMobile.isMobile);
    const count = isMob ? 420 : 680;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const velocities = [];
    const life = new Float32Array(count);
    const modes = new Uint8Array(count); // 0 = gravity burst, 1 = rising golden ember spiral

    for (let i = 0; i < count; i++) {
      positions[i * 3] = 0;
      positions[i * 3 + 1] = -10;
      positions[i * 3 + 2] = 0;
      velocities.push(new THREE.Vector3());
      life[i] = 0;
      modes[i] = 0;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const pc = document.createElement('canvas');
    pc.width = 64; pc.height = 64;
    const pctx = pc.getContext('2d');
    const g = pctx.createRadialGradient(32, 32, 3, 32, 32, 29);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.55, 'rgba(255,255,255,0.92)');
    g.addColorStop(0.82, 'rgba(255,255,255,0.35)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    pctx.fillStyle = g;
    pctx.fillRect(0, 0, 64, 64);
    const spriteTex = new THREE.CanvasTexture(pc);

    const mat = new THREE.PointsMaterial({
      size: 0.044,
      map: spriteTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.95,
      depthWrite: false,
      blending: THREE.NormalBlending
    });

    const points = new THREE.Points(geo, mat);
    points.frustumCulled = false;
    parent.add(points);

    function burst(mode, originOffset, startIdx, sliceCount) {
      const palette = mode === 'poop'
        ? [0x00a8e8, 0xffb703, 0xff3b6b, 0x7209b7]
        : mode === 'skyn'
          ? [0x8b2fc9, 0xd4a024, 0x5a189a, 0xe0aaff, 0xffd166]
          : mode === 'reveal' || mode === 'firework'
            ? [0xff9f1c, 0xff5400, 0xe63946, 0x0096c7, 0xffc300, 0x2ec4b6]
            : [0xffb703, 0xe63946, 0x2a9d8f, 0xf77f00, 0x7209b7];

      const ox = originOffset ? originOffset.x : 0;
      const oy = originOffset ? originOffset.y : 0.14;
      const oz = originOffset ? originOffset.z : 0;
      const from = startIdx || 0;
      const to = Math.min(count, from + (sliceCount || count));

      for (let i = from; i < to; i++) {
        const theta = Math.random() * Math.PI * 2;
        if (mode === 'reveal' && i >= from + Math.floor((to - from) * 0.72)) {
          // Rising golden ember spiral halo around the vase!
          const r = 0.08 + Math.random() * 0.24;
          positions[i * 3] = ox + Math.cos(theta) * r;
          positions[i * 3 + 1] = 0.02 + Math.random() * 0.15;
          positions[i * 3 + 2] = oz + Math.sin(theta) * r;
          velocities[i].set(-Math.sin(theta) * 0.35, 0.28 + Math.random() * 0.45, Math.cos(theta) * 0.35);
          life[i] = 2.6 + Math.random() * 1.9;
          modes[i] = 1;
        } else {
          const phi = mode === 'firework' ? Math.acos(2 * Math.random() - 1) : null;
          if (phi !== null) {
            // Spherical aerial firework shell burst!
            const spd = 0.45 + Math.random() * 0.95;
            positions[i * 3] = ox;
            positions[i * 3 + 1] = oy;
            positions[i * 3 + 2] = oz;
            velocities[i].set(
              Math.sin(phi) * Math.cos(theta) * spd,
              Math.cos(phi) * spd + 0.35,
              Math.sin(phi) * Math.sin(theta) * spd
            );
            life[i] = 1.4 + Math.random() * 1.4;
          } else {
            const speed = (mode === 'reveal' ? 0.65 : 0.45) + Math.random() * 1.18;
            const up = (mode === 'reveal' ? 0.95 : 0.92) + Math.random() * 1.42;
            positions[i * 3] = ox + (Math.random() - 0.5) * 0.14;
            positions[i * 3 + 1] = oy + Math.random() * 0.12;
            positions[i * 3 + 2] = oz + (Math.random() - 0.5) * 0.14;
            velocities[i].set(Math.cos(theta) * speed, up, Math.sin(theta) * speed);
            life[i] = 1.5 + Math.random() * 1.9;
          }
          modes[i] = 0;
        }

        const c = new THREE.Color(palette[i % palette.length]);
        colors[i * 3] = c.r;
        colors[i * 3 + 1] = c.g;
        colors[i * 3 + 2] = c.b;
      }
      geo.attributes.position.needsUpdate = true;
      geo.attributes.color.needsUpdate = true;
    }

    function update(dt) {
      let anyAlive = false;
      for (let i = 0; i < count; i++) {
        if (life[i] > 0) {
          anyAlive = true;
          life[i] -= dt;
          if (modes[i] === 1) {
            // Gently swirling upward golden stardust helix!
            const px = positions[i * 3];
            const pz = positions[i * 3 + 2];
            const ang = dt * 2.4;
            const ca = Math.cos(ang), sa = Math.sin(ang);
            positions[i * 3] = px * ca - pz * sa;
            positions[i * 3 + 2] = px * sa + pz * ca;
            positions[i * 3 + 1] += velocities[i].y * dt;
          } else {
            velocities[i].y -= 1.62 * dt;
            velocities[i].multiplyScalar(0.985);
            positions[i * 3] += velocities[i].x * dt;
            positions[i * 3 + 1] += velocities[i].y * dt;
            positions[i * 3 + 2] += velocities[i].z * dt;
            if (positions[i * 3 + 1] < 0.01) {
              positions[i * 3 + 1] = 0.01;
              velocities[i].y *= -0.35;
            }
          }
          if (life[i] <= 0) positions[i * 3 + 1] = -10;
        }
      }
      if (anyAlive) geo.attributes.position.needsUpdate = true;
    }

    return { points, burst, update, count };
  }

  // =========================================================================
  // 6. GRAND HERO SHOWCASE FX (Double Helix Light Ribbons + Orbiting Halos)
  // =========================================================================
  function createHeroVfx(anchor) {
    const group = new THREE.Group();
    anchor.add(group);

    // 2 counter-rotating luminous 3D spiral ribbons wrapping upward around the Vase!
    // Rich metallic gold & goldfish-coral NormalBlending so they shine crisply in daylight!
    function buildHelixRibbon(phaseOffset, colorHex, emissiveHex, radius) {
      const pts = [];
      const steps = 64;
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const angle = phaseOffset + u * Math.PI * 5.0;
        const r = radius * (1.12 - 0.45 * u) + 0.016 * Math.sin(u * Math.PI * 3);
        pts.push(new THREE.Vector3(Math.cos(angle) * r, u * 0.44, Math.sin(angle) * r));
      }
      const curve = new THREE.CatmullRomCurve3(pts);
      const geo = new THREE.TubeGeometry(curve, 72, 0.0052, 10, false);
      const mat = new THREE.MeshStandardMaterial({
        color: colorHex,
        emissive: emissiveHex,
        emissiveIntensity: 0.65,
        roughness: 0.22,
        metalness: 0.72,
        transparent: true,
        opacity: 0
      });
      const mesh = new THREE.Mesh(geo, mat);
      group.add(mesh);
      return { mesh, mat };
    }

    const helix1 = buildHelixRibbon(0, 0xf6b73c, 0xc47d0e, 0.16);
    const helix2 = buildHelixRibbon(Math.PI, 0xff5a1f, 0xb83200, 0.185);

    // 2 tilted glowing celestial halo rings orbiting the Vase during ascension
    const haloMat1 = new THREE.MeshStandardMaterial({
      color: 0xffbe2e,
      emissive: 0xd4860b,
      emissiveIntensity: 0.55,
      roughness: 0.2,
      metalness: 0.85,
      transparent: true,
      opacity: 0
    });
    const haloRing1 = new THREE.Mesh(new THREE.TorusGeometry(0.155, 0.0042, 10, 56), haloMat1);
    haloRing1.position.y = 0.135;
    haloRing1.rotation.x = Math.PI * 0.38;
    group.add(haloRing1);

    const haloMat2 = new THREE.MeshStandardMaterial({
      color: 0x00b4d8,
      emissive: 0x0077b6,
      emissiveIntensity: 0.5,
      roughness: 0.22,
      metalness: 0.75,
      transparent: true,
      opacity: 0
    });
    const haloRing2 = new THREE.Mesh(new THREE.TorusGeometry(0.195, 0.0036, 10, 56), haloMat2);
    haloRing2.position.y = 0.145;
    haloRing2.rotation.x = -Math.PI * 0.34;
    haloRing2.rotation.z = 0.55;
    group.add(haloRing2);

    // 3 Staggered Shockwave Rings on the kitchen counter (crisp vivid rings in daylight!)
    const shockRings = [0xf59e0b, 0xff5a1f, 0x0ea5e9].map((col) => {
      const mat = new THREE.MeshBasicMaterial({
        color: col,
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
        depthWrite: false
      });
      const mesh = new THREE.Mesh(new THREE.RingGeometry(0.095, 0.128, 56), mat);
      mesh.rotation.x = -Math.PI / 2;
      mesh.position.y = 0.018;
      group.add(mesh);
      return { mesh, mat };
    });

    // Subtle tinted god-ray accent cone (low opacity so it never washes out the sunlit kitchen!)
    const outerBeamMat = new THREE.MeshBasicMaterial({
      color: 0xffc857,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    const outerBeam = new THREE.Mesh(new THREE.ConeGeometry(0.32, 1.8, 36, 1, true), outerBeamMat);
    outerBeam.position.y = 0.9;
    group.add(outerBeam);

    const innerBeamMat = new THREE.MeshBasicMaterial({
      color: 0xff9f1c,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    const innerBeam = new THREE.Mesh(new THREE.ConeGeometry(0.16, 1.7, 32, 1, true), innerBeamMat);
    innerBeam.position.y = 0.85;
    group.add(innerBeam);

    function resetAll() {
      helix1.mat.opacity = 0;
      helix2.mat.opacity = 0;
      haloMat1.opacity = 0;
      haloMat2.opacity = 0;
      outerBeamMat.opacity = 0;
      innerBeamMat.opacity = 0;
      shockRings.forEach((s) => { s.mat.opacity = 0; s.mesh.scale.setScalar(1); });
    }

    return {
      helix1,
      helix2,
      haloRing1,
      haloMat1,
      haloRing2,
      haloMat2,
      shockRings,
      outerBeam,
      outerBeamMat,
      innerBeam,
      innerBeamMat,
      resetAll
    };
  }

  // =========================================================================
  // 7. MAIN SURPRISE CONTROLLER & MULTI-STAGE STATE MACHINE
  // =========================================================================
  function init(scene, props, camera, controls, callbacks) {
    const gPos = props.giftPos || props.tablePos;
    const baseAngle = 0.94; // Faces cleanly toward the kitchen/living approach

    const anchor = new THREE.Group();
    anchor.position.set(gPos.x, gPos.y + 0.0115, gPos.z);
    anchor.rotation.y = baseAngle;
    scene.add(anchor);

    const slateCoaster = new THREE.Mesh(
      new THREE.CylinderGeometry(0.115, 0.118, 0.009, 32),
      new THREE.MeshStandardMaterial({ color: 0x202227, roughness: 0.55, metalness: 0.2 })
    );
    slateCoaster.position.y = -0.0045;
    slateCoaster.castShadow = true;
    slateCoaster.receiveShadow = true;
    slateCoaster.visible = false;
    anchor.add(slateCoaster);

    const giftBox = createGiftBox();
    giftBox.visible = false;
    giftBox.scale.setScalar(0.001);
    anchor.add(giftBox);

    const poop = createLaughingPoop();
    poop.visible = false;
    poop.scale.setScalar(0.001);
    anchor.add(poop);

    // 3D SKYN Elite box (Fake-out #2 after Castorama + Poop #1!)
    const skynBox = window.SkynBox ? window.SkynBox.build() : new THREE.Group();
    skynBox.visible = false;
    skynBox.scale.setScalar(0.001);
    anchor.add(skynBox);

    const particles = createParticleSystem(anchor);
    const vfx = createHeroVfx(anchor);

    // Dramatic spotlight (tight radius so it lights the gift/SKYN/vase richly without blowing out the kitchen wall!)
    const revealLight = new THREE.PointLight(0xffd278, 0, 1.55, 1.8);
    revealLight.position.set(0, 0.45, 0.22);
    anchor.add(revealLight);

    props.interactables.push(giftBox);

    // Hide the Goldfish Vase initially — nothing appears in the kitchen until the cat speaks!
    const vase = props.goldfishVase;
    const vaseBasePos = vase.position.clone();
    vase.visible = false;

    // State machine:
    // 'HIDDEN' -> 'WRAPPED' -> 'OPENING' -> 'CARD' (Castorama)
    // -> 'POOP_LAUGH_1' -> 'SKYN_REVEAL' (3D SKYN Elite box!)
    // -> 'POOP_LAUGH_2' (Re le caca qui rigole!) -> 'TRANSITION' (Animation de ouf!) -> 'REVEALED'
    let state = 'HIDDEN';
    let stateStartMs = performance.now();
    let stateTimer = 0;
    let didBurstOpen = false;
    let didBurstPoop2 = false;
    let didBurstReveal = false;
    let didFirework2 = false;
    let didFirework3 = false;
    let spawnPopTimer = -1;

    // DOM elements
    const cardModal = document.getElementById('christmas-card-modal');
    const poopOverlay = document.getElementById('poop-laugh-overlay');
    const poopB1 = document.getElementById('poop-bubble-1');
    const poopB2 = document.getElementById('poop-bubble-2');
    const poopB3 = document.getElementById('poop-bubble-3');
    const skynBanner = document.getElementById('skyn-reveal-banner');
    const flashOverlay = document.getElementById('reveal-flash');
    const bannerEl = document.getElementById('vase-reveal-banner');
    const openCtaBtn = document.getElementById('btn-open-gift-cta');
    const aimRaycaster = new THREE.Raycaster();
    const aimCenterNdc = new THREE.Vector2(0, 0);
    const tmpCamFwd = new THREE.Vector3();
    const tmpToGift = new THREE.Vector3();
    const tmpGiftCenter = new THREE.Vector3(gPos.x, gPos.y + 0.16, gPos.z);

    // Prevent aiming/triggering through the central bathroom or entryway closet walls
    const sightBlockers = [
      { minX: 4.22, maxX: 7.98, minZ: 3.62, maxZ: 4.50 }, // Entryway closet / south partition
      { minX: 6.00, maxX: 6.62, minZ: 0.0, maxZ: 3.85 }   // Bathroom east wall
    ];
    function hasClearSightToGift(camPos) {
      const steps = 6;
      for (let s = 1; s < steps; s++) {
        const t = s / steps;
        const sx = camPos.x + (tmpGiftCenter.x - camPos.x) * t;
        const sz = camPos.z + (tmpGiftCenter.z - camPos.z) * t;
        for (let b = 0; b < sightBlockers.length; b++) {
          const o = sightBlockers[b];
          if (sx > o.minX && sx < o.maxX && sz > o.minZ && sz < o.maxZ) return false;
        }
      }
      return true;
    }

    function setPoopBubbles(round) {
      if (round === 2) {
        if (poopB1) poopB1.textContent = 'ENCORE PIÉGÉE !! 😭';
        if (poopB2) poopB2.textContent = 'AHAHAHA MAIS NON !! 🤣';
        if (poopB3) poopB3.textContent = '💩 DOUBLE TROLL CARO !! OK C\'EST LE VRAI !! 💩';
      } else {
        if (poopB1) poopB1.textContent = 'HAHAHA !! 😂';
        if (poopB2) poopB2.textContent = 'TU Y AS CRU ?! 🤣';
        if (poopB3) poopB3.textContent = '💩 PAS CASTORAMA CARO !! 💩';
      }
    }

    function setState(next) {
      state = next;
      stateStartMs = performance.now();
      stateTimer = 0;
      didBurstOpen = false;
      didBurstPoop2 = false;
      didBurstReveal = false;
      didFirework2 = false;
      didFirework3 = false;
      if (callbacks && callbacks.onStateChange) callbacks.onStateChange(next);
    }

    function spawnGift() {
      if (state !== 'HIDDEN') return;
      slateCoaster.visible = true;
      giftBox.visible = true;
      giftBox.scale.setScalar(0.01);
      giftBox.position.set(0, 0, 0);
      giftBox.rotation.set(0, 0, 0);
      spawnPopTimer = 0;
      particles.burst('gift');
      setState('WRAPPED');
    }

    function openGift() {
      if (state !== 'WRAPPED') return;
      setState('OPENING');
      playGiftOpenSound();
      if (openCtaBtn) openCtaBtn.classList.remove('visible');

      if (callbacks && callbacks.focusKitchenGift) {
        callbacks.focusKitchenGift(gPos, baseAngle);
      } else if (callbacks && callbacks.focusTableGift) {
        callbacks.focusTableGift();
      }
    }

    function continueAfterCard() {
      if (state !== 'CARD') return;
      if (cardModal) cardModal.classList.remove('open');
      setPoopBubbles(1);
      setState('POOP_LAUGH_1');
      playPoopLaughSound(1);

      poop.visible = true;
      poop.scale.setScalar(0.01);
      poop.position.set(0, 0.02, 0);
      poop.rotation.set(0, 0.15, 0);
      particles.burst('poop');

      if (poopOverlay) poopOverlay.classList.add('show');
    }

    function startSkynReveal() {
      if (poopOverlay) poopOverlay.classList.remove('show');
      poop.visible = false;
      giftBox.visible = false;

      // Show 3D SKYN Elite box in full luxury violet-gold glory!
      skynBox.visible = true;
      skynBox.scale.setScalar(0.01);
      skynBox.position.set(0, 0.02, 0);
      skynBox.rotation.set(0, -0.35, 0);

      revealLight.color.setHex(0xb46eff);
      revealLight.intensity = 0.72;
      vfx.outerBeamMat.color.setHex(0x8b5cf6);
      vfx.outerBeamMat.opacity = 0.045;

      particles.burst('skyn');
      playSkynLuxuryRevealSound();

      // Re-center camera cleanly in front of the SKYN box in case user rotated
      if (callbacks && callbacks.focusKitchenGift) {
        callbacks.focusKitchenGift(gPos, baseAngle);
      }

      setState('SKYN_REVEAL');
    }

    function continueAfterSkyn() {
      if (state !== 'SKYN_REVEAL') return;
      if (skynBanner) skynBanner.classList.remove('show');
      skynBox.visible = false;
      vfx.outerBeamMat.opacity = 0;

      // RE LE CACA QUI RIGOLE !!
      setPoopBubbles(2);
      setState('POOP_LAUGH_2');
      playPoopLaughSound(2);

      revealLight.color.setHex(0xffd278);
      revealLight.intensity = 0.85;

      poop.visible = true;
      poop.scale.setScalar(0.01);
      poop.position.set(0, 0.02, 0);
      poop.rotation.set(0, 0.15, 0);
      particles.burst('poop');

      if (poopOverlay) poopOverlay.classList.add('show');
    }

    function startVaseTransition() {
      setState('TRANSITION');
      if (poopOverlay) poopOverlay.classList.remove('show');
      if (skynBanner) skynBanner.classList.remove('show');
      skynBox.visible = false;
      revealLight.color.setHex(0xffd278);
      vfx.outerBeamMat.color.setHex(0xffdf8e);
      if (flashOverlay) {
        flashOverlay.style.background = 'radial-gradient(circle, #ffffff 0%, #ffe69a 55%, #ff9b42 100%)';
      }
      playEpicVaseRevealSound();
    }

    function resetGift() {
      if (cardModal) cardModal.classList.remove('open');
      if (poopOverlay) poopOverlay.classList.remove('show');
      if (skynBanner) skynBanner.classList.remove('show');
      if (bannerEl) bannerEl.classList.remove('show');
      if (flashOverlay) flashOverlay.style.opacity = '0';

      giftBox.visible = true;
      giftBox.position.set(0, 0, 0);
      giftBox.rotation.set(0, 0, 0);
      giftBox.scale.setScalar(1);
      giftBox.userData.lidGroup.position.set(0, 0.292, 0);
      giftBox.userData.lidGroup.rotation.set(0, 0, 0);
      giftBox.userData.lidGroup.visible = true;
      giftBox.userData.sidePanels.forEach((p) => {
        p.rotation.set(0, 0, 0);
      });

      poop.visible = false;
      skynBox.visible = false;
      vase.visible = false;
      vase.position.copy(vaseBasePos);
      vase.scale.setScalar(1);
      vfx.resetAll();
      revealLight.color.setHex(0xffd278);
      revealLight.intensity = 0;

      setState('WRAPPED');
    }

    // Bind UI buttons
    const btnCardNext = document.getElementById('btn-card-continue');
    if (btnCardNext) btnCardNext.addEventListener('click', continueAfterCard);

    const btnSkynNext = document.getElementById('btn-skyn-continue');
    if (btnSkynNext) btnSkynNext.addEventListener('click', continueAfterSkyn);

    const btnCopyCode = document.getElementById('btn-copy-casto');
    if (btnCopyCode) {
      btnCopyCode.addEventListener('click', () => {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText('NOEL-CARO-CASTO2026').catch(() => {});
        }
        btnCopyCode.textContent = 'Code copié ! (enfin presque 😜)';
      });
    }

    if (openCtaBtn) openCtaBtn.addEventListener('click', openGift);

    const btnBannerClose = document.getElementById('btn-banner-explore');
    if (btnBannerClose) {
      btnBannerClose.addEventListener('click', () => {
        if (bannerEl) bannerEl.classList.remove('show');
        if (callbacks && callbacks.onFinishReveal) callbacks.onFinishReveal();
      });
    }

    function animateLaughingPoop(t, intensityBoost) {
      const freq = intensityBoost ? 1.25 : 1.0;
      const popScale = t < 0.32
        ? THREE.MathUtils.lerp(0.01, 0.98, Math.min(1, t / 0.32))
        : (intensityBoost ? 0.96 : 0.92) + 0.12 * Math.abs(Math.sin(t * 14 * freq));

      poop.scale.set(
        popScale * (1 + 0.08 * Math.sin(t * 22 * freq)),
        popScale * (1 - 0.08 * Math.sin(t * 22 * freq)),
        popScale * (1 + 0.06 * Math.cos(t * 22 * freq))
      );

      poop.position.y = 0.015 + Math.abs(Math.sin(t * 11 * freq)) * (intensityBoost ? 0.095 : 0.075);
      poop.rotation.x = -0.10 - 0.18 * Math.abs(Math.sin(t * 16 * freq));
      poop.rotation.z = Math.sin(t * 13 * freq) * (intensityBoost ? 0.24 : 0.18);
      poop.rotation.y = 0.16 + Math.sin(t * 4.8 * freq) * 0.42;

      const mScale = 0.85 + 0.46 * Math.abs(Math.sin(t * 24 * freq));
      poop.userData.mouthGroup.scale.set(1.0 + 0.14 * Math.sin(t * 24 * freq), mScale, 1);
      const tearBounce = 0.8 + 0.50 * Math.abs(Math.sin(t * 18 * freq));
      poop.userData.leftTear.scale.set(1.5 * tearBounce, 0.72 * tearBounce, 0.85);
      poop.userData.rightTear.scale.set(1.5 * tearBounce, 0.72 * tearBounce, 0.85);
    }

    // Per-frame animation update
    function update(dt, elapsed) {
      stateTimer = (performance.now() - stateStartMs) / 1000;
      particles.update(Math.min(dt, 0.08));

      if (state === 'HIDDEN') {
        if (openCtaBtn) openCtaBtn.classList.remove('visible');
      }

      else if (state === 'WRAPPED') {
        if (spawnPopTimer >= 0 && spawnPopTimer < 0.75) {
          spawnPopTimer += dt;
          const u = Math.min(1, spawnPopTimer / 0.75);
          const spring = 1 + Math.sin(u * Math.PI * 1.5) * 0.16 * (1 - u);
          const sc = u < 0.25 ? THREE.MathUtils.lerp(0.01, 1.0, u / 0.25) : spring;
          giftBox.scale.setScalar(sc);
          if (u >= 1) {
            giftBox.scale.setScalar(1);
            spawnPopTimer = -1;
          }
        }

        const pulse = 0.5 + 0.5 * Math.sin(elapsed * 3.4);
        giftBox.userData.auraMat.opacity = 0.32 + 0.45 * pulse;
        giftBox.userData.auraRing.scale.setScalar(0.96 + 0.14 * pulse);
        const wigglePhase = elapsed % 3.2;
        if (wigglePhase < 0.45) {
          giftBox.rotation.z = Math.sin(wigglePhase * 28) * 0.045;
          giftBox.position.y = Math.abs(Math.sin(wigglePhase * 14)) * 0.015;
        } else {
          giftBox.rotation.z *= 0.85;
          giftBox.position.y *= 0.85;
        }

        if (openCtaBtn) {
          const horizDist = Math.hypot(camera.position.x - gPos.x, camera.position.z - gPos.z);
          let showCta = false;
          if (horizDist < 2.65 && hasClearSightToGift(camera.position)) {
            camera.getWorldDirection(tmpCamFwd);
            tmpToGift.subVectors(tmpGiftCenter, camera.position).normalize();
            const lookDot = tmpCamFwd.dot(tmpToGift);
            const isReallyClose = horizDist < 1.15 && lookDot > 0.25;
            let isAimingAtGift = lookDot > 0.978;
            if (!isAimingAtGift && lookDot > 0.85 && giftBox.userData.hitBox) {
              aimRaycaster.setFromCamera(aimCenterNdc, camera);
              const aimHits = aimRaycaster.intersectObject(giftBox.userData.hitBox, false);
              isAimingAtGift = aimHits.length > 0 && aimHits[0].distance < 2.75;
            }
            showCta = isReallyClose || isAimingAtGift;
          }
          openCtaBtn.classList.toggle('visible', showCta);
        }
      }

      else if (state === 'OPENING') {
        if (stateTimer < 0.55) {
          const k = stateTimer / 0.55;
          giftBox.rotation.z = Math.sin(stateTimer * 48) * 0.12 * k;
          giftBox.rotation.x = Math.cos(stateTimer * 42) * 0.08 * k;
          const sc = 1 + 0.08 * Math.sin(k * Math.PI);
          giftBox.scale.set(sc, 1 / sc, sc);
          revealLight.intensity = k * 3.5;
        } else if (stateTimer < 1.85) {
          if (!didBurstOpen) {
            didBurstOpen = true;
            particles.burst('gift');
          }
          const u = Math.min(1, (stateTimer - 0.55) / 0.85);
          const ease = 1 - Math.pow(1 - u, 3);
          giftBox.rotation.set(0, 0, 0);
          giftBox.scale.setScalar(1);

          const lid = giftBox.userData.lidGroup;
          lid.position.set(0.18 * ease, 0.292 + 0.65 * Math.sin(u * Math.PI * 0.72), -0.45 * ease);
          lid.rotation.set(-2.4 * ease, 1.5 * ease, 0.8 * ease);
          if (u > 0.92) lid.visible = false;

          giftBox.userData.sidePanels.forEach((p) => {
            p.rotation[p.userData.foldAxis] = p.userData.foldDir * (Math.PI * 0.49) * ease;
          });
          giftBox.userData.auraMat.opacity = Math.max(0, 0.6 * (1 - u));
          revealLight.intensity = 3.5 * (1 - u * 0.5);
        } else {
          setState('CARD');
          if (cardModal) cardModal.classList.add('open');
        }
      }

      else if (state === 'POOP_LAUGH_1') {
        const t = stateTimer;
        animateLaughingPoop(t, false);

        if (t > 1.4 && !didBurstPoop2) {
          didBurstPoop2 = true;
          particles.burst('poop');
        }

        // Quick violet flash transition into the 3D SKYN Elite box!
        if (t > 3.1 && t < 3.6) {
          const u = (t - 3.1) / 0.5;
          poop.rotation.y += dt * 28;
          poop.scale.setScalar(Math.max(0.001, 1.0 - u));
          if (flashOverlay) {
            flashOverlay.style.background = 'radial-gradient(circle, #ffffff 0%, #d49bff 52%, #581c87 100%)';
            flashOverlay.style.opacity = String(Math.pow(u, 2) * 0.82);
          }
        } else if (t >= 3.6) {
          startSkynReveal();
        }
      }

      else if (state === 'SKYN_REVEAL') {
        const t = stateTimer;
        // Fade violet flash cleanly out
        if (flashOverlay && t < 0.75) {
          flashOverlay.style.opacity = String(Math.max(0, 0.82 * (1 - t / 0.65)));
        } else if (flashOverlay) {
          flashOverlay.style.opacity = '0';
        }

        // Dramatic luxury spring-rise & turntable presentation!
        if (t < 0.9) {
          const u = t / 0.9;
          const ease = 1 - Math.pow(1 - u, 3);
          const spring = 1 + Math.sin(u * Math.PI * 1.5) * 0.08 * (1 - u);
          skynBox.scale.setScalar(Math.min(1.08, 0.01 + 0.99 * ease * spring));
          skynBox.position.y = (1 - ease) * 0.14;
          // Spins 1 full dramatic turn ending cleanly facing the camera!
          skynBox.rotation.y = (1 - ease) * Math.PI * 2.0 - 0.15;
        } else {
          skynBox.scale.setScalar(1.0);
          // Smooth classy display float + slow turntable sway so front face stays readable!
          skynBox.position.y = 0.006 + Math.sin(t * 2.2) * 0.007;
          skynBox.rotation.y = -0.15 + Math.sin((t - 0.9) * 0.85) * 0.52;
        }

        // Show sleek luxury SKYN banner right after rise completes
        if (t > 0.75 && skynBanner && !skynBanner.classList.contains('show')) {
          skynBanner.classList.add('show');
        }

        // Subtle pulsing purple aura & spotlight shimmer
        const pulse = 0.5 + 0.5 * Math.sin(elapsed * 3.6);
        if (skynBox.userData.auraMat) {
          skynBox.userData.auraMat.opacity = 0.35 + 0.42 * pulse;
          skynBox.userData.auraRing.scale.setScalar(0.95 + 0.12 * pulse);
        }
        vfx.outerBeamMat.opacity = 0.04 + 0.025 * pulse;
        revealLight.intensity = 0.62 + 0.22 * pulse;
      }

      else if (state === 'POOP_LAUGH_2') {
        const t = stateTimer;
        animateLaughingPoop(t, true);

        if (t > 1.3 && !didBurstPoop2) {
          didBurstPoop2 = true;
          particles.burst('poop');
        }

        // After 3.7s of glorious double-troll chaos -> LAUNCH THE EPIC ANIMATION DE OUF!
        if (t >= 3.7) {
          startVaseTransition();
        }
      }

      else if (state === 'TRANSITION') {
        const t = stateTimer;
        const pf = window.AppMobile ? window.AppMobile.getPortraitFactor() : 0;
        const pTotal = particles.count || 680;
        const fw1Count = Math.floor(pTotal * 0.62);
        const fw2Count = Math.floor(pTotal * 0.19);
        const fw3Count = pTotal - fw1Count - fw2Count;

        // PHASE A (0.0 -> 0.95s): Supernova Vortex Implosion!
        if (t < 0.95) {
          const u = t / 0.95;
          const u2 = u * u;
          poop.rotation.y += dt * (15 + 52 * u);
          poop.position.y = 0.04 + u * 0.34;
          poop.scale.setScalar(Math.max(0.001, 1.3 * (1 - u2)));

          // Camera pulls back slightly for dramatic crescendo (portrait-adapted for phones!)
          const pullRad = (0.62 + 0.14 * u) * (1 + 0.44 * pf);
          camera.position.set(
            gPos.x + Math.sin(baseAngle) * pullRad,
            gPos.y + 0.27 + 0.04 * u + 0.03 * pf,
            gPos.z + Math.cos(baseAngle) * pullRad
          );
          controls.target.set(gPos.x, gPos.y + (0.14 - 0.055 * pf), gPos.z);

          // Intense supernova glow + radiant golden-white flash buildup!
          revealLight.intensity = 0.9 + u2 * 2.1;
          vfx.outerBeamMat.opacity = u2 * 0.09;
          vfx.innerBeamMat.opacity = u2 * 0.07;
          if (flashOverlay) {
            flashOverlay.style.opacity = String(Math.pow(u, 3) * 0.72);
          }
        }

        // PHASE B (0.95 -> 4.85s): ANIMATION DE OUF!
        // Supernova explosion + 3 shockwave rings + double helical light ribbons +
        // 2 orbiting celestial halos + 3 aerial fireworks + cinematic 360° hero orbit!
        else {
          if (!didBurstReveal) {
            didBurstReveal = true;
            poop.visible = false;
            giftBox.visible = false;
            skynBox.visible = false;
            vase.visible = true;
            vase.scale.setScalar(0.01);
            // Massive primary supernova burst + rising golden stardust spiral!
            particles.burst('reveal', new THREE.Vector3(0, 0.15, 0), 0, fw1Count);
          }

          const localT = t - 0.95;
          const totalDur = 3.9;
          const u = Math.min(1, localT / totalDur);
          const easeOut = 1 - Math.pow(1 - u, 3);
          const smooth = u * u * (3 - 2 * u);

          // Aerial Firework #2 (left high burst at localT = 1.05s)
          if (localT >= 1.05 && !didFirework2) {
            didFirework2 = true;
            particles.burst('firework', new THREE.Vector3(-0.32, 0.42, -0.18), fw1Count, fw2Count);
          }
          // Aerial Firework #3 (right high burst at localT = 2.15s)
          if (localT >= 2.15 && !didFirework3) {
            didFirework3 = true;
            particles.burst('firework', new THREE.Vector3(0.30, 0.46, 0.16), fw1Count + fw2Count, fw3Count);
          }

          // Flash dissolves swiftly into crystal clarity
          if (flashOverlay) {
            flashOverlay.style.opacity = String(Math.max(0, 0.72 * (1 - u * 5.5)));
          }

          // Vase Goldfish descends majestically from radiant light & blooms to 100% real scale!
          const scaleProgress = Math.min(1, localT / 1.35);
          const scaleEase = 1 - Math.pow(1 - scaleProgress, 3);
          const scaleOvershoot = scaleProgress < 1
            ? scaleEase * (1 + 0.07 * Math.sin(scaleProgress * Math.PI))
            : 1.0;
          vase.scale.setScalar(0.01 + 0.99 * scaleOvershoot);
          vase.position.set(
            vaseBasePos.x,
            vaseBasePos.y + Math.pow(1 - easeOut, 2) * 0.24,
            vaseBasePos.z
          );
          vase.rotation.y = baseAngle + Math.pow(1 - easeOut, 1.4) * Math.PI * 4.0;

          // 3 Staggered Expanding Shockwave Rings across the counter!
          vfx.shockRings.forEach((sr, idx) => {
            const delay = idx * 0.18;
            const su = Math.max(0, Math.min(1, (localT - delay) / 1.5));
            sr.mesh.scale.setScalar(0.45 + su * (5.8 + idx * 1.1));
            sr.mat.opacity = su > 0 ? Math.max(0, 0.72 * (1 - su)) : 0;
          });

          // Double Counter-Rotating Helical Light Ribbons spiraling around the Vase!
          const helixEnv = Math.sin(Math.min(1, localT / 3.5) * Math.PI);
          vfx.helix1.mesh.rotation.y = localT * 3.2;
          vfx.helix1.mesh.position.y = -0.05 + localT * 0.06;
          vfx.helix1.mat.opacity = helixEnv * 0.92;

          vfx.helix2.mesh.rotation.y = -localT * 2.6;
          vfx.helix2.mesh.position.y = -0.03 + localT * 0.05;
          vfx.helix2.mat.opacity = helixEnv * 0.88;

          // 2 Tilted Celestial Halo Rings orbiting the Vase!
          const haloEnv = Math.sin(Math.min(1, localT / 3.6) * Math.PI);
          vfx.haloRing1.rotation.z = localT * 2.1;
          vfx.haloRing1.rotation.y = localT * 1.4;
          vfx.haloRing1.scale.setScalar(0.75 + 0.40 * easeOut);
          vfx.haloMat1.opacity = haloEnv * 0.92;

          vfx.haloRing2.rotation.z = -localT * 1.7;
          vfx.haloRing2.rotation.y = -localT * 1.9;
          vfx.haloRing2.scale.setScalar(0.72 + 0.48 * easeOut);
          vfx.haloMat2.opacity = haloEnv * 0.86;

          // Subtle Golden Accent Spotlight Cones (crisp daylight contrast!)
          const beamEnv = Math.sin(Math.min(1, u) * Math.PI);
          vfx.outerBeamMat.opacity = beamEnv * 0.075;
          vfx.innerBeamMat.opacity = beamEnv * 0.055;
          vfx.outerBeam.rotation.y = localT * 0.8;
          revealLight.intensity = 1.45 * (1 - u * 0.65) + 0.25 * Math.sin(localT * 8) * (1 - u);

          // Dramatic Cinematic 360° Hero Orbit with elevation sweep & final close-up push (portrait-safe!)
          const angle = baseAngle + smooth * Math.PI * 2.0;
          const rad = (0.74 - 0.29 * easeOut + 0.05 * Math.sin(u * Math.PI * 2)) * (1 + 0.46 * pf);
          const camH = 0.17 + 0.14 * Math.sin(u * Math.PI) + 0.025 * easeOut + 0.03 * pf;
          camera.position.set(
            gPos.x + Math.sin(angle) * rad,
            gPos.y + camH,
            gPos.z + Math.cos(angle) * rad
          );
          controls.target.set(gPos.x, gPos.y + (0.132 - 0.062 * pf), gPos.z);

          if (u >= 1) {
            vase.position.copy(vaseBasePos);
            vase.rotation.y = baseAngle;
            vase.scale.setScalar(1);
            vfx.resetAll();
            revealLight.intensity = 0.52;
            if (flashOverlay) flashOverlay.style.opacity = '0';
            setState('REVEALED');
            if (bannerEl) bannerEl.classList.add('show');
          }
        }
      }
    }

    return {
      giftBox,
      hitBox: giftBox.userData.hitBox,
      poop,
      skynBox,
      spawnGift,
      openGift,
      continueAfterCard,
      continueAfterSkyn,
      resetGift,
      update,
      getState: () => state
    };
  }

  return { init };
})();
