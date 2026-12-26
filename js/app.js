// Pure Immersive First-Person Game Entry (Front Door Arrival -> Explore -> Gift Surprise -> Vase Reveal)
(function () {
  const container = document.getElementById('canvas-container');
  const crosshairEl = document.getElementById('player-crosshair');
  const entryHintEl = document.getElementById('entry-hint');
  const welcomeOverlayEl = document.getElementById('welcome-overlay');
  const enterBtn = document.getElementById('btn-enter-app');
  const soundToggleBtn = document.getElementById('btn-sound-toggle');

  const isMobile = !!(window.AppMobile && window.AppMobile.isMobile);
  let isTouchDevice = !!(window.AppMobile && window.AppMobile.isTouch);
  let hasEntered = false;

  function getPortraitFactor() {
    return window.AppMobile ? window.AppMobile.getPortraitFactor() : 0;
  }

  function getPlayerFov() {
    return THREE.MathUtils.lerp(60, 72, getPortraitFactor());
  }

  function syncControlHints() {
    const useTouchUI = isTouchDevice || window.innerWidth <= 768;
    if (entryHintEl) {
      entryHintEl.textContent = useTouchUI
        ? "Joystick pour avancer · Glisse pour regarder"
        : "ZQSD ou flèches · Glisse pour regarder";
    }
  }
  syncControlHints();

  if (soundToggleBtn) {
    soundToggleBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (!window.AppAudio) return;
      const muted = window.AppAudio.toggleMute();
      soundToggleBtn.setAttribute('aria-label', muted ? 'Activer le son' : 'Couper le son');
      soundToggleBtn.classList.toggle('muted', muted);
    });
  }

  // Renderer (mobile-tuned DPR & shadow budget for crisp 60fps on iOS/Android)
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.82;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.physicallyCorrectLights = false;
  container.appendChild(renderer.domElement);

  renderer.domElement.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
  });

  // Scene & Realistic IBL Environment
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xcfddeb);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const roomEnv = new THREE.RoomEnvironment();
  const envRT = pmrem.fromScene(roomEnv, 0.04);
  scene.environment = envRT.texture;
  roomEnv.dispose();
  pmrem.dispose();

  // Camera & OrbitControls (OrbitControls only active while inspecting the revealed Vase!)
  const camera = new THREE.PerspectiveCamera(getPlayerFov(), window.innerWidth / window.innerHeight, 0.02, 80);
  const controls = new THREE.OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.enablePan = false;
  controls.maxDistance = 4.5;
  controls.minDistance = 0.24;
  controls.maxPolarAngle = Math.PI * 0.49;
  controls.enabled = false;

  // Build Full Lille Apartment Architecture (4m ceiling always on, all 4 walls solid!) & Props
  const arch = AppArchitecture.build(scene);
  const props = AppProps.build(scene, arch);

  // =========================================================================
  // NATURAL LILLE DAYLIGHT + WARM INTERIOR LIGHTING
  // =========================================================================
  const hemiLight = new THREE.HemisphereLight(0xeef4ff, 0xa38562, 0.44);
  hemiLight.position.set(5.7, 4.5, 2.75);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xfff0d8, 1.05);
  sunLight.position.set(6.5, 6.2, -5.2);
  sunLight.target.position.set(5.7, 0.5, 3.0);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.width = isMobile ? 1024 : 2048;
  sunLight.shadow.mapSize.height = isMobile ? 1024 : 2048;
  sunLight.shadow.camera.near = 0.5;
  sunLight.shadow.camera.far = 24;
  sunLight.shadow.camera.left = -8.5;
  sunLight.shadow.camera.right = 8.5;
  sunLight.shadow.camera.top = 6.5;
  sunLight.shadow.camera.bottom = -6.5;
  sunLight.shadow.bias = -0.0005;
  scene.add(sunLight);
  scene.add(sunLight.target);

  const fillLight = new THREE.DirectionalLight(0xeef4ff, 0.18);
  fillLight.position.set(3.0, 5.0, 9.0);
  scene.add(fillLight);

  const tableLight = new THREE.PointLight(0xffcf87, 0.62, 7.5, 1.4);
  tableLight.position.set(props.tablePos.x, 2.15, props.tablePos.z);
  tableLight.castShadow = !isMobile;
  if (!isMobile) {
    tableLight.shadow.mapSize.set(512, 512);
    tableLight.shadow.bias = -0.001;
  }
  scene.add(tableLight);

  const vaseSpecLight = new THREE.PointLight(0xffffff, 0.38, 2.0, 1.5);
  vaseSpecLight.position.set(props.giftPos.x + 0.35, props.giftPos.y + 0.55, props.giftPos.z + 0.24);
  scene.add(vaseSpecLight);

  const kitchenLight = new THREE.PointLight(0xffd79c, 0.42, 6.0, 1.5);
  kitchenLight.position.set(7.58, 2.35, 2.30);
  scene.add(kitchenLight);

  const bedLight = new THREE.PointLight(0xffbe73, 0.38, 6.0, 1.5);
  bedLight.position.set(0.55, 1.15, 1.25);
  scene.add(bedLight);

  const sofaLight = new THREE.PointLight(0xffc97d, 0.36, 6.0, 1.5);
  sofaLight.position.set(8.75, 1.85, 5.00);
  scene.add(sofaLight);

  const bathLight = new THREE.PointLight(0xf6f8ff, 0.42, 4.5, 1.5);
  bathLight.position.set(5.25, 2.55, 1.75);
  scene.add(bathLight);

  // =========================================================================
  // FIRST-PERSON PLAYER — SPAWNS RIGHT AT THE FRONT ENTRANCE DOOR!
  // =========================================================================
  const player = {
    active: true,
    pos: new THREE.Vector3(7.92, 1.62, 4.92), // Stepping out of the front entryway into the apartment!
    yaw: -0.38,                               // Natural first glance opening onto the living room, beams & dining table
    pitch: -0.05,
    eyeHeight: 1.62,
    bobPhase: 0,
    speed: 2.5,
    joyX: 0,
    joyY: 0
  };

  // Smooth collision obstacles (hallway & kitchen aisle comfortable to walk!)
  const obstacles = [
    { minX: 4.22, maxX: 7.98, minZ: 3.62, maxZ: 4.50 }, // Central entryway closet / bathroom south wall
    { minX: 4.22, maxX: 4.46, minZ: 1.04, maxZ: 3.85 }, // Bathroom West wall (doorway z=0.15..1.04 is OPEN!)
    { minX: 6.00, maxX: 6.62, minZ: 0.0, maxZ: 3.85 },  // Bathroom East wall / kitchen sink strip
    { minX: 7.18, maxX: 7.98, minZ: 0.92, maxZ: 3.85 }, // Kitchen plan de travail
    props.diningBounds,
    { minX: 0.0, maxX: 2.20, minZ: 1.50, maxZ: 3.30 },  // Double bed
    props.sofaBounds
  ];

  function canStandAt(x, z) {
    if (x < 0.32 || x > arch.DIMS.W - 0.32 || z < 0.32 || z > arch.DIMS.D - 0.28) return false;
    if (Math.abs(x-dancer.position.x) < .33 && Math.abs(z-dancer.position.z) < .32) return false;
    for (const table of props.tables) {
      if (Math.hypot(x-table.x, z-table.z) < table.r+.045) return false;
    }
    for (let i = 0; i < obstacles.length; i++) {
      const o = obstacles[i];
      if (x > o.minX && x < o.maxX && z > o.minZ && z < o.maxZ) return false;
    }
    return true;
  }

  function applyPlayerCamera() {
    const bob = Math.sin(player.bobPhase) * 0.026;
    camera.position.set(player.pos.x, player.eyeHeight + bob, player.pos.z);
    const lookDir = new THREE.Vector3(
      -Math.sin(player.yaw) * Math.cos(player.pitch),
      Math.sin(player.pitch),
      -Math.cos(player.yaw) * Math.cos(player.pitch)
    );
    camera.lookAt(camera.position.clone().add(lookDir));
  }

  // Smooth camera transition helper (only used when zooming in on the gift box!)
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let animCam = null;
  function transitionTo(pos, target, fov = 42, duration = 680) {
    animCam = {
      startPos: camera.position.clone(),
      endPos: pos.clone(),
      startTarget: controls.target.clone(),
      endTarget: target.clone(),
      startFov: camera.fov,
      endFov: fov,
      startTime: performance.now(),
      duration
    };
  }

  // Detect touch device to automatically display the minimal thumb joystick
  const joyBase = document.getElementById('mobile-joystick');
  const joyKnob = document.getElementById('joystick-knob');
  function updateJoystickVisibility() {
    if (!joyBase) return;
    const showJoy = (isTouchDevice || window.innerWidth <= 768) && player.active && hasEntered;
    joyBase.classList.toggle('touch-visible', showJoy);
  }
  window.addEventListener('touchstart', () => {
    if (!isTouchDevice) {
      isTouchDevice = true;
      syncControlHints();
      updateJoystickVisibility();
      if (crosshairEl) crosshairEl.style.display = 'none';
    }
  }, { passive: true, once: true });

  function setPlayerMode(enabled) {
    player.active = enabled;
    controls.enabled = false;
    if (crosshairEl) crosshairEl.style.display = (enabled && !isTouchDevice) ? 'block' : 'none';
    updateJoystickVisibility();
    if (enabled) {
      animCam = null;
      camera.fov = getPlayerFov();
      camera.updateProjectionMatrix();
      applyPlayerCamera();
    }
  }

  // Auto-fade the subtle entry controls hint after 5.2s or on first movement
  let hintDismissed = false;
  let hintTimerId = null;
  function dismissEntryHint() {
    if (hintDismissed || !entryHintEl) return;
    hintDismissed = true;
    entryHintEl.classList.add('hidden');
  }

  function enterApp() {
    if (hasEntered) return;
    hasEntered = true;
    if (window.AppAudio) window.AppAudio.unlock();
    dancer.unlock();
    if (welcomeOverlayEl) welcomeOverlayEl.classList.add('hidden');
    updateJoystickVisibility();
    if (hintTimerId) clearTimeout(hintTimerId);
    hintTimerId = setTimeout(dismissEntryHint, 5200);
  }

  // Initialize Christmas Surprise Sequence (starts HIDDEN in kitchen until the cat speaks!)
  const surprise = AppSurprise.init(scene, props, camera, controls, {
    focusKitchenGift: (gPos, baseAngle) => {
      dismissEntryHint();
      setPlayerMode(false);
      const fwd = new THREE.Vector3();
      camera.getWorldDirection(fwd);
      controls.target.copy(camera.position).addScaledVector(fwd, 1.4);
      const pf = getPortraitFactor();
      const camDist = THREE.MathUtils.lerp(0.62, 0.96, pf);
      const camY = gPos.y + THREE.MathUtils.lerp(0.27, 0.30, pf);
      const targetY = gPos.y + THREE.MathUtils.lerp(0.14, 0.068, pf);
      const focusFov = THREE.MathUtils.lerp(42, 48, pf);
      transitionTo(
        new THREE.Vector3(
          gPos.x + Math.sin(baseAngle) * camDist,
          camY,
          gPos.z + Math.cos(baseAngle) * camDist
        ),
        new THREE.Vector3(gPos.x, targetY, gPos.z),
        focusFov,
        680
      );
    },
    onStateChange: state => {
      controls.enabled = state === 'REVEALED';
    },
    frameGag: (pos, angle, t, reaction) => {
      const pf = getPortraitFactor();
      const fov = THREE.MathUtils.lerp(42, 48, pf);
      animCam = null;
      if (reaction === 1 && !reduceMotion.matches) {
        // Deadpan cutaway to the cat, still sitting on the bed.
        const center = cat.catPos;
        const distance = .59 + .22 * pf - .068 * (t - 1.08);
        camera.position.set(center.x + .925 * distance, center.y + .366, center.z + .38 * distance);
        controls.target.set(center.x + .07, center.y + .324, center.z + .028);
        camera.fov = 34;
      } else {
        const push = THREE.MathUtils.smoothstep(t, .11, .33);
        const release = THREE.MathUtils.smoothstep(t, 2.45, 3.09);
        const zoom = reduceMotion.matches ? 0 : (push - release) * (reaction === 2 ? .18 : .12);
        const distance = (.62 - zoom) * (1 + .44 * pf);
        camera.position.set(pos.x + Math.sin(angle)*distance, pos.y + .27 + .03*pf, pos.z + Math.cos(angle)*distance);
        controls.target.set(pos.x, pos.y + .14 + .024*push - .055*pf, pos.z);
        camera.fov = fov;
      }
      camera.updateProjectionMatrix();
    },
    onFinishReveal: () => {
      // Return seamlessly to First-Person Player Mode right beside the kitchen counter!
      player.pos.set(8.08, 1.62, 3.55);
      player.yaw = 0.38;
      player.pitch = -0.22;
      setPlayerMode(true);
    }
  });

  // Initialize Realistic Bedroom Cat (calls Caro after she discovers the apartment!)
  const cat = AppCat.init(scene, camera, {
    isReady: () => hasEntered,
    focusCat: (catPos) => {
      dismissEntryHint();
      setPlayerMode(false);
      const fwd = new THREE.Vector3();
      camera.getWorldDirection(fwd);
      controls.target.copy(camera.position).addScaledVector(fwd, 1.2);
      const pf = getPortraitFactor();
      const distScale = THREE.MathUtils.lerp(1.0, 1.34, pf);
      transitionTo(
        new THREE.Vector3(
          catPos.x + 0.94 * distScale,
          catPos.y + 0.45 + 0.06 * pf,
          catPos.z + 0.42 * distScale
        ),
        new THREE.Vector3(catPos.x, catPos.y + THREE.MathUtils.lerp(0.25, 0.125, pf), catPos.z),
        THREE.MathUtils.lerp(43, 48, pf),
        720
      );
    },
    onDialogueComplete: () => {
      // ONLY NOW does the Christmas gift appear in the kitchen!
      surprise.spawnGift();
    },
    onResumeFromCat: () => {
      // Return seamlessly to First-Person Player Mode in the bedroom facing back toward the kitchen!
      player.pos.set(2.85, 1.62, 3.35);
      player.yaw = -2.05;
      player.pitch = -0.05;
      setPlayerMode(true);
    }
  });

  const dancer = AppDancer.init(scene, arch, cat.catMesh);

  // Start right inside the front entrance door & enable welcome button once 3D scene is ready!
  setPlayerMode(true);
  if (enterBtn) {
    enterBtn.disabled = false;
    enterBtn.querySelector('span').textContent = 'Entrer';
    enterBtn.addEventListener('click', enterApp);
  }

  // =========================================================================
  // TOUCH / MOUSE LOOK-AROUND & GIFT INTERACTION
  // =========================================================================
  let lookPointerId = null;
  let lookLastX = 0, lookLastY = 0;
  let pointerMovedDist = 0;

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2(0, 0);

  function findInteractableParent(obj) {
    let cur = obj;
    while (cur) {
      if (cur.userData && cur.userData.interactable) return cur;
      cur = cur.parent;
    }
    return null;
  }

  function tryClickAt(clientX, clientY) {
    if (!hasEntered || !player.active) return false;
    const ndc = new THREE.Vector2(
      (clientX / window.innerWidth) * 2 - 1,
      -(clientY / window.innerHeight) * 2 + 1
    );
    raycaster.setFromCamera(ndc, camera);

    // Check realistic bedroom cat first (lightweight hitbox raycast!)
    if (cat.getState() !== 'TALKING') {
      const catTarget = cat.hitBox ? [cat.hitBox] : [cat.catMesh];
      const catHits = raycaster.intersectObjects(catTarget, !cat.hitBox);
      if (catHits.length > 0 && catHits[0].distance < 4.8) {
        cat.startDialogue();
        return true;
      }
    }

    // Check kitchen gift box (only active once spawned and close enough!)
    if (surprise.getState() === 'WRAPPED') {
      const giftTarget = surprise.hitBox ? [surprise.hitBox] : [surprise.giftBox];
      const hits = raycaster.intersectObjects(giftTarget, !surprise.hitBox);
      if (hits.length > 0 && hits[0].distance < 3.0) {
        surprise.openGift();
        return true;
      }
    }
    return false;
  }

  renderer.domElement.addEventListener('pointerdown', (e) => {
    if (!hasEntered) return;
    if (lookPointerId !== null) return; // Multi-touch safe: ignore extra fingers while looking
    lookPointerId = e.pointerId;
    lookLastX = e.clientX;
    lookLastY = e.clientY;
    pointerMovedDist = 0;
    dismissEntryHint();
  });

  window.addEventListener('pointermove', (e) => {
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;

    if (lookPointerId === e.pointerId) {
      const dx = e.clientX - lookLastX;
      const dy = e.clientY - lookLastY;
      pointerMovedDist += Math.hypot(dx, dy);
      lookLastX = e.clientX;
      lookLastY = e.clientY;

      if (player.active && surprise.getState() !== 'TRANSITION') {
        const sens = e.pointerType === 'touch' ? 0.0056 : 0.0036;
        player.yaw -= dx * sens;
        player.pitch = THREE.MathUtils.clamp(player.pitch - dy * sens, -1.18, 1.18);
      }
    }
  });

  window.addEventListener('pointerup', (e) => {
    if (lookPointerId === e.pointerId) {
      const tapThreshold = e.pointerType === 'touch' ? 18 : 12;
      if (pointerMovedDist < tapThreshold) {
        tryClickAt(e.clientX, e.clientY);
      }
      lookPointerId = null;
    }
  });

  window.addEventListener('pointercancel', (e) => {
    if (lookPointerId === e.pointerId) lookPointerId = null;
  });

  // =========================================================================
  // VIRTUAL ANALOG THUMB JOYSTICK (Phones / Touch)
  // =========================================================================
  let joyPointerId = null;
  let joyCenter = { x: 0, y: 0 };
  let joyMaxR = 38;

  if (joyBase && joyKnob) {
    joyBase.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      if (!hasEntered) return;
      if (joyPointerId !== null) return;
      dismissEntryHint();
      joyPointerId = e.pointerId;
      joyBase.classList.add('active');
      if (joyBase.setPointerCapture) {
        try { joyBase.setPointerCapture(e.pointerId); } catch (err) {}
      }
      const rect = joyBase.getBoundingClientRect();
      joyCenter.x = rect.left + rect.width / 2;
      joyCenter.y = rect.top + rect.height / 2;
      joyMaxR = Math.max(26, rect.width * 0.35);
      updateJoystick(e.clientX, e.clientY);
    });
    joyBase.addEventListener('pointermove', (e) => {
      if (joyPointerId !== e.pointerId) return;
      e.stopPropagation();
      updateJoystick(e.clientX, e.clientY);
    });
    function releaseJoystick(e) {
      if (joyPointerId !== e.pointerId) return;
      joyPointerId = null;
      player.joyX = 0;
      player.joyY = 0;
      joyBase.classList.remove('active');
      joyKnob.style.transform = 'translate(-50%, -50%)';
    }
    joyBase.addEventListener('pointerup', releaseJoystick);
    joyBase.addEventListener('pointercancel', releaseJoystick);
  }

  function updateJoystick(cx, cy) {
    let dx = cx - joyCenter.x;
    let dy = cy - joyCenter.y;
    const dist = Math.hypot(dx, dy);
    if (dist > joyMaxR) {
      dx = (dx / dist) * joyMaxR;
      dy = (dy / dist) * joyMaxR;
    }
    player.joyX = dx / joyMaxR;
    player.joyY = -dy / joyMaxR;
    joyKnob.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
  }

  // Keyboard movement (ZQSD / WASD / Arrows)
  const keys = {};
  window.addEventListener('keydown', (e) => {
    keys[e.code] = true;
    keys[e.key.toLowerCase()] = true;
    dismissEntryHint();
  });
  window.addEventListener('keyup', (e) => {
    keys[e.code] = false;
    keys[e.key.toLowerCase()] = false;
  });

  // =========================================================================
  // GAME LOOP
  // =========================================================================
  const clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.08);
    const elapsed = clock.getElapsedTime();

    surprise.update(dt, elapsed);
    cat.update(dt, elapsed, player.pos);
    const st = surprise.getState();
    const catSt = cat.getState();

    // Smooth focus glide when opening gift
    if (animCam && st !== 'TRANSITION') {
      const t = Math.min(1, (performance.now() - animCam.startTime) / animCam.duration);
      const ease = 1 - Math.pow(1 - t, 3);
      camera.position.lerpVectors(animCam.startPos, animCam.endPos, ease);
      controls.target.lerpVectors(animCam.startTarget, animCam.endTarget, ease);
      camera.fov = animCam.startFov + (animCam.endFov - animCam.startFov) * ease;
      camera.updateProjectionMatrix();
      if (t >= 1) animCam = null;
    }

    // Player movement
    const keyFwd = (keys['KeyW'] || keys['z'] || keys['ArrowUp'] ? 1 : 0) - (keys['KeyS'] || keys['s'] || keys['ArrowDown'] ? 1 : 0);
    const keyStr = (keys['KeyD'] || keys['d'] || keys['ArrowRight'] ? 1 : 0) - (keys['KeyA'] || keys['q'] || keys['ArrowLeft'] ? 1 : 0);
    const moveFwd = THREE.MathUtils.clamp(keyFwd + player.joyY, -1, 1);
    const moveStr = THREE.MathUtils.clamp(keyStr + player.joyX, -1, 1);

    if (hasEntered && player.active && st !== 'CARD' && st !== 'SKYN_REVEAL' && st !== 'TRANSITION' && catSt !== 'TALKING') {
      if (Math.abs(moveFwd) > 0.04 || Math.abs(moveStr) > 0.04) {
        const fwdX = -Math.sin(player.yaw);
        const fwdZ = -Math.cos(player.yaw);
        const rightX = Math.cos(player.yaw);
        const rightZ = -Math.sin(player.yaw);

        const step = player.speed * dt;
        const dx = (fwdX * moveFwd + rightX * moveStr) * step;
        const dz = (fwdZ * moveFwd + rightZ * moveStr) * step;

        if (canStandAt(player.pos.x + dx, player.pos.z)) player.pos.x += dx;
        if (canStandAt(player.pos.x, player.pos.z + dz)) player.pos.z += dz;
        player.bobPhase += dt * 9.2;
      } else {
        player.bobPhase *= 0.9;
      }
      applyPlayerCamera();

      // Highlight center reticle & cursor on desktop (uses lightweight hitbox, skipped on touch!)
      if (!isTouchDevice) {
        raycaster.setFromCamera(pointer, camera);
        let overInteractive = false;
        if (st === 'WRAPPED') {
          const gTarget = surprise.hitBox ? [surprise.hitBox] : [surprise.giftBox];
          overInteractive = raycaster.intersectObjects(gTarget, !surprise.hitBox).length > 0;
        }
        if (!overInteractive && catSt !== 'TALKING') {
          const cTarget = cat.hitBox ? [cat.hitBox] : [cat.catMesh];
          const cHits = raycaster.intersectObjects(cTarget, !cat.hitBox);
          overInteractive = cHits.length > 0 && cHits[0].distance < 4.8;
        }
        if (crosshairEl) crosshairEl.classList.toggle('interactive', overInteractive);
        renderer.domElement.style.cursor = overInteractive ? 'pointer' : 'grab';
      }
    } else if (!player.active) {
      controls.update();
    } else {
      applyPlayerCamera();
    }

    dancer.update(dt, player.pos, hasEntered && player.active && catSt !== 'TALKING'
      && st !== 'CARD' && st !== 'SKYN_REVEAL' && st !== 'TRANSITION');
    renderer.render(scene, camera);
    surprise.renderCard(renderer);
  }
  animate();

  function handleViewportResize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    camera.aspect = w / h;
    syncControlHints();
    if (player.active) camera.fov = getPlayerFov();
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
    renderer.setSize(w, h);
    updateJoystickVisibility();
  }
  window.addEventListener('resize', handleViewportResize);
  window.addEventListener('orientationchange', () => {
    handleViewportResize();
    setTimeout(handleViewportResize, 180);
  });

  // Minimal debug/verification handle
  window.App3D = {
    enterApp,
    triggerCatCall: () => cat.triggerCalling(),
    talkToCat: () => cat.startDialogue(),
    finishCatDialogue: () => cat.finishDialogueAndGoKitchen(),
    getCatState: () => cat.getState(),
    spawnGift: () => surprise.spawnGift(),
    openGift: () => surprise.openGift(),
    continueAfterCard: () => surprise.continueAfterCard(),
    continueAfterSkyn: () => surprise.continueAfterSkyn(),
    getSurpriseState: () => surprise.getState(),
    teleportPlayer: (x, z, yaw, pitch) => {
      player.pos.set(x, player.eyeHeight, z);
      player.yaw = yaw;
      player.pitch = pitch;
      applyPlayerCamera();
    }
  };
})();
