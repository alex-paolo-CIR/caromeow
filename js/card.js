// A printed PVC prop. The artwork is generated locally and mapped onto both sides.
window.createCastoCard = function () {
  const stage = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 12);
  camera.position.z = 5;
  const card = new THREE.Group();
  const shade = new THREE.Mesh(new THREE.PlaneGeometry(1, 1),
    new THREE.MeshBasicMaterial({ color:0x100d0b, transparent:true, depthWrite:false, toneMapped:false }));
  shade.position.z = -2;
  shade.renderOrder = -2;
  stage.add(shade, card);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let seed = 25;
  function random() {
    seed = (1664525 * seed + 1013904223) >>> 0;
    return seed / 4294967296;
  }

  const W = 1200, H = 756;
  function print(back) {
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const c = canvas.getContext('2d');
    function rect(x,y,w,h,fill) {
      c.fillStyle = fill;
      c.fillRect(x,y,w,h);
    }
    function label(str,x,y,font,color,align='center') {
      c.textAlign = align;
      c.font = font;
      c.fillStyle = color;
      c.fillText(str,x,y);
    }
    function line(x,y,x2,y2,stroke,w) {
      c.beginPath(); c.moveTo(x,y); c.lineTo(x2,y2);
      c.strokeStyle = stroke; c.lineWidth = w; c.stroke();
    }
    function logo(y) {
      c.save();
      c.translate(582,y);
      c.scale(1.09,1);
      label('castorama',0,0,'bold 76px Arial','#fff');
      rect(197,-21,48,17,'#ffde05');
      c.restore();
    }
    function glow(x,y,r,colors) {
      const g = c.createRadialGradient(x,y,0,x,y,r);
      colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));
      rect(x-r,y-r,2*r,2*r,g);
    }
    function fir(x,y,angle,len) {
      c.save(); c.translate(x,y); c.rotate(angle);
      line(0,0,len,0,'#70513a',7);
      for(let i=0;i<300;i++) {
        const d = random()*len, s = random()<.5 ? 1 : -1;
        const n = (26 + random()*52) * (1-.7*d/len);
        line(d,s*random()*6,d+n*.64,s*n*(.35+random()*.65),
          ['#112920','#203825','#376044','#627347','#152d22'][i%5],1+random()*3);
      }
      c.restore();
    }
    if (!back) {
      // Stained timber with fine, irregular vertical grain.
      for(let p=0;p<8;p++) {
        const x=p*150;
        rect(x,0,150,H,['#4a352d','#543c34','#3b302b','#46332c'][p%4]);
        for(let i=0;i<540;i++) {
          const u=x+random()*148, v=random()*980-250;
          c.beginPath(); c.moveTo(u,v);
          c.bezierCurveTo(u+7,v+60,u-10,v+160,u+1,v+225+random()*130);
          c.lineWidth=.5+random()*3;
          c.strokeStyle=i%3?'#1f110e22':'#f8cea814';
          c.stroke();
        }
        rect(x,0,5,H,'#21160f88');
        rect(x+5,0,2,H,'#d7ae873d');
      }
      const stain = c.createLinearGradient(0,0,0,H);
      stain.addColorStop(0,'#fdbb7518');stain.addColorStop(.51,'#170f104d');stain.addColorStop(1,'#0e070953');
      rect(0,0,W,H,stain);
      for (let i=0;i<150;i++) {
        const x=random()*W, y=random()*H;
        if (y<190||y>560||x<135||x>1065)
          glow(x,y,random()*7,['#fff4cbaa','#ffcb6633','#fff4cb00']);
      }
      for (let k=0;k<2;k++) {
        c.save(); if(k){c.translate(W,H);c.rotate(Math.PI)}
        fir(-15,8,1.28,305); fir(0,-5,.61,243); fir(0,0,.15,335);
        fir(92,14,.62,155); fir(6,140,1.16,216);
        c.restore();
      }
      c.save();
      c.translate(154,114);
      c.shadowColor='#080408aa';c.shadowBlur=22;c.shadowOffsetY=14;
      const bauble=c.createRadialGradient(-32,-36,3,0,0,89);
      ['#ffe2b7','#ef6240','#bc1a16','#820b08','#41070b'].forEach((col,i)=>bauble.addColorStop(i/4,col));
      rect(-14,-101,28,21,'#c7a364');
      c.beginPath();c.arc(0,0,86,0,Math.PI*2);c.fillStyle=bauble;c.fill();
      c.restore();
      for(let i=0;i<2;i++) {
        c.save(); if(i){c.translate(W,H);c.rotate(Math.PI)}
        c.beginPath(); c.moveTo(668,0);c.bezierCurveTo(845,215,1210,54,1218,385);
        c.strokeStyle='#c89157';c.lineWidth=3;c.stroke();
        for(const [x,y] of [[711,42],[812,97],[944,129],[1055,151],[1140,204],[1187,277]]) {
          glow(x,y,90,['#ffffde','#ffbd5344','#ff970000']);
          glow(x,y,24,['#fff','#fffde3','#ffcf7488','#fff39000']);
        }
        c.restore();
      }
      c.shadowColor='#1c0c06'; c.shadowBlur=6; c.shadowOffsetY=4;
      label('Si ça, c’est pas la preuve',600,310,'bold 65px Arial','#fffaf0');
      label('que le',256,422,'bold 62px Arial','#fffaf0');
      label('Père Noël',592,430,'700 118px Caveat, cursive','#ffe9b9');
      label('existe !',947,422,'bold 62px Arial','#fffaf0');
      label('C A R T E   C A D E A U',600,603,'bold 23px Arial','#fcebd3');
      logo(689);
    } else {
      rect(0,0,W,H,'#f7f5ea');
      rect(0,62,W,140,'#211f20');
      label('CARTE CADEAU    /    NOËL À LILLE',68,266,'bold 28px Arial','#0054a4','left');
      label('Pour Caro',60,394,'700 98px Caveat, cursive','#173e5c','left');
      label('−15 % sur les chevilles Molly.',68,475,'bold 42px Arial','#233343','left');
      label('Même celles de 4 mm.',68,530,'32px Arial','#455764','left');
      for(let x=812;x<1118;) {
        const n=2+Math.floor(random()*6);
        rect(x,305,n,116,'#20242a'); x+=n+2+Math.floor(random()*6);
      }
      label('M E O W   2 5 1 2',965,457,'bold 25px monospace','#27272a');
      label('Spécimen • Sans valeur commerciale',68,599,'24px Arial','#666','left');
      rect(0,634,W,122,'#00539e'); logo(716);
    }
    const texture = new THREE.CanvasTexture(canvas);
    texture.anisotropy=4;
    return texture;
  }

  function build() {
    const w=1, h=H/W, r=.041;
    const shape = new THREE.Shape();
    shape.moveTo(r,0); shape.lineTo(w-r,0);
    shape.quadraticCurveTo(w,0,w,r); shape.lineTo(w,h-r);
    shape.quadraticCurveTo(w,h,w-r,h); shape.lineTo(r,h);
    shape.quadraticCurveTo(0,h,0,h-r); shape.lineTo(0,r);
    shape.quadraticCurveTo(0,0,r,0);
    const rim = new THREE.ExtrudeGeometry(shape, {
      depth:.009,bevelEnabled:true,bevelThickness:.002,bevelSize:.002,bevelSegments:3
    });
    rim.translate(-w/2,-h/2,-.0045);
    card.add(new THREE.Mesh(rim,new THREE.MeshBasicMaterial({color:0xe9decd,toneMapped:false})));
    const face = new THREE.ShapeGeometry(shape);
    face.translate(-w/2,-h/2,0);
    const pos = face.attributes.position;
    for(let i=0;i<pos.count;i++) face.attributes.uv.setXY(i,pos.getX(i)+.5,pos.getY(i)/h+.5);
    for(const back of [false,true]) {
      // Moving soft-box reflection on the laminate, independent of the room's exposure.
      const material = new THREE.ShaderMaterial({
        uniforms:{art:{value:print(back)}},
        vertexShader:`
          varying vec2 vUV;
          varying vec3 eye, norm;
          void main(){
            vUV = uv;
            vec4 p = modelViewMatrix * vec4(position,1.);
            eye = -p.xyz;
            norm = normalMatrix * normal;
            gl_Position = projectionMatrix * p;
          }`,
        fragmentShader:`
          uniform sampler2D art;
          varying vec2 vUV;
          varying vec3 eye, norm;
          void main(){
            vec3 n=normalize(norm), v=normalize(eye);
            vec3 r=reflect(-v,n);
            float band = abs(r.x + .36*r.y + .32);
            float gloss = .14*(1.-smoothstep(.0,.23,band))
                         +.07*(1.-smoothstep(.0,.045,abs(band-.28)));
            float edge = pow(1.-max(0.,dot(n,v)),3.);
            vec3 color=texture2D(art,vUV).rgb;
            gl_FragColor=vec4(mix(color,vec3(1.,.98,.93),gloss+.38*edge),1.);
          }`
      });
      const mesh=new THREE.Mesh(face,material);
      mesh.position.z=back?-.0067:.0067;
      mesh.rotation.y=back?Math.PI:0;
      card.add(mesh);
    }
  }

  const smooth = v => {v=Math.min(1,Math.max(0,v)); return v*v*(3-2*v)};
  function render(renderer,t) {
    if(!card.children.length) build();
    const aspect=innerWidth/innerHeight;
    if(camera.aspect!==aspect) {
      camera.aspect=aspect;
      camera.updateProjectionMatrix();
    }
    const view=2*camera.position.z*Math.tan(camera.fov*Math.PI/360);
    const size=view*Math.min(.83*aspect,innerHeight < 600 ? .70 : .86,624/innerHeight);
    const still=reduce.matches;
    const rise=still?1:1-Math.pow(1-Math.min(1,t/.64),3);
    // Give the punchline on the reverse a beat before the first full turn ends.
    const phase=(t-3.6)%8;
    const spin=t<3.6
      ? .5*smooth(t/1.05) + .5*smooth((t-2.55)/1.05)
      : 1 + .5*smooth((phase-2.65)/1.22) + .5*smooth((phase-5.8)/1.4);
    shade.scale.set(view*aspect*1.5,view*1.5,1);
    shade.material.opacity=.68*rise;
    card.scale.setScalar(size*(.22+.78*rise));
    card.position.y=view*((innerHeight < 600 ? .042 : 0)-.26*(1-rise)+(still?0:.009*Math.sin(t*1.8)));
    card.rotation.set(still?0:-.07+.065*Math.sin(t*1.2),still?0:spin*Math.PI*2-.12+.11*Math.cos(t*1.7),still?0:.045*Math.cos(t*.98),'YXZ');
    renderer.autoClear=false;
    renderer.clearDepth();
    renderer.render(stage,camera);
    renderer.autoClear=true;
  }
  return {render};
};
