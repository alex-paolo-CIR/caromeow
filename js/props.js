// Pepper Spray Canisters, Complete Floor-Plan Furniture & Random Cozy Lille Decor
window.AppProps = (function () {
  function build(scene, arch) {
    const propsGroup = new THREE.Group();
    propsGroup.name = 'FurnitureAndDecor';
    scene.add(propsGroup);

    const pepperSprays = [];
    const interactables = [];

    const mats = {
      oak: arch.mats.oak,
      beam: arch.mats.beam,
      darkWood: arch.mats.darkWood,
      brass: arch.mats.brass,
      iron: arch.mats.iron,
      whiteCeramic: new THREE.MeshStandardMaterial({ color: 0xf6f4ef, roughness: 0.16, metalness: 0.05 }),
      chrome: new THREE.MeshStandardMaterial({ color: 0xd9dee3, roughness: 0.14, metalness: 0.92 }),
      matteBlack: new THREE.MeshStandardMaterial({ color: 0x202227, roughness: 0.55, metalness: 0.2 }),
      sageKitchen: new THREE.MeshStandardMaterial({ color: 0x3b4d44, roughness: 0.55, metalness: 0.05 }),
      sofaFabric: new THREE.MeshStandardMaterial({ color: 0xb66242, roughness: 0.92, metalness: 0.0 }), // Warm terracotta velvet
      linenCream: new THREE.MeshStandardMaterial({ color: 0xebe3d5, roughness: 0.9 }),
      linenOchre: new THREE.MeshStandardMaterial({ color: 0xd49c54, roughness: 0.88 }),
      linenNavy: new THREE.MeshStandardMaterial({ color: 0x2f435a, roughness: 0.88 }),
      linenOlive: new THREE.MeshStandardMaterial({ color: 0x5c6e54, roughness: 0.9 }),
      terracotta: new THREE.MeshStandardMaterial({ color: 0xb95f3c, roughness: 0.78 }),
      foliage: new THREE.MeshStandardMaterial({ color: 0x36643d, roughness: 0.62, side: THREE.DoubleSide }),
      foliageLight: new THREE.MeshStandardMaterial({ color: 0x4c824c, roughness: 0.6, side: THREE.DoubleSide }),
      soil: new THREE.MeshStandardMaterial({ color: 0x3a281d, roughness: 0.95 }),
      warmLampShade: new THREE.MeshStandardMaterial({
        color: 0xfff4dd,
        emissive: 0xffc978,
        emissiveIntensity: 0.75,
        roughness: 0.35
      }),
      lampBulb: new THREE.MeshStandardMaterial({
        color: 0xfff8e6,
        emissive: 0xffcb74,
        emissiveIntensity: 2.2,
        roughness: 0.1
      })
    };

    function addBox(w, h, d, x, y, z, mat, parent, cast = true) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      m.position.set(x, y, z);
      m.castShadow = cast;
      m.receiveShadow = true;
      (parent || propsGroup).add(m);
      return m;
    }

    function addCyl(rt, rb, h, segs, x, y, z, mat, parent, cast = true) {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, segs), mat);
      m.position.set(x, y, z);
      m.castShadow = cast;
      m.receiveShadow = true;
      (parent || propsGroup).add(m);
      return m;
    }

    // =========================================================================
    // 1. PEPPER SPRAY CANISTER FACTORY ("petites bombes au poivre un peu partout")
    // =========================================================================
    const pepperLabels = {
      black: AppTextures.createPepperLabelTexture('black'),
      red: AppTextures.createPepperLabelTexture('red'),
      silver: AppTextures.createPepperLabelTexture('silver')
    };
    const pepperCapRed = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.35, metalness: 0.1 });
    const pepperCapBlack = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.4, metalness: 0.15 });
    const pepperMetal = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.25, metalness: 0.88 });
    const pepperRingHighlightMat = new THREE.MeshBasicMaterial({
      color: 0xff3b30,
      transparent: true,
      opacity: 0.0,
      side: THREE.DoubleSide
    });

    function createPepperSpray(variant, spotName, scale = 1.0) {
      const g = new THREE.Group();
      g.name = 'PepperSpray_' + spotName;
      g.userData = {
        interactable: true,
        isPepperSpray: true,
        label: 'Bombe au poivre OC (50 ml)',
        detail: `Emplacement : ${spotName}`
      };

      const r = 0.0175;
      const bodyH = 0.088;

      // Cylindrical body with crisp label
      const bodyMat = new THREE.MeshStandardMaterial({
        map: pepperLabels[variant] || pepperLabels.black,
        roughness: 0.36,
        metalness: 0.28
      });
      const body = new THREE.Mesh(new THREE.CylinderGeometry(r, r, bodyH, 24, 1, true), bodyMat);
      body.position.y = bodyH / 2 + 0.002;
      body.castShadow = true;
      g.add(body);

      // Metallic bottom base & top tapered shoulder
      const base = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.98, r * 0.92, 0.005, 20), pepperMetal);
      base.position.y = 0.0025;
      g.add(base);

      const shoulder = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.52, r, 0.013, 20), pepperMetal);
      shoulder.position.y = bodyH + 0.0085;
      g.add(shoulder);

      // Crimp collar
      const crimp = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.56, r * 0.56, 0.005, 18), pepperMetal);
      crimp.position.y = bodyH + 0.016;
      g.add(crimp);

      // Flip-top safety cap housing (black or red)
      const capMat = variant === 'red' ? pepperCapBlack : pepperCapRed;
      const capBase = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.96, r * 0.98, 0.026, 20), capMat);
      capBase.position.y = bodyH + 0.025;
      capBase.castShadow = true;
      g.add(capBase);

      // Hinged flip-top safety guard dome on top
      const flipGuard = new THREE.Mesh(new THREE.BoxGeometry(r * 1.45, 0.011, r * 1.6), capMat);
      flipGuard.position.set(0, bodyH + 0.040, -0.001);
      flipGuard.rotation.x = -0.15;
      g.add(flipGuard);

      // Internal red/white spray actuator nozzle peeking forward (+Z)
      const actuator = new THREE.Mesh(
        new THREE.CylinderGeometry(0.0055, 0.006, 0.012, 12),
        variant === 'red' ? pepperCapRed : pepperCapBlack
      );
      actuator.position.set(0, bodyH + 0.032, 0.003);
      g.add(actuator);
      const nozzleDot = new THREE.Mesh(new THREE.CylinderGeometry(0.0022, 0.0022, 0.004, 10), pepperMetal);
      nozzleDot.rotation.x = Math.PI / 2;
      nozzleDot.position.set(0, bodyH + 0.034, r * 0.95);
      g.add(nozzleDot);

      // Keyring clip at the back/top edge
      const keyring = new THREE.Mesh(new THREE.TorusGeometry(0.0085, 0.0012, 8, 18), pepperMetal);
      keyring.position.set(0, bodyH + 0.032, -r * 1.15);
      keyring.rotation.y = Math.PI / 2;
      g.add(keyring);

      // Optional locator beacon ring (shown when user toggles "Repérer les bombes")
      const beacon = new THREE.Mesh(new THREE.RingGeometry(0.038, 0.056, 24), pepperRingHighlightMat);
      beacon.rotation.x = -Math.PI / 2;
      beacon.position.y = 0.004;
      g.add(beacon);

      g.scale.setScalar(scale);
      pepperSprays.push({ mesh: g, spotName, beacon });
      interactables.push(g);
      return g;
    }

    function placePepperSpray(x, y, z, variant, spotName, opts = {}) {
      const p = createPepperSpray(variant, spotName, opts.scale || 1.0);
      p.position.set(x, y, z);
      p.rotation.set(opts.rx || 0, opts.ry || 0, opts.rz || 0);
      propsGroup.add(p);
      return p;
    }

    // =========================================================================
    // 2. HELPER: POTTED INDOOR PLANTS & FRAMED WALL ART
    // =========================================================================
    function addPottedPlant(x, y, z, scale = 1.0, trailing = false) {
      const g = new THREE.Group();
      g.position.set(x, y, z);
      const pot = addCyl(0.14 * scale, 0.10 * scale, 0.24 * scale, 18, 0, 0.12 * scale, 0, mats.terracotta, g);
      addCyl(0.125 * scale, 0.125 * scale, 0.02 * scale, 16, 0, 0.22 * scale, 0, mats.soil, g, false);

      const leafCount = trailing ? 14 : 11;
      for (let i = 0; i < leafCount; i++) {
        const ang = (i / leafCount) * Math.PI * 2 + (i * 0.4);
        const leafGroup = new THREE.Group();
        leafGroup.position.set(0, 0.23 * scale, 0);
        leafGroup.rotation.y = ang;

        const h = (trailing ? 0.12 : 0.22 + (i % 3) * 0.11) * scale;
        const tilt = trailing ? 1.7 + (i % 3) * 0.35 : 0.35 + (i % 4) * 0.16;

        const stem = new THREE.Mesh(
          new THREE.CylinderGeometry(0.005 * scale, 0.007 * scale, h, 6),
          mats.foliage
        );
        stem.position.set(0, h * 0.5, 0);
        stem.rotation.z = tilt;
        stem.position.x = Math.sin(tilt) * h * 0.45;
        leafGroup.add(stem);

        const leafShape = new THREE.Shape();
        leafShape.moveTo(0, 0);
        leafShape.quadraticCurveTo(0.065 * scale, 0.05 * scale, 0.0, 0.145 * scale);
        leafShape.quadraticCurveTo(-0.065 * scale, 0.05 * scale, 0, 0);
        const leafGeo = new THREE.ShapeGeometry(leafShape, 8);
        const leaf = new THREE.Mesh(leafGeo, i % 2 === 0 ? mats.foliage : mats.foliageLight);
        leaf.position.set(Math.sin(tilt) * h * 0.9, Math.cos(tilt) * h * 0.85, 0);
        leaf.rotation.set(0.4, 0, tilt - 0.3);
        leaf.castShadow = true;
        leafGroup.add(leaf);
        g.add(leafGroup);
      }
      propsGroup.add(g);
      return g;
    }

    function addFramedPoster(x, y, z, ry, w, h, theme) {
      const g = new THREE.Group();
      g.position.set(x, y, z);
      g.rotation.y = ry;
      addBox(w + 0.05, h + 0.05, 0.025, 0, 0, 0, mats.darkWood, g);
      const art = new THREE.Mesh(
        new THREE.PlaneGeometry(w, h),
        new THREE.MeshStandardMaterial({ map: AppTextures.createPosterTexture(theme), roughness: 0.45 })
      );
      art.position.z = 0.015;
      g.add(art);
      propsGroup.add(g);
    }

    function addPendantLamp(x, z, dropY, shadeColor = 0x26292e) {
      const g = new THREE.Group();
      const ceilingY = arch.DIMS.H - 0.05;
      const cordLen = ceilingY - dropY;
      // Ceiling rose
      addCyl(0.06, 0.06, 0.03, 14, x, ceilingY - 0.015, z, mats.matteBlack, g, false);
      // Black braided cord
      addCyl(0.005, 0.005, cordLen, 8, x, dropY + cordLen / 2, z, mats.matteBlack, g, false);
      // Brass socket + industrial dome shade
      addCyl(0.024, 0.024, 0.06, 12, x, dropY + 0.05, z, mats.brass, g, false);
      const shadeMat = new THREE.MeshStandardMaterial({
        color: shadeColor,
        roughness: 0.35,
        metalness: 0.55,
        side: THREE.DoubleSide
      });
      const shade = new THREE.Mesh(new THREE.ConeGeometry(0.19, 0.16, 24, 1, true), shadeMat);
      shade.position.set(x, dropY, z);
      shade.castShadow = true;
      g.add(shade);
      // Warm glowing Edison bulb
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.036, 14, 14), mats.lampBulb);
      bulb.position.set(x, dropY - 0.03, z);
      g.add(bulb);
      propsGroup.add(g);
    }

    function addBookStack(x, y, z, count, ry = 0) {
      const colors = [0x9b3a2e, 0x2e4c68, 0xd8a148, 0x3f634c, 0x6b4c6e, 0xe2d4be];
      const g = new THREE.Group();
      g.position.set(x, y, z);
      g.rotation.y = ry;
      let curY = 0;
      for (let i = 0; i < count; i++) {
        const bh = 0.024 + (i % 2) * 0.008;
        const bm = new THREE.MeshStandardMaterial({ color: colors[i % colors.length], roughness: 0.78 });
        const b = addBox(0.16 - i * 0.006, bh, 0.22 - i * 0.006, (i % 2) * 0.006, curY + bh / 2, 0, bm, g);
        b.rotation.y = (i - 1) * 0.08;
        curY += bh;
      }
      propsGroup.add(g);
    }

    // =========================================================================
    // 3. The long side of the dining table sits flush against the cabinet under the oak lip.
    // =========================================================================
    const pW = .65, pL = 2.86, pH = .91, cabinetX = 7.575, cabinetZ = 2.34;
    const tableGroup = new THREE.Group();
    tableGroup.name = 'DiningTable';
    const tableW = 1.48, tableD = .96, tableH = .76;
    const tableX = cabinetX + (pW - .04)/2 + tableD/2, tableZ = cabinetZ;
    tableGroup.rotation.y = Math.PI / 2;
    tableGroup.position.set(tableX, 0, tableZ);

    // Solid oak tabletop with chamfered apron
    addBox(tableW, 0.048, tableD, 0, tableH - 0.024, 0, mats.oak, tableGroup);
    addBox(tableW - 0.14, 0.065, tableD - 0.14, 0, tableH - 0.07, 0, mats.darkWood, tableGroup);
    // 4 tapered solid oak legs
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => {
      const leg = addCyl(0.032, 0.022, tableH - 0.04, 12, sx * (tableW / 2 - 0.09), (tableH - 0.04) / 2, sz * (tableD / 2 - 0.09), mats.darkWood, tableGroup);
      leg.rotation.z = -sx * 0.04;
      leg.rotation.x = sz * 0.04;
    });

    // Warm natural taupe linen table runner
    const runnerMat = new THREE.MeshStandardMaterial({ color: 0xbfa98e, roughness: 0.92 });
    addBox(tableW * 0.86, 0.004, 0.36, 0, tableH + 0.002, 0, runnerMat, tableGroup, false);

    // Subtle tabletop styling (ceramic mug, notebook & cozy candle)
    addCyl(0.045, 0.038, 0.095, 16, -0.34, tableH + 0.048, 0.18, mats.whiteCeramic, tableGroup);
    addCyl(0.048, 0.048, 0.005, 16, -0.34, tableH + 0.003, 0.18, mats.oak, tableGroup, false);
    addBox(0.22, 0.012, 0.28, 0.38, tableH + 0.008, -0.18, mats.linenNavy, tableGroup);
    addBox(0.18, 0.006, 0.23, 0.39, tableH + 0.017, -0.17, mats.linenCream, tableGroup);

    // 4 Stylish oak & black dining chairs around the table
    function addChair(cx, cz, ry) {
      const c = new THREE.Group();
      c.position.set(cx, 0, cz);
      c.rotation.y = ry;
      addBox(0.44, 0.038, 0.43, 0, 0.45, 0, mats.oak, c);
      [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]].forEach(([lx, lz]) => {
        addCyl(0.016, 0.013, 0.45, 8, lx, 0.225, lz, mats.darkWood, c);
      });
      // Curved backrest uprights + top slat
      addCyl(0.015, 0.015, 0.42, 8, -0.17, 0.65, -0.19, mats.darkWood, c);
      addCyl(0.015, 0.015, 0.42, 8, 0.17, 0.65, -0.19, mats.darkWood, c);
      addBox(0.42, 0.14, 0.025, 0, 0.78, -0.19, mats.oak, c);
      tableGroup.add(c);
    }
    // Two seats on the open side and one at each end.
    addChair(-tableW/2 - .095, .055, Math.PI/2 - .04);
    addChair( tableW/2 + .105, .035, -Math.PI/2 + .07);
    addChair(-0.34, 0.64, Math.PI - 0.10);
    addChair(0.38, 0.60, Math.PI + 0.15);

    propsGroup.add(tableGroup);

    // Warm pendant light hanging from 4m ceiling above the dining table.
    addPendantLamp(tableX, tableZ, 2.28, 0x24262b);

    // =========================================================================
    // 4. KITCHEN ("cuisine" + "plan de travail" + "poubelle")
    // =========================================================================
    const kitchenGroup = new THREE.Group();
    kitchenGroup.name = 'Kitchen';

    // A) Wall counter strip along bathroom East wall (x = 6.20..6.68, z = 1.08..3.52)
    addBox(0.48, 0.88, 2.44, 6.44, 0.44, 2.30, mats.sageKitchen, kitchenGroup);
    addBox(0.50, 0.04, 2.46, 6.45, 0.90, 2.30, mats.oak, kitchenGroup);
    // Stainless steel kitchen sink & gooseneck faucet
    addBox(0.38, 0.02, 0.56, 6.45, 0.92, 1.65, mats.chrome, kitchenGroup, false);
    addBox(0.32, 0.03, 0.48, 6.45, 0.915, 1.65, mats.matteBlack, kitchenGroup, false);
    addCyl(0.012, 0.014, 0.28, 10, 6.28, 1.05, 1.65, mats.chrome, kitchenGroup);
    addBox(0.14, 0.016, 0.016, 6.34, 1.18, 1.65, mats.chrome, kitchenGroup);

    // 2-burner black induction cooktop + copper saucepan
    addBox(0.38, 0.012, 0.58, 6.45, 0.925, 2.75, mats.matteBlack, kitchenGroup, false);
    addCyl(0.085, 0.085, 0.09, 18, 6.44, 0.975, 2.62, mats.terracotta, kitchenGroup);
    addCyl(0.01, 0.01, 0.16, 8, 6.56, 1.00, 2.62, mats.darkWood, kitchenGroup).rotation.z = Math.PI / 2;

    // Kitchen tile backsplash & open oak wall shelves along x=6.21
    addBox(0.018, 0.62, 2.44, 6.205, 1.23, 2.30, arch.mats.bathTile, kitchenGroup, false);
    addBox(0.22, 0.032, 1.95, 6.31, 1.62, 2.30, mats.oak, kitchenGroup);
    addBox(0.22, 0.032, 1.95, 6.31, 2.02, 2.30, mats.oak, kitchenGroup);
    // Jars & plates on upper kitchen shelves
    for (let j = 0; j < 5; j++) {
      addCyl(0.042, 0.042, 0.12, 12, 6.32, 1.70, 1.55 + j * 0.22, j % 2 ? mats.whiteCeramic : mats.terracotta, kitchenGroup);
    }

    // B) Long "plan de travail" peninsula (exact plan coords: x = 7.25..7.90, z = 0.91..3.77!)
    addBox(pW - 0.04, pH - 0.045, pL - 0.04, cabinetX, (pH - 0.045) / 2, cabinetZ, mats.sageKitchen, kitchenGroup);
    // Thick warm butcher-block oak countertop overhanging slightly toward dining room
    addBox(pW + 0.08, 0.048, pL + 0.04, cabinetX + .02, pH - 0.024, cabinetZ, mats.oak, kitchenGroup);
    // Brass cabinet handles on kitchen side
    for (let h = 0; h < 4; h++) {
      addBox(0.02, 0.14, 0.018, 7.25, 0.65, 1.25 + h * 0.68, mats.brass, kitchenGroup, false);
    }

    // Detailed Barista Espresso machine, wooden cutting board, baguette & fruit bowl on plan de travail
    addBox(0.24, 0.28, 0.26, 7.56, pH + 0.14, 1.28, mats.matteBlack, kitchenGroup);
    addBox(0.20, 0.08, 0.24, 7.54, pH + 0.25, 1.28, mats.chrome, kitchenGroup);
    addBox(0.22, 0.025, 0.24, 7.56, pH + 0.015, 1.28, mats.chrome, kitchenGroup); // Drip tray
    addCyl(0.032, 0.030, 0.035, 14, 7.64, pH + 0.20, 1.28, mats.chrome, kitchenGroup); // Grouphead
    addCyl(0.008, 0.008, 0.10, 8, 7.70, pH + 0.195, 1.28, mats.darkWood, kitchenGroup).rotation.z = Math.PI / 2; // Portafilter handle
    addCyl(0.028, 0.022, 0.052, 12, 7.64, pH + 0.055, 1.28, mats.whiteCeramic, kitchenGroup); // Espresso cup
    // Cutting board + baguette (shifted slightly north so the center of the kitchen counter is ready for Caro's surprise!)
    addBox(0.28, 0.02, 0.38, 7.56, pH + 0.01, 1.84, mats.beam, kitchenGroup);
    const baguette = addCyl(0.030, 0.028, 0.38, 12, 7.56, pH + 0.043, 1.84, mats.linenOchre, kitchenGroup);
    baguette.rotation.x = Math.PI / 2;
    baguette.rotation.z = 0.18;

    // HERO: VASE GOLDFISH DOIY — centered on the kitchen plan de travail (hidden until cat tells Caro!)
    const giftPos = new THREE.Vector3(7.60, pH, 2.52);
    const goldfishVase = GoldfishVase.create();
    goldfishVase.position.set(giftPos.x, giftPos.y + 0.0115, giftPos.z);
    goldfishVase.rotation.y = 0.94; // Angled toward the kitchen approach & dining side
    propsGroup.add(goldfishVase);
    interactables.push(goldfishVase);
    // Fruit bowl with oranges
    const bowl = addCyl(0.13, 0.07, 0.07, 18, 7.62, pH + 0.035, 3.15, mats.whiteCeramic, kitchenGroup);
    [[0, 0], [0.05, 0.03], [-0.04, 0.04], [0.02, -0.05]].forEach(([ox, oz]) => {
      const orange = new THREE.Mesh(
        new THREE.SphereGeometry(0.036, 12, 12),
        new THREE.MeshStandardMaterial({ color: 0xea6d1f, roughness: 0.45 })
      );
      orange.position.set(7.62 + ox, pH + 0.075, 3.15 + oz);
      kitchenGroup.add(orange);
    });

    // C) "poubelle" (Trash bin tucked inside south end of kitchen alley, x=7.02, z=3.48!)
    const binGroup = new THREE.Group();
    binGroup.position.set(7.02, 0, 3.48);
    binGroup.userData = { interactable: true, label: 'Poubelle cuisine', detail: 'Poubelle à pédale noir mat & inox.' };
    addCyl(0.155, 0.145, 0.56, 20, 0, 0.28, 0, mats.matteBlack, binGroup);
    addCyl(0.16, 0.16, 0.035, 20, 0, 0.57, 0, mats.chrome, binGroup);
    addBox(0.08, 0.02, 0.06, -0.15, 0.03, 0, mats.chrome, binGroup); // Foot pedal
    kitchenGroup.add(binGroup);
    interactables.push(binGroup);

    // Pendant lamps over kitchen peninsula
    addPendantLamp(7.58, 1.65, 2.45, 0xc9a04c);
    addPendantLamp(7.58, 3.05, 2.45, 0xc9a04c);
    propsGroup.add(kitchenGroup);

    // =========================================================================
    // 5. LIVING ROOM ("etagere" + "mirroir" + "canapé" + rug + coffee table)
    // =========================================================================
    // A) "etagere" (Tall industrial oak & iron bookshelf against North wall, x=8.05..9.35, z=0.05..0.45)
    const shelfGroup = new THREE.Group();
    shelfGroup.position.set(8.70, 0, 0.24);
    const shW = 1.28, shD = 0.36, shH = 2.25;
    [[-shW / 2, -shD / 2], [shW / 2, -shD / 2], [-shW / 2, shD / 2], [shW / 2, shD / 2]].forEach(([px, pz]) => {
      addBox(0.032, shH, 0.032, px, shH / 2, pz, mats.iron, shelfGroup);
    });
    const shelfLevels = [0.18, 0.62, 1.06, 1.50, 1.94, 2.24];
    shelfLevels.forEach((sy, idx) => {
      addBox(shW, 0.032, shD, 0, sy, 0, mats.oak, shelfGroup);
      // Decorate shelves with books, vinyl records, ceramic vases, turntable
      if (idx === 1) {
        // Row of vinyl records!
        const vColors = [0xd9534f, 0x2c3e50, 0xf0ad4e, 0x5cb85c, 0x3b5998, 0xe8d5b7];
        for (let v = 0; v < 14; v++) {
          const vm = new THREE.MeshStandardMaterial({ color: vColors[v % vColors.length], roughness: 0.65 });
          addBox(0.016, 0.31, 0.31, -0.52 + v * 0.028, sy + 0.17, 0, vm, shelfGroup);
        }
        // Compact wooden turntable on right side of shelf
        addBox(0.40, 0.07, 0.32, 0.32, sy + 0.05, 0, mats.darkWood, shelfGroup);
        addCyl(0.135, 0.135, 0.008, 24, 0.30, sy + 0.09, 0, mats.matteBlack, shelfGroup);
      } else if (idx === 2 || idx === 3) {
        const bColors = [0xa83e32, 0x2a4a66, 0xdca54b, 0x3d634a, 0x7c536f, 0xefe5d4, 0x343a40];
        for (let b = 0; b < 11; b++) {
          const bh = 0.21 + (b % 3) * 0.04;
          const bm = new THREE.MeshStandardMaterial({ color: bColors[(b + idx * 2) % bColors.length], roughness: 0.78 });
          addBox(0.032, bh, 0.19, -0.50 + b * 0.055 + (idx === 3 ? 0.35 : 0), sy + bh / 2 + 0.016, 0.02, bm, shelfGroup);
        }
      }
    });
    propsGroup.add(shelfGroup);
    // Trailing potted plant on top of etagere
    addPottedPlant(8.35, 2.26, 0.24, 0.72, true);

    // B) "mirroir" (Tall arched solid-oak & brass mirror against East wall, x=11.34, z=3.62!)
    const mirrorGroup = new THREE.Group();
    mirrorGroup.position.set(11.33, 0, 3.62);
    mirrorGroup.rotation.y = -Math.PI / 2;
    mirrorGroup.userData = { interactable: true, label: 'Grand miroir mural', detail: 'Miroir arche en chêne et laiton.' };
    // Frame + mirror glass
    const mirW = 0.92, mirH = 1.95;
    addBox(mirW + 0.09, mirH + 0.09, 0.045, 0, 1.18, 0, mats.darkWood, mirrorGroup);
    addBox(mirW + 0.04, mirH + 0.04, 0.052, 0, 1.18, 0.004, mats.brass, mirrorGroup);
    const mirrorSurface = new THREE.Mesh(
      new THREE.PlaneGeometry(mirW - 0.02, mirH - 0.02),
      new THREE.MeshStandardMaterial({
        color: 0xeaf2f7,
        roughness: 0.03,
        metalness: 0.96,
        envMapIntensity: 1.8
      })
    );
    mirrorSurface.position.set(0, 1.18, 0.032);
    mirrorGroup.add(mirrorSurface);
    propsGroup.add(mirrorGroup);
    interactables.push(mirrorGroup);

    // Compact two-seater facing the dining area.
    const sofaGroup = new THREE.Group();
    sofaGroup.name = 'Canape';
    const sofaW = 1.84, sofaD = .84;
    sofaGroup.position.set(10.12, 0, 4.96);
    sofaGroup.rotation.y = Math.PI;
    propsGroup.add(sofaGroup);

    // Lp surfaces keep flat contact areas but round off the sides of each cushion.
    // Analytic normals keep the six panels continuous at every edge.
    const piping = new THREE.MeshStandardMaterial({ color:0x763018, roughness:.92 });
    const fabric = mats.sofaFabric;
    const frame = fabric.clone();
    frame.color.multiplyScalar(.69);
    function upholstered(w, h, d, x, y, z, material, power, seam) {
      const geo = new THREE.BoxGeometry(2, 2, 2, 12, 12, 12);
      const { position, normal } = geo.attributes;
      const n = new THREE.Vector3();
      const slope = v => Math.sign(v) * Math.pow(Math.abs(v), power - 1);
      const radius = (a,b,c) => Math.pow(Math.abs(a)**power + Math.abs(b)**power + Math.abs(c)**power, -1/power);
      for (let i=0; i<position.count; i++) {
        const a=position.getX(i), b=position.getY(i), c=position.getZ(i);
        const r=radius(a,b,c)*.5;
        position.setXYZ(i, a*w*r, b*h*r, c*d*r);
        n.set(slope(a)/w, slope(b)/h, slope(c)/d).normalize();
        normal.setXYZ(i, n.x, n.y, n.z);
      }
      const cushion = new THREE.Mesh(geo, material);
      cushion.position.set(x,y,z);
      cushion.castShadow = cushion.receiveShadow = true;
      sofaGroup.add(cushion);
      if (seam) {
        const points = [];
        for (let i=0; i<64; i++) {
          const angle=i*Math.PI/32, a=Math.cos(angle), b=Math.sin(angle);
          const r=radius(a,b,0)*.5;
          points.push(seam==='seat' ? new THREE.Vector3(w*a*r,0,d*b*r)
                                    : new THREE.Vector3(w*a*r,h*b*r,0));
        }
        const curve=new THREE.CatmullRomCurve3(points,true);
        cushion.add(new THREE.Mesh(new THREE.TubeGeometry(curve,80,.0026,5,true),piping));
      }
      return cushion;
    }

    upholstered(sofaW,.21,sofaD,0,.185,0,frame,5.5);
    upholstered(1.78,.57,.17,0,.495,-.335,frame,4.5);
    for (const side of [-1,1]) {
      for (const end of [-1,1]) {
        addCyl(.045,.033,.122,14,side*.73,.061,end*.29,mats.darkWood,sofaGroup);
      }
      upholstered(.238,.51,.82,side*.801,.422,.003,fabric,3.35);
      upholstered(.699,.226,.706,side*.349,.358,.064,fabric,4.3,'seat');
      const back = upholstered(.733,.505,.244,side*.36,.614,-.172,fabric,3.55,'back');
      back.rotation.set(-.19, -side*.035, side*.018);
    }
    const p1 = upholstered(.365,.36,.175,-.518,.582,.066,mats.linenCream,2.85);
    p1.rotation.set(-.32,.42,.20);
    const p2 = upholstered(.375,.35,.17,.51,.586,.043,mats.linenOchre,2.85);
    p2.rotation.set(-.29,-.32,-.21);
    const p3 = upholstered(.338,.269,.148,.306,.558,.17,mats.linenNavy,2.75);
    p3.rotation.set(-.32,-.15,.12);

    // Woven Berber rug
    const rug1 = new THREE.Mesh(
      new THREE.BoxGeometry(2.35, 0.012, 1.65),
      new THREE.MeshStandardMaterial({ map: AppTextures.createRugTexture('berber'), roughness: 0.95 })
    );
    rug1.position.set(10.05, 0.006, 4.18);
    rug1.receiveShadow = true;
    propsGroup.add(rug1);

    // The large tripod opens towards the small table. No crossbar blocks it.
    const glass = new THREE.MeshPhysicalMaterial({
      color:0x417574, roughness:.085, metalness:.22, clearcoat:1, clearcoatRoughness:.06,
      transparent:true, opacity:.32, depthWrite:false, envMapIntensity:1.12
    });
    const glassEdge = new THREE.MeshStandardMaterial({
      color:0x366865, metalness:.42, roughness:.13, transparent:true, opacity:.73,
      depthWrite:false, side:THREE.DoubleSide
    });
    const bronze = new THREE.MeshStandardMaterial({ color:0x785538, roughness:.33, metalness:.86 });
    const tables = [];
    function ring(parent, radius, thickness, y, mat) {
      const rim = new THREE.Mesh(new THREE.TorusGeometry(radius, thickness, 8, 72), mat);
      rim.position.y = y;
      rim.rotation.x = Math.PI/2;
      parent.add(rim);
      return rim;
    }
    function glassTable(name,x,z,r,h,angle) {
      const group = new THREE.Group();
      group.name = name;
      group.position.set(x,0,z);
      propsGroup.add(group);
      tables.push({x,z,r});
      const top = addCyl(r,r,.014,72,0,h-.007,0,glass,group,false);
      top.receiveShadow = false;
      const edge = new THREE.Mesh(new THREE.CylinderGeometry(r,r,.012,72,1,true),glassEdge);
      edge.position.y=h-.007;
      group.add(edge);
      ring(group,r-.001,.0016,h-.001,glassEdge);
      ring(group,r*.85,.007,h-.021,bronze);
      for (let i=0; i<3; i++) {
        const a=angle+i*2*Math.PI/3, dx=r*.85*Math.cos(a), dz=r*.85*Math.sin(a);
        addCyl(.012,.009,h-.033,12,dx,.012+(h-.033)/2,dz,bronze,group);
        addCyl(.018,.014,.013,16,dx,h-.021,dz,mats.brass,group);
        addCyl(.012,.012,.018,12,dx,.021,dz,mats.brass,group);
      }
      return group;
    }
    const tall = glassTable('Grande table en verre',10.32,3.85,.395,.435,.34);
    const low = glassTable('Petite table en verre',9.97,3.725,.29,.315,-.48);

    // Turned ceramic vessels with rolled lips and recessed dark openings.
    const glaze = new THREE.MeshPhysicalMaterial({color:0xe9dcc3,roughness:.27,clearcoat:.6});
    const indigo = new THREE.MeshStandardMaterial({color:0x162a63,roughness:.2});
    const amber = new THREE.MeshPhysicalMaterial({color:0x97351a,roughness:.22,clearcoat:.85});
    const shadowCanvas = document.createElement('canvas');
    shadowCanvas.width = shadowCanvas.height = 64;
    const ctx = shadowCanvas.getContext('2d');
    const shade = ctx.createRadialGradient(32,32,0,32,32,32);
    shade.addColorStop(0,'rgba(40,25,15,.55)');
    shade.addColorStop(.55,'rgba(40,25,15,.25)');
    shade.addColorStop(1,'rgba(40,25,15,0)');
    ctx.fillStyle = shade;
    ctx.fillRect(0,0,64,64);
    const contact = new THREE.MeshBasicMaterial({
      map:new THREE.CanvasTexture(shadowCanvas), transparent:true, depthWrite:false, toneMapped:false
    });
    function vase(parent,x,y,z,profile,mat,flutes) {
      const group = new THREE.Group();
      group.position.set(x,y,z);
      parent.add(group);
      const shadow = new THREE.Mesh(new THREE.PlaneGeometry(.21,.21),contact);
      shadow.rotation.x = -Math.PI/2;
      shadow.position.y = .0005;
      shadow.renderOrder = 1;
      group.add(shadow);
      const points=profile.map(([r,h])=>new THREE.Vector2(r,h));
      const geo=new THREE.LatheGeometry(points,80);
      if (flutes) {
        const pos=geo.attributes.position;
        for (let i=0; i<pos.count; i++) {
          const amp=1+.033*Math.cos(16*Math.atan2(pos.getX(i),pos.getZ(i)));
          pos.setXYZ(i,pos.getX(i)*amp,pos.getY(i),pos.getZ(i)*amp);
        }
        geo.computeVertexNormals();
      }
      const pot=new THREE.Mesh(geo,mat);
      pot.castShadow=pot.receiveShadow=true;
      group.add(pot);
      const inner=points[points.length-1];
      addCyl(inner.x,inner.x,.002,32,0,inner.y,0,mats.soil,group,false);
      return group;
    }
    const jug = vase(tall,.046,.435,.012,[
      [0,0],[.056,0],[.058,.009],[.057,.017],[.076,.042],[.083,.075],
      [.082,.115],[.073,.143],[.046,.171],[.034,.19],[.034,.225],[.039,.228],
      [.039,.235],[.028,.235],[.027,.206]
    ],glaze,false);
    ring(jug,.034,.0028,.222,indigo);
    ring(jug,.0827,.003,.091,indigo);
    ring(jug,.0826,.0016,.10,indigo);
    ring(jug,.0823,.0016,.111,indigo);
    const bud = vase(low,-.144,.315,-.04,[
      [0,0],[.044,0],[.05,.006],[.065,.017],[.074,.042],[.076,.067],
      [.069,.09],[.05,.11],[.024,.121],[.022,.135],[.025,.143],[.017,.143],[.016,.122]
    ],amber,true);

    // A few eucalyptus stems and a pair of small cream flowers.
    const leafGeo = new THREE.SphereGeometry(1,10,7);
    const eucalyptus = new THREE.MeshStandardMaterial({color:0x294e3e, roughness:.8});
    const pollen = new THREE.MeshStandardMaterial({color:0xd77912,roughness:.85});
    function stem(parent,base,dx,dy,dz,bloom) {
      const end=new THREE.Vector3(dx,base+dy,dz);
      const curve=new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(0,base-.024,0), new THREE.Vector3(dx*.1,base+dy*.57,dz*.26), end
      );
      parent.add(new THREE.Mesh(new THREE.TubeGeometry(curve,12,.0019,5,false),eucalyptus));
      if (bloom) {
        const flower=new THREE.Group();
        flower.position.copy(end);
        flower.rotation.set(.34,0,dx>0?-.5:.45);
        parent.add(flower);
        for(let i=0;i<8;i++){
          const a=i*Math.PI/4;
          const petal=new THREE.Mesh(leafGeo,mats.linenCream);
          petal.scale.set(.008,.003,.015);
          petal.position.set(.014*Math.sin(a),0,.014*Math.cos(a));
          petal.rotation.set(-.27,a,0,'YXZ');
          flower.add(petal);
        }
        addCyl(.009,.011,.009,14,0,.005,0,pollen,flower);
      } else {
        for(let i=0;i<9;i++){
          const t=.28+.087*i, a=i*2.39+dx*15;
          const leaf=new THREE.Mesh(leafGeo,i%3 ? eucalyptus : mats.foliageLight);
          const len=.033-.014*t;
          leaf.scale.set(len*.62,.0023,len);
          leaf.position.copy(curve.getPoint(t));
          leaf.rotation.set(-.45-.38*t,a,.25,'YXZ');
          leaf.translateZ(len*.91);
          parent.add(leaf);
        }
      }
    }
    stem(jug,.235,-.137,.202,-.044,false);
    stem(jug,.235,.06,.30,-.025,false);
    stem(jug,.235,.133,.16,.08,false);
    stem(bud,.143,-.04,.114,.018,true);
    stem(bud,.143,.044,.073,-.015,true);

    // Vintage brass floor lamp beside sofa (x=8.72, z=5.08)
    const floorLamp = new THREE.Group();
    floorLamp.position.set(8.72, 0, 5.08);
    addCyl(0.16, 0.18, 0.03, 18, 0, 0.015, 0, mats.brass, floorLamp);
    addCyl(0.014, 0.014, 1.68, 10, 0, 0.85, 0, mats.brass, floorLamp);
    addCyl(0.14, 0.22, 0.26, 20, 0, 1.72, 0, mats.warmLampShade, floorLamp, false);
    propsGroup.add(floorLamp);

    // =========================================================================
    // 6. BEDROOM ("lit" + 2 × "table de nuit" + 2 × "armoire")
    // =========================================================================
    // A) "lit" (Double oak bed against West brick wall, x = 0.06..2.12, z = 1.62..3.22!)
    const bedGroup = new THREE.Group();
    bedGroup.position.set(1.10, 0, 2.42);
    // Solid oak bedframe + slatted headboard
    addBox(2.06, 0.24, 1.68, 0, 0.22, 0, mats.oak, bedGroup);
    addBox(0.08, 1.08, 1.72, -1.00, 0.54, 0, mats.beam, bedGroup);
    // Legs
    [[-0.96, -0.78], [0.96, -0.78], [-0.96, 0.78], [0.96, 0.78]].forEach(([lx, lz]) => {
      addBox(0.08, 0.16, 0.08, lx, 0.08, lz, mats.darkWood, bedGroup);
    });
    // Plush mattress + cozy linen duvet + folded olive throw + 4 pillows
    addBox(1.94, 0.22, 1.58, 0.02, 0.42, 0, mats.linenCream, bedGroup);
    addBox(1.42, 0.10, 1.64, 0.30, 0.54, 0, mats.linenCream, bedGroup); // Duvet
    addBox(0.55, 0.115, 1.66, 0.74, 0.545, 0, mats.linenOlive, bedGroup); // End throw blanket
    // Pillows against headboard
    [-0.38, 0.38].forEach((pz) => {
      const pil1 = addBox(0.38, 0.16, 0.62, -0.72, 0.60, pz, mats.linenCream, bedGroup);
      pil1.rotation.z = -0.22;
      const pil2 = addBox(0.30, 0.15, 0.48, -0.46, 0.59, pz * 0.92, mats.linenOchre, bedGroup);
      pil2.rotation.z = -0.32;
    });
    propsGroup.add(bedGroup);

    // Warm rug under bed
    const rugBed = new THREE.Mesh(
      new THREE.BoxGeometry(2.6, 0.012, 2.5),
      new THREE.MeshStandardMaterial({ map: AppTextures.createRugTexture('kilim'), roughness: 0.95 })
    );
    rugBed.position.set(1.55, 0.006, 2.42);
    rugBed.receiveShadow = true;
    propsGroup.add(rugBed);

    // B) 2 × "table de nuit" (North at z=1.18, South at z=3.68, against West wall!)
    function addNightstand(zPos, withMushroomLamp) {
      const ns = new THREE.Group();
      ns.position.set(0.30, 0, zPos);
      addBox(0.46, 0.36, 0.44, 0, 0.36, 0, mats.oak, ns);
      addBox(0.42, 0.15, 0.02, 0, 0.43, 0.22, mats.darkWood, ns);
      addBox(0.42, 0.15, 0.02, 0, 0.26, 0.22, mats.darkWood, ns);
      addCyl(0.015, 0.015, 0.02, 10, 0, 0.43, 0.24, mats.brass, ns).rotation.x = Math.PI / 2;
      [[-0.19, -0.18], [0.19, -0.18], [-0.19, 0.18], [0.19, 0.18]].forEach(([lx, lz]) => {
        addCyl(0.018, 0.013, 0.18, 8, lx, 0.09, lz, mats.darkWood, ns);
      });
      if (withMushroomLamp) {
        // Frosted white mushroom globe lamp (cute nod to the Walter Homestyle photo!)
        addCyl(0.055, 0.068, 0.12, 16, -0.06, 0.60, -0.06, mats.warmLampShade, ns, false);
        const dome = new THREE.Mesh(new THREE.SphereGeometry(0.11, 20, 16), mats.warmLampShade);
        dome.scale.set(1, 0.72, 1);
        dome.position.set(-0.06, 0.70, -0.06);
        ns.add(dome);
      } else {
        addBookStack(-0.06, 0.54, -0.04, 2, 0.2);
      }
      propsGroup.add(ns);
    }
    addNightstand(1.18, true);
    addNightstand(3.68, false);

    // C) 2 × "armoire" side-by-side along South-West wall (x = 0.50..2.75, z = 5.14!)
    function addWardrobe(xPos) {
      const w = new THREE.Group();
      w.position.set(xPos, 0, 5.14);
      addBox(1.06, 2.22, 0.58, 0, 1.11, 0, mats.oak, w);
      // Classic Lille crown cornice & panelled double doors facing North (-Z)
      addBox(1.14, 0.09, 0.64, 0, 2.24, 0, mats.beam, w);
      [-0.25, 0.25].forEach((dx) => {
        addBox(0.46, 1.98, 0.025, dx, 1.10, -0.295, mats.darkWood, w);
        addBox(0.36, 0.82, 0.032, dx, 1.56, -0.30, mats.oak, w);
        addBox(0.36, 0.76, 0.032, dx, 0.62, -0.30, mats.oak, w);
        addCyl(0.014, 0.014, 0.10, 8, dx > 0 ? 0.06 : -0.06, 1.12, -0.32, mats.brass, w);
      });
      propsGroup.add(w);
    }
    addWardrobe(1.06);
    addWardrobe(2.18);

    // =========================================================================
    // 7. SALLE DE BAIN INTERIOR (x=4.33..6.14, z=0..3.75)
    // =========================================================================
    const bathGroup = new THREE.Group();
    bathGroup.name = 'BathroomInterior';
    // Walk-in shower at South end of bathroom (z = 2.65..3.68) with glass screen
    addBox(1.66, 0.05, 0.98, 5.23, 0.03, 3.18, mats.whiteCeramic, bathGroup);
    const showerGlass = new THREE.Mesh(new THREE.BoxGeometry(0.02, 2.1, 0.95), arch.mats.glass);
    showerGlass.position.set(5.45, 1.08, 2.68);
    showerGlass.rotation.y = Math.PI / 2;
    bathGroup.add(showerGlass);
    // Rain shower column
    addCyl(0.015, 0.015, 2.0, 10, 5.23, 1.15, 3.62, mats.chrome, bathGroup);
    addCyl(0.12, 0.12, 0.02, 16, 5.23, 2.12, 3.44, mats.chrome, bathGroup);
    // Oak vanity + ceramic sink + round backlit mirror along East bathroom wall (x=5.82, z=1.55)
    addBox(0.46, 0.78, 0.95, 5.83, 0.42, 1.55, mats.oak, bathGroup);
    addCyl(0.20, 0.16, 0.13, 18, 5.80, 0.87, 1.55, mats.whiteCeramic, bathGroup);
    addCyl(0.012, 0.012, 0.18, 10, 5.98, 0.90, 1.55, mats.chrome, bathGroup);
    const bathMirror = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.32, 0.02, 24),
      new THREE.MeshStandardMaterial({ color: 0xeaf4fa, roughness: 0.04, metalness: 0.95 })
    );
    bathMirror.rotation.z = Math.PI / 2;
    bathMirror.position.set(6.05, 1.52, 1.55);
    bathGroup.add(bathMirror);
    // Compact ceramic toilet near North-East corner (x=5.72, z=0.42)
    addBox(0.22, 0.48, 0.36, 5.93, 0.62, 0.42, mats.whiteCeramic, bathGroup);
    addCyl(0.18, 0.15, 0.40, 16, 5.66, 0.20, 0.42, mats.whiteCeramic, bathGroup);
    propsGroup.add(bathGroup);

    // =========================================================================
    // 8. RANDOM COZY LILLE DECOR (Posters, Plants, Mezzanine Ledge, Entryway)
    // =========================================================================
    // Framed posters
    addFramedPoster(0.02, 2.05, 2.42, Math.PI / 2, 0.72, 0.95, 'lille');       // Above bed on brick wall!
    addFramedPoster(11.37, 2.15, 1.55, -Math.PI / 2, 0.76, 1.00, 'bauhaus');  // East living room wall
    addFramedPoster(3.45, 2.05, 0.03, 0, 0.62, 0.84, 'botanical');            // North bedroom pier
    addFramedPoster(4.24, 1.85, 2.45, -Math.PI / 2, 0.56, 0.74, 'lille');     // Bedroom side of bath box

    // Indoor plants around the apartment
    addPottedPlant(11.00, 0, 0.52, 1.35, false); // Lush corner Monstera by Living window!
    addPottedPlant(0.55, 0, 0.48, 1.15, false);  // Tall bedroom corner plant!
    addPottedPlant(3.85, 0, 5.05, 1.05, false);  // Hallway plant near bedroom transition
    addPottedPlant(10.15, 0.91, 0.04, 0.42, false); // Tiny windowsill plant (Living window)

    // Mezzanine top decor atop the 2.85m bathroom/kitchen cube (showcases the 4.0m height!)
    const mezY = arch.DIMS.coreH + 0.14;
    // Vintage leather suitcase + wicker storage crates + trailing pothos
    addBox(0.62, 0.22, 0.42, 4.95, mezY + 0.11, 3.85, mats.terracotta, propsGroup);
    addBox(0.48, 0.28, 0.36, 5.65, mezY + 0.14, 3.95, mats.linenOchre, propsGroup);
    addBox(0.44, 0.26, 0.36, 6.85, mezY + 0.13, 4.05, mats.oak, propsGroup);
    addPottedPlant(4.65, mezY, 4.22, 0.85, true);
    addPottedPlant(7.45, mezY, 4.20, 0.80, true);

    // Hand-sewn shelf elf. Local units are millimetres from the seat.
    function makeShelfElf() {
      const doll = new THREE.Group();
      doll.name = 'Lutin de l’entrée';
      doll.position.set(6.928, .905, 4.655);
      doll.scale.setScalar(.00114);
      doll.rotation.y = -.075;
      propsGroup.add(doll);
      const shade = new THREE.Mesh(new THREE.PlaneGeometry(230,176),contact);
      shade.rotation.x = -Math.PI/2;
      shade.position.set(0,.5,-32);
      doll.add(shade);

      // Knit loops, stranded colourwork and a mottled felt backing.
      function textile(color, rows=0, motif='') {
        const canvas=document.createElement('canvas');
        canvas.width=512;
        canvas.height=256;
        const c=canvas.getContext('2d');
        c.fillStyle='#b9b9b9';
        c.fillRect(0,0,512,256);
        if(rows) {
          const s=256/rows;
          c.lineCap='round';
          for(let j=0;j<=rows;j++) for(let i=0;i<rows*2;i++) {
            const x=(i+.5)*s, y=j*s;
            const a=Math.abs(i%12-6), b=Math.abs(j-rows/2);
            const cream = motif==='sock' ? j%6<3 : motif==='jumper' &&
              (b===6 || (b===4 && i%2===0) || a+b===3 || (a===0 && b<=1) || (a===1 && b===0));
            for(const sign of [-1,1]) {
              c.beginPath();
              c.moveTo(x,y+s*.42);
              c.quadraticCurveTo(x+sign*s*.36,y,x+sign*s*.32,y-s*.48);
              c.lineWidth=s*.39;
              c.strokeStyle=cream ? '#fff1c8' : sign>0?'#aaa':'#eee';
              c.stroke();
            }
          }
        }
        let seed=1049;
        const pixels=c.getImageData(0,0,512,256), buf=pixels.data;
        for(let i=0;i<buf.length;i+=4) {
          seed=(Math.imul(seed,1664525)+1013904223)>>>0;
          const grain=(seed/4294967296-.5)*95;
          const white=buf[i]!==buf[i+2];
          for(let k=0;k<3;k++){
            const dye=(color >> (16-8*k)) & 255;
            buf[i+k]=white ? buf[i+k]+grain : (buf[i+k]+grain)*dye/210;
          }
        }
        c.putImageData(pixels,0,0);
        const map=new THREE.CanvasTexture(canvas);
        map.encoding=THREE.sRGBEncoding;
        map.wrapS=THREE.RepeatWrapping;
        map.anisotropy=4;
        return new THREE.MeshStandardMaterial({map,bumpMap:map,bumpScale:rows ? .00048 : .0002,roughness:.96});
      }
      const felt=textile(0xb87751), blush=textile(0xab4837), wool=textile(0x192139,36);
      const sweater=textile(0x0d493b,36,'jumper'), sleeve=textile(0x10493a,24);
      const scarf=textile(0xc78220,24), socks=textile(0x742735,18,'sock');
      const hair=textile(0x57240f), thread=textile(0x260f08);
      const boot=new THREE.MeshStandardMaterial({color:0x451b11,roughness:.54});
      const bead=new THREE.MeshStandardMaterial({color:0x060505,roughness:.14});
      const ball=new THREE.SphereGeometry(1,32,20);
      const tiny=new THREE.SphereGeometry(1,12,8);
      function part(parent,geo,mat,x=0,y=0,z=0){
        const m=new THREE.Mesh(geo,mat);
        m.position.set(x,y,z);
        m.castShadow=m.receiveShadow=true;
        parent.add(m);
        return m;
      }
      function puff(parent,mat,x,y,z,w,h,d){
        const m=part(parent,Math.max(w,h,d)<12 ? tiny : ball,mat,x,y,z);
        m.scale.set(w,h,d);
        return m;
      }
      function cord(parent,mat,r,...points){
        const path=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));
        return part(parent,new THREE.TubeGeometry(path,points.length*4,r,8,false),mat);
      }
      function limb(mat,start,end,radius){
        const a=new THREE.Vector3(...start), b=new THREE.Vector3(...end);
        const m=part(doll,new THREE.CylinderGeometry(radius*.95,radius,a.distanceTo(b),20),mat);
        m.position.lerpVectors(a,b,.5);
        m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),b.sub(a).normalize());
        return m;
      }
      puff(doll,wool,0,26,0,62,27,51);
      puff(doll,sweater,0,81,1,64,70,51);
      for(const s of [-1,1]){
        const ankle=[s*42,-63,92+s*8];
        puff(doll,wool,s*32,22,47,24,22,55).rotation.y=s*.10;
        limb(socks,[s*37,18,85],ankle,16);
        puff(doll,boot,ankle[0],-64,ankle[2],21,25,22);
        puff(doll,boot,s*45,-78,ankle[2]+12,24,18,37).rotation.y=s*.2;
        puff(doll,thread,s*45,-89,ankle[2]+12,24,9,38).rotation.y=s*.2;
        puff(doll,boot,s*42,-49,ankle[2],23,8,24);
        puff(doll,mats.brass,s*42,-49,ankle[2]+23,4,4,2);
        puff(doll,sleeve,s*60,83,10,20,47,22).rotation.x=-.37;
        limb(sleeve,[s*64,63,21],[s*55,53,60],18);
        puff(doll,scarf,s*55,54,59,20,19,9);
        puff(doll,felt,s*49,53,73,17,14,20);
        puff(doll,felt,s*34,57,72,8,8,12);
      }
      puff(doll,scarf,0,131,5,71,22,61).rotation.z=.055;
      puff(doll,scarf,0,143,5,70,16,63).rotation.z=-.064;
      puff(doll,scarf,29,101,52,15,37,8).rotation.z=.20;
      for(let i=0;i<5;i++) cord(doll,scarf,1.8,[30+i*4,71,53],[31+i*4,63,54],[30+i*5,59,56]);

      const head=new THREE.Group();
      head.position.set(0,206,12);
      head.rotation.set(-.56,-.09,.105);
      doll.add(head);
      puff(head,felt,0,0,0,78,71,67);
      for(const s of [-1,1]){
        puff(head,felt,s*80,-3,-1,36,17,12).rotation.z=s*.62;
        puff(head,blush,s*81,-3,8,23,10,6).rotation.z=s*.62;
        puff(head,felt,s*38,-17,46,26,19,13).rotation.y=s*.51;
        for(let j=0;j<3;j++) puff(head,hair,s*(34+j*6),-17+(j%2)*4,62-j*3.3,1.55,1.4,1.7);
        puff(head,bead,s*27,1,61,9.5,10,7);
        puff(head,mats.whiteCeramic,s*27-2,4,67.5,1.75,1.75,1);
        cord(head,thread,4.7,[s*12,12,65],[s*28,17,59],[s*41,23,50]);
        for(let j=0;j<4;j++){
          puff(head,hair,s*(65+j*2),24-j*6,21-j*8,14,22,13).rotation.z=s*(.38-j*.16);
        }
      }
      puff(head,blush,0,-12,69,18,14,15);
      cord(head,thread,1.9,[-21,-38,55],[-10,-33,59],[3,-32,60.4],[14,-34,58],[20,-37,55]);
      for(let j=0;j<7;j++){
        const x=(j-3)*16;
        puff(head,hair,x,38+Math.abs(x)*.1,50-x*x*.006,15,14,12).rotation.z=-.35;
      }
      // Taper the cap along a bent centreline and let the tip flop to one side.
      let bands=[
        [0,36,0,76,0],[0,49,-2,76,.02],[0,63,-4,69,.06],[3,80,-7,61,.19],
        [11,98,-8,51,.42],[23,113,-7,41,.82],[42,122,-5,32,1.31],
        [63,122,-3,25,1.76],[80,114,0,18,2.25],[92,101,2,12,2.68],[97,85,4,5,2.94]
      ];
      // Round the silhouette while preserving the rim and the pompom attachment.
      for (let pass=0; pass<2; pass++) {
        const smooth=[bands[0]];
        for (let j=1; j<bands.length; j++){
          for (const t of [.25,.75]) {
            smooth.push(bands[j-1].map((v,k)=>v*(1-t)+bands[j][k]*t));
          }
        }
        smooth.push(bands[bands.length-1]);
        bands=smooth;
      }
      const cap=new THREE.PlaneGeometry(1,1,48,bands.length-1);
      bands.forEach(([cx,cy,cz,r,tilt],row)=>{
        for(let i=0;i<=48;i++){
          const a=i*Math.PI/24, k=row*49+i, dx=r*Math.sin(a);
          cap.attributes.position.setXYZ(k,cx+dx*Math.cos(tilt),cy-dx*Math.sin(tilt),cz-r*.91*Math.cos(a));
        }
      });
      cap.computeVertexNormals();
      part(head,cap,wool);
      const brim=part(head,new THREE.TorusGeometry(68,13,16,56),wool,0,44,-2);
      brim.rotation.x=Math.PI/2;
      brim.scale.y=.90;
      puff(head,scarf,98,76,6,20,20,20);
      for(let j=0;j<25;j++){
        const a=j*2.4, t=1-j/12, r=18*Math.sqrt(1-t*t);
        puff(head,scarf,98+r*Math.cos(a),76+18*t,6+r*Math.sin(a),6,6,6);
      }

      // Batch repeated soft parts, including the tufts on the pompom.
      for (const group of [head,doll]) {
        for(const geo of [ball,tiny]){
          const sets=new Map();
          for(const piece of group.children) {
            if(piece.geometry!==geo) continue;
            if(!sets.has(piece.material)) sets.set(piece.material,[]);
            sets.get(piece.material).push(piece);
          }
          for(const [mat,pieces] of sets){
            if(pieces.length<2) continue;
            const batch=new THREE.InstancedMesh(geo,mat,pieces.length);
            pieces.forEach((piece,i)=>{
              piece.updateMatrix();
              batch.setMatrixAt(i,piece.matrix);
              group.remove(piece);
            });
            batch.castShadow=batch.receiveShadow=true;
            group.add(batch);
          }
        }
      }
    }
    makeShelfElf();

    // Entryway doormat & catch-all tray on recessed oak shelf (facing entrance door)
    addBox(0.76, 0.015, 0.46, 6.68, 0.008, 5.15, mats.linenOchre, propsGroup, false);
    addCyl(0.10, 0.08, 0.03, 16, 7.18, 0.92, 4.56, mats.whiteCeramic, propsGroup); // Key bowl

    // =========================================================================
    // 9. SCATTERED PEPPER SPRAY CANISTERS EVERYWHERE! (15 canisters!)
    // =========================================================================
    // 1-2. Dining table local coordinates (x,z) become (z,-x) after the quarter turn.
    placePepperSpray(tableX + 0.10, tableH + 0.004, tableZ + 0.49, 'black', 'Table à manger (près de la tasse)', { ry: 0.6 });
    placePepperSpray(tableX + 0.24, tableH + 0.022, tableZ - 0.32, 'red', 'Table à manger (couchée)', { rx: Math.PI / 2, rz: 0.75, scale: 0.92 });

    // 3. Kitchen plan de travail (near coffee machine)
    placePepperSpray(7.68, pH + 0.002, 1.54, 'black', 'Plan de travail cuisine', { ry: -1.1 });

    // 4. Kitchen plan de travail south end (near fruit bowl)
    placePepperSpray(7.44, pH + 0.002, 3.42, 'silver', 'Plan de travail (côté salon)', { ry: 1.8, scale: 0.95 });

    // 5. Kitchen wall counter right next to the sink
    placePepperSpray(6.50, 0.922, 1.24, 'red', 'Évier cuisine', { ry: 0.9, scale: 0.9 });

    // 6. On the bookshelf (etagere) next to the vinyls
    placePepperSpray(8.56, 1.078, 0.28, 'black', 'Étagère salon', { ry: 0.2 });

    // 7. Living room window sill
    placePepperSpray(9.82, 0.905, 0.05, 'red', 'Rebord fenêtre salon', { ry: -0.4 });

    // 8. Living room coffee table in front of the sofa
    placePepperSpray(10.17, .435, 4.01, 'black', 'Table basse devant le canapé', { ry: 2.3 });

    // 9. On the sofa armrest (ready for Netflix & Défense!)
    placePepperSpray(9.319, .677, 4.96, 'silver', 'Accoudoir du canapé', { ry: -0.5, scale: 0.88 });

    // 10. Entryway shelf directly across from front door (prime defense spot!)
    placePepperSpray(6.62, 0.906, 4.55, 'black', 'Console entrée (face porte)', { ry: 0.1, scale: 1.08 });
    placePepperSpray(6.74, 0.906, 4.58, 'red', 'Console entrée (secours)', { ry: -0.6, scale: 0.92 });

    // 11. North nightstand (table de nuit nord) beside mushroom lamp
    placePepperSpray(0.36, 0.542, 1.26, 'black', 'Table de nuit nord', { ry: 1.2 });

    // 12. South nightstand (table de nuit sud)
    placePepperSpray(0.34, 0.542, 3.60, 'red', 'Table de nuit sud', { ry: 0.7 });

    // 13. Bedroom window sill
    placePepperSpray(1.65, 0.905, 0.05, 'silver', 'Rebord fenêtre chambre', { ry: 0.3 });

    // 14. Bathroom vanity right next to the sink!
    placePepperSpray(5.76, 0.812, 1.18, 'black', 'Meuble vasque salle de bain', { ry: -1.4, scale: 0.9 });

    // 15. Next to the kitchen trash bin (poubelle) on floor — classic dropped canister!
    placePepperSpray(6.82, 0.018, 3.52, 'red', 'Près de la poubelle', { rx: Math.PI / 2, rz: 1.1, scale: 0.95 });

    return {
      propsGroup,
      goldfishVase,
      pepperSprays,
      pepperRingHighlightMat,
      interactables,
      tables,
      diningBounds: {minX:tableX-tableD/2-.07, maxX:tableX+tableD/2+.07, minZ:tableZ-tableW/2-.06, maxZ:tableZ+tableW/2+.06},
      sofaBounds: {minX:sofaGroup.position.x-sofaW/2-.06, maxX:sofaGroup.position.x+sofaW/2+.06, minZ:sofaGroup.position.z-sofaD/2-.06, maxZ:sofaGroup.position.z+sofaD/2+.06},
      tablePos: new THREE.Vector3(tableX, tableH, tableZ),
      giftPos
    };
  }

  return { build };
})();
