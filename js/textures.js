// Procedural PBR Canvas Texture Generators for Lille Loft 3D
window.AppTextures = (function () {
  function makeCanvas(w, h) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
  }

  function seededRandom(seed) {
    let s = seed % 2147483647;
    if (s <= 0) s += 2147483646;
    return function () {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
  }

  // 1. Classic Beige Oak Parquet (straight staggered planks, warm honey-beige)
  function createParquetTextures() {
    const W = 1024, H = 1024;
    const diffC = makeCanvas(W, H);
    const bumpC = makeCanvas(W, H);
    const roughC = makeCanvas(W, H);
    const dCtx = diffC.getContext('2d');
    const bCtx = bumpC.getContext('2d');
    const rCtx = roughC.getContext('2d');
    const rand = seededRandom(42);

    const rows = 16;
    const plankH = H / rows;
    const cols = 4;
    const plankW = W / cols;

    dCtx.fillStyle = '#c8aa82';
    dCtx.fillRect(0, 0, W, H);
    bCtx.fillStyle = '#d0d0d0';
    bCtx.fillRect(0, 0, W, H);
    rCtx.fillStyle = '#858585';
    rCtx.fillRect(0, 0, W, H);

    for (let r = 0; r < rows; r++) {
      const y = r * plankH;
      const offset = ((r % 3) * 0.37 + (r % 2) * 0.15) * plankW;
      for (let c = -1; c <= cols; c++) {
        const x = c * plankW + offset;
        // Classic beige oak palette variation
        const baseL = 69 + (rand() - 0.5) * 10;
        const baseS = 30 + (rand() - 0.5) * 8;
        const baseH = 34 + (rand() - 0.5) * 4;
        dCtx.fillStyle = `hsl(${baseH}, ${baseS}%, ${baseL}%)`;
        dCtx.fillRect(x, y, plankW, plankH);

        const rVal = Math.floor(110 + (rand() - 0.5) * 28);
        rCtx.fillStyle = `rgb(${rVal},${rVal},${rVal})`;
        rCtx.fillRect(x, y, plankW, plankH);

        const bVal = Math.floor(205 + (rand() - 0.5) * 20);
        bCtx.fillStyle = `rgb(${bVal},${bVal},${bVal})`;
        bCtx.fillRect(x, y, plankW, plankH);

        // Fine wood grain streaks
        const grainCount = 26;
        for (let g = 0; g < grainCount; g++) {
          const gy = y + rand() * plankH;
          const alpha = 0.04 + rand() * 0.08;
          const dark = rand() > 0.35;
          dCtx.strokeStyle = dark
            ? `rgba(110, 78, 46, ${alpha})`
            : `rgba(245, 232, 208, ${alpha * 0.9})`;
          dCtx.lineWidth = 0.6 + rand() * 1.4;
          dCtx.beginPath();
          dCtx.moveTo(x, gy);
          const wave = (rand() - 0.5) * 6;
          dCtx.bezierCurveTo(
            x + plankW * 0.33, gy + wave,
            x + plankW * 0.66, gy - wave,
            x + plankW, gy + (rand() - 0.5) * 2
          );
          dCtx.stroke();

          bCtx.strokeStyle = dark ? 'rgba(130,130,130,0.18)' : 'rgba(235,235,235,0.12)';
          bCtx.lineWidth = 1;
          bCtx.beginPath();
          bCtx.moveTo(x, gy);
          bCtx.lineTo(x + plankW, gy);
          bCtx.stroke();
        }

        // Occasional subtle wood knot
        if (rand() < 0.25) {
          const kx = x + plankW * (0.2 + rand() * 0.6);
          const ky = y + plankH * (0.25 + rand() * 0.5);
          const kr = 3 + rand() * 5;
          const grad = dCtx.createRadialGradient(kx, ky, 0.5, kx, ky, kr * 2.2);
          grad.addColorStop(0, 'rgba(92, 62, 36, 0.45)');
          grad.addColorStop(0.6, 'rgba(128, 92, 56, 0.18)');
          grad.addColorStop(1, 'rgba(128, 92, 56, 0)');
          dCtx.fillStyle = grad;
          dCtx.beginPath();
          dCtx.ellipse(kx, ky, kr * 2.2, kr * 0.85, 0, 0, Math.PI * 2);
          dCtx.fill();
        }

        // Plank bevel seams
        dCtx.strokeStyle = 'rgba(85, 60, 36, 0.42)';
        dCtx.lineWidth = 1.6;
        dCtx.strokeRect(x + 0.5, y + 0.5, plankW - 1, plankH - 1);

        bCtx.strokeStyle = '#303030';
        bCtx.lineWidth = 2.2;
        bCtx.strokeRect(x + 0.5, y + 0.5, plankW - 1, plankH - 1);

        rCtx.strokeStyle = '#e0e0e0';
        rCtx.lineWidth = 2;
        rCtx.strokeRect(x + 0.5, y + 0.5, plankW - 1, plankH - 1);
      }
    }

    const map = new THREE.CanvasTexture(diffC);
    const bumpMap = new THREE.CanvasTexture(bumpC);
    const roughnessMap = new THREE.CanvasTexture(roughC);
    [map, bumpMap, roughnessMap].forEach((t) => {
      t.wrapS = THREE.RepeatWrapping;
      t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(4.5, 2.2);
      t.anisotropy = 8;
    });
    map.encoding = THREE.sRGBEncoding;
    return { map, bumpMap, roughnessMap };
  }

  // 2. Rustic Lille Oak Beams & Timber Texture
  function createWoodTextures(variant) {
    const W = 512, H = 512;
    const diffC = makeCanvas(W, H);
    const bumpC = makeCanvas(W, H);
    const dCtx = diffC.getContext('2d');
    const bCtx = bumpC.getContext('2d');
    const rand = seededRandom(variant === 'beam' ? 101 : variant === 'oak' ? 202 : 303);

    let baseColor = '#6e4c30';
    let darkColor = 'rgba(42, 24, 12, ';
    let lightColor = 'rgba(150, 112, 74, ';
    if (variant === 'oak') {
      baseColor = '#b08659';
      darkColor = 'rgba(105, 72, 42, ';
      lightColor = 'rgba(218, 186, 146, ';
    } else if (variant === 'dark') {
      baseColor = '#4a3220';
      darkColor = 'rgba(24, 14, 7, ';
      lightColor = 'rgba(105, 74, 48, ';
    } else if (variant === 'ceiling') {
      baseColor = '#8f6945';
      darkColor = 'rgba(65, 42, 24, ';
      lightColor = 'rgba(176, 138, 98, ';
    }

    dCtx.fillStyle = baseColor;
    dCtx.fillRect(0, 0, W, H);
    bCtx.fillStyle = '#909090';
    bCtx.fillRect(0, 0, W, H);

    // Longitudinal grain fibers
    for (let i = 0; i < 240; i++) {
      const y = rand() * H;
      const isDark = rand() > 0.35;
      const a = 0.06 + rand() * 0.16;
      dCtx.strokeStyle = (isDark ? darkColor : lightColor) + a + ')';
      dCtx.lineWidth = 0.8 + rand() * 2.8;
      dCtx.beginPath();
      dCtx.moveTo(0, y);
      const bend = (rand() - 0.5) * 14;
      dCtx.bezierCurveTo(W * 0.3, y + bend, W * 0.7, y - bend, W, y + (rand() - 0.5) * 5);
      dCtx.stroke();

      bCtx.strokeStyle = isDark ? 'rgba(45,45,45,0.22)' : 'rgba(200,200,200,0.18)';
      bCtx.lineWidth = 1 + rand() * 1.8;
      bCtx.beginPath();
      bCtx.moveTo(0, y);
      bCtx.lineTo(W, y + (rand() - 0.5) * 4);
      bCtx.stroke();
    }

    // Beam cracks & knots
    if (variant === 'beam' || variant === 'dark') {
      for (let k = 0; k < 5; k++) {
        const kx = rand() * W;
        const ky = rand() * H;
        const kr = 8 + rand() * 14;
        const grad = dCtx.createRadialGradient(kx, ky, 1, kx, ky, kr * 2);
        grad.addColorStop(0, 'rgba(30, 16, 8, 0.7)');
        grad.addColorStop(0.5, 'rgba(58, 35, 18, 0.35)');
        grad.addColorStop(1, 'rgba(58, 35, 18, 0)');
        dCtx.fillStyle = grad;
        dCtx.beginPath();
        dCtx.ellipse(kx, ky, kr * 2.1, kr * 0.7, (rand() - 0.5) * 0.2, 0, Math.PI * 2);
        dCtx.fill();
      }
      // Checking cracks
      for (let c = 0; c < 4; c++) {
        const cy = rand() * H;
        const cx = rand() * W * 0.4;
        const len = W * (0.25 + rand() * 0.45);
        dCtx.strokeStyle = 'rgba(22, 12, 6, 0.65)';
        dCtx.lineWidth = 1.8;
        dCtx.beginPath();
        dCtx.moveTo(cx, cy);
        dCtx.lineTo(cx + len, cy + (rand() - 0.5) * 5);
        dCtx.stroke();
        bCtx.strokeStyle = '#151515';
        bCtx.lineWidth = 2.6;
        bCtx.beginPath();
        bCtx.moveTo(cx, cy);
        bCtx.lineTo(cx + len, cy);
        bCtx.stroke();
      }
    }

    if (variant === 'ceiling') {
      // Plank seams for timber ceiling
      const planks = 6;
      const ph = H / planks;
      for (let p = 0; p < planks; p++) {
        dCtx.strokeStyle = 'rgba(42, 26, 14, 0.55)';
        dCtx.lineWidth = 3;
        dCtx.beginPath();
        dCtx.moveTo(0, p * ph);
        dCtx.lineTo(W, p * ph);
        dCtx.stroke();
        bCtx.strokeStyle = '#202020';
        bCtx.lineWidth = 4;
        bCtx.beginPath();
        bCtx.moveTo(0, p * ph);
        bCtx.lineTo(W, p * ph);
        bCtx.stroke();
      }
    }

    const map = new THREE.CanvasTexture(diffC);
    const bumpMap = new THREE.CanvasTexture(bumpC);
    [map, bumpMap].forEach((t) => {
      t.wrapS = THREE.RepeatWrapping;
      t.wrapT = THREE.RepeatWrapping;
      t.anisotropy = 8;
    });
    map.encoding = THREE.sRGBEncoding;
    return { map, bumpMap };
  }

  // 3. Lille Flemish Red-Ochre Brick Wall (Briques du Nord)
  function createLilleBrickTextures(repeatX, repeatY) {
    const W = 1024, H = 1024;
    const diffC = makeCanvas(W, H);
    const bumpC = makeCanvas(W, H);
    const dCtx = diffC.getContext('2d');
    const bCtx = bumpC.getContext('2d');
    const rand = seededRandom(777);

    // Lime mortar background
    dCtx.fillStyle = '#cfc5b4';
    dCtx.fillRect(0, 0, W, H);
    bCtx.fillStyle = '#383838';
    bCtx.fillRect(0, 0, W, H);

    const rows = 20;
    const cols = 8;
    const rh = H / rows;
    const cw = W / cols;
    const mortar = 5;

    for (let r = 0; r < rows; r++) {
      const shift = (r % 2) * (cw * 0.5);
      for (let c = -1; c <= cols; c++) {
        const bx = c * cw + shift + mortar * 0.5;
        const by = r * rh + mortar * 0.5;
        const bw = cw - mortar;
        const bh = rh - mortar;

        // Warm Flemish brick tones (terracotta, burnt sienna, soft dusty red, occasional ochre)
        const palette = [
          [16, 46, 42],
          [12, 44, 38],
          [20, 42, 46],
          [8, 38, 35],
          [24, 36, 48]
        ];
        const pick = palette[Math.floor(rand() * palette.length)];
        const h = pick[0] + (rand() - 0.5) * 5;
        const s = pick[1] + (rand() - 0.5) * 10;
        const l = pick[2] + (rand() - 0.5) * 8;
        dCtx.fillStyle = `hsl(${h}, ${s}%, ${l}%)`;
        dCtx.fillRect(bx, by, bw, bh);

        const bv = Math.floor(185 + (rand() - 0.5) * 35);
        bCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
        bCtx.fillRect(bx, by, bw, bh);

        // Subtle weathered whitewash/lime dusting & grain
        for (let n = 0; n < 18; n++) {
          const nx = bx + rand() * bw;
          const ny = by + rand() * bh;
          const nr = 3 + rand() * 14;
          dCtx.fillStyle = rand() > 0.55
            ? `rgba(232, 222, 206, ${0.04 + rand() * 0.08})`
            : `rgba(55, 25, 14, ${0.05 + rand() * 0.09})`;
          dCtx.fillRect(nx, ny, nr, 2 + rand() * 6);
        }
      }
    }

    const map = new THREE.CanvasTexture(diffC);
    const bumpMap = new THREE.CanvasTexture(bumpC);
    [map, bumpMap].forEach((t) => {
      t.wrapS = THREE.RepeatWrapping;
      t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(repeatX || 2.5, repeatY || 1.6);
      t.anisotropy = 8;
    });
    map.encoding = THREE.sRGBEncoding;
    return { map, bumpMap };
  }

  // 4. Warm Lime Plaster Wall
  function createPlasterTextures() {
    const W = 512, H = 512;
    const diffC = makeCanvas(W, H);
    const bumpC = makeCanvas(W, H);
    const dCtx = diffC.getContext('2d');
    const bCtx = bumpC.getContext('2d');
    const rand = seededRandom(555);

    dCtx.fillStyle = '#efe9de';
    dCtx.fillRect(0, 0, W, H);
    bCtx.fillStyle = '#808080';
    bCtx.fillRect(0, 0, W, H);

    for (let i = 0; i < 600; i++) {
      const x = rand() * W;
      const y = rand() * H;
      const r = 6 + rand() * 36;
      dCtx.fillStyle = rand() > 0.5
        ? 'rgba(255, 252, 244, 0.08)'
        : 'rgba(204, 192, 174, 0.07)';
      dCtx.beginPath();
      dCtx.arc(x, y, r, 0, Math.PI * 2);
      dCtx.fill();

      const g = Math.floor(120 + (rand() - 0.5) * 30);
      bCtx.fillStyle = `rgba(${g},${g},${g},0.15)`;
      bCtx.beginPath();
      bCtx.arc(x, y, r * 0.5, 0, Math.PI * 2);
      bCtx.fill();
    }

    const map = new THREE.CanvasTexture(diffC);
    const bumpMap = new THREE.CanvasTexture(bumpC);
    [map, bumpMap].forEach((t) => {
      t.wrapS = THREE.RepeatWrapping;
      t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(3, 2);
    });
    map.encoding = THREE.sRGBEncoding;
    return { map, bumpMap };
  }

  // 5. Bathroom Ceramic Subway Tiles
  function createTileTextures() {
    const W = 512, H = 512;
    const diffC = makeCanvas(W, H);
    const bumpC = makeCanvas(W, H);
    const dCtx = diffC.getContext('2d');
    const bCtx = bumpC.getContext('2d');
    const rand = seededRandom(888);

    dCtx.fillStyle = '#ccc7be';
    dCtx.fillRect(0, 0, W, H);
    bCtx.fillStyle = '#404040';
    bCtx.fillRect(0, 0, W, H);

    const rows = 12, cols = 6;
    const rh = H / rows, cw = W / cols;
    for (let r = 0; r < rows; r++) {
      const shift = (r % 2) * cw * 0.5;
      for (let c = -1; c <= cols; c++) {
        const x = c * cw + shift + 2;
        const y = r * rh + 2;
        const l = 91 + (rand() - 0.5) * 4;
        dCtx.fillStyle = `hsl(40, 16%, ${l}%)`;
        dCtx.fillRect(x, y, cw - 4, rh - 4);
        bCtx.fillStyle = '#dcdcdc';
        bCtx.fillRect(x, y, cw - 4, rh - 4);
      }
    }
    const map = new THREE.CanvasTexture(diffC);
    const bumpMap = new THREE.CanvasTexture(bumpC);
    [map, bumpMap].forEach((t) => {
      t.wrapS = THREE.RepeatWrapping;
      t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(3, 3);
    });
    map.encoding = THREE.sRGBEncoding;
    return { map, bumpMap };
  }

  // 6. Pepper Spray Canister Label ("POIVRE OC • DÉFENSE 50ml")
  function createPepperLabelTexture(style) {
    const W = 512, H = 256;
    const c = makeCanvas(W, H);
    const ctx = c.getContext('2d');

    if (style === 'red') {
      ctx.fillStyle = '#b91c1c';
    } else if (style === 'silver') {
      ctx.fillStyle = '#272b33';
    } else {
      ctx.fillStyle = '#15171c';
    }
    ctx.fillRect(0, 0, W, H);

    // Top & bottom metallic/red hazard stripes
    ctx.fillStyle = style === 'red' ? '#18181b' : '#dc2626';
    ctx.fillRect(0, 0, W, 28);
    ctx.fillRect(0, H - 22, W, 22);

    // Diagonal warning chevrons on top strip
    ctx.fillStyle = '#facc15';
    for (let x = -20; x < W + 20; x += 26) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + 12, 0);
      ctx.lineTo(x + 4, 28);
      ctx.lineTo(x - 8, 28);
      ctx.closePath();
      ctx.fill();
    }

    // Center white badge
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(140, 44, 232, 168);
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 6;
    ctx.strokeRect(143, 47, 226, 162);

    // Chili pepper icon
    ctx.save();
    ctx.translate(256, 86);
    ctx.fillStyle = '#e11d48';
    ctx.beginPath();
    ctx.moveTo(-26, 8);
    ctx.quadraticCurveTo(-8, -16, 22, -6);
    ctx.quadraticCurveTo(28, 2, 14, 10);
    ctx.quadraticCurveTo(-12, 18, -26, 8);
    ctx.fill();
    ctx.strokeStyle = '#15803d';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(20, -5);
    ctx.quadraticCurveTo(30, -14, 34, -10);
    ctx.stroke();
    ctx.restore();

    // Bold French text
    ctx.fillStyle = '#111827';
    ctx.font = '900 32px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('POIVRE OC', 256, 142);

    ctx.fillStyle = '#dc2626';
    ctx.font = 'bold 20px Arial, sans-serif';
    ctx.fillText('GAZ DÉFENSE', 256, 168);

    ctx.fillStyle = '#374151';
    ctx.font = 'bold 16px Arial, sans-serif';
    ctx.fillText('JET GEL • 50 ml', 256, 196);

    // Side technical text
    ctx.fillStyle = '#e5e7eb';
    ctx.font = '13px monospace';
    ctx.textAlign = 'left';
    ctx.fillText('NE PAS VAPORISER', 14, 92);
    ctx.fillText('VERS LES YEUX', 14, 110);
    ctx.fillText('LILLE SAFE 59', 14, 148);
    ctx.fillText('EXT. 2M', 14, 168);

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = 8;
    return tex;
  }

  // 7. Decorative Wall Art Posters (Vieux-Lille, Bauhaus, Botanical)
  function createPosterTexture(theme) {
    const W = 512, H = 680;
    const c = makeCanvas(W, H);
    const ctx = c.getContext('2d');

    if (theme === 'lille') {
      // Vintage Vieux-Lille Grand'Place poster
      ctx.fillStyle = '#f5eedc';
      ctx.fillRect(0, 0, W, H);
      // Warm sky arch
      ctx.fillStyle = '#d97745';
      ctx.beginPath();
      ctx.arc(256, 260, 175, Math.PI, 0);
      ctx.lineTo(431, 490);
      ctx.lineTo(81, 490);
      ctx.closePath();
      ctx.fill();

      // Sun
      ctx.fillStyle = '#f8d27a';
      ctx.beginPath();
      ctx.arc(256, 240, 68, 0, Math.PI * 2);
      ctx.fill();

      // Stylized Lille Belfry & Flemish stepped gables silhouette
      ctx.fillStyle = '#24303c';
      ctx.fillRect(81, 385, 350, 105);
      // Stepped gables
      const gable = (cx, topY, w) => {
        for (let s = 0; s < 4; s++) {
          const sw = w * (0.35 + s * 0.22);
          ctx.fillRect(cx - sw / 2, topY + s * 16, sw, 20);
        }
      };
      gable(145, 330, 88);
      gable(365, 335, 88);
      // Tall Beffroi tower center
      ctx.fillRect(230, 185, 52, 220);
      ctx.fillRect(238, 155, 36, 35);
      ctx.beginPath();
      ctx.moveTo(256, 120);
      ctx.lineTo(272, 158);
      ctx.lineTo(240, 158);
      ctx.closePath();
      ctx.fill();

      // Window glows
      ctx.fillStyle = '#f5d78e';
      for (let wx = 112; wx <= 390; wx += 28) {
        ctx.fillRect(wx, 412, 12, 22);
        ctx.fillRect(wx, 446, 12, 22);
      }

      ctx.fillStyle = '#24303c';
      ctx.font = 'bold 54px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('LILLE', 256, 565);
      ctx.font = '18px Arial, sans-serif';
      ctx.fillStyle = '#8b4a2b';
      ctx.fillText('VIEUX-LILLE • HAUTS-DE-FRANCE', 256, 602);
    } else if (theme === 'bauhaus') {
      ctx.fillStyle = '#f4efe6';
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#1f4e78';
      ctx.beginPath();
      ctx.arc(210, 250, 130, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#d45834';
      ctx.fillRect(220, 260, 190, 240);
      ctx.fillStyle = '#e5b94c';
      ctx.beginPath();
      ctx.moveTo(100, 520);
      ctx.lineTo(290, 520);
      ctx.lineTo(195, 330);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#1a1a1a';
      ctx.fillRect(88, 110, 12, 430);
      ctx.font = 'bold 26px Arial, sans-serif';
      ctx.fillText('ATELIER 59', 120, 595);
    } else {
      // Botanical print
      ctx.fillStyle = '#f3f0e6';
      ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = '#385845';
      ctx.lineWidth = 5;
      ctx.strokeRect(36, 36, W - 72, H - 72);
      ctx.fillStyle = '#3c6b50';
      for (let i = 0; i < 7; i++) {
        const y = 170 + i * 52;
        const side = i % 2 === 0 ? -1 : 1;
        ctx.save();
        ctx.translate(256, y);
        ctx.rotate(side * 0.55);
        ctx.beginPath();
        ctx.ellipse(side * 64, 0, 74, 26, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.strokeStyle = '#2d4d3a';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(256, 130);
      ctx.quadraticCurveTo(246, 360, 256, 560);
      ctx.stroke();
    }

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = 4;
    return tex;
  }

  // 8. Cozy Berber / Geometric Woven Rug
  function createRugTexture(variant) {
    const W = 512, H = 512;
    const c = makeCanvas(W, H);
    const ctx = c.getContext('2d');
    const rand = seededRandom(variant === 'berber' ? 901 : 902);

    ctx.fillStyle = variant === 'berber' ? '#ede4d5' : '#b85c3c';
    ctx.fillRect(0, 0, W, H);

    // Subtle fabric weave noise
    for (let i = 0; i < 2400; i++) {
      ctx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.08)' : 'rgba(60,40,25,0.07)';
      ctx.fillRect(rand() * W, rand() * H, 6, 2);
    }

    if (variant === 'berber') {
      ctx.strokeStyle = '#4a3d35';
      ctx.lineWidth = 7;
      const step = 128;
      for (let y = 0; y <= H; y += step) {
        for (let x = 0; x <= W; x += step) {
          ctx.beginPath();
          ctx.moveTo(x, y - 48);
          ctx.lineTo(x + 48, y);
          ctx.lineTo(x, y + 48);
          ctx.lineTo(x - 48, y);
          ctx.closePath();
          ctx.stroke();
        }
      }
      ctx.strokeRect(18, 18, W - 36, H - 36);
    } else {
      ctx.strokeStyle = '#f2dec2';
      ctx.lineWidth = 10;
      ctx.strokeRect(26, 26, W - 52, H - 52);
      ctx.fillStyle = '#334e5e';
      ctx.fillRect(88, 88, W - 176, H - 176);
      ctx.fillStyle = '#dfae62';
      ctx.beginPath();
      ctx.moveTo(W / 2, 130);
      ctx.lineTo(W - 130, H / 2);
      ctx.lineTo(W / 2, H - 130);
      ctx.lineTo(130, H / 2);
      ctx.closePath();
      ctx.fill();
    }

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = 4;
    return tex;
  }

  return {
    createParquetTextures,
    createWoodTextures,
    createLilleBrickTextures,
    createPlasterTextures,
    createTileTextures,
    createPepperLabelTexture,
    createPosterTexture,
    createRugTexture
  };
})();
