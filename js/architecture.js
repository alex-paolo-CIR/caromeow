// Architectural Shell for the Lille Apartment (11.4m x 5.5m x 4.0m height)
// Faithfully matches the user's floor plan (image.png)
window.AppArchitecture = (function () {
  const DIMS = {
    W: 11.4,   // West (0) to East (11.4)
    D: 5.5,    // North (0) to South (5.5)
    H: 4.0,    // Ceiling height: 4.0 m!
    wallT: 0.16,
    coreH: 2.85 // Central bath+kitchen timber-framed mezzanine core height inside 4m loft
  };

  function build(scene) {
    const group = new THREE.Group();
    group.name = 'Architecture';

    const parquet = AppTextures.createParquetTextures();
    const beamTex = AppTextures.createWoodTextures('beam');
    const oakTex = AppTextures.createWoodTextures('oak');
    const darkWoodTex = AppTextures.createWoodTextures('dark');
    const ceilTex = AppTextures.createWoodTextures('ceiling');
    const brickTex = AppTextures.createLilleBrickTextures(2.4, 1.5);
    const plasterTex = AppTextures.createPlasterTextures();
    const tileTex = AppTextures.createTileTextures();

    const mats = {
      parquet: new THREE.MeshStandardMaterial({
        map: parquet.map,
        bumpMap: parquet.bumpMap,
        bumpScale: 0.008,
        roughnessMap: parquet.roughnessMap,
        roughness: 0.48,
        metalness: 0.04
      }),
      beam: new THREE.MeshStandardMaterial({
        map: beamTex.map,
        bumpMap: beamTex.bumpMap,
        bumpScale: 0.024,
        roughness: 0.78,
        metalness: 0.02
      }),
      oak: new THREE.MeshStandardMaterial({
        map: oakTex.map,
        bumpMap: oakTex.bumpMap,
        bumpScale: 0.012,
        roughness: 0.52,
        metalness: 0.04
      }),
      darkWood: new THREE.MeshStandardMaterial({
        map: darkWoodTex.map,
        bumpMap: darkWoodTex.bumpMap,
        bumpScale: 0.016,
        roughness: 0.65,
        metalness: 0.03
      }),
      ceilingWood: new THREE.MeshStandardMaterial({
        map: ceilTex.map,
        bumpMap: ceilTex.bumpMap,
        bumpScale: 0.015,
        roughness: 0.75,
        metalness: 0.02
      }),
      brick: new THREE.MeshStandardMaterial({
        map: brickTex.map,
        bumpMap: brickTex.bumpMap,
        bumpScale: 0.032,
        roughness: 0.88,
        metalness: 0.02
      }),
      plaster: new THREE.MeshStandardMaterial({
        map: plasterTex.map,
        bumpMap: plasterTex.bumpMap,
        bumpScale: 0.008,
        roughness: 0.88,
        metalness: 0.0
      }),
      bathTile: new THREE.MeshStandardMaterial({
        map: tileTex.map,
        bumpMap: tileTex.bumpMap,
        bumpScale: 0.012,
        roughness: 0.3,
        metalness: 0.05
      }),
      bathFloor: new THREE.MeshStandardMaterial({
        color: 0xd8d2c7,
        roughness: 0.45,
        metalness: 0.04
      }),
      glass: (window.AppMobile && window.AppMobile.isMobile)
        ? new THREE.MeshPhysicalMaterial({
            color: 0xdcf0ff,
            roughness: 0.08,
            metalness: 0.05,
            clearcoat: 1.0,
            clearcoatRoughness: 0.05,
            transparent: true,
            opacity: 0.34,
            envMapIntensity: 1.35
          })
        : new THREE.MeshPhysicalMaterial({
            color: 0xdcf0ff,
            roughness: 0.06,
            metalness: 0.0,
            transmission: 0.88,
            transparent: true,
            opacity: 0.45,
            ior: 1.5
          }),
      brass: new THREE.MeshStandardMaterial({
        color: 0xc9a04c,
        roughness: 0.28,
        metalness: 0.86
      }),
      iron: new THREE.MeshStandardMaterial({
        color: 0x26292e,
        roughness: 0.45,
        metalness: 0.75
      })
    };

    function addBox(w, h, d, x, y, z, mat, parent, cast = true, recv = true) {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      mesh.position.set(x, y, z);
      mesh.castShadow = cast;
      mesh.receiveShadow = recv;
      (parent || group).add(mesh);
      return mesh;
    }

    // 1. FLOOR: Beige classic oak parquet + bathroom tiled floor patch
    const floor = new THREE.Mesh(new THREE.BoxGeometry(DIMS.W, 0.14, DIMS.D), mats.parquet);
    floor.position.set(DIMS.W / 2, -0.07, DIMS.D / 2);
    floor.receiveShadow = true;
    group.add(floor);

    // Bathroom floor tile inlay (x: 4.33..6.14, z: 0..3.75)
    const bathFloor = new THREE.Mesh(new THREE.BoxGeometry(1.81, 0.012, 3.75), mats.bathFloor);
    bathFloor.position.set(5.235, 0.006, 1.875);
    bathFloor.receiveShadow = true;
    group.add(bathFloor);

    // 2. NORTH WALL (z = 0) with 3 tall Lille windows!
    // Window 1 (Bedroom): x = 1.15..2.55 (width 1.40, y: 0.85..3.45)
    // Window 2 (Kitchen): x = 6.30..7.30 (width 1.00, y: 1.05..3.45)
    // Window 3 (Living):  x = 9.45..10.85 (width 1.40, y: 0.85..3.45)
    const northWallGroup = new THREE.Group();
    northWallGroup.name = 'NorthWall';
    group.add(northWallGroup);

    const windows = [
      { x1: 1.15, x2: 2.55, y1: 0.85, y2: 3.45, name: 'Fenêtre chambre' },
      { x1: 6.32, x2: 7.30, y1: 1.05, y2: 3.45, name: 'Fenêtre cuisine' },
      { x1: 9.45, x2: 10.85, y1: 0.85, y2: 3.45, name: 'Fenêtre salon' }
    ];

    // Solid piers between windows along z = -0.08
    const northSegs = [
      [0, 1.15],
      [2.55, 6.32],
      [7.30, 9.45],
      [10.85, DIMS.W]
    ];
    northSegs.forEach(([a, b]) => {
      addBox(b - a, DIMS.H, DIMS.wallT, (a + b) / 2, DIMS.H / 2, -DIMS.wallT / 2, mats.plaster, northWallGroup);
    });

    // Build window spandrels, lintels, wood frames, sills, mullions, panes & Lille cast-iron radiators
    windows.forEach((win) => {
      const ww = win.x2 - win.x1;
      const cx = (win.x1 + win.x2) / 2;
      const wh = win.y2 - win.y1;
      // Below window
      addBox(ww, win.y1, DIMS.wallT, cx, win.y1 / 2, -DIMS.wallT / 2, mats.plaster, northWallGroup);
      // Above window
      const topH = DIMS.H - win.y2;
      addBox(ww, topH, DIMS.wallT, cx, win.y2 + topH / 2, -DIMS.wallT / 2, mats.plaster, northWallGroup);

      // Chunky oak timber lintel above each window (Lille charm)
      addBox(ww + 0.34, 0.14, 0.22, cx, win.y2 + 0.07, -0.04, mats.beam, northWallGroup);

      // Deep oak windowsill (rebord en bois)
      addBox(ww + 0.18, 0.055, 0.28, cx, win.y1 + 0.025, 0.02, mats.oak, northWallGroup);

      // Outer wooden window frame
      const fT = 0.065;
      addBox(ww, fT, 0.12, cx, win.y1 + fT / 2 + 0.04, -0.05, mats.darkWood, northWallGroup);
      addBox(ww, fT, 0.12, cx, win.y2 - fT / 2, -0.05, mats.darkWood, northWallGroup);
      addBox(fT, wh, 0.12, win.x1 + fT / 2, (win.y1 + win.y2) / 2, -0.05, mats.darkWood, northWallGroup);
      addBox(fT, wh, 0.12, win.x2 - fT / 2, (win.y1 + win.y2) / 2, -0.05, mats.darkWood, northWallGroup);

      // Center vertical casement mullion + horizontal transoms (petits bois)
      addBox(0.055, wh, 0.09, cx, (win.y1 + win.y2) / 2, -0.05, mats.darkWood, northWallGroup);
      const transoms = [win.y1 + wh * 0.34, win.y1 + wh * 0.68];
      transoms.forEach((ty) => {
        addBox(ww - 0.1, 0.036, 0.06, cx, ty, -0.05, mats.darkWood, northWallGroup);
      });

      // Glass pane
      const pane = new THREE.Mesh(new THREE.PlaneGeometry(ww - 0.1, wh - 0.1), mats.glass);
      pane.position.set(cx, (win.y1 + win.y2) / 2, -0.06);
      northWallGroup.add(pane);

      // Vintage Lille cast-iron radiator under Bedroom & Living windows
      if (win.y1 <= 0.9) {
        const radW = ww * 0.72;
        const radGroup = new THREE.Group();
        radGroup.position.set(cx, 0.42, 0.09);
        const fins = 11;
        for (let f = 0; f < fins; f++) {
          const fx = -radW / 2 + (f / (fins - 1)) * radW;
          const fin = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.56, 0.10), mats.iron);
          fin.position.set(fx, 0, 0);
          fin.castShadow = true;
          radGroup.add(fin);
        }
        const barTop = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, radW + 0.08, 10), mats.iron);
        barTop.rotation.z = Math.PI / 2;
        barTop.position.set(0, 0.22, 0);
        radGroup.add(barTop);
        const barBot = barTop.clone();
        barBot.position.set(0, -0.22, 0);
        radGroup.add(barBot);
        northWallGroup.add(radGroup);
      }
    });

    // Subtle Vieux-Lille brick street facade visible outside the North windows!
    const outsideBackdrop = new THREE.Group();
    const farBrickTex = AppTextures.createLilleBrickTextures(8.0, 4.5);
    const farBrickMat = new THREE.MeshStandardMaterial({
      map: farBrickTex.map,
      bumpMap: farBrickTex.bumpMap,
      bumpScale: 0.02,
      roughness: 0.9
    });
    const acrossWall = new THREE.Mesh(new THREE.PlaneGeometry(26, 13), farBrickMat);
    acrossWall.position.set(DIMS.W / 2, 3.8, -8.2);
    outsideBackdrop.add(acrossWall);
    // Warm cream exterior window moldings on the building across the street
    for (let ox = -2; ox <= 13; ox += 2.6) {
      const fFrame = new THREE.Mesh(
        new THREE.PlaneGeometry(1.15, 2.1),
        new THREE.MeshStandardMaterial({ color: 0x3b4856, roughness: 0.35 })
      );
      fFrame.position.set(ox, 2.4, -8.14);
      outsideBackdrop.add(fFrame);
      const sill = new THREE.Mesh(
        new THREE.BoxGeometry(1.35, 0.14, 0.2),
        new THREE.MeshStandardMaterial({ color: 0xd8cfc0, roughness: 0.8 })
      );
      sill.position.set(ox, 1.32, -8.10);
      outsideBackdrop.add(sill);
    }
    group.add(outsideBackdrop);

    // 3. WEST WALL (x = 0, Bedroom headboard wall) — Authentic Lille Brick + Timber!
    addBox(DIMS.wallT, DIMS.H, DIMS.D + DIMS.wallT * 2, -DIMS.wallT / 2, DIMS.H / 2, DIMS.D / 2, mats.brick, group);
    // Lower oak wood wainscoting (lambris) on part of East wall & timber vertical framing on West wall
    addBox(0.14, DIMS.H, 0.14, 0.07, DIMS.H / 2, 0.07, mats.beam, group);
    addBox(0.14, DIMS.H, 0.14, 0.07, DIMS.H / 2, DIMS.D - 0.07, mats.beam, group);
    addBox(0.12, DIMS.H, 0.16, 0.06, DIMS.H / 2, 4.18, mats.beam, group);

    // 4. EAST WALL (x = 11.4, Living room & Mirror wall) — Warm lime plaster + oak wainscoting lower band
    addBox(DIMS.wallT, DIMS.H, DIMS.D + DIMS.wallT * 2, DIMS.W + DIMS.wallT / 2, DIMS.H / 2, DIMS.D / 2, mats.plaster, group);
    // Wooden dado rail & wainscoting lower 1.05m along East wall
    addBox(0.03, 1.05, DIMS.D, DIMS.W - 0.015, 0.525, DIMS.D / 2, mats.oak, group);
    addBox(0.06, 0.06, DIMS.D, DIMS.W - 0.03, 1.06, DIMS.D / 2, mats.darkWood, group);
    // Corner oak posts on East wall
    addBox(0.14, DIMS.H, 0.14, DIMS.W - 0.07, DIMS.H / 2, 0.07, mats.beam, group);
    addBox(0.14, DIMS.H, 0.14, DIMS.W - 0.07, DIMS.H / 2, DIMS.D - 0.07, mats.beam, group);

    // 5. SOUTH WALL (z = 5.5, Entrance door at x = 6.25..7.12) — Cutaway-capable group!
    const southWallGroup = new THREE.Group();
    southWallGroup.name = 'SouthWall';
    group.add(southWallGroup);

    const doorX1 = 6.25, doorX2 = 7.12, doorH = 2.25;
    addBox(doorX1, DIMS.H, DIMS.wallT, doorX1 / 2, DIMS.H / 2, DIMS.D + DIMS.wallT / 2, mats.plaster, southWallGroup);
    addBox(DIMS.W - doorX2, DIMS.H, DIMS.wallT, (doorX2 + DIMS.W) / 2, DIMS.H / 2, DIMS.D + DIMS.wallT / 2, mats.plaster, southWallGroup);
    addBox(doorX2 - doorX1, DIMS.H - doorH, DIMS.wallT, (doorX1 + doorX2) / 2, doorH + (DIMS.H - doorH) / 2, DIMS.D + DIMS.wallT / 2, mats.plaster, southWallGroup);

    // Entrance door frame & solid oak door (slightly ajar inward toward North-East, hinged on left)
    addBox(0.08, doorH + 0.06, 0.22, doorX1, doorH / 2, DIMS.D, mats.darkWood, southWallGroup);
    addBox(0.08, doorH + 0.06, 0.22, doorX2, doorH / 2, DIMS.D, mats.darkWood, southWallGroup);
    addBox(doorX2 - doorX1 + 0.16, 0.09, 0.22, (doorX1 + doorX2) / 2, doorH + 0.04, DIMS.D, mats.darkWood, southWallGroup);

    const entryDoorPivot = new THREE.Group();
    entryDoorPivot.position.set(doorX1 + 0.03, 0, DIMS.D - 0.02);
    entryDoorPivot.rotation.y = 0.22; // Slightly open welcoming angle (matching inward arc on plan)
    const entryLeaf = addBox(0.84, doorH - 0.03, 0.055, 0.42, (doorH - 0.03) / 2, 0, mats.darkWood, entryDoorPivot);
    // Decorative recessed wood panels
    addBox(0.60, 0.85, 0.068, 0.42, 1.62, 0, mats.oak, entryDoorPivot);
    addBox(0.60, 0.72, 0.068, 0.42, 0.62, 0, mats.oak, entryDoorPivot);
    // Brass door handle
    addBox(0.14, 0.025, 0.14, 0.74, 1.05, 0, mats.brass, entryDoorPivot);
    southWallGroup.add(entryDoorPivot);

    // Baseboards (oak plinthes) along perimeter walls
    addBox(DIMS.W, 0.11, 0.025, DIMS.W / 2, 0.055, 0.012, mats.oak, northWallGroup);
    addBox(0.025, 0.11, DIMS.D, 0.012, 0.055, DIMS.D / 2, mats.oak, group);
    addBox(0.025, 0.11, DIMS.D, DIMS.W - 0.012, 0.055, DIMS.D / 2, mats.oak, group);
    addBox(doorX1, 0.11, 0.025, doorX1 / 2, 0.055, DIMS.D - 0.012, mats.oak, southWallGroup);
    addBox(DIMS.W - doorX2, 0.11, 0.025, (doorX2 + DIMS.W) / 2, 0.055, DIMS.D - 0.012, mats.oak, southWallGroup);

    // 6. CENTRAL CORE: Salle de bain + Cuisine partition + South Entryway Closet Block
    // Exact coords from image.png:
    // - Bathroom left wall: x = 4.33, z = 0..3.75, door at z = 0.18..1.00 swinging outward West!
    // - Bathroom right wall (kitchen back wall): x = 6.14, z = 0..3.77
    // - Bathroom bottom wall: z = 3.75, x = 4.33..6.14
    // - South core block: x = 4.33..7.90, z = 3.77..4.42 (built-in oak entryway closet/partition)
    const coreH = DIMS.coreH;
    const pT = 0.11;

    // Bathroom West wall (x = 4.33): door opening z = 0.18..1.00, height 2.15m
    addBox(pT, coreH, 0.18, 4.33, coreH / 2, 0.09, mats.plaster, group);
    addBox(pT, coreH - 2.15, 0.82, 4.33, 2.15 + (coreH - 2.15) / 2, 0.59, mats.plaster, group);
    addBox(pT, coreH, 3.75 - 1.00, 4.33, coreH / 2, (1.00 + 3.75) / 2, mats.plaster, group);

    // Wood paneling accent on bedroom-facing side of bathroom wall
    addBox(0.025, coreH - 0.18, 2.55, 4.265, (coreH - 0.18) / 2, 2.38, mats.oak, group);

    // Bathroom door (hinged at z=0.18, swinging outward West into bedroom — exact match to plan!)
    const bathDoorPivot = new THREE.Group();
    bathDoorPivot.position.set(4.28, 0, 0.18);
    bathDoorPivot.rotation.y = -0.68; // Open ~39 deg outward into bedroom
    addBox(0.05, 2.12, 0.80, 0, 1.06, 0.40, mats.oak, bathDoorPivot);
    addBox(0.11, 0.024, 0.11, 0, 1.02, 0.70, mats.brass, bathDoorPivot);
    group.add(bathDoorPivot);
    // Door frame
    addBox(0.16, 2.18, 0.06, 4.33, 1.09, 0.16, mats.darkWood, group);
    addBox(0.16, 2.18, 0.06, 4.33, 1.09, 1.02, mats.darkWood, group);
    addBox(0.16, 0.07, 0.92, 4.33, 2.18, 0.59, mats.darkWood, group);

    // Bathroom East wall / Kitchen West wall (x = 6.14, z = 0..3.77)
    addBox(pT, coreH, 3.77, 6.14, coreH / 2, 1.885, mats.plaster, group);
    // Bathroom interior tiled walls
    addBox(0.015, coreH - 0.08, 3.64, 6.08, (coreH - 0.08) / 2, 1.88, mats.bathTile, group);
    addBox(0.015, coreH - 0.08, 2.66, 4.39, (coreH - 0.08) / 2, 2.37, mats.bathTile, group);
    addBox(1.70, coreH - 0.08, 0.015, 5.235, (coreH - 0.08) / 2, 0.015, mats.bathTile, group);
    addBox(1.70, coreH - 0.08, 0.015, 5.235, (coreH - 0.08) / 2, 3.69, mats.bathTile, group);

    // Bathroom South wall (z = 3.75, x = 4.33..6.14)
    addBox(1.88, coreH, pT, 5.235, coreH / 2, 3.75, mats.plaster, group);

    // Central core South entryway built-in oak closet block (x = 4.33..7.90, z = 3.77..4.42)
    const blockW = 7.90 - 4.33; // 3.57m
    const blockD = 4.42 - 3.77; // 0.65m
    addBox(blockW, coreH, blockD, 4.33 + blockW / 2, coreH / 2, 3.77 + blockD / 2, mats.plaster, group);
    // Wooden slatted oak closet doors facing South entryway (z = 4.43)
    const slatCount = 24;
    for (let s = 0; s < slatCount; s++) {
      const sx = 4.45 + (s / (slatCount - 1)) * (blockW - 0.24);
      addBox(0.055, coreH - 0.22, 0.03, sx, coreH / 2, 4.435, mats.oak, group);
    }
    // Coat niche / recessed bench shelf facing entryway
    addBox(1.15, 0.05, 0.34, 6.95, 0.88, 4.55, mats.beam, group);

    // Timber roof slab & crown beams on top of Bathroom + Entry Core (classic Lille loft cube!)
    // Covers bathroom (4.33..6.14, 0..4.42) + south closet (6.14..7.90, 3.77..4.42)
    addBox(1.94, 0.14, 4.52, 5.235, coreH + 0.07, 2.22, mats.beam, group);
    addBox(1.82, 0.14, 0.72, 7.02, coreH + 0.07, 4.10, mats.beam, group);

    // Structural oak posts rising from core corners all the way up to the 4.0m ceiling!
    const corePosts = [
      [4.33, 3.75],
      [4.33, 4.42],
      [6.14, 3.75],
      [6.14, 4.42],
      [7.86, 4.42],
      [7.86, 3.77]
    ];
    corePosts.forEach(([px, pz]) => {
      addBox(0.14, DIMS.H, 0.14, px, DIMS.H / 2, pz, mats.beam, group);
    });

    // Diagonal oak knee-braces (contrefiches lilloises!) near top of posts
    function addBrace(x, y, z, rx, ry, rz) {
      const brace = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.72, 0.10), mats.beam);
      brace.position.set(x, y, z);
      brace.rotation.set(rx, ry, rz);
      brace.castShadow = true;
      group.add(brace);
    }
    addBrace(4.33, 3.55, 4.10, 0.78, 0, 0);
    addBrace(7.86, 3.55, 4.10, 0.78, 0, 0);
    addBrace(4.65, 3.55, 4.42, 0, 0, -0.78);
    addBrace(7.52, 3.55, 4.42, 0, 0, 0.78);
    addBrace(0.32, 3.55, 4.18, 0, 0, -0.78);
    addBrace(DIMS.W - 0.32, 3.55, 2.35, 0, 0, 0.78);

    // 7. 4.0m HIGH LILLE TIMBER CEILING & EXPOSED BEAMS (toggleable for overview!)
    const ceilingGroup = new THREE.Group();
    ceilingGroup.name = 'CeilingAndBeams';
    group.add(ceilingGroup);

    // Upper wooden ceiling deck at y = 4.04
    const ceilDeck = addBox(DIMS.W + 0.3, 0.08, DIMS.D + 0.3, DIMS.W / 2, DIMS.H + 0.04, DIMS.D / 2, mats.ceilingWood, ceilingGroup, false, true);
    ceilDeck.name = 'CeilingDeck';

    // Massive primary oak beams (poutres maîtresses) running North-South every ~1.9m
    const beamXs = [0.22, 2.15, 4.33, 6.14, 7.86, 9.65, 11.18];
    beamXs.forEach((bx) => {
      addBox(0.24, 0.28, DIMS.D + 0.1, bx, DIMS.H - 0.14, DIMS.D / 2, mats.beam, ceilingGroup);
    });

    // Longitudinal oak purlin / ridge beam running East-West across the whole 11.4m loft!
    addBox(DIMS.W, 0.22, 0.22, DIMS.W / 2, DIMS.H - 0.36, 2.75, mats.beam, ceilingGroup);

    // Secondary cross-joists (solives) running East-West every 0.62m along ceiling!
    for (let z = 0.45; z < DIMS.D - 0.2; z += 0.65) {
      addBox(DIMS.W, 0.11, 0.09, DIMS.W / 2, DIMS.H - 0.055, z, mats.darkWood, ceilingGroup, false, true);
    }

    scene.add(group);
    return {
      DIMS,
      group,
      mats,
      ceilingGroup,
      ceilDeck,
      southWallGroup,
      northWallGroup
    };
  }

  return { DIMS, build };
})();
