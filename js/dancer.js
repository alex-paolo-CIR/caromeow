// A second cat, independent of the bedroom dialogue and its hit box.
window.AppDancer = (function () {
  // Decode the short chorus clip into WebAudio so it loops seamlessly on desktop & mobile.
  function createMusic() {
    let ctx, gain, buffer, src, loading = false, startedAt = 0, offset = 0, target = 0, quietAt = 0;

    function load() {
      if (buffer || loading || !ctx) return;
      loading = true;
      fetch('assets/doudou.mp3?v=2')
        .then(res => res.arrayBuffer())
        .then(bytes => ctx.decodeAudioData(bytes))
        .then(decoded => { buffer = decoded; })
        .catch(() => { loading = false; });
    }

    function ensureGain() {
      if (gain) return true;
      ctx = AppAudio.getContext();
      if (!ctx) return false;
      gain = ctx.createGain();
      gain.gain.value = 0;
      gain.connect(AppAudio.output());
      load();
      return true;
    }

    function start() {
      if (src || !buffer || !gain || ctx.state !== 'running') return;
      src = ctx.createBufferSource();
      src.buffer = buffer;
      src.loop = true;
      src.connect(gain);
      const pos = offset % buffer.duration;
      startedAt = ctx.currentTime - pos;
      src.start(0, pos);
    }

    function stop() {
      if (!src) return;
      if (buffer) offset = (ctx.currentTime - startedAt) % buffer.duration;
      try { src.stop(); } catch (e) {}
      src.disconnect();
      src = null;
    }

    function unlock() {
      ensureGain();
    }

    document.addEventListener('visibilitychange', () => {
      if (document.hidden && gain) {
        stop();
        gain.gain.cancelScheduledValues(ctx.currentTime);
        gain.gain.value = target = 0;
      }
    });

    function update(distance, enabled) {
      if (!ensureGain()) return;
      // Use floor distance so eye height never caps the volume. Fade to silence
      // before reaching the kitchen. Keep the playhead for the next approach.
      const level = enabled && !document.hidden && !AppAudio.isMuted()
        ? .54 * (1 - THREE.MathUtils.smoothstep(distance, .37, 3.05)) : 0;
      const now = ctx.currentTime;
      if (target !== level) {
        target = level;
        gain.gain.setTargetAtTime(level, now, .085);
        if (!level) quietAt = now + .55;
      }
      if (target > 0) start();
      else if (src && now > quietAt) stop();
    }

    function getTime() {
      if (!src || !buffer) return null;
      return (ctx.currentTime - startedAt) % buffer.duration;
    }

    return {unlock, update, getTime};
  }

  function init(scene, arch, template) {
    const music = createMusic();
    const group = new THREE.Group();
    group.name = 'Doudou';
    group.position.set(11.115, 0, 2.725);
    group.rotation.y = -Math.PI / 2;
    scene.add(group);

    const mat = (color, roughness=.8, metalness=0) =>
      new THREE.MeshStandardMaterial({color, roughness, metalness});
    const dark = mat(0x100e10), rubber = mat(0x1b1716), gold = mat(0xb67831,.25,.78);
    const cone = mat(0x342d29), red = mat(0x8e111c,.52);
    const ball = new THREE.SphereGeometry(1,24,16);
    const up = new THREE.Vector3(0,1,0);
    function mesh(parent,geo,material,x=0,y=0,z=0) {
      const o = new THREE.Mesh(geo,material);
      o.position.set(x,y,z);
      o.castShadow = o.receiveShadow = true;
      parent.add(o);
      return o;
    }
    function oval(parent,material,x,y,z,w,h,d) {
      const o=mesh(parent,ball,material,x,y,z);
      o.scale.set(w,h,d);
      return o;
    }
    function box(material,x,y,z,w,h,d) {
      return mesh(group,new THREE.BoxGeometry(w,h,d),material,x,y,z);
    }
    function ring(parent,material,x,y,z,r,thickness) {
      return mesh(parent,new THREE.TorusGeometry(r,thickness,8,48),material,x,y,z);
    }
    // A walnut hi-fi cabinet with a woofer and a small amber power light.
    box(dark,0,.026,0,.43,.052,.39);
    box(arch.mats.darkWood,0,.39,0,.49,.68,.452);
    box(dark,0,.39,.226,.456,.648,.008);
    const domes = [];
    for (const [y,r] of [[.29,.185],[.59,.082]]) {
      ring(group,gold,0,y,.254,r,.004);
      ring(group,rubber,0,y,.257,r*.88,r*.085);
      const shell = mesh(group,new THREE.CylinderGeometry(.8*r,.31*r,.03,48,1,true),
        cone,0,y,.246);
      shell.material.side = THREE.DoubleSide;
      shell.rotation.x = Math.PI/2;
      domes.push(oval(group,rubber,0,y,.229,r*.38,r*.38,.026));
    }
    const lamp = new THREE.MeshBasicMaterial({color:0xff8a30});
    oval(group,lamp,.187,.67,.233,.007,.007,.004);

    const cat = new THREE.Group();
    cat.position.y = .73;
    group.add(cat);
    // Reuse the sculpted muzzle, eyes, ears, whiskers and groomed fur maps.
    const head = template.userData.headPivot.clone();
    cat.add(head);
    head.scale.setScalar(1.48);
    const lens = mat(0x080918,.11,.44);
    const glint = new THREE.MeshBasicMaterial({color:0xffefcf});
    for (const s of [-1,1]) {
      const glasses=new THREE.Group();
      head.add(glasses);
      glasses.position.set(s*.034,.011,.078);
      glasses.rotation.y=s*.28;
      ring(glasses,gold,0,0,0,.026,.0023);
      oval(glasses,lens,0,0,0,.026,.026,.0055);
      oval(glasses,glint,-.011,.011,.0046,.002,.006,.0006).rotation.z=-.66;
      const arm=mesh(glasses,new THREE.BoxGeometry(.0025,.003,.075),gold,s*.031,.003,-.036);
      arm.rotation.y=-s*.18;
    }
    mesh(head,new THREE.BoxGeometry(.022,.003,.003),gold,0,.014,.085);

    // Furred stripes woven around the torso, hindquarters and ringed tail.
    const canvas=document.createElement('canvas');
    canvas.width=512; canvas.height=512;
    const c=canvas.getContext('2d');
    const pixels=c.createImageData(512,512);
    let seed=217;
    for(let y=0;y<512;y++) for(let x=0;x<512;x++) {
      const u=x*Math.PI/256,v=y/512;
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      const grain=(seed/4294967296-.5)*.37;
      const band=Math.cos(34*v+1.6*Math.cos(2*u+v*5)+.47*Math.sin(u*6+v*7));
      const f=1-.6*THREE.MathUtils.smoothstep(band,.03,.87)+grain;
      pixels.data.set([139*f,96*f,62*f,255],(y*512+x)*4);
    }
    c.putImageData(pixels,0,0);
    const furMap=new THREE.CanvasTexture(canvas);
    furMap.encoding=THREE.sRGBEncoding;
    const fur=mat(0xffffff,.97);
    fur.map=furMap;
    fur.bumpMap=furMap;
    fur.bumpScale=.0006;
    const cream=mat(0xeee4d3,.96);
    const hips=new THREE.Group();
    cat.add(hips);
    oval(hips,fur,0,.002,0,.137,.111,.11);
    const chest=oval(cat,fur,0,.435,-.055,.111,.108,.096);
    const spine=oval(cat,fur,0,0,0,.108,1,.096);
    const collar=ring(cat,red,0,0,0,.079,.014);
    collar.rotation.x=Math.PI/2;
    const tag=oval(cat,gold,0,0,0,.017,.02,.006);

    // Limb endpoints are shared by adjacent segments. Paws stay planted while
    // knees flex and the pelvis travels independently of the shoulders.
    const point=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
    const axis=point();
    function span(o,a,b,extra) {
      axis.subVectors(b,a);
      o.position.lerpVectors(a,b,.5);
      o.scale.y=axis.length()*.5+extra;
      o.quaternion.setFromUnitVectors(up,axis.normalize());
    }
    const legs=[-1,1].map(s=>{
      const foot=point(s*.146,.028,.02);
      oval(cat,cream,foot.x,foot.y,foot.z,.043,.028,.065).rotation.y=-s*.32;
      const paw=point(s*.147,.48+s*.037,-.214);
      oval(cat,cream,paw.x,paw.y,paw.z,.039,.051,.035).rotation.z=-s*.35;
      return {s,foot,paw,knee:point(),joint:point(),elbow:point(),shoulder:point(),
        thigh:oval(cat,fur,0,0,0,.071,1,.076),
        shin:oval(cat,fur,0,0,0,.038,1,.041),
        arm:oval(cat,fur,0,0,0,.044,1,.048),
        wrist:oval(cat,cream,0,0,0,.032,1,.034)};
    });

    const tail=new THREE.Group();
    hips.add(tail);
    tail.position.set(0,.044,.086);
    const curve=new THREE.CatmullRomCurve3([
      point(),point(-.096,.042,.038),point(-.215,.096,.016),
      point(-.278,.175,-.012),point(-.286,.232,-.038),point(-.258,.256,-.052)
    ]);
    mesh(tail,new THREE.TubeGeometry(curve,40,.026,12,false),fur);
    oval(tail,cream,-.258,.256,-.052,.034,.027,.027).rotation.z=.38;
    const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
    let clock=0;
    function update(dt,player,enabled) {
      const distance=Math.hypot(group.position.x-player.x, group.position.z-player.z);
      music.update(distance,enabled);
      group.visible=distance<6.4;
      if (!group.visible) return;
      clock+=dt;
      // The supplied track has a 375 ms pulse. Ease into its phase on arrival
      // so resuming the track never snaps the pose to a different beat.
      const trackTime = music.getTime();
      if (trackTime !== null) {
        const error = trackTime - clock;
        clock += (error - 3 * Math.round(error / 3)) * (1 - Math.exp(-9 * dt));
      }
      const beat=(clock-.04)/.375;
      const p=beat*Math.PI;
      const power=reduced.matches ? .12 : 1;
      const sway=power*Math.cos(p);
      const bounce=power*Math.cos(2*p);
      const accent=power*Math.pow(Math.max(0,Math.cos(p/4)),8);
      const roll=power*Math.sin(p);
      const thrust=power*Math.sin(2*p+.55);
      hips.position.set(.069*sway,.255-.052*bounce-.021*accent,.068+.049*thrust);
      hips.rotation.set(.19*thrust,.29*roll,-.29*sway);
      tail.rotation.set(.17*roll,.26*thrust,.28*Math.sin(p-.6)*power);
      chest.position.set(.023-.022*sway,.445-.012*bounce,-.052-.011*thrust);
      span(spine,hips.position,chest.position,.046);
      head.position.set(.073-.022*sway,.565-.015*bounce,.009+.012*roll);
      const look=Math.atan2(player.z-group.position.z,group.position.x-player.x);
      head.rotation.set(-.35+.09*bounce,THREE.MathUtils.clamp(look,-.8,1.15),-.11+.13*roll,'YXZ');
      collar.position.copy(chest.position);
      collar.position.x+=.028;
      collar.position.y+=.057;
      collar.position.z+=.029;
      tag.position.copy(collar.position);
      tag.position.y-=.022;
      tag.position.z+=.08;
      for(const leg of legs) {
        const {s,foot,paw,knee,joint,elbow,shoulder}=leg;
        joint.set(s*.073,-.015,.002).applyQuaternion(hips.quaternion).add(hips.position);
        knee.set(s*(.154+.016*bounce)+.024*sway,.127-.016*bounce,-.027-.028*bounce);
        span(leg.thigh,joint,knee,.056);
        span(leg.shin,knee,foot,.026);
        shoulder.copy(chest.position);
        shoulder.x+=s*.073;
        elbow.set(s*.139,.394+.022*s-.009*bounce,-.132);
        span(leg.arm,shoulder,elbow,.039);
        span(leg.wrist,elbow,paw,.027);
      }
      const hit=Math.pow(Math.max(0,bounce),3);
      for(const dome of domes) dome.position.z=.234+.011*hit;
      lamp.color.setRGB(1,.18+.48*hit,.02);
    }
    return {update,unlock:music.unlock,position:group.position};
  }
  return {init};
})();
