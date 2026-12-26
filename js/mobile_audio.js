// Shared Mobile Detection, Portrait Framing & iOS/Android-Safe WebAudio Unlock
(function () {
  const isTouch =
    ('ontouchstart' in window) ||
    (navigator.maxTouchPoints > 0) ||
    (window.matchMedia && window.matchMedia('(pointer: coarse)').matches);

  function checkMobile() {
    return isTouch || Math.min(window.innerWidth, window.innerHeight) <= 820;
  }

  function getPortraitFactor() {
    const w = window.innerWidth || 1;
    const h = window.innerHeight || 1;
    const aspect = w / h;
    if (aspect >= 1.0) return 0;
    // Smoothly ramps from 0 (square) to 1 (tall phone portrait ~9:19)
    return Math.min(1, Math.max(0, (1.0 - aspect) / 0.48));
  }

  window.AppMobile = {
    isTouch: isTouch,
    isMobile: checkMobile(),
    checkMobile: checkMobile,
    getPortraitFactor: getPortraitFactor
  };

  // Single shared AudioContext across Cat & Surprise modules (required for reliable iOS Safari sound!)
  let sharedCtx = null;
  let output;
  const clips = new Map();
  const names = ['meows', 'confused-huh', 'deep-boom-blast', 'fart-blast', 'dorky-laugh', 'metal-pipe-clang'];
  function preload(ctx) {
    for (const name of names) {
      fetch('assets/' + name + '.mp3')
        .then(res => res.arrayBuffer())
        .then(bytes => ctx.decodeAudioData(bytes))
        .then(buffer => clips.set(name, buffer))
        .catch(() => {}); // A failed download must not block other clips.
    }
  }

  // Offsets and lengths refer to the original recording, before pitching.
  function play(name, volume, offset=0, length=Infinity, rate=1, delay=0) {
    const buffer=clips.get(name);
    if (!buffer || muted) return false;
    const ctx=getContext();
    if (!ctx) return false;
    const src=ctx.createBufferSource(), gain=ctx.createGain();
    src.buffer=buffer;
    src.playbackRate.value=rate;
    const start=ctx.currentTime+delay;
    const duration=Math.min(length,buffer.duration-offset)/rate;
    gain.gain.setValueAtTime(0,start);
    gain.gain.linearRampToValueAtTime(volume,start+.007);
    gain.gain.setValueAtTime(volume,start+duration*.76);
    gain.gain.linearRampToValueAtTime(0,start+duration);
    src.connect(gain);
    gain.connect(output);
    src.start(start,offset);
    src.stop(start+duration);
    return true;
  }
  let muted = false;
  let unlocked = false;

  function ensureContext() {
    try {
      if (!sharedCtx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) {
          sharedCtx = new AC();
          output = sharedCtx.createGain();
          output.gain.value = muted ? 0 : 1;
          output.connect(sharedCtx.destination);
          preload(sharedCtx);
        }
      }
      if (sharedCtx && sharedCtx.state === 'suspended') {
        sharedCtx.resume().catch(() => {});
      }
    } catch (e) {}
    return sharedCtx;
  }

  function unlock() {
    const ctx = ensureContext();
    if (!ctx) return null;
    if (!unlocked) {
      unlocked = true;
      try {
        // Play a silent 1-sample buffer to fully unlock WebAudio on iOS Safari
        const buf = ctx.createBuffer(1, 1, 22050);
        const src = ctx.createBufferSource();
        src.buffer = buf;
        src.connect(ctx.destination);
        src.start(0);
      } catch (e) {}
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function getContext() {
    if (muted) return null;
    return ensureContext();
  }

  function setMuted(next) {
    muted = !!next;
    if (output) output.gain.setTargetAtTime(muted ? 0 : 1,sharedCtx.currentTime,.008);
    return muted;
  }

  function toggleMute() {
    setMuted(!muted);
    if (!muted) unlock();
    return muted;
  }

  // Unlock automatically on the very first user gesture anywhere on the page
  ['touchstart', 'pointerdown', 'keydown'].forEach((evt) => {
    window.addEventListener(evt, unlock, { passive: true, once: true });
  });

  window.AppAudio = {
    play,
    getClip: name => clips.get(name),
    output: () => output,
    unlock: unlock,
    getContext: getContext,
    isMuted: () => muted,
    setMuted: setMuted,
    toggleMute: toggleMute
  };
})();
