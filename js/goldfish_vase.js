// Hero 3D Model: Vase Goldfish by DOIY (Walter Homestyle Lille)
// Real dimensions: Width 13 cm (0.13m) x Height 22 cm (0.22m)
// Hand-blown clear glass tied-fairground-bag silhouette + 3D orange glass goldfish + water + toggleable Echinops thistles
window.GoldfishVase = (function () {
  // Parametric radius & height profile matching the exact DOIY Vase Goldfish photos
  function evalBagProfile(t, theta) {
    const H = 0.22; // 22 cm total height

    // Base smooth radial profile r(t) matching Photo #2's sleek curved fairground-bag silhouette
    let r;
    if (t < 0.04) {
      // Soft rounded bottom glass edge
      const u = t / 0.04;
      r = 0.045 + 0.011 * Math.sin(u * Math.PI * 0.5);
    } else if (t < 0.16) {
      // Smooth continuous taper upward from subtle splayed bag corners (no sharp lip)
      const u = (t - 0.04) / 0.12;
      r = 0.056 - 0.009 * Math.pow(u, 0.85);
    } else if (t < 0.58) {
      // Plump rounded water-filled glass pouch tapering gracefully toward the tied neck
      const u = (t - 0.16) / 0.42;
      r = 0.047 - 0.012 * Math.pow(u, 1.45) + 0.005 * Math.sin(u * Math.PI);
    } else if (t < 0.74) {
      // Constricting sharply into the gathered tied-bag neck
      const u = (t - 0.58) / 0.16;
      const ease = 0.5 - 0.5 * Math.cos(u * Math.PI);
      r = 0.035 * (1 - ease) + 0.0145 * ease;
    } else {
      // Flaring dramatically outward into the ruffled fairground-bag top collar
      const u = (t - 0.74) / 0.26;
      const flare = Math.pow(u, 1.18);
      r = 0.0145 + 0.0285 * flare;
    }

    // Oval bag cross-section (wider along X than Z, like a plastic bag)
    const ovalStrength = Math.max(0, 1 - Math.pow(Math.max(0, (t - 0.55) / 0.25), 2));
    const ax = 1.0 + 0.16 * ovalStrength;
    const az = 1.0 - 0.16 * ovalStrength;

    // Subtle authentic pinched bottom bag corners on left & right (t ~ 0.02..0.12)
    const earEnv = Math.exp(-Math.pow((t - 0.032) / 0.048, 2));
    const earShape = Math.pow(Math.abs(Math.cos(theta)), 4.5);
    const earBoost = 0.009 * earEnv * earShape;

    // Soft vertical bag folds radiating from the pinched neck
    const foldEnv = Math.exp(-Math.pow((t - 0.72) / 0.14, 2));
    const neckFolds = 0.0022 * foldEnv * (Math.cos(5 * theta + 0.4) + 0.5 * Math.sin(3 * theta));

    // Organic ruffled multi-lobed top opening (t > 0.74)
    let ruffleR = 0;
    let ruffleY = 0;
    if (t > 0.74) {
      const u = (t - 0.74) / 0.26;
      const u2 = u * u;
      const wave =
        0.52 * Math.sin(4 * theta + 0.5) +
        0.38 * Math.cos(5 * theta - 0.8) +
        0.25 * Math.sin(7 * theta + 1.4) +
        0.22 * Math.cos(2 * theta + 0.3);
      ruffleR = 0.0085 * u2 * wave;
      ruffleY = 0.0115 * u2 * (
        0.55 * Math.cos(3 * theta - 0.4) +
        0.45 * Math.sin(5 * theta + 0.7) +
        0.22 * Math.cos(6 * theta)
      );
    }

    // Subtle hand-blown glass organic variation
    const organic = 0.0007 * Math.sin(3 * theta + t * 5.0);

    const rad = r + earBoost + neckFolds + ruffleR + organic;
    const x = rad * ax * Math.cos(theta);
    const z = rad * az * Math.sin(theta);
    const y = t * H + ruffleY;
    return { x, y, z };
  }

  // Build double-walled thick hand-blown glass BufferGeometry (outer wall + rounded rim + inner cavity + flat punt base)
  function buildGlassBagGeometry() {
    const segU = 96; // radial segments
    const segV = 72; // height rings
    const wallT = 0.0028; // ~2.8mm hand-blown glass wall

    const outerRings = [];
    const innerRings = [];

    for (let iv = 0; iv <= segV; iv++) {
      const t = iv / segV;
      const oRing = [];
      const iRing = [];
      // Thicker solid glass bottom (7mm), thinning smoothly to 2.6mm at upper wall
      const localThick = wallT + 0.0042 * Math.exp(-t * 14);
      const yLift = 0.007 * Math.exp(-t * 18);

      for (let iu = 0; iu <= segU; iu++) {
        const theta = (iu / segU) * Math.PI * 2;
        const p = evalBagProfile(t, theta);
        oRing.push(new THREE.Vector3(p.x, p.y, p.z));

        // Inset radially toward axis for inner wall
        const rXZ = Math.hypot(p.x, p.z);
        const scale = rXZ > 0.001 ? Math.max(0.15, (rXZ - localThick) / rXZ) : 0;
        const iy = Math.max(0.007, p.y + yLift * (1 - t));
        iRing.push(new THREE.Vector3(p.x * scale, Math.min(iy, p.y - 0.0005), p.z * scale));
      }
      outerRings.push(oRing);
      innerRings.push(iRing);
    }

    // Assemble unified closed mesh:
    // 0: bottom outer center -> outer rings (0..segV) -> rounded lip ring -> inner rings (segV..0) -> inner bottom center
    const allRings = [];

    // Outer bottom center (slight authentic glass punt arch)
    const botOutCenter = [];
    for (let iu = 0; iu <= segU; iu++) botOutCenter.push(new THREE.Vector3(0, 0.0025, 0));
    allRings.push(botOutCenter);

    for (let iv = 0; iv <= segV; iv++) allRings.push(outerRings[iv]);

    // Smooth rounded glass lip between outer top and inner top
    const lipMid = [];
    for (let iu = 0; iu <= segU; iu++) {
      const o = outerRings[segV][iu];
      const inn = innerRings[segV][iu];
      lipMid.push(new THREE.Vector3(
        (o.x + inn.x) * 0.5,
        Math.max(o.y, inn.y) + 0.0016,
        (o.z + inn.z) * 0.5
      ));
    }
    allRings.push(lipMid);

    for (let iv = segV; iv >= 0; iv--) allRings.push(innerRings[iv]);

    // Inner bottom center
    const botInCenter = [];
    for (let iu = 0; iu <= segU; iu++) botInCenter.push(new THREE.Vector3(0, 0.009, 0));
    allRings.push(botInCenter);

    const ringCount = allRings.length;
    const positions = [];
    const uvs = [];
    const indices = [];

    for (let r = 0; r < ringCount; r++) {
      for (let iu = 0; iu <= segU; iu++) {
        const v = allRings[r][iu];
        positions.push(v.x, v.y, v.z);
        uvs.push(iu / segU, r / (ringCount - 1));
      }
    }

    const stride = segU + 1;
    for (let r = 0; r < ringCount - 1; r++) {
      for (let iu = 0; iu < segU; iu++) {
        const a = r * stride + iu;
        const b = r * stride + iu + 1;
        const c = (r + 1) * stride + iu;
        const d = (r + 1) * stride + iu + 1;
        indices.push(a, c, b);
        indices.push(b, c, d);
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  }

  // Build conforming water volume inside lower 45% of the glass bag + concave meniscus top
  function buildWaterGeometry() {
    const segU = 64;
    const segV = 24;
    const tMin = 0.036;
    const tMax = 0.455; // Water level ~10 cm high (above the goldfish)
    const inset = 0.0044;

    const rings = [];
    const botCenter = [];
    for (let iu = 0; iu <= segU; iu++) botCenter.push(new THREE.Vector3(0, 0.0095, 0));
    rings.push(botCenter);

    for (let iv = 0; iv <= segV; iv++) {
      const f = iv / segV;
      const t = tMin + f * (tMax - tMin);
      const ring = [];
      for (let iu = 0; iu <= segU; iu++) {
        const theta = (iu / segU) * Math.PI * 2;
        const p = evalBagProfile(t, theta);
        const rXZ = Math.hypot(p.x, p.z);
        const s = Math.max(0.1, (rXZ - inset) / rXZ);
        // Subtle upward capillary meniscus right at the top water edge!
        const meniscusBoost = f > 0.92 ? 0.0022 * Math.pow((f - 0.92) / 0.08, 2) : 0;
        ring.push(new THREE.Vector3(p.x * s, p.y + meniscusBoost, p.z * s));
      }
      rings.push(ring);
    }

    // Concave top water surface cap
    const topRing = rings[rings.length - 1];
    const midCap = topRing.map((p) => new THREE.Vector3(p.x * 0.65, p.y - 0.0020, p.z * 0.65));
    rings.push(midCap);
    const topCenter = [];
    const topY = tMax * 0.22 - 0.0022;
    for (let iu = 0; iu <= segU; iu++) topCenter.push(new THREE.Vector3(0, topY, 0));
    rings.push(topCenter);

    const positions = [];
    const indices = [];
    for (let r = 0; r < rings.length; r++) {
      for (let iu = 0; iu <= segU; iu++) {
        const v = rings[r][iu];
        positions.push(v.x, v.y, v.z);
      }
    }
    const stride = segU + 1;
    for (let r = 0; r < rings.length - 1; r++) {
      for (let iu = 0; iu < segU; iu++) {
        const a = r * stride + iu;
        const b = r * stride + iu + 1;
        const c = (r + 1) * stride + iu;
        const d = (r + 1) * stride + iu + 1;
        indices.push(a, c, b);
        indices.push(b, c, d);
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  }

  // Sculpt the iconic 3D red-orange lampwork glass Goldfish inside the vase!
  function buildGoldfishSculpture() {
    const fishGroup = new THREE.Group();
    fishGroup.name = 'SculptedGoldfish';

    // Vibrant glossy vermilion-red-orange lampwork glass material (matches Walter Homestyle photos!)
    const orangeGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0xea2d00,
      emissive: 0x5c0e00,
      emissiveIntensity: 0.45,
      roughness: 0.06,
      metalness: 0.0,
      clearcoat: 1.0,
      clearcoatRoughness: 0.03
    });

    const finMat = new THREE.MeshPhysicalMaterial({
      color: 0xf44006,
      emissive: 0x520c00,
      emissiveIntensity: 0.42,
      roughness: 0.10,
      metalness: 0.0,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.94,
      side: THREE.DoubleSide
    });

    // 1. Seamless plump curved goldfish body (deformed high-res SphereGeometry — zero seam!)
    const bodyGeo = new THREE.SphereGeometry(1, 32, 24);
    const posAttr = bodyGeo.attributes.position;
    const L = 0.0135; // half-length (~2.7 cm full body)
    for (let i = 0; i < posAttr.count; i++) {
      let vx = posAttr.getX(i); // -1 (nose) to +1 (tail peduncle)
      let vy = posAttr.getY(i);
      let vz = posAttr.getZ(i);
      const u = (vx + 1) * 0.5; // 0..1
      // Plump cute goldfish belly near u=0.32, tapering smoothly to narrow tail peduncle
      const taperY = 0.0082 * (1.18 - 0.62 * Math.pow(u, 1.3));
      const taperZ = 0.0056 * (1.12 - 0.55 * Math.pow(u, 1.2));
      const bellyDrop = vy < 0 ? 1.12 : 0.94;
      const spineY = 0.0020 * Math.sin(u * Math.PI * 0.95) - 0.0008 * (1 - u);
      const spineZ = 0.0014 * Math.sin(u * Math.PI * 1.15);
      posAttr.setXYZ(
        i,
        vx * L,
        spineY + vy * taperY * bellyDrop,
        spineZ + vz * taperZ
      );
    }
    bodyGeo.computeVertexNormals();
    const bodyMesh = new THREE.Mesh(bodyGeo, orangeGlassMat);
    fishGroup.add(bodyMesh);

    // 2. Cute little glossy black eyes with white specular dot
    const eyeMat = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.05, metalness: 0.2 });
    const glintMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    [-1, 1].forEach((side) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.00135, 12, 12), eyeMat);
      eye.position.set(-0.0068, 0.0018, side * 0.0038);
      fishGroup.add(eye);
      const glint = new THREE.Mesh(new THREE.SphereGeometry(0.00045, 8, 8), glintMat);
      glint.position.set(-0.0074, 0.0024, side * 0.0046);
      fishGroup.add(glint);
    });

    // 3. Flowing flared twin-lobe fantail (exact curved silhouette from photo 2!)
    function makeTailLobe(tiltZ, bendY, scaleY) {
      const shape = new THREE.Shape();
      shape.moveTo(0, 0);
      shape.bezierCurveTo(0.005, 0.004 * scaleY, 0.011, 0.013 * scaleY, 0.016, 0.014 * scaleY);
      shape.bezierCurveTo(0.018, 0.008 * scaleY, 0.015, 0.001 * scaleY, 0.012, -0.004 * scaleY);
      shape.bezierCurveTo(0.007, -0.005 * scaleY, 0.003, -0.002 * scaleY, 0, 0);
      const extrude = new THREE.ExtrudeGeometry(shape, {
        depth: 0.0011,
        bevelEnabled: true,
        bevelSegments: 2,
        steps: 1,
        bevelSize: 0.0004,
        bevelThickness: 0.0004
      });
      const mesh = new THREE.Mesh(extrude, finMat);
      mesh.position.set(0.011, 0.0005, -0.0005);
      mesh.rotation.set(tiltZ, bendY, 0.14);
      return mesh;
    }
    fishGroup.add(makeTailLobe(0.28, -0.22, 1.05));  // Upper-back dramatic plume
    fishGroup.add(makeTailLobe(-0.26, 0.18, -0.78)); // Lower flowing veil lobe
    fishGroup.add(makeTailLobe(0.04, -0.08, 0.85));  // Center ruffle

    // 4. Sweeping Dorsal fin on top of back
    const dorsalShape = new THREE.Shape();
    dorsalShape.moveTo(-0.003, 0);
    dorsalShape.bezierCurveTo(0.001, 0.008, 0.007, 0.009, 0.010, 0.004);
    dorsalShape.quadraticCurveTo(0.006, 0.001, 0.007, -0.001);
    dorsalShape.closePath();
    const dorsalGeo = new THREE.ExtrudeGeometry(dorsalShape, {
      depth: 0.0009,
      bevelEnabled: true,
      bevelSize: 0.0003,
      bevelThickness: 0.0003,
      bevelSegments: 2
    });
    const dorsal = new THREE.Mesh(dorsalGeo, finMat);
    dorsal.position.set(-0.001, 0.0065, -0.0004);
    dorsal.rotation.z = -0.1;
    fishGroup.add(dorsal);

    // 5. Delicate Pectoral & Ventral fins
    const pecShape = new THREE.Shape();
    pecShape.moveTo(0, 0);
    pecShape.quadraticCurveTo(0.004, -0.005, 0.007, -0.003);
    pecShape.quadraticCurveTo(0.005, 0.001, 0, 0);
    const pecGeo = new THREE.ExtrudeGeometry(pecShape, { depth: 0.0006, bevelEnabled: false });
    [-1, 1].forEach((side) => {
      const pec = new THREE.Mesh(pecGeo, finMat);
      pec.position.set(-0.002, -0.0035, side * 0.004);
      pec.rotation.set(side * 0.55, side * 0.25, -0.25);
      fishGroup.add(pec);
    });

    // Subtle glass fusion bead attaching fish smoothly to inner wall
    const fusionBead = new THREE.Mesh(
      new THREE.SphereGeometry(0.006, 14, 14),
      new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        roughness: 0.05,
        transmission: 0.94,
        ior: 1.5,
        transparent: true,
        opacity: 0.55
      })
    );
    fusionBead.scale.set(1.4, 0.9, 0.5);
    fusionBead.position.set(0.001, 0, -0.0045);
    fishGroup.add(fusionBead);

    return fishGroup;
  }

  // Optional Walter Homestyle Photo #1 Globe Thistle stems (Echinops / Chardons bleus)
  function buildThistleBouquet() {
    const bouquet = new THREE.Group();
    bouquet.name = 'ThistleBouquet';

    const stemMat = new THREE.MeshStandardMaterial({
      color: 0x2d4a26,
      roughness: 0.72,
      metalness: 0.02
    });
    const thistleCoreMat = new THREE.MeshStandardMaterial({
      color: 0x353b6e,
      roughness: 0.62
    });
    const spikeMat = new THREE.MeshStandardMaterial({
      color: 0x626eb5,
      roughness: 0.52
    });

    function addThistleStem(pts, headRadius) {
      const curve = new THREE.CatmullRomCurve3(pts);
      const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.0021, 8, false), stemMat);
      tube.castShadow = true;
      bouquet.add(tube);

      // Spiky Echinops globe head at tip
      const tip = pts[pts.length - 1];
      const head = new THREE.Group();
      head.position.copy(tip);
      const core = new THREE.Mesh(new THREE.IcosahedronGeometry(headRadius, 2), thistleCoreMat);
      head.add(core);

      const spikeGeo = new THREE.ConeGeometry(0.0016, headRadius * 0.85, 5);
      const count = 48;
      for (let i = 0; i < count; i++) {
        // Golden spiral distribution on sphere
        const phi = Math.acos(1 - 2 * (i + 0.5) / count);
        const theta = Math.PI * (1 + Math.sqrt(5)) * i;
        const dir = new THREE.Vector3(
          Math.sin(phi) * Math.cos(theta),
          Math.cos(phi),
          Math.sin(phi) * Math.sin(theta)
        );
        const sp = new THREE.Mesh(spikeGeo, spikeMat);
        sp.position.copy(dir).multiplyScalar(headRadius * 1.15);
        sp.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
        head.add(sp);
      }
      bouquet.add(head);
    }

    // Stem 1 (taller, angled softly left-up, passes cleanly through neck, doesn't block goldfish)
    addThistleStem([
      new THREE.Vector3(-0.022, 0.016, -0.008),
      new THREE.Vector3(-0.010, 0.085, -0.004),
      new THREE.Vector3(-0.002, 0.160, 0.000),
      new THREE.Vector3(-0.016, 0.245, 0.005),
      new THREE.Vector3(-0.026, 0.315, 0.008)
    ], 0.021);

    // Stem 2 (slightly shorter & leaning gently right-back)
    addThistleStem([
      new THREE.Vector3(-0.015, 0.018, 0.010),
      new THREE.Vector3(-0.004, 0.095, 0.004),
      new THREE.Vector3(0.004, 0.162, -0.001),
      new THREE.Vector3(0.024, 0.240, -0.010),
      new THREE.Vector3(0.045, 0.298, -0.016)
    ], 0.017);

    return bouquet;
  }

  function create() {
    const vaseRoot = new THREE.Group();
    vaseRoot.name = 'VaseGoldfishDOIY';
    vaseRoot.userData = {
      interactable: true,
      label: 'Vase Goldfish (DOIY • Walter Homestyle Lille)',
      detail: 'Verre soufflé main (13 × 22 cm) en forme de sac à poisson rouge, poisson sculpté en verre orange.'
    };

    // 1. Hand-blown clear glass vessel
    const glassGeo = buildGlassBagGeometry();
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      metalness: 0.0,
      roughness: 0.032,
      transmission: 0.96,
      ior: 1.515,
      thickness: 0.022,
      attenuationColor: new THREE.Color(0xf2faf8),
      attenuationDistance: 0.55,
      clearcoat: 1.0,
      clearcoatRoughness: 0.02,
      envMapIntensity: 1.65,
      specularIntensity: 1.0,
      transparent: true,
      opacity: 1.0,
      depthWrite: false
    });
    const glassMesh = new THREE.Mesh(glassGeo, glassMat);
    glassMesh.renderOrder = 3;
    glassMesh.castShadow = true;
    glassMesh.receiveShadow = false;
    vaseRoot.add(glassMesh);

    // Subtle specular glass highlight shell so edges read clearly even against bright rooms
    const rimHighlightMat = new THREE.MeshPhysicalMaterial({
      color: 0xeef8ff,
      metalness: 0.05,
      roughness: 0.04,
      transparent: true,
      opacity: 0.13,
      envMapIntensity: 2.2,
      depthWrite: false
    });
    const rimMesh = new THREE.Mesh(glassGeo, rimHighlightMat);
    rimMesh.scale.setScalar(1.002);
    rimMesh.renderOrder = 4;
    vaseRoot.add(rimMesh);

    // 2. Water inside lower half (with concave meniscus)
    const waterGeo = buildWaterGeometry();
    const waterMat = new THREE.MeshPhysicalMaterial({
      color: 0xeff9ff,
      metalness: 0.0,
      roughness: 0.02,
      transmission: 0.92,
      ior: 1.333,
      thickness: 0.05,
      transparent: true,
      opacity: 0.55,
      envMapIntensity: 1.35,
      depthWrite: false
    });
    const waterMesh = new THREE.Mesh(waterGeo, waterMat);
    waterMesh.renderOrder = 2;
    vaseRoot.add(waterMesh);

    // Subtle shimmering water meniscus ring highlight at y ~ 0.100m
    const meniscusPts = [];
    for (let i = 0; i <= 64; i++) {
      const th = (i / 64) * Math.PI * 2;
      const p = evalBagProfile(0.455, th);
      meniscusPts.push(new THREE.Vector3(p.x * 0.90, p.y, p.z * 0.90));
    }
    const meniscusCurve = new THREE.CatmullRomCurve3(meniscusPts, true);
    const meniscusMesh = new THREE.Mesh(
      new THREE.TubeGeometry(meniscusCurve, 64, 0.0009, 6, true),
      new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.45 })
    );
    meniscusMesh.renderOrder = 4;
    vaseRoot.add(meniscusMesh);

    // Tiny realistic micro-bubbles clinging near the bottom glass wall
    const bubbleMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.02,
      metalness: 0.1,
      transparent: true,
      opacity: 0.65
    });
    const bubbleCoords = [
      [-0.032, 0.032, 0.022, 0.0011],
      [-0.025, 0.048, 0.026, 0.0008],
      [0.030, 0.028, 0.018, 0.0012],
      [0.014, 0.075, 0.028, 0.0009],
      [-0.018, 0.082, -0.022, 0.0010],
      [0.028, 0.068, -0.016, 0.0008],
      [-0.038, 0.022, 0.012, 0.0013],
      [0.008, 0.025, 0.031, 0.0009],
      [0.035, 0.044, 0.010, 0.0007]
    ];
    bubbleCoords.forEach(([bx, by, bz, br]) => {
      const b = new THREE.Mesh(new THREE.SphereGeometry(br, 8, 8), bubbleMat);
      b.position.set(bx, by, bz);
      b.renderOrder = 2;
      vaseRoot.add(b);
    });

    // 3. The iconic 3D orange glass Goldfish (lower-right inside the bag, facing left!)
    const goldfish = buildGoldfishSculpture();
    goldfish.position.set(0.016, 0.056, 0.018);
    goldfish.rotation.set(0.05, -0.22, 0.08);
    goldfish.renderOrder = 1;
    vaseRoot.add(goldfish);

    // 4. Toggleable Globe Thistle bouquet (Walter Homestyle Photo #1!)
    const bouquet = buildThistleBouquet();
    vaseRoot.add(bouquet);

    vaseRoot.userData.bouquet = bouquet;
    vaseRoot.userData.water = waterMesh;
    vaseRoot.userData.meniscus = meniscusMesh;
    vaseRoot.userData.goldfish = goldfish;

    return vaseRoot;
  }

  return { create };
})();
