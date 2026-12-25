// Photorealistic 3D Fluffy Long-Hair Bicolor Cat (Turnaround-Matched Edition)
// Multi-layer groomed volumetric shell fur + sculpted feline anatomy + glass-cornea olive-green eyes +
// exact white body / brown-tabby head / dark-charcoal lower-back saddle & bottlebrush tail,
// Visible Bedroom Calling Beacon & Meow-to-French Letter Morphing Dialogue
window.AppCat = (function () {
  // =========================================================================
  // 1. REALISTIC FELINE MEOW SYNTHESIZER (Web Audio, 100% offline, iOS-safe)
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

  function playMeow(delay = 0, pitchScale = 1.0, dur = 0.46, vol = 0.14) {
    const ctx = getAudio();
    if (!ctx) return;
    const t0 = ctx.currentTime + delay;

    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    osc1.type = 'sawtooth';
    osc2.type = 'triangle';

    const fStart = 490 * pitchScale;
    const fPeak = 740 * pitchScale;
    const fEnd = 415 * pitchScale;

    osc1.frequency.setValueAtTime(fStart, t0);
    osc1.frequency.exponentialRampToValueAtTime(fPeak, t0 + dur * 0.34);
    osc1.frequency.exponentialRampToValueAtTime(fPeak * 0.94, t0 + dur * 0.62);
    osc1.frequency.exponentialRampToValueAtTime(fEnd, t0 + dur);

    osc2.frequency.setValueAtTime(fStart * 0.5, t0);
    osc2.frequency.exponentialRampToValueAtTime(fPeak * 0.5, t0 + dur * 0.34);
    osc2.frequency.exponentialRampToValueAtTime(fEnd * 0.5, t0 + dur);

    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = 6.8;
    lfoGain.gain.value = 12 * pitchScale;
    lfo.connect(lfoGain);
    lfoGain.connect(osc1.frequency);

    const formant = ctx.createBiquadFilter();
    formant.type = 'bandpass';
    formant.Q.value = 3.2;
    formant.frequency.setValueAtTime(680 * pitchScale, t0);
    formant.frequency.exponentialRampToValueAtTime(1650 * pitchScale, t0 + dur * 0.28);
    formant.frequency.exponentialRampToValueAtTime(1120 * pitchScale, t0 + dur * 0.68);
    formant.frequency.exponentialRampToValueAtTime(540 * pitchScale, t0 + dur);

    const lowpass = ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.value = 2800;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0008, t0);
    gain.gain.linearRampToValueAtTime(vol, t0 + dur * 0.16);
    gain.gain.setValueAtTime(vol * 0.92, t0 + dur * 0.58);
    gain.gain.exponentialRampToValueAtTime(0.0008, t0 + dur);

    const mix2 = ctx.createGain();
    mix2.gain.value = 0.45;

    osc1.connect(formant);
    osc2.connect(mix2);
    mix2.connect(formant);
    formant.connect(lowpass);
    lowpass.connect(gain);
    gain.connect(ctx.destination);

    osc1.start(t0);
    osc2.start(t0);
    lfo.start(t0);
    osc1.stop(t0 + dur + 0.04);
    osc2.stop(t0 + dur + 0.04);
    lfo.stop(t0 + dur + 0.04);
  }

  function playMagicTranslateChime() {
    const ctx = getAudio();
    if (!ctx) return;
    const notes = [587.33, 739.99, 880.0, 1174.66, 1479.98];
    notes.forEach((f, i) => {
      const t0 = ctx.currentTime + i * 0.085;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, t0);
      g.gain.setValueAtTime(0.001, t0);
      g.gain.linearRampToValueAtTime(0.07, t0 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.42);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + 0.45);
    });
  }

  // Deterministic pseudo-random helper so coat markings & fur clumps are always crisp & consistent!
  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // =========================================================================
  // 2. VOLUMETRIC SHELL-FUR ALPHA MAPS & HIGH-RES TURNAROUND COAT TEXTURES
  // =========================================================================
  // Generates a suite of progressive alpha maps for multi-layer real-time volumetric shell fur!
  // Each strand is a tapered clump in heightspace: thick near roots (shell 0), wispy needles at tips (shell N).
  function createFurShellAlphaMaps(shellCount, repeatX, repeatY, seed) {
    const isMob = !!(window.AppMobile && window.AppMobile.isMobile);
    const S = isMob ? 224 : 320;
    const rand = mulberry32(seed || 1337);
    const heightField = new Float32Array(S * S);

    // Seed fine silky tapered fur tufts into a seamless tileable heightmap
    const strandCount = isMob ? 4000 : 6800;
    for (let i = 0; i < strandCount; i++) {
      const cx = rand() * S;
      const cy = rand() * S;
      const h = 0.26 + Math.pow(rand(), 0.76) * 0.74;
      const radX = 0.95 + rand() * 1.45;
      const radY = radX * (1.55 + rand() * 1.45); // Fine silky vertically-combed hair wisps

      const minX = Math.floor(cx - radX - 1);
      const maxX = Math.ceil(cx + radX + 1);
      const minY = Math.floor(cy - radY - 1);
      const maxY = Math.ceil(cy + radY + 1);

      for (let py = minY; py <= maxY; py++) {
        const wy = ((py % S) + S) % S;
        const dy = (py - cy) / radY;
        const dy2 = dy * dy;
        if (dy2 >= 1) continue;
        for (let px = minX; px <= maxX; px++) {
          const wx = ((px % S) + S) % S;
          const dx = (px - cx) / radX;
          const d2 = dx * dx + dy2;
          if (d2 >= 1) continue;
          const val = h * Math.pow(1 - Math.sqrt(d2), 0.72);
          const idx = wy * S + wx;
          if (val > heightField[idx]) heightField[idx] = val;
        }
      }
    }

    const maps = [];
    for (let k = 0; k < shellCount; k++) {
      const threshold = 0.12 + (k / shellCount) * 0.74;
      const c = document.createElement('canvas');
      c.width = S;
      c.height = S;
      const ctx = c.getContext('2d');
      const img = ctx.createImageData(S, S);
      const data = img.data;

      for (let idx = 0; idx < S * S; idx++) {
        const v = heightField[idx];
        const a = v > threshold ? Math.min(255, Math.floor(((v - threshold) / (1 - threshold)) * 440 + 95)) : 0;
        const p = idx * 4;
        data[p] = a;
        data[p + 1] = a;
        data[p + 2] = a;
        data[p + 3] = 255;
      }
      ctx.putImageData(img, 0, 0);

      const tex = new THREE.CanvasTexture(c);
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(repeatX, repeatY);
      maps.push(tex);
    }
    return maps;
  }

  // Generic directional fur color + bump textures (creamy white, brown tabby, dark charcoal tail)
  function createFurTextures(kind) {
    const W = 512, H = 512;
    const rand = mulberry32(kind === 'white' ? 101 : kind === 'charcoal' ? 303 : 202);
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const ctx = c.getContext('2d');

    const b = document.createElement('canvas');
    b.width = W; b.height = H;
    const bctx = b.getContext('2d');

    if (kind === 'white') {
      const grad = ctx.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, '#f4efe6');
      grad.addColorStop(0.5, '#f9f6f0');
      grad.addColorStop(1, '#eae3d6');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);
    } else if (kind === 'charcoal') {
      const grad = ctx.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, '#2a2320');
      grad.addColorStop(0.45, '#3b322d');
      grad.addColorStop(0.85, '#2d2622');
      grad.addColorStop(1, '#201b18');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);
    } else {
      const grad = ctx.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, '#4f3a28');
      grad.addColorStop(0.45, '#6e523a');
      grad.addColorStop(0.8, '#8a6848');
      grad.addColorStop(1, '#443222');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);
    }

    bctx.fillStyle = '#808080';
    bctx.fillRect(0, 0, W, H);

    const palettes = {
      white: ['#ffffff', '#fbf9f4', '#efe9dd', '#dfd6c7', '#d5cab8', '#f6f2ea'],
      charcoal: ['#1d1816', '#2b2421', '#3e342f', '#52453d', '#68594e', '#241e1b'],
      tabby: ['#2c2017', '#4b3726', '#6d5139', '#946e4c', '#b58c61', '#3b2b1e', '#dfd5c6']
    };
    const pal = palettes[kind] || palettes.white;
    const isMob = !!(window.AppMobile && window.AppMobile.isMobile);
    const hairCount = isMob ? 6500 : 11000;

    for (let i = 0; i < hairCount; i++) {
      const x = rand() * W;
      const y = rand() * H;
      const len = 14 + rand() * 26;
      const ang = Math.PI * 0.5 + (rand() - 0.5) * 0.24;
      ctx.strokeStyle = pal[i % pal.length];
      ctx.globalAlpha = kind === 'white' ? (0.34 + rand() * 0.36) : (0.32 + rand() * 0.44);
      ctx.lineWidth = 0.75 + rand() * 1.4;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
      ctx.stroke();

      const bv = Math.floor(75 + rand() * 155);
      bctx.strokeStyle = `rgb(${bv},${bv},${bv})`;
      bctx.globalAlpha = 0.46;
      bctx.lineWidth = 1.1;
      bctx.beginPath();
      bctx.moveTo(x, y);
      bctx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
      bctx.stroke();
    }
    ctx.globalAlpha = 1;
    bctx.globalAlpha = 1;

    const map = new THREE.CanvasTexture(c);
    map.encoding = THREE.sRGBEncoding;
    map.wrapS = THREE.RepeatWrapping;
    map.wrapT = THREE.RepeatWrapping;
    const bumpMap = new THREE.CanvasTexture(b);
    bumpMap.wrapS = THREE.RepeatWrapping;
    bumpMap.wrapT = THREE.RepeatWrapping;
    return { map, bumpMap };
  }

  // EXACT TURNAROUND BODY COAT (1024x512 equirectangular: u=0.25 -> x=256 is +Z FRONT CHEST, u=0.75 -> x=768 is -Z BACK!)
  // Mockup truth: Main body, chest mane, shoulders, flanks, belly = PURE CREAMY FLUFFY WHITE
  // + warm subtle brown nape collar fade at top back + ONE distinct dark brown/charcoal lower-back saddle patch above tail!
  function createCatBodyTexture() {
    const W = 1024, H = 512;
    const rand = mulberry32(404);
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const ctx = c.getContext('2d');

    // Creamy warm white base coat with gentle sculpted ambient-occlusion shading
    const baseGrad = ctx.createLinearGradient(0, 0, 0, H);
    baseGrad.addColorStop(0.0, '#f3eee4');
    baseGrad.addColorStop(0.35, '#faf7f1');
    baseGrad.addColorStop(0.75, '#f2ece1');
    baseGrad.addColorStop(1.0, '#ddd5c7');
    ctx.fillStyle = baseGrad;
    ctx.fillRect(0, 0, W, H);

    // Soft warm-taupe layered lock shadows on the front chest mane (x=140..372) so the white ruff pops in 3D!
    for (let k = 0; k < 34; k++) {
      const lx = 138 + (k / 33) * 236;
      const ly = 68 + (k % 4) * 52;
      const g = ctx.createRadialGradient(lx, ly, 4, lx, ly + 44, 48);
      g.addColorStop(0, 'rgba(164, 146, 124, 0.32)');
      g.addColorStop(1, 'rgba(164, 146, 124, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(lx - 52, ly - 20, 104, 114);
    }

    // Small warm brown-tabby nape collar fade at very top back of neck (x=768, y=0..78)
    const napeGrad = ctx.createRadialGradient(768, 10, 14, 768, 22, 110);
    napeGrad.addColorStop(0.0, 'rgba(72, 53, 38, 0.92)');
    napeGrad.addColorStop(0.55, 'rgba(128, 96, 65, 0.65)');
    napeGrad.addColorStop(1.0, 'rgba(245, 240, 232, 0)');
    ctx.fillStyle = napeGrad;
    ctx.fillRect(620, 0, 296, 135);

    // DISTINCT DARK BROWN / CHARCOAL LOWER-BACK SADDLE PATCH (centered at x=768, y=225..410 — exact TOP/SIDE/BACK match!)
    function inSaddle(x, y) {
      const dx = (x - 768) / 118;
      const dy = (y - 310) / 108;
      const wave = 0.08 * Math.sin(x * 0.045) + 0.06 * Math.cos(y * 0.05);
      return (dx * dx + dy * dy) < (1.0 + wave);
    }

    // Soft feathered dark saddle base
    const saddleGrad = ctx.createRadialGradient(768, 305, 18, 768, 310, 130);
    saddleGrad.addColorStop(0.0, '#2e2520');
    saddleGrad.addColorStop(0.55, '#42352c');
    saddleGrad.addColorStop(0.82, '#69523d');
    saddleGrad.addColorStop(1.0, 'rgba(245, 240, 232, 0)');
    ctx.fillStyle = saddleGrad;
    ctx.beginPath();
    ctx.ellipse(768, 310, 134, 114, 0, 0, Math.PI * 2);
    ctx.fill();

    // Rich directional long-hair fur strokes across the ENTIRE body (18,000 silky combed strokes!)
    for (let i = 0; i < 18000; i++) {
      const x = rand() * W;
      const y = rand() * H;
      const len = 14 + rand() * 28;
      // Combed downward, parting softly outward around the lush front chest mane!
      const frontPull = Math.abs(x - 256) < 160 ? (x - 256) * 0.0014 : 0;
      const ang = Math.PI * 0.5 + frontPull + (rand() - 0.5) * 0.22;

      const jitterX = x + (rand() - 0.5) * 26;
      const jitterY = y + (rand() - 0.5) * 24;
      const isSaddle = inSaddle(jitterX, jitterY);
      const isNape = y < 65 + (rand() - 0.5) * 26 && Math.abs(x - 768) < 85 + (rand() - 0.5) * 28;

      if (isSaddle) {
        const sPal = ['#231c18', '#332923', '#493a30', '#5f4b3c', '#7a614a', '#1b1613'];
        ctx.strokeStyle = sPal[i % sPal.length];
        ctx.globalAlpha = 0.55;
      } else if (isNape) {
        const nPal = ['#4a3626', '#6b4f37', '#94704d', '#b89268', '#38291d'];
        ctx.strokeStyle = nPal[i % nPal.length];
        ctx.globalAlpha = 0.48;
      } else {
        const wPal = ['#ffffff', '#fdfbf7', '#f5f0e6', '#e9e1d2', '#ddd3c2', '#fbf8f2'];
        ctx.strokeStyle = wPal[i % wPal.length];
        ctx.globalAlpha = 0.54;
      }
      ctx.lineWidth = 0.85 + rand() * 1.5;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  // EXACT TURNAROUND HEAD COAT (1024x512 equirectangular: u=0.25 -> x=256 is +Z FRONT FACE!)
  // Matches HERO PORTRAIT, FACE (FRONT), FACE (SIDE) & TOP VIEW:
  // - Rich dark-brown mackerel tabby crown, ears, back of head & tight eye frames
  // - Warm golden-caramel tan cheeks blending softly into creamy white lower cheeks
  // - Graceful narrow white forehead blaze between eyes widening cleanly over white muzzle pads & chin
  // - Subtle tabby eyeliner cheek stripes sweeping back from outer eye corners
  function createCatHeadTexture() {
    const W = 1024, H = 512;
    const rand = mulberry32(505);
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const ctx = c.getContext('2d');

    // Deep rich brown tabby crown & back of head
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0.0, '#2e2219');
    grad.addColorStop(0.28, '#4e3a29');
    grad.addColorStop(0.56, '#75563b');
    grad.addColorStop(0.76, '#a57d54');
    grad.addColorStop(0.90, '#efe8dc');
    grad.addColorStop(1.0, '#f8f5ee');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Rich dark chocolate-charcoal crown cap (matching TOP VIEW & BACK!)
    const crownGrad = ctx.createRadialGradient(256, 70, 20, 256, 85, 220);
    crownGrad.addColorStop(0.0, 'rgba(34, 24, 18, 0.82)');
    crownGrad.addColorStop(0.65, 'rgba(64, 46, 32, 0.55)');
    crownGrad.addColorStop(1.0, 'rgba(64, 46, 32, 0)');
    ctx.fillStyle = crownGrad;
    ctx.fillRect(0, 0, W, 260);

    // Warm golden-caramel / tan cheek blending patches (exact Color Note #3: Warm Tan / Brown!)
    [[142, 268], [370, 268]].forEach(([gx, gy]) => {
      const rg = ctx.createRadialGradient(gx, gy, 10, gx, gy, 95);
      rg.addColorStop(0.0, 'rgba(182, 134, 82, 0.92)');
      rg.addColorStop(0.55, 'rgba(162, 118, 72, 0.65)');
      rg.addColorStop(1.0, 'rgba(162, 118, 72, 0)');
      ctx.fillStyle = rg;
      ctx.fillRect(0, 140, W, 260);
    });

    // Dark mackerel tabby forehead stripes ("M" pattern flanking the white blaze)
    ctx.strokeStyle = 'rgba(28, 20, 14, 0.62)';
    ctx.lineCap = 'round';
    [-1, 1].forEach((side) => {
      for (let s = 1; s <= 4; s++) {
        ctx.lineWidth = s === 1 ? 7 : 5.5;
        ctx.beginPath();
        ctx.moveTo(256 + side * (22 + s * 22), 78);
        ctx.quadraticCurveTo(256 + side * (36 + s * 28), 145, 256 + side * (58 + s * 32), 212);
        ctx.stroke();
      }
      // Signature tabby double cheek eyeliner stripes sweeping back from outer eye corner (FACE SIDE!)
      ctx.lineWidth = 6.5;
      ctx.beginPath();
      ctx.moveTo(256 + side * 78, 238);
      ctx.quadraticCurveTo(256 + side * 124, 252, 256 + side * 174, 246);
      ctx.stroke();

      ctx.lineWidth = 5.0;
      ctx.beginPath();
      ctx.moveTo(256 + side * 74, 256);
      ctx.quadraticCurveTo(256 + side * 122, 278, 256 + side * 172, 274);
      ctx.stroke();
    });

    // Creamy white lower jaw / neck band wrapping under the chin & cheeks
    const chinGrad = ctx.createLinearGradient(0, 325, 0, 512);
    chinGrad.addColorStop(0, 'rgba(249, 246, 240, 0)');
    chinGrad.addColorStop(0.28, 'rgba(249, 246, 240, 0.96)');
    chinGrad.addColorStop(1, '#faf7f1');
    ctx.fillStyle = chinGrad;
    ctx.fillRect(0, 325, W, 187);

    // EXACT WHITE INVERTED-V FOREHEAD BLAZE & MUZZLE MASK (matching FACE FRONT & HERO PORTRAIT!)
    // Narrow between the eyes (x=226..286) so brown tabby frames BOTH eyes closely,
    // then sweeps gracefully under the eyes across the plush white whisker pads!
    function getWhiteHalfWidth(y) {
      if (y < 126) return 0;
      if (y < 185) return 6 + ((y - 126) / 59) * 20;   // Graceful narrow forehead tip
      if (y < 236) return 26 + ((y - 185) / 51) * 14;  // Stays tight between the eyes!
      if (y < 292) return 40 + ((y - 236) / 56) * 68;  // Sweeps gracefully under eyes into cheeks
      return 108 + ((y - 292) / 220) * 52;             // Blends wide into fluffy white lower cheeks & chin
    }

    ctx.fillStyle = '#faf7f1';
    ctx.beginPath();
    ctx.moveTo(256, 126);
    for (let y = 130; y <= 512; y += 8) ctx.lineTo(256 + getWhiteHalfWidth(y), y);
    for (let y = 512; y >= 130; y -= 8) ctx.lineTo(256 - getWhiteHalfWidth(y), y);
    ctx.closePath();
    ctx.fill();

    // Soft subtle recessed eye socket shading right around eye positions (x=194 & x=318, y=232)
    [[194, 232], [318, 232]].forEach(([ex, ey]) => {
      const eg = ctx.createRadialGradient(ex, ey, 6, ex, ey, 34);
      eg.addColorStop(0, 'rgba(24, 18, 13, 0.58)');
      eg.addColorStop(0.6, 'rgba(42, 30, 21, 0.28)');
      eg.addColorStop(1, 'rgba(42, 30, 21, 0)');
      ctx.fillStyle = eg;
      ctx.fillRect(ex - 38, ey - 38, 76, 76);
    });

    // Subtle delicate feline philtrum & soft closed ":3" upper lip cleft right below nose (x=256, y=312..334)
    ctx.strokeStyle = 'rgba(92, 62, 54, 0.58)';
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(256, 302);
    ctx.lineTo(256, 322);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(256, 322);
    ctx.quadraticCurveTo(244, 330, 232, 323);
    ctx.moveTo(256, 322);
    ctx.quadraticCurveTo(268, 330, 280, 323);
    ctx.stroke();

    // Tiny subtle whisker-follicle dimple dots on the white muzzle pads (NOSE & MUZZLE detail!)
    ctx.fillStyle = 'rgba(176, 162, 148, 0.34)';
    [-1, 1].forEach((side) => {
      for (let r = 0; r < 3; r++) {
        for (let col = 0; col < 4; col++) {
          ctx.beginPath();
          ctx.arc(256 + side * (22 + col * 8), 296 + r * 8 + col * 1.2, 1.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    });

    // 16,000 fine radial-combed directional fur strokes blending every tabby/tan/white boundary organically!
    for (let i = 0; i < 16000; i++) {
      const x = rand() * W;
      const y = rand() * H;
      // Skip painting over the subtle philtrum/mouth line
      if (Math.abs(x - 256) < 28 && y > 296 && y < 336) continue;

      const distC = Math.abs(x - 256);
      const wHalf = getWhiteHalfWidth(y);
      const fuzz = (rand() - 0.5) * 20;
      const isWhite = (y >= 126 && distC < wHalf + fuzz) || (y > 390 + fuzz);
      const isWarmTan = !isWhite && distC > wHalf * 0.85 && distC < wHalf + 78 && y > 210 && y < 385;

      // Hair flows radially outward from the nose bridge (256, 275) just like real feline facial fur!
      const dx = x - 256;
      const dy = y - 275;
      const ang = Math.atan2(dy, dx * 1.15) + (rand() - 0.5) * 0.28;
      const len = 7 + rand() * 14;

      if (isWhite) {
        const wPal = ['#ffffff', '#fbf9f4', '#f1ebe0', '#e3dacb'];
        ctx.strokeStyle = wPal[i % wPal.length];
        ctx.globalAlpha = 0.58;
      } else if (isWarmTan) {
        const tanPal = ['#9a7248', '#b58a5c', '#c8a072', '#7d5a39', '#e5d8c5'];
        ctx.strokeStyle = tanPal[i % tanPal.length];
        ctx.globalAlpha = 0.50;
      } else {
        const tPal = ['#261b13', '#443222', '#644a34', '#856445', '#a67f58', '#33251a'];
        ctx.strokeStyle = tPal[i % tPal.length];
        ctx.globalAlpha = 0.50;
      }
      ctx.lineWidth = 0.8 + rand() * 1.15;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  // Feathery soft fur-tuft alpha card texture (used for inner ear furnishings & layered chest mane locks!)
  function createFurWispTexture(baseHex, midHex, tipHex, seed) {
    const W = 128, H = 256;
    const rand = mulberry32(seed || 707);
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, W, H);

    for (let i = 0; i < 85; i++) {
      const startX = W * 0.5 + (rand() - 0.5) * 46;
      const startY = 8 + rand() * 38;
      const spread = (startX - W * 0.5) * 0.72 + (rand() - 0.5) * 24;
      const endX = startX + spread;
      const endY = H - 8 - rand() * 64;
      const ctrlX = (startX + endX) * 0.5 + (rand() - 0.5) * 16;
      const ctrlY = (startY + endY) * 0.5;

      const grad = ctx.createLinearGradient(startX, startY, endX, endY);
      grad.addColorStop(0.0, 'rgba(255,255,255,0)');
      grad.addColorStop(0.18, baseHex);
      grad.addColorStop(0.58, midHex);
      grad.addColorStop(0.84, tipHex);
      grad.addColorStop(1.0, 'rgba(255,255,255,0)');

      ctx.strokeStyle = grad;
      ctx.globalAlpha = 0.42 + rand() * 0.45;
      ctx.lineWidth = 1.5 + rand() * 2.4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.quadraticCurveTo(ctrlX, ctrlY, endX, endY);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  // PHOTOREALISTIC OLIVE / YELLOW-GREEN IRIS (exact EYE DETAIL from mockup!)
  function createCatEyeTexture() {
    const S = 512;
    const rand = mulberry32(909);
    const c = document.createElement('canvas');
    c.width = S; c.height = S;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#14170f';
    ctx.fillRect(0, 0, S, S);

    const cx = S / 2, cy = S / 2, r = S * 0.46;

    // Rich layered olive / yellow-green feline iris gradient (matching EYE DETAIL!)
    const grad = ctx.createRadialGradient(cx, cy, r * 0.14, cx, cy, r);
    grad.addColorStop(0.0, '#c2ad48');  // Warm amber-gold inner pupillary halo
    grad.addColorStop(0.28, '#b5bf5c'); // Warm yellow-green mid-iris
    grad.addColorStop(0.62, '#869840'); // Rich olive-green body
    grad.addColorStop(0.84, '#4c5c24'); // Deep mossy outer ring
    grad.addColorStop(0.95, '#1e2510'); // Dark limbal border
    grad.addColorStop(1.0, '#0c0f07');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();

    // Organic fine radial iris fibers & subtle stromal speckles (just like the macro EYE DETAIL!)
    for (let i = 0; i < 240; i++) {
      const a = (i / 240) * Math.PI * 2 + (rand() - 0.5) * 0.02;
      const r0 = r * (0.18 + rand() * 0.12);
      const r1 = r * (0.78 + rand() * 0.16);
      ctx.strokeStyle = i % 3 === 0
        ? 'rgba(224, 234, 144, 0.28)'
        : i % 3 === 1
          ? 'rgba(52, 66, 22, 0.36)'
          : 'rgba(176, 156, 68, 0.24)';
      ctx.lineWidth = 1.2 + rand() * 1.8;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
      ctx.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
      ctx.stroke();
    }

    // Subtle upper eyelid cast shadow across the top 28% of the iris for soulful serene gaze!
    const topShadow = ctx.createLinearGradient(0, cy - r, 0, cy - r * 0.08);
    topShadow.addColorStop(0, 'rgba(10, 12, 8, 0.72)');
    topShadow.addColorStop(1, 'rgba(10, 12, 8, 0)');
    ctx.fillStyle = topShadow;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();

    // Deep glossy feline almond-oval pupil (fuller & gentler like HERO PORTRAIT & EYE DETAIL!)
    ctx.fillStyle = '#050605';
    ctx.beginPath();
    ctx.ellipse(cx, cy, r * 0.30, r * 0.56, 0, 0, Math.PI * 2);
    ctx.fill();

    // Crisp bright window catchlight + subtle soft secondary reflection
    ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
    ctx.beginPath();
    ctx.ellipse(cx - r * 0.22, cy - r * 0.24, r * 0.13, r * 0.10, -0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(230, 244, 255, 0.45)';
    ctx.beginPath();
    ctx.arc(cx + r * 0.20, cy + r * 0.20, r * 0.052, 0, Math.PI * 2);
    ctx.fill();

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  // Delicate pink nose texture with subtle realistic nostril curves & velvety leather grain (NOSE & MUZZLE!)
  function createNoseTexture() {
    const S = 128;
    const c = document.createElement('canvas');
    c.width = S; c.height = S;
    const ctx = c.getContext('2d');

    const grad = ctx.createRadialGradient(64, 52, 8, 64, 64, 68);
    grad.addColorStop(0, '#f7aeb4');
    grad.addColorStop(0.6, '#e88b94');
    grad.addColorStop(1, '#c96b75');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, S, S);

    // Subtle dark-rose feline comma nostrils
    ctx.fillStyle = '#78343d';
    ctx.beginPath();
    ctx.ellipse(38, 68, 12, 7, 0.45, 0, Math.PI * 2);
    ctx.ellipse(90, 68, 12, 7, -0.45, 0, Math.PI * 2);
    ctx.fill();

    // Vertical center cleft shadow
    ctx.strokeStyle = 'rgba(130, 56, 66, 0.55)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(64, 72);
    ctx.lineTo(64, 124);
    ctx.stroke();

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  // =========================================================================
  // 3. VOLUMETRIC GROOMED FUR-SHELL BUILDER (Vertex-weighted normal extrusion + gravity droop!)
  // =========================================================================
  function createGroomedShellGeometry(baseGeo, shellFrac, maxLength, droopAmount, weightFn) {
    const geo = baseGeo.clone();
    const pos = geo.attributes.position;
    const norm = geo.attributes.normal;
    const v = new THREE.Vector3();
    const n = new THREE.Vector3();

    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      n.fromBufferAttribute(norm, i).normalize();
      const w = weightFn ? weightFn(v, n) : 1.0;
      const dist = maxLength * shellFrac * w;
      // Natural long-hair gravity drape (curves downward progressively toward the tips!)
      const droop = droopAmount * Math.pow(shellFrac, 1.55) * w;
      v.x += n.x * dist;
      v.y += n.y * dist - droop;
      v.z += n.z * dist;
      pos.setXYZ(i, v.x, v.y, v.z);
    }
    geo.computeVertexNormals();
    return geo;
  }

  function addFurShells(parent, baseGeo, baseColorMap, bumpMap, shellAlphaMaps, opts) {
    const shellCount = shellAlphaMaps.length;
    const maxLen = opts.maxLength || 0.016;
    const droop = opts.droop || 0.008;
    const rootTint = opts.rootTint !== undefined ? opts.rootTint : 0.84;
    const tipTint = opts.tipTint !== undefined ? opts.tipTint : 1.04;
    const baseColor = new THREE.Color(opts.color || 0xffffff);

    for (let k = 0; k < shellCount; k++) {
      const frac = (k + 1) / shellCount;
      const shellGeo = createGroomedShellGeometry(baseGeo, frac, maxLen, droop, opts.weightFn);
      // Root-to-tip ambient occlusion: darker cozy undercoat inside, luminous fluffy tips outside!
      const shade = THREE.MathUtils.lerp(rootTint, tipTint, Math.pow(frac, 0.85));
      const c = baseColor.clone().multiplyScalar(shade);

      const mat = new THREE.MeshStandardMaterial({
        map: baseColorMap || null,
        color: c,
        alphaMap: shellAlphaMaps[k],
        alphaTest: 0.42,
        bumpMap: bumpMap || null,
        bumpScale: 0.004,
        roughness: 0.92 - frac * 0.08,
        metalness: 0.0,
        side: THREE.DoubleSide
      });

      const mesh = new THREE.Mesh(shellGeo, mat);
      if (opts.position) mesh.position.copy(opts.position);
      if (opts.rotation) mesh.rotation.copy(opts.rotation);
      if (opts.scale) mesh.scale.copy(opts.scale);
      mesh.receiveShadow = true;
      mesh.castShadow = (k === 1); // Only one mid-shell casts shadow for crisp performance!
      parent.add(mesh);
    }
  }

  // =========================================================================
  // 4. SCULPTED ANATOMICAL FELINE GEOMETRIES (Matched to Turnaround Proportions!)
  // =========================================================================
  function createSculptedCatHeadGeo() {
    // High-res sphere smoothly deformed into authentic Ragdoll/fluffy feline head (FRONT & SIDE profile!)
    const geo = new THREE.SphereGeometry(0.068, 44, 34);
    const pos = geo.attributes.position;
    const v = new THREE.Vector3();

    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      const r = v.length() || 1e-6;
      const nx = v.x / r, ny = v.y / r, nz = v.z / r;

      let sx = 1.08;
      let sy = 0.94;
      let sz = 1.04;

      // Plush fluffy lower cheekbones framing the face (matching HERO PORTRAIT & FACE FRONT!)
      if (ny < 0.06 && ny > -0.58 && nz > -0.25) {
        const cheekBell = Math.exp(-Math.pow((ny + 0.24) / 0.30, 2)) * Math.max(0, nz + 0.25);
        sx += 0.19 * cheekBell;
      }

      // Gently tapered petite chin
      if (ny < -0.34) {
        const jawT = Math.min(1, (-ny - 0.34) / 0.66);
        sx *= (1 - 0.30 * jawT);
      }

      // Graceful gentle nose-bridge stop & forehead slope (matching FACE SIDE!)
      if (ny > 0.16 && nz > 0.25) {
        sz -= 0.075 * Math.sin(Math.min(1, (ny - 0.16) * 1.45) * Math.PI) * nz;
      }

      // Distinct sculpted feline muzzle + plump twin ":3" whisker pads (+Z, slightly below center)
      if (nz > 0.34 && ny < 0.20 && ny > -0.70) {
        const mMask =
          Math.pow(Math.max(0, (nz - 0.34) / 0.66), 1.38) *
          Math.exp(-Math.pow((ny + 0.22) / 0.32, 2)) *
          Math.exp(-Math.pow(nx / 0.48, 2));
        sz += 0.36 * mMask;

        // Plump soft whisker cushions on left & right of the nose philtrum
        const padL = Math.exp(-Math.pow((nx + 0.19) / 0.17, 2));
        const padR = Math.exp(-Math.pow((nx - 0.19) / 0.17, 2));
        const padY = Math.exp(-Math.pow((ny + 0.30) / 0.17, 2));
        sz += 0.11 * (padL + padR) * padY * Math.max(0, nz - 0.45);
      }

      // Naturally recessed eye sockets so the almond glass eyes sit organically inside the skull
      if (nz > 0.42 && ny > -0.06 && ny < 0.40) {
        const eyeL = Math.exp(-Math.pow((nx + 0.36) / 0.19, 2) - Math.pow((ny - 0.12) / 0.16, 2));
        const eyeR = Math.exp(-Math.pow((nx - 0.36) / 0.19, 2) - Math.pow((ny - 0.12) / 0.16, 2));
        sz -= 0.12 * (eyeL + eyeR);
      }

      v.set(v.x * sx, v.y * sy, v.z * sz);
      pos.setXYZ(i, v.x, v.y, v.z);
    }

    geo.computeVertexNormals();
    return geo;
  }

  function createSculptedCatBodyGeo() {
    // Turnaround seated silhouette: Body ≈ 1.6 H, broad fluffy white chest ruff, cozy white seated haunches!
    const geo = new THREE.SphereGeometry(0.106, 40, 32);
    const pos = geo.attributes.position;
    const v = new THREE.Vector3();

    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      const r = v.length() || 1e-6;
      const nx = v.x / r, ny = v.y / r, nz = v.z / r;

      // Seated pear silhouette matching SIDE (LEFT) & FRONT turnaround!
      let x = v.x * (0.84 - ny * 0.14);
      let y = v.y * 1.42;
      let z = v.z * (1.02 - ny * 0.14);

      // Natural seated S-curve posture: upper chest proud forward (+Z), cozy haunches settled back (-Z)
      z += ny * 0.038;
      if (ny < 0) {
        const bot = Math.abs(ny);
        z -= bot * 0.028;
        x *= 1 + bot * 0.14;
        if (y < -0.136) y = -0.136 + (y + 0.136) * 0.18;
      }

      // MAJESTIC LION-LIKE WHITE CHEST MANE / RUFF (matching HERO PORTRAIT, FRONT & CHEST/MANE!)
      if (nz > 0.15 && ny > -0.58 && ny < 0.85) {
        const chestEnv =
          Math.pow(Math.max(0, (nz - 0.15) / 0.85), 1.15) *
          Math.exp(-Math.pow((ny - 0.24) / 0.56, 2));
        // Sculpted soft cascading fur-lock flutes
        const furLocks = 0.86 + 0.14 * Math.cos(nx * 14.0 + Math.abs(nx) * 4.0);
        z += 0.044 * chestEnv * furLocks;
        x *= 1 + 0.14 * chestEnv;
      }

      pos.setXYZ(i, x, y, z);
    }

    geo.computeVertexNormals();
    return geo;
  }

  function createCurvedCatEarGeo() {
    // Authentic upright cupped feline pinna (matching EAR DETAIL & FRONT turnaround!)
    const geo = new THREE.ConeGeometry(0.027, 0.072, 24, 12, false);
    const pos = geo.attributes.position;
    const v = new THREE.Vector3();

    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      const hNorm = THREE.MathUtils.clamp((v.y + 0.036) / 0.072, 0, 1);
      let z = v.z * 0.44;
      // Graceful tulip curve (slightly fuller mid-lower edge, softly rounded feline tip)
      let x = v.x * (1.08 + 0.14 * Math.sin(hNorm * Math.PI) - hNorm * 0.16);
      if (v.z > 0) {
        const centerMask = Math.max(0, 1 - Math.abs(v.x) / 0.024);
        z -= 0.0095 * centerMask * Math.sin(hNorm * Math.PI);
      }
      z -= Math.pow(hNorm, 2.1) * 0.0065;
      let y = v.y;
      if (hNorm > 0.86) {
        y -= Math.pow((hNorm - 0.86) / 0.14, 2) * 0.0045;
      }
      pos.setXYZ(i, x, y, z);
    }
    geo.computeVertexNormals();
    return geo;
  }

  // Sculpted plush white front paw with 3 distinct fluffy toe knuckles (matching PAW DETAIL!)
  function createSculptedPawGroup(whiteFurMat, whiteFur, legShellAlphas) {
    const pg = new THREE.Group();
    const palm = new THREE.Mesh(new THREE.SphereGeometry(0.021, 16, 12), whiteFurMat);
    palm.scale.set(1.02, 0.56, 1.18);
    palm.position.set(0, 0.011, 0.004);
    palm.castShadow = true;
    pg.add(palm);

    // 3 cute plush rounded white toes in front
    [-0.011, 0, 0.011].forEach((tx, idx) => {
      const toe = new THREE.Mesh(new THREE.SphereGeometry(0.0092, 12, 10), whiteFurMat);
      toe.scale.set(0.92, 0.72, 1.25);
      toe.position.set(tx, 0.009, 0.020 + (idx === 1 ? 0.003 : 0));
      toe.castShadow = true;
      pg.add(toe);
    });

    // Subtle soft fur shell over palm for velvety fluffy feet!
    addFurShells(pg, palm.geometry, whiteFur.map, whiteFur.bumpMap, legShellAlphas.slice(0, 3), {
      maxLength: 0.006,
      droop: 0.002,
      rootTint: 0.90,
      tipTint: 1.03,
      position: palm.position,
      scale: palm.scale
    });
    return pg;
  }

  // =========================================================================
  // 5. PHOTOREALISTIC 3D CAT MODEL ASSEMBLY
  // =========================================================================
  function createCatMesh() {
    const root = new THREE.Group();
    root.name = 'RealisticCat';
    root.userData = {
      interactable: true,
      isCat: true,
      label: 'Le chat de Caro 🐾',
      detail: 'Clique ou approche-toi pour écouter ce qu’il te dit'
    };

    const whiteFur = createFurTextures('white');
    const tabbyFur = createFurTextures('tabby');
    const charcoalFur = createFurTextures('charcoal');
    const bodyMap = createCatBodyTexture();
    const headMap = createCatHeadTexture();
    const eyeMap = createCatEyeTexture();
    const noseMap = createNoseTexture();

    // Progressive high-density silky volumetric shell alpha maps (mobile-tuned for crisp 60fps!)
    const isMob = !!(window.AppMobile && window.AppMobile.isMobile);
    const bodyShellAlphas = createFurShellAlphaMaps(isMob ? 6 : 8, 7, 7, 1111);
    const headShellAlphas = createFurShellAlphaMaps(isMob ? 5 : 6, 5, 4, 2222);
    const tailShellAlphas = createFurShellAlphaMaps(isMob ? 6 : 8, 6, 9, 3333);
    const legShellAlphas = createFurShellAlphaMaps(isMob ? 4 : 5, 4, 4, 4444);

    // Feathery wisp cards for lush chest mane locks & delicate inner ear furnishings
    const whiteWispTex = createFurWispTexture('#d8cbb8', '#f5f0e6', '#ffffff', 555);
    const earWispTex = createFurWispTexture('#dfd4c4', '#f8f4ec', '#ffffff', 666);

    // Warm shaded dusty-pink inner ear gradient texture (matching EAR DETAIL!)
    const ieC = document.createElement('canvas');
    ieC.width = 128; ieC.height = 128;
    const ieCtx = ieC.getContext('2d');
    const ieG = ieCtx.createLinearGradient(0, 0, 0, 128);
    ieG.addColorStop(0.0, '#c99b8e');
    ieG.addColorStop(0.45, '#dfa7a0');
    ieG.addColorStop(0.85, '#b67d76');
    ieG.addColorStop(1.0, '#784e48');
    ieCtx.fillStyle = ieG;
    ieCtx.fillRect(0, 0, 128, 128);
    const innerEarTex = new THREE.CanvasTexture(ieC);
    innerEarTex.encoding = THREE.sRGBEncoding;

    const whiteFurMat = new THREE.MeshStandardMaterial({
      map: whiteFur.map,
      bumpMap: whiteFur.bumpMap,
      bumpScale: 0.008,
      color: 0xf4efe6,
      roughness: 0.92,
      metalness: 0.0
    });
    const tabbyFurMat = new THREE.MeshStandardMaterial({
      map: tabbyFur.map,
      bumpMap: tabbyFur.bumpMap,
      bumpScale: 0.010,
      roughness: 0.90,
      metalness: 0.0
    });
    const charcoalFurMat = new THREE.MeshStandardMaterial({
      map: charcoalFur.map,
      bumpMap: charcoalFur.bumpMap,
      bumpScale: 0.012,
      color: 0x2c2521, // Darker inner core for rich bushy tail AO
      roughness: 0.94,
      metalness: 0.0
    });
    const bodyCoreMat = new THREE.MeshStandardMaterial({
      map: bodyMap,
      bumpMap: whiteFur.bumpMap,
      bumpScale: 0.008,
      color: 0xe6dfd3, // Slightly warm shaded undercoat under the white fur shells!
      roughness: 0.94,
      metalness: 0.0
    });
    const headCoreMat = new THREE.MeshStandardMaterial({
      map: headMap,
      bumpMap: tabbyFur.bumpMap,
      bumpScale: 0.008,
      color: 0xebe4d9,
      roughness: 0.92,
      metalness: 0.0
    });
    const earOuterMat = new THREE.MeshStandardMaterial({
      color: 0x6f533a,
      map: tabbyFur.map,
      bumpMap: tabbyFur.bumpMap,
      bumpScale: 0.007,
      roughness: 0.88
    });
    const earInnerMat = new THREE.MeshStandardMaterial({
      map: innerEarTex,
      roughness: 0.86
    });
    const whiteWispMat = new THREE.MeshStandardMaterial({
      map: whiteWispTex,
      transparent: true,
      alphaTest: 0.14,
      roughness: 0.88,
      side: THREE.DoubleSide
    });
    const earWispMat = new THREE.MeshStandardMaterial({
      map: earWispTex,
      transparent: true,
      alphaTest: 0.12,
      roughness: 0.86,
      side: THREE.DoubleSide
    });
    const noseMat = new THREE.MeshPhysicalMaterial({
      map: noseMap,
      color: 0xffffff,
      roughness: 0.36,
      metalness: 0.0,
      clearcoat: 0.35,
      clearcoatRoughness: 0.32
    });
    const mouthPinkMat = new THREE.MeshStandardMaterial({
      color: 0xc96070,
      roughness: 0.48
    });
    const eyelinerMat = new THREE.MeshStandardMaterial({
      color: 0x16110d,
      roughness: 0.42
    });
    const eyeIrisMat = new THREE.MeshStandardMaterial({
      map: eyeMap,
      roughness: 0.18,
      metalness: 0.02
    });
    const corneaGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.22,
      roughness: 0.02,
      metalness: 0.0,
      clearcoat: 1.0,
      clearcoatRoughness: 0.02,
      depthWrite: false
    });
    const whiskerMat = new THREE.MeshStandardMaterial({
      color: 0xfdfbf8,
      roughness: 0.28,
      transparent: true,
      opacity: 0.92
    });

    // --- BODY GROUP ---
    const bodyGroup = new THREE.Group();
    root.add(bodyGroup);

    // Sculpted seated body + 6 VOLUMETRIC GROOMED LONG-HAIR FUR SHELLS!
    const bodyGeo = createSculptedCatBodyGeo();
    const bodyMesh = new THREE.Mesh(bodyGeo, bodyCoreMat);
    bodyMesh.position.set(0, 0.148, -0.018);
    bodyMesh.castShadow = true;
    bodyMesh.receiveShadow = true;
    bodyGroup.add(bodyMesh);

    addFurShells(bodyGroup, bodyGeo, bodyMap, whiteFur.bumpMap, bodyShellAlphas, {
      maxLength: 0.023,
      droop: 0.015,
      rootTint: 0.80,
      tipTint: 1.03,
      position: bodyMesh.position,
      weightFn: (v, n) => {
        // Extra long majestic chest mane & lush lower flanks; short right under seated contact!
        if (v.y < -0.125) return 0.15;
        const isChestMane = n.z > 0.25 && v.y > -0.05 && v.y < 0.13;
        return isChestMane ? 1.52 : 1.0;
      }
    });

    // Layered sculpted white mane lock wisps cascading down the chest (matching HERO PORTRAIT & CHEST/MANE!)
    const maneWisps = [
      { x: 0.0, y: 0.238, z: 0.098, w: 0.088, h: 0.105, rx: 0.22, ry: 0.0, rz: 0 },
      { x: -0.044, y: 0.232, z: 0.088, w: 0.075, h: 0.102, rx: 0.18, ry: -0.36, rz: 0.15 },
      { x: 0.044, y: 0.232, z: 0.088, w: 0.075, h: 0.102, rx: 0.18, ry: 0.36, rz: -0.15 },
      { x: -0.078, y: 0.214, z: 0.058, w: 0.072, h: 0.098, rx: 0.10, ry: -0.82, rz: 0.20 },
      { x: 0.078, y: 0.214, z: 0.058, w: 0.072, h: 0.098, rx: 0.10, ry: 0.82, rz: -0.20 },
      { x: 0.0, y: 0.180, z: 0.114, w: 0.096, h: 0.108, rx: 0.10, ry: 0.0, rz: 0 },
      { x: -0.048, y: 0.172, z: 0.102, w: 0.078, h: 0.098, rx: 0.08, ry: -0.35, rz: 0.12 },
      { x: 0.048, y: 0.172, z: 0.102, w: 0.078, h: 0.098, rx: 0.08, ry: 0.35, rz: -0.12 },
      { x: -0.025, y: 0.126, z: 0.110, w: 0.072, h: 0.088, rx: 0.05, ry: -0.18, rz: 0.08 },
      { x: 0.025, y: 0.126, z: 0.110, w: 0.072, h: 0.088, rx: 0.05, ry: 0.18, rz: -0.08 }
    ];
    maneWisps.forEach((mw) => {
      const card = new THREE.Mesh(new THREE.PlaneGeometry(mw.w, mw.h), whiteWispMat);
      card.position.set(mw.x, mw.y, mw.z);
      card.rotation.set(mw.rx, mw.ry, mw.rz);
      bodyGroup.add(card);
    });

    // Seamless fluffy white neck ruff collar connecting chest & chin
    const neckGeo = new THREE.CylinderGeometry(0.044, 0.062, 0.066, 22);
    const neck = new THREE.Mesh(neckGeo, whiteFurMat);
    neck.position.set(0, 0.268, 0.022);
    neck.rotation.x = 0.22;
    bodyGroup.add(neck);
    addFurShells(bodyGroup, neckGeo, whiteFur.map, whiteFur.bumpMap, legShellAlphas, {
      maxLength: 0.015,
      droop: 0.008,
      rootTint: 0.88,
      tipTint: 1.03,
      position: neck.position,
      rotation: neck.rotation
    });

    // --- PLUSH CREAMY-WHITE FRONT LEGS, 3-TOE PAWS & WHITE SEATED HAUNCHES (matching FRONT & SIDE!) ---
    const frontLegGeo = new THREE.CylinderGeometry(0.024, 0.020, 0.145, 18);
    const thighGeo = new THREE.SphereGeometry(0.056, 22, 16);

    [-1, 1].forEach((side) => {
      // Straight fluffy white front legs standing neatly close together (exact FRONT turnaround!)
      const leg = new THREE.Mesh(frontLegGeo, whiteFurMat);
      leg.position.set(side * 0.032, 0.076, 0.076);
      leg.rotation.x = -0.05;
      leg.rotation.z = side * 0.03;
      leg.castShadow = true;
      bodyGroup.add(leg);

      addFurShells(bodyGroup, frontLegGeo, whiteFur.map, whiteFur.bumpMap, legShellAlphas, {
        maxLength: 0.011,
        droop: 0.006,
        rootTint: 0.89,
        tipTint: 1.03,
        position: leg.position,
        rotation: leg.rotation
      });

      const paw = createSculptedPawGroup(whiteFurMat, whiteFur, legShellAlphas);
      paw.position.set(side * 0.031, 0.002, 0.088);
      bodyGroup.add(paw);

      // Fluffy WHITE folded hind haunches (NOT brown! Matches FRONT, SIDE, BACK, 3/4 VIEW!)
      const thigh = new THREE.Mesh(thighGeo, whiteFurMat);
      thigh.scale.set(0.68, 0.98, 1.24);
      thigh.position.set(side * 0.078, 0.066, -0.036);
      thigh.castShadow = true;
      bodyGroup.add(thigh);

      addFurShells(bodyGroup, thighGeo, whiteFur.map, whiteFur.bumpMap, legShellAlphas, {
        maxLength: 0.017,
        droop: 0.010,
        rootTint: 0.87,
        tipTint: 1.04,
        position: thigh.position,
        scale: thigh.scale
      });

      const hindPaw = createSculptedPawGroup(whiteFurMat, whiteFur, legShellAlphas);
      hindPaw.scale.set(0.95, 0.88, 1.02);
      hindPaw.position.set(side * 0.072, 0.001, 0.022);
      bodyGroup.add(hindPaw);
    });

    // --- ULTRA-BUSHY DARK CHARCOAL-BROWN BOTTLEBRUSH TAIL (matching SIDE, BACK, 3/4 & TAIL DETAIL!) ---
    const tailPivot = new THREE.Group();
    tailPivot.position.set(0, 0.044, -0.128);
    bodyGroup.add(tailPivot);

    // Sweeps gracefully behind & curls softly around the right haunch so its plush dark plume peeks in front/3-4/side/back!
    const tailPoints = [
      new THREE.Vector3(0, 0.014, 0),
      new THREE.Vector3(0.042, 0.002, -0.056),
      new THREE.Vector3(0.118, -0.004, -0.032),
      new THREE.Vector3(0.152, 0.004, 0.044),
      new THREE.Vector3(0.128, 0.014, 0.112)
    ];
    const tailCurve = new THREE.CatmullRomCurve3(tailPoints);
    const tailCoreGeo = new THREE.TubeGeometry(tailCurve, 28, 0.024, 14, false);
    const tailCore = new THREE.Mesh(tailCoreGeo, charcoalFurMat);
    tailCore.castShadow = true;
    tailPivot.add(tailCore);

    // Rounded dark charcoal tail tip cap
    const tailEndPt = tailPoints[tailPoints.length - 1];
    const tailTipGeo = new THREE.SphereGeometry(0.025, 14, 12);
    const tailTip = new THREE.Mesh(tailTipGeo, charcoalFurMat);
    tailTip.position.copy(tailEndPt);
    tailPivot.add(tailTip);

    // 8 ultra-fluffy fine dark charcoal volumetric fur shells -> authentic soft bottlebrush plume!
    addFurShells(tailPivot, tailCoreGeo, charcoalFur.map, charcoalFur.bumpMap, tailShellAlphas, {
      maxLength: 0.036,
      droop: 0.008,
      rootTint: 0.68,
      tipTint: 1.24,
      color: 0x453b35
    });
    addFurShells(tailPivot, tailTipGeo, charcoalFur.map, charcoalFur.bumpMap, tailShellAlphas, {
      maxLength: 0.034,
      droop: 0.006,
      rootTint: 0.68,
      tipTint: 1.24,
      color: 0x453b35,
      position: tailEndPt
    });

    // --- PHOTOREALISTIC SCULPTED FELINE HEAD GROUP ---
    const headPivot = new THREE.Group();
    headPivot.position.set(0, 0.302, 0.034);
    bodyGroup.add(headPivot);

    const headGeo = createSculptedCatHeadGeo();
    const skull = new THREE.Mesh(headGeo, headCoreMat);
    skull.castShadow = true;
    headPivot.add(skull);

    // 5 Volumetric Groomed Head Fur Shells (masked to 0 around eyes & nose, extra fluffy on cheek ruffs!)
    addFurShells(headPivot, headGeo, headMap, tabbyFur.bumpMap, headShellAlphas, {
      maxLength: 0.015,
      droop: 0.007,
      rootTint: 0.88,
      tipTint: 1.05,
      weightFn: (v, n) => {
        // Mask fur to ZERO around eye sockets, nose tip & lip line so features stay razor-crisp!
        const eyeDistL = Math.hypot(v.x + 0.027, v.y - 0.009);
        const eyeDistR = Math.hypot(v.x - 0.027, v.y - 0.009);
        if (v.z > 0.036 && (eyeDistL < 0.021 || eyeDistR < 0.021)) return 0.0;
        const noseDist = Math.hypot(v.x, v.y + 0.014);
        if (v.z > 0.068 && noseDist < 0.018) return 0.0;
        // Velvety short fur on nose bridge & muzzle pads
        if (v.z > 0.056 && Math.abs(v.x) < 0.036 && v.y < 0.016 && v.y > -0.045) return 0.26;
        // Plush fluffy cheek ruffs on left & right lower cheeks!
        if (Math.abs(v.x) > 0.044 && v.y < 0.01 && v.y > -0.055) return 1.55;
        return 0.88;
      }
    });

    // Subtle animated lower jaw / chin (tucked invisibly inside jawline at rest, opens smoothly when meowing!)
    const jawGroup = new THREE.Group();
    jawGroup.position.set(0, -0.034, 0.044);
    const chin = new THREE.Mesh(new THREE.SphereGeometry(0.012, 14, 12), whiteFurMat);
    chin.scale.set(0.92, 0.46, 0.80);
    chin.position.set(0, -0.003, 0.010);
    jawGroup.add(chin);
    const mouthInner = new THREE.Mesh(new THREE.SphereGeometry(0.0085, 12, 10), mouthPinkMat);
    mouthInner.scale.set(1.05, 0.34, 0.78);
    mouthInner.position.set(0, 0.001, 0.015);
    mouthInner.visible = false;
    jawGroup.add(mouthInner);
    headPivot.add(jawGroup);

    // DELICATE ROSY-PINK T-SHAPED NOSE WITH SCULPTED NOSTRILS (exact NOSE & MUZZLE detail!)
    const noseShape = new THREE.Shape();
    noseShape.moveTo(0, -0.0052);
    noseShape.quadraticCurveTo(0.0072, 0.0005, 0.0069, 0.0042);
    noseShape.quadraticCurveTo(0, 0.0058, -0.0069, 0.0042);
    noseShape.quadraticCurveTo(-0.0072, 0.0005, 0, -0.0052);
    const noseGeo = new THREE.ExtrudeGeometry(noseShape, {
      depth: 0.0045,
      bevelEnabled: true,
      bevelSize: 0.0018,
      bevelThickness: 0.0018,
      bevelSegments: 4
    });
    const nPos = noseGeo.attributes.position;
    const nUv = noseGeo.attributes.uv;
    for (let i = 0; i < nPos.count; i++) {
      const nx = nPos.getX(i);
      const ny = nPos.getY(i);
      nUv.setXY(i, THREE.MathUtils.clamp((nx / 0.018) + 0.5, 0, 1), THREE.MathUtils.clamp((ny / 0.014) + 0.5, 0, 1));
    }
    const nose = new THREE.Mesh(noseGeo, noseMat);
    nose.position.set(0, -0.0105, 0.0895);
    nose.rotation.x = 0.16;
    headPivot.add(nose);

    // --- SOULFUL RECESSED ALMOND OLIVE-GREEN EYES WITH CLEAR GLASS CORNEA (EYE DETAIL!) ---
    const eyelids = [];
    [-1, 1].forEach((side) => {
      const eyeGroup = new THREE.Group();
      // Natural serene feline spacing matching FACE (FRONT) & HERO PORTRAIT!
      eyeGroup.position.set(side * 0.0310, 0.0088, 0.0552);
      eyeGroup.rotation.y = side * 0.26;
      eyeGroup.rotation.z = side * 0.15; // Delicate natural upward outer slant

      // Deep olive-green iris eyeball
      const eyeball = new THREE.Mesh(new THREE.SphereGeometry(0.0132, 28, 20), eyeIrisMat);
      eyeball.scale.set(1.18, 0.86, 0.80);
      eyeball.rotation.y = -Math.PI / 2;
      eyeGroup.add(eyeball);

      // Separate glossy curved glass cornea dome -> authentic wet feline eye specular depth!
      const cornea = new THREE.Mesh(new THREE.SphereGeometry(0.0139, 24, 18), corneaGlassMat);
      cornea.scale.set(1.19, 0.87, 0.86);
      cornea.position.z = 0.0008;
      eyeGroup.add(cornea);

      // Crisp dark velvety almond eyeliner framing upper & lower rims (exact EYE DETAIL!)
      const upperLiner = new THREE.Mesh(new THREE.TorusGeometry(0.0135, 0.0020, 10, 24, Math.PI), eyelinerMat);
      upperLiner.scale.set(1.19, 0.86, 1.0);
      upperLiner.position.set(0, 0.0006, 0.0046);
      eyeGroup.add(upperLiner);

      const lowerLiner = new THREE.Mesh(new THREE.TorusGeometry(0.0133, 0.0013, 10, 24, Math.PI), eyelinerMat);
      lowerLiner.scale.set(1.17, 0.84, 1.0);
      lowerLiner.rotation.z = Math.PI;
      lowerLiner.position.z = 0.0042;
      eyeGroup.add(lowerLiner);

      // Animated upper eyelid: drapes gently over top 18% of iris at rest -> serene, loving almond gaze!
      const lid = new THREE.Mesh(
        new THREE.SphereGeometry(0.0148, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.54),
        tabbyFurMat
      );
      lid.scale.set(1.20, 0.90, 0.92);
      lid.rotation.x = -1.14;
      eyeGroup.add(lid);
      eyelids.push(lid);

      headPivot.add(eyeGroup);
    });

    // --- CUPPED TABBY EARS WITH SOFT PINK INNER PINNA & LONG WISPY WHITE FURNISHINGS (EAR DETAIL!) ---
    const ears = [];
    const earGeo = createCurvedCatEarGeo();
    [-1, 1].forEach((side) => {
      const earPivot = new THREE.Group();
      earPivot.position.set(side * 0.044, 0.044, -0.004);
      earPivot.rotation.set(0.06, side * 0.24, side * -0.34);

      const outerEar = new THREE.Mesh(earGeo, earOuterMat);
      outerEar.position.y = 0.032;
      outerEar.castShadow = true;
      earPivot.add(outerEar);

      // Subtle short fur shell on outer ear back for velvety silhouette
      addFurShells(earPivot, earGeo, tabbyFur.map, tabbyFur.bumpMap, legShellAlphas.slice(0, 2), {
        maxLength: 0.0045,
        droop: 0.001,
        rootTint: 0.82,
        tipTint: 1.02,
        color: 0x7c5e42,
        position: outerEar.position
      });

      const innerEar = new THREE.Mesh(new THREE.ConeGeometry(0.0150, 0.046, 16), earInnerMat);
      innerEar.scale.set(1.0, 1.0, 0.18);
      innerEar.position.set(0, 0.027, 0.0054);
      earPivot.add(innerEar);

      // 2 layered airy wispy white ear-furnishing tufts fanning organically out of the ear (EAR DETAIL!)
      const earWisp1 = new THREE.Mesh(new THREE.PlaneGeometry(0.028, 0.042), earWispMat);
      earWisp1.position.set(side * -0.007, 0.022, 0.0092);
      earWisp1.rotation.set(0.08, side * -0.22, side * 0.62);
      earPivot.add(earWisp1);

      const earWisp2 = new THREE.Mesh(new THREE.PlaneGeometry(0.022, 0.034), earWispMat);
      earWisp2.position.set(side * -0.003, 0.031, 0.0084);
      earWisp2.rotation.set(0.05, side * -0.12, side * 0.42);
      earPivot.add(earWisp2);

      headPivot.add(earPivot);
      ears.push(earPivot);
    });

    // --- ULTRA-FINE GRACEFULLY CURVED WHITE WHISKERS & BROW WHISKERS (HERO PORTRAIT!) ---
    [-1, 1].forEach((side) => {
      const rows = [
        { y: -0.017, z: 0.078, spread: 0.015, droop: -0.014, len: 0.095 },
        { y: -0.020, z: 0.081, spread: 0.006, droop: -0.020, len: 0.108 },
        { y: -0.022, z: 0.080, spread: -0.004, droop: -0.026, len: 0.102 },
        { y: -0.025, z: 0.078, spread: -0.013, droop: -0.030, len: 0.090 },
        { y: -0.027, z: 0.075, spread: -0.021, droop: -0.033, len: 0.078 },
        { y: -0.014, z: 0.076, spread: 0.024, droop: -0.008, len: 0.076 }
      ];
      rows.forEach((wr) => {
        const curve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(side * 0.022, wr.y, wr.z),
          new THREE.Vector3(side * (0.022 + wr.len * 0.48), wr.y + wr.spread * 0.4 + wr.droop * 0.25, wr.z + 0.005),
          new THREE.Vector3(side * (0.022 + wr.len), wr.y + wr.spread + wr.droop, wr.z - 0.024)
        ]);
        // Ultra-delicate fine filaments (NOT thick stiff sticks!)
        const wMesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 12, 0.00032, 5, false), whiskerMat);
        headPivot.add(wMesh);
      });

      // Delicate curving white supraorbital brow whiskers
      for (let b = 0; b < 3; b++) {
        const bx = side * (0.020 + b * 0.0055);
        const browCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(bx, 0.025, 0.054),
          new THREE.Vector3(bx + side * 0.014, 0.044 + b * 0.004, 0.060),
          new THREE.Vector3(bx + side * 0.030, 0.058 + b * 0.004, 0.044)
        ]);
        const bw = new THREE.Mesh(new THREE.TubeGeometry(browCurve, 8, 0.00028, 5, false), whiskerMat);
        headPivot.add(bw);
      }
    });

    // --- 3D PULSING SOUND RIPPLES (visible while calling Caro from the bedroom!) ---
    const callRings = [];
    for (let r = 0; r < 3; r++) {
      const rMat = new THREE.MeshBasicMaterial({
        color: 0xffdf80,
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
        depthWrite: false
      });
      const ring = new THREE.Mesh(new THREE.RingGeometry(0.11, 0.145, 36), rMat);
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(0, 0.34, 0.04);
      root.add(ring);
      callRings.push({ mesh: ring, mat: rMat, phase: r / 3 });
    }

    // Generous invisible tap hitbox for easy clicks/taps on PC & phone
    const hitBox = new THREE.Mesh(
      new THREE.BoxGeometry(0.46, 0.50, 0.46),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hitBox.position.set(0, 0.22, 0.02);
    root.add(hitBox);

    root.scale.setScalar(1.14);
    root.userData.hitBox = hitBox;
    root.userData.bodyGroup = bodyGroup;
    root.userData.headPivot = headPivot;
    root.userData.jawGroup = jawGroup;
    root.userData.mouthInner = mouthInner;
    root.userData.tailPivot = tailPivot;
    root.userData.eyelids = eyelids;
    root.userData.ears = ears;
    root.userData.callRings = callRings;
    return root;
  }

  // =========================================================================
  // 6. CONTROLLER: EXPLORATION -> VISIBLE CALL -> MEOW-TO-FRENCH MORPH -> GIFT!
  // =========================================================================
  const TARGET_SENTENCE =
    "Je crois que l'homme de ta vie est passé en faisant le Grinch, j'ai rien compris, va voir dans la cuisine";

  function buildMeowSource(target) {
    const base = 'meow';
    let out = '';
    let wi = 0;
    for (let i = 0; i < target.length; i++) {
      const ch = target[i];
      if (ch === ' ') {
        out += ' ';
        wi = 0;
      } else if (ch === ',' || ch === "'" || ch === '.' || ch === '!') {
        out += ch === ',' ? '.' : ch;
      } else {
        const mc = base[wi % base.length];
        out += i === 0 ? mc.toUpperCase() : mc;
        wi++;
      }
    }
    return out;
  }

  function init(scene, camera, callbacks) {
    const catMesh = createCatMesh();
    const catPos = new THREE.Vector3(1.82, 0.602, 2.66);
    catMesh.position.copy(catPos);
    catMesh.rotation.y = 1.18;
    scene.add(catMesh);

    // Warm studio key light + subtle back rim light so the fluffy white fur shells & mane glow realistically!
    const catKeyLight = new THREE.PointLight(0xfff5e4, 0.36, 2.8, 1.6);
    catKeyLight.position.set(2.32, 1.38, 2.98);
    scene.add(catKeyLight);

    const catRimLight = new THREE.PointLight(0xffe8cc, 0.24, 2.2, 1.8);
    catRimLight.position.set(1.38, 1.24, 2.42);
    scene.add(catRimLight);

    let state = 'WAITING';
    let exploreTimer = 0;
    let totalWalked = 0;
    let lastPlayerPos = null;
    let callTimer = 0;
    let lastMeowSoundTime = -10;

    let talkStartMs = 0;
    let charSpans = [];
    const morphSource = buildMeowSource(TARGET_SENTENCE);
    let morphDone = false;
    let didPlayMorphMeow2 = false;
    let didPlayMorphMeow3 = false;
    let didPlayDecodeChime = false;
    let talkMeowAnim = 0;

    let nextBlinkAt = 3.1;
    let blinkProgress = -1;
    let nextEarTwitchAt = 3.4;
    let earTwitchTimer = 0;

    const callBeaconEl = document.getElementById('cat-call-beacon');
    const callArrowEl = document.getElementById('cat-call-arrow');
    const talkCtaBtn = document.getElementById('btn-talk-cat-cta');
    const dialogueBox = document.getElementById('cat-dialogue-box');
    const dialogueTextEl = document.getElementById('cat-dialogue-text');
    const dialogueStatusEl = document.getElementById('cat-dialogue-status');
    const dialogueContinueBtn = document.getElementById('btn-cat-go-kitchen');

    function triggerCalling() {
      if (state !== 'WAITING') return;
      state = 'CALLING';
      callTimer = 0;
      lastMeowSoundTime = -10;
      playMeow(0.05, 1.06, 0.44, 0.14);
      playMeow(0.62, 0.96, 0.52, 0.13);
      talkMeowAnim = 1.1;
      if (callbacks && callbacks.onStartCalling) callbacks.onStartCalling();
    }

    function startDialogue() {
      if (state === 'TALKING') return;
      if (state === 'DONE') {
        playMeow(0, 1.08, 0.42, 0.12);
        talkMeowAnim = 0.65;
        return;
      }
      state = 'TALKING';
      talkStartMs = performance.now();
      morphDone = false;
      didPlayMorphMeow2 = false;
      didPlayMorphMeow3 = false;
      didPlayDecodeChime = false;
      talkMeowAnim = 2.0;

      if (callBeaconEl) callBeaconEl.classList.remove('visible');
      if (talkCtaBtn) talkCtaBtn.classList.remove('visible');

      if (dialogueTextEl) {
        dialogueTextEl.innerHTML = '';
        charSpans = [];
        for (let i = 0; i < TARGET_SENTENCE.length; i++) {
          const sp = document.createElement('span');
          sp.className = 'cat-char meow-mode';
          sp.textContent = morphSource[i];
          dialogueTextEl.appendChild(sp);
          charSpans.push(sp);
        }
      }
      if (dialogueStatusEl) {
        dialogueStatusEl.textContent = '🐾 Traduction féline en cours…';
        dialogueStatusEl.classList.remove('translated');
      }
      if (dialogueContinueBtn) dialogueContinueBtn.classList.remove('visible');
      if (dialogueBox) dialogueBox.classList.add('open');

      playMeow(0.05, 1.05, 0.40, 0.15);

      if (callbacks && callbacks.focusCat) {
        callbacks.focusCat(catPos);
      }
    }

    function finishDialogueAndGoKitchen() {
      if (dialogueBox) dialogueBox.classList.remove('open');
      if (state === 'TALKING') {
        if (!morphDone) {
          morphDone = true;
          if (callbacks && callbacks.onDialogueComplete) callbacks.onDialogueComplete();
        }
        state = 'DONE';
      }
      if (callbacks && callbacks.onResumeFromCat) {
        callbacks.onResumeFromCat();
      }
    }

    if (talkCtaBtn) talkCtaBtn.addEventListener('click', startDialogue);
    if (dialogueContinueBtn) dialogueContinueBtn.addEventListener('click', finishDialogueAndGoKitchen);

    const tmpWorld = new THREE.Vector3();
    const tmpCamSpace = new THREE.Vector3();
    const scrambleChars = 'meowrauiéçlnst';

    function updateCallBeacon() {
      if (!callBeaconEl) return;
      if (state !== 'CALLING') {
        callBeaconEl.classList.remove('visible');
        return;
      }

      tmpWorld.set(catPos.x, catPos.y + 0.58, catPos.z);
      tmpCamSpace.copy(tmpWorld).applyMatrix4(camera.matrixWorldInverse);
      const projected = tmpWorld.clone().project(camera);

      const inFront = tmpCamSpace.z < -0.1;
      const w = window.innerWidth;
      const h = window.innerHeight;
      const sx = (projected.x * 0.5 + 0.5) * w;
      const sy = (-projected.y * 0.5 + 0.5) * h;

      const isMob = !!(window.AppMobile && window.AppMobile.isMobile);
      const halfW = Math.min(w * 0.44, Math.max(112, (callBeaconEl.offsetWidth || 220) / 2 + 14));
      const marginTop = isMob ? 68 : 52;
      const marginBottom = isMob ? 162 : 110;
      const onScreen =
        inFront &&
        sx >= halfW &&
        sx <= w - halfW &&
        sy >= marginTop &&
        sy <= h - marginBottom;

      callBeaconEl.classList.add('visible');

      if (onScreen) {
        callBeaconEl.style.left = `${sx}px`;
        callBeaconEl.style.top = `${Math.max(marginTop, sy)}px`;
        callBeaconEl.classList.remove('offscreen');
        if (callArrowEl) callArrowEl.textContent = '🐾';
      } else {
        let dx = sx - w * 0.5;
        let dy = sy - h * 0.5;
        if (!inFront) {
          dx = -dx;
          dy = -dy;
        }
        if (Math.hypot(dx, dy) < 1) dx = -1;
        const angle = Math.atan2(dy, dx);
        const rx = Math.max(20, w * 0.5 - halfW);
        const ry = Math.max(20, h * 0.5 - (isMob ? 90 : 64));
        const cosA = Math.cos(angle);
        const sinA = Math.sin(angle);
        const scale = Math.min(
          Math.abs(cosA) > 0.001 ? rx / Math.abs(cosA) : 9999,
          Math.abs(sinA) > 0.001 ? ry / Math.abs(sinA) : 9999
        );
        const px = THREE.MathUtils.clamp(w * 0.5 + cosA * scale, halfW, w - halfW);
        const py = THREE.MathUtils.clamp(h * 0.5 + sinA * scale, marginTop, h - marginBottom);

        callBeaconEl.style.left = `${px}px`;
        callBeaconEl.style.top = `${py}px`;
        callBeaconEl.classList.add('offscreen');
        if (callArrowEl) {
          if (Math.abs(cosA) > Math.abs(sinA)) {
            callArrowEl.textContent = cosA < 0 ? '◀' : '▶';
          } else {
            callArrowEl.textContent = sinA < 0 ? '▲' : '▼';
          }
        }
      }
    }

    function update(dt, elapsed, playerPos) {
      const canExplore = !callbacks || !callbacks.isReady || callbacks.isReady();
      if (state === 'WAITING' && playerPos && canExplore) {
        exploreTimer += dt;
        if (lastPlayerPos) {
          totalWalked += Math.hypot(playerPos.x - lastPlayerPos.x, playerPos.z - lastPlayerPos.z);
        }
        lastPlayerPos = playerPos.clone();

        const walkedTowardBedroom = playerPos.x < 4.75;
        if (walkedTowardBedroom || (exploreTimer > 5.5 && totalWalked > 1.8) || exploreTimer > 8.5) {
          triggerCalling();
        }
      }

      if (state === 'CALLING') {
        callTimer += dt;
        if (callTimer - lastMeowSoundTime > 5.2) {
          lastMeowSoundTime = callTimer;
          playMeow(0, 1.02 + (Math.random() - 0.5) * 0.08, 0.45, 0.13);
          talkMeowAnim = 0.75;
        }

        if (playerPos) {
          const dist = Math.hypot(playerPos.x - catPos.x, playerPos.z - catPos.z);
          if (talkCtaBtn) {
            talkCtaBtn.classList.toggle('visible', playerPos.x < 4.4 && dist < 3.9);
          }
          if (dist < 2.05) {
            startDialogue();
          }
        }
      } else if (talkCtaBtn) {
        talkCtaBtn.classList.remove('visible');
      }

      if (state === 'TALKING') {
        const t = (performance.now() - talkStartMs) / 1000;

        if (t > 0.52 && !didPlayMorphMeow2) {
          didPlayMorphMeow2 = true;
          playMeow(0, 1.14, 0.36, 0.15);
          talkMeowAnim = 0.75;
        }
        if (t > 1.02 && !didPlayMorphMeow3) {
          didPlayMorphMeow3 = true;
          playMeow(0, 0.94, 0.48, 0.15);
          talkMeowAnim = 0.85;
        }

        const morphStart = 1.65;
        const morphDuration = 3.15;
        if (t >= morphStart && !morphDone) {
          if (!didPlayDecodeChime) {
            didPlayDecodeChime = true;
            playMagicTranslateChime();
          }

          const len = TARGET_SENTENCE.length;
          const progress = (t - morphStart) / morphDuration;

          for (let i = 0; i < len; i++) {
            const sp = charSpans[i];
            if (!sp) continue;
            const charThreshold = i / len;
            const local = (progress - charThreshold * 0.84) / 0.16;

            if (local <= 0) {
              sp.textContent = morphSource[i];
            } else if (local < 1) {
              sp.classList.remove('meow-mode');
              sp.classList.add('morphing');
              if (TARGET_SENTENCE[i] === ' ') {
                sp.textContent = ' ';
              } else {
                const idx = Math.floor((t * 28 + i * 3)) % scrambleChars.length;
                sp.textContent = scrambleChars[idx];
              }
            } else {
              sp.classList.remove('meow-mode', 'morphing');
              sp.classList.add('decoded');
              sp.textContent = TARGET_SENTENCE[i];
            }
          }

          if (progress >= 1.04) {
            morphDone = true;
            for (let i = 0; i < len; i++) {
              if (charSpans[i]) {
                charSpans[i].classList.remove('meow-mode', 'morphing');
                charSpans[i].classList.add('decoded');
                charSpans[i].textContent = TARGET_SENTENCE[i];
              }
            }
            if (dialogueStatusEl) {
              dialogueStatusEl.textContent = '✨ Quelque chose vient d’apparaître dans la cuisine !';
              dialogueStatusEl.classList.add('translated');
            }
            if (dialogueContinueBtn) dialogueContinueBtn.classList.add('visible');
            if (callbacks && callbacks.onDialogueComplete) {
              callbacks.onDialogueComplete();
            }
          }
        }
      }

      const body = catMesh.userData.bodyGroup;
      const head = catMesh.userData.headPivot;
      const jaw = catMesh.userData.jawGroup;
      const mouthInner = catMesh.userData.mouthInner;
      const tail = catMesh.userData.tailPivot;

      // Soft lifelike breathing
      body.scale.y = 1 + Math.sin(elapsed * 2.1) * 0.011;
      body.scale.x = 1 + Math.sin(elapsed * 2.1 + 0.5) * 0.006;

      // Expressive bushy tail sway
      const tailSpeed = state === 'CALLING' ? 3.2 : 1.45;
      const tailAmp = state === 'CALLING' ? 0.20 : 0.10;
      tail.rotation.y = Math.sin(elapsed * tailSpeed) * tailAmp;
      tail.rotation.z = Math.cos(elapsed * tailSpeed * 0.7) * 0.035;

      // Gentle curious gaze tracking toward Caro (slightly tilted upward like HERO PORTRAIT!)
      const toCam = new THREE.Vector3().subVectors(camera.position, catPos);
      const desiredWorldYaw = Math.atan2(toCam.x, toCam.z);
      let relYaw = desiredWorldYaw - catMesh.rotation.y;
      while (relYaw > Math.PI) relYaw -= Math.PI * 2;
      while (relYaw < -Math.PI) relYaw += Math.PI * 2;
      const clampedYaw = THREE.MathUtils.clamp(relYaw, -0.78, 0.78);
      const distToCam = toCam.length();
      const targetHeadYaw = (distToCam < 4.8 || state === 'TALKING') ? clampedYaw : Math.sin(elapsed * 0.6) * 0.14;
      const targetHeadPitch = state === 'TALKING'
        ? -0.08 + Math.sin(elapsed * 3.0) * 0.025
        : (state === 'CALLING' ? -0.12 : -0.04);
      const targetHeadRoll = state === 'TALKING' ? Math.sin(elapsed * 1.9) * 0.055 : 0;

      head.rotation.y = THREE.MathUtils.lerp(head.rotation.y, targetHeadYaw, Math.min(1, dt * 4.5));
      head.rotation.x = THREE.MathUtils.lerp(head.rotation.x, targetHeadPitch, Math.min(1, dt * 4.0));
      head.rotation.z = THREE.MathUtils.lerp(head.rotation.z, targetHeadRoll, Math.min(1, dt * 3.5));

      if (talkMeowAnim > 0) {
        talkMeowAnim = Math.max(0, talkMeowAnim - dt);
        const open = Math.abs(Math.sin(elapsed * 13));
        jaw.rotation.x = 0.22 * open;
        mouthInner.visible = open > 0.22;
      } else {
        jaw.rotation.x = THREE.MathUtils.lerp(jaw.rotation.x, 0, Math.min(1, dt * 10));
        mouthInner.visible = false;
      }

      if (elapsed > nextBlinkAt && blinkProgress < 0) {
        blinkProgress = 0;
        nextBlinkAt = elapsed + 3.2 + Math.random() * 3.4;
      }
      if (blinkProgress >= 0) {
        blinkProgress += dt * 4.5;
        const closeAmt = blinkProgress < 0.5 ? blinkProgress * 2 : Math.max(0, (1 - blinkProgress) * 2);
        catMesh.userData.eyelids.forEach((lid) => {
          lid.rotation.x = THREE.MathUtils.lerp(-1.14, -0.18, closeAmt);
        });
        if (blinkProgress >= 1) blinkProgress = -1;
      }

      if (elapsed > nextEarTwitchAt) {
        earTwitchTimer = 0.22;
        nextEarTwitchAt = elapsed + 3.5 + Math.random() * 4.5;
      }
      if (earTwitchTimer > 0) {
        earTwitchTimer = Math.max(0, earTwitchTimer - dt);
        catMesh.userData.ears[1].rotation.z = -0.34 - Math.sin(earTwitchTimer * 35) * 0.12;
      } else {
        catMesh.userData.ears[1].rotation.z = -0.34;
      }

      catMesh.userData.callRings.forEach((cr) => {
        if (state === 'CALLING') {
          const u = (elapsed * 0.72 + cr.phase) % 1;
          cr.mesh.visible = true;
          cr.mesh.position.y = 0.30 + u * 0.62;
          cr.mesh.scale.setScalar(0.65 + u * 2.8);
          cr.mat.opacity = Math.sin(u * Math.PI) * 0.78;
        } else {
          cr.mesh.visible = false;
          cr.mat.opacity = 0;
        }
      });

      updateCallBeacon();
    }

    return {
      catMesh,
      hitBox: catMesh.userData.hitBox,
      catPos,
      update,
      triggerCalling,
      startDialogue,
      finishDialogueAndGoKitchen,
      getState: () => state
    };
  }

  return { init };
})();
