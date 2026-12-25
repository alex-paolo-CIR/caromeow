// 3D Model: MANIX SKYN ELITE (Lot de 10 Préservatifs Sans Latex)
// Faithful packaging recreation (matte black box, luminous violet halo, metallic gold SKYN crest,
// ELITE typography, 10 count, SKYNFEEL seal + 2 glossy metallic foil sachets)
window.SkynBox = (function () {
  function drawGoldGradient(ctx, x0, y0, x1, y1) {
    const g = ctx.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0.0, '#b98229');
    g.addColorStop(0.28, '#f4d47c');
    g.addColorStop(0.52, '#fff1b8');
    g.addColorStop(0.76, '#d9a443');
    g.addColorStop(1.0, '#9d6a1b');
    return g;
  }

  function drawPurpleHalo(ctx, cx, cy, rOuter, rInner) {
    // Outer soft purple aura glow
    const outerGlow = ctx.createRadialGradient(cx, cy, rInner * 0.75, cx, cy, rOuter * 1.18);
    outerGlow.addColorStop(0.0, 'rgba(10, 8, 14, 1)');
    outerGlow.addColorStop(0.58, 'rgba(26, 12, 42, 0.95)');
    outerGlow.addColorStop(0.74, 'rgba(138, 66, 206, 0.92)');
    outerGlow.addColorStop(0.84, 'rgba(210, 152, 255, 0.96)');
    outerGlow.addColorStop(0.92, 'rgba(110, 42, 178, 0.75)');
    outerGlow.addColorStop(1.0, 'rgba(14, 12, 18, 0)');
    ctx.fillStyle = outerGlow;
    ctx.beginPath();
    ctx.arc(cx, cy, rOuter * 1.18, 0, Math.PI * 2);
    ctx.fill();

    // Crisp luminous concentric violet-silver silk rings
    const rings = [
      { r: rOuter * 0.95, w: 6, col: 'rgba(182, 118, 245, 0.55)' },
      { r: rOuter * 0.89, w: 12, col: 'rgba(222, 176, 255, 0.82)' },
      { r: rOuter * 0.83, w: 5, col: 'rgba(138, 68, 212, 0.75)' },
      { r: rOuter * 0.78, w: 2.5, col: 'rgba(235, 204, 255, 0.50)' }
    ];
    rings.forEach((rg) => {
      ctx.strokeStyle = rg.col;
      ctx.lineWidth = rg.w;
      ctx.beginPath();
      ctx.arc(cx, cy, rg.r, 0, Math.PI * 2);
      ctx.stroke();
    });

    // Deep velvet black core medallion
    const coreGrad = ctx.createRadialGradient(cx, cy - rInner * 0.25, 10, cx, cy, rInner);
    coreGrad.addColorStop(0, '#1d1626');
    coreGrad.addColorStop(0.7, '#0f0c14');
    coreGrad.addColorStop(1, '#09070c');
    ctx.fillStyle = coreGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, rInner, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawOrnateCrest(ctx, cx, cy, scale) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);

    const gold = drawGoldGradient(ctx, -40, -25, 40, 25);
    ctx.strokeStyle = gold;
    ctx.fillStyle = gold;

    // Tiny royal crown / filigree wings flanking the central "S"
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(0, 0, 17, 0, Math.PI * 2);
    ctx.stroke();

    // Decorative filigree flourishes left & right
    [-1, 1].forEach((dir) => {
      ctx.beginPath();
      ctx.moveTo(dir * 20, -4);
      ctx.quadraticCurveTo(dir * 34, -14, dir * 42, -2);
      ctx.quadraticCurveTo(dir * 32, 10, dir * 20, 5);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(dir * 31, -2, 3, 0, Math.PI * 2);
      ctx.fill();
    });

    // Top tiny fleur-de-lis dot trio
    ctx.beginPath();
    ctx.arc(0, -24, 3.2, 0, Math.PI * 2);
    ctx.arc(-8, -21, 2.2, 0, Math.PI * 2);
    ctx.arc(8, -21, 2.2, 0, Math.PI * 2);
    ctx.fill();

    // Stylized serif S
    ctx.font = 'bold 23px Georgia, "Times New Roman", serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('S', 0, 1);

    ctx.restore();
  }

  function drawSkynfeelSeal(ctx, cx, cy, radius) {
    ctx.save();
    ctx.translate(cx, cy);

    // Outer dark circular badge
    ctx.fillStyle = '#0a090d';
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.fill();

    // Fine gold ring
    const gold = drawGoldGradient(ctx, -radius, -radius, radius, radius);
    ctx.strokeStyle = gold;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.72, 0, Math.PI * 2);
    ctx.stroke();

    // Curved gold ribbon "S" inside
    ctx.font = `italic bold ${Math.round(radius * 1.1)}px Georgia, serif`;
    ctx.fillStyle = gold;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('S', 0, 4);

    // Circular micro-text: SKYNFEEL™ on top, BARELY NOTICEABLE MATERIAL on bottom
    ctx.fillStyle = '#f2e8d2';
    ctx.font = `bold ${Math.round(radius * 0.20)}px Arial, sans-serif`;
    const topStr = 'SKYNFEEL™';
    for (let i = 0; i < topStr.length; i++) {
      const a = -Math.PI * 0.78 + (i / (topStr.length - 1)) * (Math.PI * 0.56);
      ctx.save();
      ctx.rotate(a + Math.PI / 2);
      ctx.fillText(topStr[i], 0, -radius * 0.87);
      ctx.restore();
    }

    ctx.font = `bold ${Math.round(radius * 0.145)}px Arial, sans-serif`;
    const botStr = 'BARELY NOTICEABLE';
    for (let i = 0; i < botStr.length; i++) {
      const a = Math.PI * 0.84 - (i / (botStr.length - 1)) * (Math.PI * 0.68);
      ctx.save();
      ctx.rotate(a - Math.PI / 2);
      ctx.fillText(botStr[i], 0, radius * 0.90);
      ctx.restore();
    }

    ctx.restore();
  }

  function createFrontTexture() {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 1024;
    const ctx = c.getContext('2d');

    // Deep luxury matte black background with subtle vertical satin vignette
    const bg = ctx.createLinearGradient(0, 0, 512, 1024);
    bg.addColorStop(0, '#121017');
    bg.addColorStop(0.5, '#0b090f');
    bg.addColorStop(1, '#15121c');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 512, 1024);

    // Subtle luxury top-left MANIX logo
    ctx.fillStyle = '#f0eff4';
    ctx.font = '700 30px "Segoe UI", Arial, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('MANIX', 26, 56);

    // Subtle metallic border sheen on edges
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, 508, 1020);

    // Central luminous violet halo medallion
    const cx = 256, cy = 342;
    drawPurpleHalo(ctx, cx, cy, 208, 152);

    // Ornate golden S crest at top of medallion
    drawOrnateCrest(ctx, cx, cy - 82, 1.05);

    // Iconic metallic gold SKYN wordmark
    const skynGold = drawGoldGradient(ctx, 110, cy - 30, 400, cy + 45);
    ctx.fillStyle = skynGold;
    ctx.font = '600 96px Georgia, "Times New Roman", serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    // Subtle dark drop shadow for crisp pop
    ctx.shadowColor = 'rgba(0, 0, 0, 0.75)';
    ctx.shadowBlur = 10;
    ctx.fillText('SKYN', cx, cy + 4);
    ctx.shadowBlur = 0;

    // FEEL EVERYTHING™
    ctx.fillStyle = '#f5f2f8';
    ctx.font = '700 22px "Segoe UI", Arial, sans-serif';
    ctx.fillText('FEEL EVERYTHING™', cx, cy + 68);

    // Subtle purple ambient glow below medallion behind "ELITE"
    const eliteGlow = ctx.createRadialGradient(cx, 665, 10, cx, 665, 170);
    eliteGlow.addColorStop(0, 'rgba(130, 74, 210, 0.24)');
    eliteGlow.addColorStop(1, 'rgba(12, 10, 16, 0)');
    ctx.fillStyle = eliteGlow;
    ctx.fillRect(0, 520, 512, 280);

    // ELITE title in regal lavender-purple
    ctx.fillStyle = '#a478e2';
    ctx.font = '700 54px "Segoe UI", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('E L I T E', cx, 678);

    // Subtitle: Ultra thin & ultra soft
    ctx.fillStyle = '#ece8f4';
    ctx.font = 'italic 28px Georgia, "Times New Roman", serif';
    ctx.fillText('Ultra thin & ultra soft', cx, 728);

    // Bottom left: "10" + multilingual latex-free micro-lines
    ctx.fillStyle = '#ffffff';
    ctx.font = '500 66px "Segoe UI", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('10', 132, 858);

    ctx.fillStyle = '#d4cee0';
    ctx.font = '600 13px Arial, sans-serif';
    ctx.fillText('NON-LATEX CONDOMS', 132, 902);
    ctx.fillText('PRÉSERVATIFS SANS LATEX', 132, 920);
    ctx.fillText('LATEXFREIE KONDOME', 132, 938);
    ctx.fillText('PRESERVATIVI SENZA LATTICE', 132, 956);

    // Bottom right: iconic gold SKYNFEEL seal
    drawSkynfeelSeal(ctx, 372, 882, 76);

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = 8;
    return tex;
  }

  function createFrontEmissiveTexture() {
    // Only the glowing purple rings & golden SKYN letters emit a subtle luxury sheen!
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 512;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, 256, 512);

    const cx = 128, cy = 171;
    const g = ctx.createRadialGradient(cx, cy, 66, cx, cy, 114);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(0.55, 'rgba(130, 62, 210, 0.55)');
    g.addColorStop(0.72, 'rgba(195, 130, 255, 0.85)');
    g.addColorStop(0.88, 'rgba(95, 36, 165, 0.35)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, 114, 0, Math.PI * 2);
    ctx.fill();

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function createSideTexture() {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 1024;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#0d0b12';
    ctx.fillRect(0, 0, 256, 1024);

    // Upper mini purple halo medallion
    drawPurpleHalo(ctx, 128, 220, 96, 70);
    const gold = drawGoldGradient(ctx, 50, 200, 200, 240);
    ctx.fillStyle = gold;
    ctx.font = '600 44px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('SKYN', 128, 216);
    ctx.fillStyle = '#f2eef8';
    ctx.font = '700 11px Arial, sans-serif';
    ctx.fillText('FEEL EVERYTHING', 128, 248);

    // Middle quality seal
    ctx.strokeStyle = 'rgba(210, 185, 245, 0.45)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(128, 420, 52, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#e5dbf2';
    ctx.font = '700 22px Arial, sans-serif';
    ctx.fillText('53 mm', 128, 416);
    ctx.font = '600 11px Arial, sans-serif';
    ctx.fillText('SANS LATEX', 128, 440);

    // SKYNFEEL gold seal
    drawSkynfeelSeal(ctx, 128, 600, 58);

    // Lower info frame
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
    ctx.lineWidth = 2;
    ctx.strokeRect(24, 710, 208, 250);
    ctx.fillStyle = '#c8c1d4';
    ctx.font = '600 15px Arial, sans-serif';
    ctx.fillText('ELITE', 128, 745);
    ctx.font = '13px Arial, sans-serif';
    ctx.fillText('15% plus fins', 128, 782);
    ctx.fillText('Polyisoprène doux', 128, 810);
    ctx.fillText('Lubrifié · Lisse', 128, 838);
    ctx.fillText('Forme droite', 128, 866);
    ctx.fillStyle = '#a478e2';
    ctx.font = '700 16px Arial, sans-serif';
    ctx.fillText('Lot de 10', 128, 922);

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = 4;
    return tex;
  }

  function createBackTexture() {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 1024;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#0e0c14';
    ctx.fillRect(0, 0, 512, 1024);

    // Purple top accent bar
    const barGrad = ctx.createLinearGradient(0, 0, 512, 0);
    barGrad.addColorStop(0, '#5a2299');
    barGrad.addColorStop(0.5, '#9d5ce6');
    barGrad.addColorStop(1, '#5a2299');
    ctx.fillStyle = barGrad;
    ctx.fillRect(0, 0, 512, 18);

    // Header SKYN ELITE
    const gold = drawGoldGradient(ctx, 140, 60, 372, 120);
    ctx.fillStyle = gold;
    ctx.font = '600 62px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('SKYN', 256, 110);
    ctx.fillStyle = '#b482f0';
    ctx.font = '700 32px Arial, sans-serif';
    ctx.fillText('E L I T E', 256, 158);

    // Feature panel
    ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.fillRect(36, 210, 440, 460);
    ctx.strokeStyle = 'rgba(180, 130, 240, 0.35)';
    ctx.lineWidth = 2;
    ctx.strokeRect(36, 210, 440, 460);

    ctx.fillStyle = '#f2eef8';
    ctx.font = '700 22px Arial, sans-serif';
    ctx.fillText('SENSATIONS ULTRA-NATURELLES', 256, 260);

    ctx.fillStyle = '#d3cce0';
    ctx.font = '18px Arial, sans-serif';
    const lines = [
      '• Matière SKYNFEEL™ sans latex',
      '• Ultra-fins et ultra-doux',
      '• Forme droite avec réservoir',
      '• Largeur nominale : 53 mm',
      '• Lubrifiant longue durée',
      '• Testés électroniquement 100%',
      '• Boîte de 10 préservatifs'
    ];
    lines.forEach((ln, idx) => {
      ctx.textAlign = 'left';
      ctx.fillText(ln, 64, 325 + idx * 46);
    });

    // Fake crisp barcode at bottom
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(110, 790, 292, 120);
    ctx.fillStyle = '#111111';
    for (let x = 128; x < 386; x += 5) {
      const w = ((x * 17) % 3) + 1;
      ctx.fillRect(x, 804, w, 78);
    }
    ctx.font = 'bold 17px "Courier New", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('3 532281 904102', 256, 902);

    ctx.fillStyle = '#a9a2b8';
    ctx.font = '700 20px Arial, sans-serif';
    ctx.fillText('MANIX  ·  CE 2797', 256, 968);

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = 4;
    return tex;
  }

  function createTopTexture() {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 320;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#110e17';
    ctx.fillRect(0, 0, 512, 320);

    // Subtle tuck-flap crease line
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(22, 36);
    ctx.lineTo(490, 36);
    ctx.stroke();

    const gold = drawGoldGradient(ctx, 130, 110, 380, 190);
    ctx.fillStyle = gold;
    ctx.font = '600 72px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('SKYN', 256, 146);

    ctx.fillStyle = '#a478e2';
    ctx.font = '700 32px Arial, sans-serif';
    ctx.fillText('E L I T E  ·  10', 256, 224);

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function createFoilSachetTexture() {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');

    // Glossy metallic obsidian-gold foil
    const bg = ctx.createLinearGradient(0, 0, 256, 256);
    bg.addColorStop(0, '#18141f');
    bg.addColorStop(0.5, '#0b090f');
    bg.addColorStop(1, '#261b33');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 256, 256);

    // Crimped metallic border strips
    ctx.strokeStyle = 'rgba(232, 192, 95, 0.42)';
    ctx.lineWidth = 10;
    ctx.strokeRect(8, 8, 240, 240);
    ctx.strokeStyle = 'rgba(180, 120, 245, 0.55)';
    ctx.lineWidth = 2;
    ctx.strokeRect(18, 18, 220, 220);

    // Purple mini glow + gold SKYN wordmark
    drawPurpleHalo(ctx, 128, 118, 72, 52);
    const gold = drawGoldGradient(ctx, 76, 102, 180, 136);
    ctx.fillStyle = gold;
    ctx.font = '600 34px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('SKYN', 128, 116);

    ctx.fillStyle = '#c496ff';
    ctx.font = '700 18px Arial, sans-serif';
    ctx.fillText('E L I T E', 128, 206);

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = 4;
    return tex;
  }

  function build() {
    const root = new THREE.Group();
    root.name = 'SkynEliteBox3D';

    // Faithful proportions (13 x 6.5 x 4 cm scaled nicely so it's crystal-clear in close-up)
    const W = 0.098;
    const H = 0.196;
    const D = 0.060;

    const frontTex = createFrontTexture();
    const frontEmissiveTex = createFrontEmissiveTexture();
    const sideTex = createSideTexture();
    const backTex = createBackTexture();
    const topTex = createTopTexture();

    const makeCardMat = (map, emissiveMap) => new THREE.MeshPhysicalMaterial({
      map: map || null,
      color: map ? 0xffffff : 0x0e0c14,
      emissive: emissiveMap ? 0x994ce6 : 0x000000,
      emissiveMap: emissiveMap || null,
      emissiveIntensity: emissiveMap ? 0.55 : 0,
      roughness: 0.38,
      metalness: 0.14,
      clearcoat: 0.35,
      clearcoatRoughness: 0.28
    });

    // BoxGeometry material order: +x (right), -x (left), +y (top), -y (bottom), +z (front), -z (back)
    const boxMaterials = [
      makeCardMat(sideTex, null),
      makeCardMat(sideTex, null),
      makeCardMat(topTex, null),
      makeCardMat(null, null),
      makeCardMat(frontTex, frontEmissiveTex),
      makeCardMat(backTex, null)
    ];

    const mainBox = new THREE.Mesh(new THREE.BoxGeometry(W, H, D), boxMaterials);
    mainBox.position.y = H / 2;
    mainBox.castShadow = true;
    mainBox.receiveShadow = true;
    root.add(mainBox);

    // Subtle crisp metallic gold corner trim highlights on the top edge so it catches spotlight glints
    const edgeMat = new THREE.MeshStandardMaterial({
      color: 0x3b2c52,
      roughness: 0.28,
      metalness: 0.65
    });
    const topRim = new THREE.Mesh(new THREE.BoxGeometry(W + 0.0018, 0.0022, D + 0.0018), edgeMat);
    topRim.position.y = H - 0.001;
    root.add(topRim);

    // 2 glossy metallic SKYN Elite foil sachets leaning stylishly at the base!
    const foilTex = createFoilSachetTexture();
    const foilMat = new THREE.MeshPhysicalMaterial({
      map: foilTex,
      roughness: 0.22,
      metalness: 0.68,
      clearcoat: 0.9,
      clearcoatRoughness: 0.14
    });
    const foilEdgeMat = new THREE.MeshStandardMaterial({
      color: 0xc9a048,
      roughness: 0.25,
      metalness: 0.85
    });

    function makeSachet() {
      const sg = new THREE.Group();
      // Slightly pillowy metallic packet
      const packet = new THREE.Mesh(
        new THREE.BoxGeometry(0.056, 0.056, 0.0045),
        [foilEdgeMat, foilEdgeMat, foilEdgeMat, foilEdgeMat, foilMat, foilMat]
      );
      packet.castShadow = true;
      sg.add(packet);

      // Subtle central raised bulge where the rolled ring sits inside the foil!
      const bulge = new THREE.Mesh(
        new THREE.TorusGeometry(0.0155, 0.0026, 10, 24),
        new THREE.MeshPhysicalMaterial({
          color: 0x1a1524,
          roughness: 0.22,
          metalness: 0.72,
          clearcoat: 0.9
        })
      );
      bulge.position.z = 0.0014;
      sg.add(bulge);
      return sg;
    }

    const sachet1 = makeSachet();
    sachet1.position.set(0.068, 0.027, 0.022);
    sachet1.rotation.set(-0.22, -0.35, 0.24);
    root.add(sachet1);

    const sachet2 = makeSachet();
    sachet2.position.set(-0.062, 0.0045, 0.044);
    sachet2.rotation.set(-Math.PI / 2 + 0.06, 0.08, 0.42);
    root.add(sachet2);

    // Luminous violet-gold luxury display ring underneath
    const auraMat = new THREE.MeshBasicMaterial({
      color: 0xb978ff,
      transparent: true,
      opacity: 0.55,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending
    });
    const auraRing = new THREE.Mesh(new THREE.RingGeometry(0.088, 0.118, 48), auraMat);
    auraRing.rotation.x = -Math.PI / 2;
    auraRing.position.y = 0.004;
    root.add(auraRing);

    root.userData.auraRing = auraRing;
    root.userData.auraMat = auraMat;
    root.userData.mainBox = mainBox;
    root.userData.sachets = [sachet1, sachet2];
    return root;
  }

  return { build };
})();
