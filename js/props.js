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
    // 3. DINING TABLE ("table" — RIGHT IN THE MIDDLE NEXT TO KITCHEN!)
    //    + HERO VASE GOLDFISH DOIY DEAD CENTER!
    // =========================================================================
    const tableGroup = new THREE.Group();
    tableGroup.name = 'DiningTable';
    const tableX = 8.95, tableZ = 2.58; // Directly to the right of plan de travail (x=7.25..7.90)!
    const tableW = 1.48, tableD = 0.96, tableH = 0.76;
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
    addChair(-0.36, -0.62, 0.08);
    addChair(0.36, -0.64, -0.12);
    addChair(-0.34, 0.64, Math.PI - 0.10);
    addChair(0.38, 0.60, Math.PI + 0.15);

    propsGroup.add(tableGroup);

    // Warm pendant light hanging from 4m ceiling directly above the Goldfish Vase & table!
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
    const pW = 0.65, pL = 2.86, pH = 0.91;
    addBox(pW - 0.04, pH - 0.045, pL - 0.04, 7.575, (pH - 0.045) / 2, 2.34, mats.sageKitchen, kitchenGroup);
    // Thick warm butcher-block oak countertop overhanging slightly toward dining room
    addBox(pW + 0.08, 0.048, pL + 0.04, 7.595, pH - 0.024, 2.34, mats.oak, kitchenGroup);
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

    // C) "canapé" (Cozy 3-seater terracotta sofa in South-East corner, x=9.15..11.15, z=4.55..5.38!)
    const sofaGroup = new THREE.Group();
    sofaGroup.position.set(10.12, 0, 4.94);
    sofaGroup.rotation.y = Math.PI; // Facing North toward the living room & dining table
    // Wooden feet
    [[-0.92, -0.36], [0.92, -0.36], [-0.92, 0.36], [0.92, 0.36]].forEach(([fx, fz]) => {
      addCyl(0.025, 0.018, 0.14, 10, fx, 0.07, fz, mats.darkWood, sofaGroup);
    });
    // Base frame, 3 plush seat cushions, backrest, wide armrests
    addBox(2.04, 0.16, 0.88, 0, 0.22, 0, mats.sofaFabric, sofaGroup);
    for (let s = -1; s <= 1; s++) {
      addBox(0.60, 0.15, 0.72, s * 0.62, 0.37, 0.04, mats.sofaFabric, sofaGroup);
      addBox(0.58, 0.42, 0.18, s * 0.62, 0.62, -0.28, mats.sofaFabric, sofaGroup);
    }
    addBox(2.04, 0.56, 0.14, 0, 0.56, -0.38, mats.sofaFabric, sofaGroup);
    addBox(0.16, 0.44, 0.88, -0.96, 0.48, 0, mats.sofaFabric, sofaGroup);
    addBox(0.16, 0.44, 0.88, 0.96, 0.48, 0, mats.sofaFabric, sofaGroup);
    // Cozy throw pillows in cream, ochre & navy
    const p1 = addBox(0.36, 0.34, 0.12, -0.68, 0.58, -0.14, mats.linenCream, sofaGroup);
    p1.rotation.set(-0.2, 0.25, 0.12);
    const p2 = addBox(0.34, 0.32, 0.12, 0.66, 0.58, -0.14, mats.linenOchre, sofaGroup);
    p2.rotation.set(-0.22, -0.3, -0.1);
    const p3 = addBox(0.32, 0.30, 0.11, 0.36, 0.56, -0.16, mats.linenNavy, sofaGroup);
    p3.rotation.set(-0.18, -0.1, 0.06);
    propsGroup.add(sofaGroup);

    // Woven Berber rug & low round oak coffee table in front of sofa
    const rug1 = new THREE.Mesh(
      new THREE.BoxGeometry(2.35, 0.012, 1.65),
      new THREE.MeshStandardMaterial({ map: AppTextures.createRugTexture('berber'), roughness: 0.95 })
    );
    rug1.position.set(10.05, 0.006, 4.18);
    rug1.receiveShadow = true;
    propsGroup.add(rug1);

    const coffeeTable = new THREE.Group();
    coffeeTable.position.set(10.05, 0, 3.92);
    addCyl(0.38, 0.38, 0.032, 28, 0, 0.39, 0, mats.oak, coffeeTable);
    for (let l = 0; l < 3; l++) {
      const a = (l / 3) * Math.PI * 2;
      addCyl(0.018, 0.014, 0.38, 8, Math.cos(a) * 0.24, 0.19, Math.sin(a) * 0.24, mats.iron, coffeeTable);
    }
    addBookStack(-0.08, 0.406, 0.04, 3, 0.4);
    addCyl(0.035, 0.035, 0.075, 14, 0.14, 0.443, -0.06, mats.whiteCeramic, coffeeTable); // Scented candle
    propsGroup.add(coffeeTable);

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

    // Entryway doormat & catch-all tray on recessed oak shelf (facing entrance door)
    addBox(0.76, 0.015, 0.46, 6.68, 0.008, 5.15, mats.linenOchre, propsGroup, false);
    addCyl(0.10, 0.08, 0.03, 16, 7.18, 0.92, 4.56, mats.whiteCeramic, propsGroup); // Key bowl

    // =========================================================================
    // 9. SCATTERED PEPPER SPRAY CANISTERS EVERYWHERE! (15 canisters!)
    // =========================================================================
    // 1-2. On the dining table next to the Goldfish Vase (spaced neatly outside the gift box!)
    placePepperSpray(tableX - 0.34, tableH + 0.004, tableZ + 0.14, 'black', 'Table à manger (près du vase Goldfish)', { ry: 0.6 });
    placePepperSpray(tableX + 0.32, tableH + 0.022, tableZ + 0.24, 'red', 'Table à manger (couchée)', { rx: Math.PI / 2, rz: 0.75, scale: 0.92 });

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
    placePepperSpray(10.22, 0.408, 3.98, 'black', 'Table basse devant le canapé', { ry: 2.3 });

    // 9. On the sofa armrest (ready for Netflix & Défense!)
    placePepperSpray(9.16, 0.70, 4.92, 'silver', 'Accoudoir du canapé', { ry: -0.5, scale: 0.88 });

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
      tablePos: new THREE.Vector3(tableX, tableH, tableZ),
      giftPos
    };
  }

  return { build };
})();
