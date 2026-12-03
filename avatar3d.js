/* PetLingo custom procedural 3D mascots. No image/API service required. */
(function(){
  const palettes={
    fox:{fur:0xef8b3b,shade:0xb9572b,cream:0xffe7c5,inner:0xe99a8d,iris:0x55382b},
    cat:{fur:0x9ca8bd,shade:0x657187,cream:0xf7eee0,inner:0xd99c9b,iris:0x538b72},
    capy:{fur:0x9b6947,shade:0x63442f,cream:0xe8c59c,inner:0x805841,iris:0x593c2c},
    otter:{fur:0x9b6947,shade:0x63442f,cream:0xe8c59c,inner:0x805841,iris:0x593c2c}
  };
  function material(color,roughness=.78){return new THREE.MeshStandardMaterial({color,roughness,metalness:0});}
  function sphere(parent,mat,pos,scale,segments=32){const m=new THREE.Mesh(new THREE.SphereGeometry(1,segments,Math.max(16,segments>>1)),mat);m.position.set(...pos);m.scale.set(...scale);parent.add(m);return m;}
  function cone(parent,mat,pos,rad,height,rotX=0,rotZ=0){const m=new THREE.Mesh(new THREE.ConeGeometry(rad,height,32,1),mat);m.position.set(...pos);m.rotation.set(rotX,0,rotZ);parent.add(m);return m;}
  function curveTube(parent,mat,points,radius,segments=32){const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));const m=new THREE.Mesh(new THREE.TubeGeometry(curve,segments,radius,12,false),mat);parent.add(m);return m;}
  class PetAvatar3D{
    constructor(host,pet){this.host=host;this.pet=pet;this.lookX=0;this.lookY=0;this.mood='idle';this.talking=false;this.clock=new THREE.Clock();this.disposed=false;this.host.classList.add('pet-3d-host');
      this.scene=new THREE.Scene();this.camera=new THREE.PerspectiveCamera(34,1,.1,50);this.camera.position.set(0,1.48,6.9);this.camera.lookAt(0,1.3,0);
      this.renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});this.renderer.setClearColor(0x000000,0);this.renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));this.renderer.outputColorSpace=THREE.SRGBColorSpace;this.renderer.toneMapping=THREE.ACESFilmicToneMapping;this.renderer.toneMappingExposure=1.15;this.host.innerHTML='';this.host.appendChild(this.renderer.domElement);
      this.scene.add(new THREE.HemisphereLight(0xfff6e9,0x87977f,2.0));const key=new THREE.DirectionalLight(0xffffff,3.0);key.position.set(-3,5,5);this.scene.add(key);const rim=new THREE.DirectionalLight(0xffd39b,1.7);rim.position.set(3,2,-3);this.scene.add(rim);
      this.root=new THREE.Group();this.scene.add(this.root);this.makeModel(pet);this.resizeObserver=new ResizeObserver(()=>this.resize());this.resizeObserver.observe(host);this.resize();
      this.onPointer=e=>{const r=this.host.getBoundingClientRect();if(!r.width||!r.height)return;this.lookX=THREE.MathUtils.clamp(((e.clientX-r.left)/r.width-.5)*2,-1,1);this.lookY=THREE.MathUtils.clamp(((e.clientY-r.top)/r.height-.5)*2,-1,1)};
      if(matchMedia('(min-width: 800px) and (pointer: fine)').matches)window.addEventListener('pointermove',this.onPointer,{passive:true});
      this.animate();
    }
    setHost(host){if(this.disposed||!host||this.host===host)return;this.resizeObserver.disconnect();this.host=host;this.host.classList.add('pet-3d-host');this.host.innerHTML='';this.host.appendChild(this.renderer.domElement);this.resizeObserver.observe(host);this.resize();}
    resize(){if(this.disposed)return;const w=Math.max(1,this.host.clientWidth),h=Math.max(1,this.host.clientHeight);this.renderer.setSize(w,h,false);this.camera.aspect=w/h;this.camera.updateProjectionMatrix();}
    makeModel(pet){this.pet=pet;this.root.traverse(o=>{if(o.isMesh){o.geometry.dispose();if(Array.isArray(o.material))o.material.forEach(m=>m.dispose());else if(o.material)o.material.dispose()}});this.root.clear();const p=palettes[pet]||palettes.fox;const fur=material(p.fur),shade=material(p.shade),cream=material(p.cream),inner=material(p.inner),white=material(0xfffdf8,.28),iris=material(p.iris,.33),pupil=material(0x171b22,.25),shine=new THREE.MeshBasicMaterial({color:0xffffff}),nose=material(pet==='fox'?0x573630:0x46352c,.36),pink=material(0xf3a49a);
      this.body=new THREE.Group();this.root.add(this.body);
      // Tail sits behind the body but remains clearly visible from the three-quarter view.
      const tail=new THREE.Group();this.tail=tail;tail.position.set(.47,.83,-.28);tail.rotation.z=-.62;tail.rotation.y=-.25;this.root.add(tail);sphere(tail,fur,[.28,0,0],[.57,.29,.27]);sphere(tail,pet==='fox'?cream:fur,[.72,0,.01],[.20,.22,.21]);
      // torso, chest bib, feet and little arms
      sphere(this.body,fur,[0,.92,0],[.56,.75,.43]);sphere(this.body,cream,[0,.89,.385],[.34,.54,.10]);
      this.leftArm=new THREE.Group();this.leftArm.position.set(-.45,1.12,.02);this.body.add(this.leftArm);sphere(this.leftArm,fur,[0,-.18,.03],[.19,.37,.21]);sphere(this.leftArm,cream,[-.01,-.39,.12],[.18,.13,.17]);this.rightArm=new THREE.Group();this.rightArm.position.set(.45,1.12,.02);this.body.add(this.rightArm);sphere(this.rightArm,fur,[0,-.18,.03],[.19,.37,.21]);sphere(this.rightArm,cream,[.01,-.39,.12],[.18,.13,.17]);
      for(const x of [-.27,.27]){sphere(this.body,shade,[x,.18,.07],[.22,.18,.30]);sphere(this.body,cream,[x,.20,.31],[.13,.07,.035]);}
      // head and species ears
      this.head=new THREE.Group();this.head.position.set(0,1.88,.04);this.root.add(this.head);sphere(this.head,fur,[0,0,0],[.70,.61,.55]);
      if(pet==='fox'){for(const x of [-.43,.43]){const ear=cone(this.head,fur,[x,.46,-.01],.29,.78,x<0?-.08:.08,x<0?-.28:.28);const earInner=cone(this.head,inner,[x,.45,.18],.16,.48,x<0?-.08:.08,x<0?-.28:.28);}}
      else if(pet==='cat'){for(const x of [-.43,.43]){cone(this.head,fur,[x,.48,-.01],.27,.65,0,x<0?-.32:.32);cone(this.head,inner,[x,.47,.16],.15,.40,0,x<0?-.32:.32);}}
      else {for(const x of [-.54,.54]){sphere(this.head,fur,[x,.12,0],[.22,.24,.17]);sphere(this.head,inner,[x,.12,.13],[.13,.15,.07]);}}
      // eyes and animated pupils
      this.eyeGroups=[];for(const x of [-.255,.255]){sphere(this.head,shade,[x,.12,.457],[.17,.205,.075]);sphere(this.head,white,[x,.13,.495],[.145,.17,.075]);const eye=new THREE.Group();eye.position.set(x,.12,.56);this.head.add(eye);sphere(eye,iris,[0,0,0],[.083,.104,.055]);sphere(eye,pupil,[0,0,.045],[.043,.065,.028]);sphere(eye,shine,[-.026,.035,.069],[.022,.026,.012],20);this.eyeGroups.push(eye);}
      // muzzle mask and nose
      if(pet==='fox'){sphere(this.head,cream,[0,-.19,.41],[.42,.27,.20]);sphere(this.head,cream,[-.30,-.17,.35],[.25,.20,.14]);sphere(this.head,cream,[.30,-.17,.35],[.25,.20,.14]);}
      else if(pet==='cat'){sphere(this.head,cream,[0,-.19,.43],[.34,.21,.18]);sphere(this.head,cream,[-.20,-.18,.43],[.20,.15,.15]);sphere(this.head,cream,[.20,-.18,.43],[.20,.15,.15]);}
      else {sphere(this.head,cream,[0,-.20,.43],[.45,.26,.23]);sphere(this.head,cream,[-.24,-.20,.42],[.24,.18,.16]);sphere(this.head,cream,[.24,-.20,.42],[.24,.18,.16]);}
      sphere(this.head,nose,[0,-.10,.62],[pet==='fox'?.09:.075,.06,.07]);
      // Mouth has a resting smile and a small inner-mouth/tongue rig for speech.
      this.closedMouth=new THREE.Group();this.head.add(this.closedMouth);curveTube(this.closedMouth,shade,[[0,-.15,.62],[0,-.25,.63],[-.10,-.29,.58]],.018,12);curveTube(this.closedMouth,shade,[[0,-.25,.63],[0,-.29,.60],[.10,-.29,.58]],.018,12);
      this.openMouth=new THREE.Group();this.head.add(this.openMouth);this.openMouth.position.set(0,-.255,.69);this.openMouth.scale.set(.84,.001,.8);sphere(this.openMouth,material(0x49252a,.55),[0,0,0],[.082,.105,.04]);sphere(this.openMouth,pink,[0,-.065,.027],[.047,.034,.014]);
      // Eyebrows are grouped separately so moods can subtly change the expression.
      this.brows=[];for(const x of [-.255,.255]){const brow=new THREE.Group();brow.position.set(x,.39,.48);this.head.add(brow);curveTube(brow,shade,[[-.12,0,0],[0,.04,.03],[.12,0,0]],.022,12);this.brows.push(brow);}
      if(pet!=='fox'){for(const x of [-1,1])for(let j=0;j<2;j++)sphere(this.head,shade,[x*(.26+j*.06),-.20+(j%2)*.07,.55],[.018,.018,.012],12);}
      // ground shadow and soft decorative sparkle kept inside the model viewport
      const shadow=new THREE.Mesh(new THREE.CircleGeometry(.68,48),new THREE.MeshBasicMaterial({color:0x59734f,transparent:true,opacity:.11,depthWrite:false}));shadow.rotation.x=-Math.PI/2;shadow.position.set(0,.015,0);this.root.add(shadow);
      this.root.position.y=-.02;this.root.scale.setScalar(1);this.mood='idle';
    }
    react(mood){this.mood=mood||'idle';this.moodStart=this.clock.getElapsedTime();}
    setSpeaking(on){this.talking=!!on;}
    gesture(kind){if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)return;this.gestureKind=kind;this.gestureStart=this.clock.getElapsedTime();}
    animate(){if(this.disposed)return;this.raf=requestAnimationFrame(()=>this.animate());const t=this.clock.getElapsedTime();const progress=this.mood==='idle'||this.mood==='curious'||this.mood==='listening'||this.mood==='encouraging'?0:THREE.MathUtils.clamp((t-this.moodStart)/1.3,0,1);const cheer=this.mood==='happy'?Math.sin(progress*Math.PI):this.mood==='excited'?Math.sin(progress*Math.PI):0;const slump=this.mood==='sad'?Math.sin(progress*Math.PI):0;const curious=this.mood==='curious'||this.mood==='listening'?1:0;const encouraging=this.mood==='encouraging'?1:0;this.root.position.y=-.02+cheer*.15-slump*.045+Math.sin(t*1.2)*.006;this.root.rotation.z=cheer*Math.sin(progress*Math.PI*2)*.035-slump*.025;this.body.scale.y=1+Math.sin(t*1.35)*.004;this.tail.rotation.y=-.25+Math.sin(t*.9)*.035+cheer*.22+encouraging*Math.sin(t*2.5)*.1;this.head.rotation.z=THREE.MathUtils.lerp(this.head.rotation.z,Math.sin(t*.6)*.006+curious*.09-slump*.04,.06);
      this.head.rotation.y=THREE.MathUtils.lerp(this.head.rotation.y,this.lookX*.025,.08);this.head.rotation.x=THREE.MathUtils.lerp(this.head.rotation.x,-this.lookY*.025+curious*.035+slump*.06,.08);const gaze=slump?-.10:curious?.045:encouraging?.015:0;this.eyeGroups.forEach((eye,i)=>{eye.position.x=(i===0?-.255:.255)+this.lookX*.045;eye.position.y=.12-this.lookY*.035+gaze});this.brows.forEach((b,i)=>{const side=i===0?-1:1;const lift=curious?.10:cheer*.055-slump*.10+encouraging*.035;b.rotation.z=THREE.MathUtils.lerp(b.rotation.z,side*lift,.1)});
      const mouthBeat=this.talking?(.06+Math.max(0,Math.sin(t*15.5))*.40):0;this.openMouth.scale.y=THREE.MathUtils.lerp(this.openMouth.scale.y,this.talking?mouthBeat:.001,.35);this.closedMouth.visible=!this.talking||mouthBeat<.04;
      if(this.mood==='happy'||this.mood==='excited'){this.leftArm.rotation.z=THREE.MathUtils.lerp(this.leftArm.rotation.z,.78*cheer,.11);this.rightArm.rotation.z=THREE.MathUtils.lerp(this.rightArm.rotation.z,-.78*cheer,.11)}else if(this.mood==='encouraging'){this.leftArm.rotation.z=THREE.MathUtils.lerp(this.leftArm.rotation.z,.24+Math.sin(t*2.4)*.12,.06);this.rightArm.rotation.z=THREE.MathUtils.lerp(this.rightArm.rotation.z,-.24-Math.sin(t*2.4)*.12,.06)}else{this.leftArm.rotation.z=THREE.MathUtils.lerp(this.leftArm.rotation.z,slump?.22:0,.06);this.rightArm.rotation.z=THREE.MathUtils.lerp(this.rightArm.rotation.z,slump?-.22:0,.06)}
      if(this.gestureKind){const age=t-this.gestureStart,duration=this.gestureKind==='wave'?1.5:1.2;if(age<duration){const p=age/duration,envelope=Math.sin(Math.PI*p);if(this.gestureKind==='wave'){this.rightArm.rotation.z=-envelope*(1.7+.3*Math.sin(age*16));this.head.rotation.z+=envelope*.05}else{this.root.position.x=.32*Math.sin(p*Math.PI*2);this.root.position.y+=Math.abs(Math.sin(p*Math.PI*5))*.07*envelope;this.root.rotation.z+=Math.sin(p*Math.PI*4)*.06*envelope;this.leftArm.rotation.z+=Math.sin(age*17)*.3*envelope;this.rightArm.rotation.z-=Math.sin(age*17)*.3*envelope}}else{this.gestureKind=null;this.root.position.x=0}}
      if(this.mood!=='idle'&&this.mood!=='curious'&&this.mood!=='listening'&&this.mood!=='encouraging'&&t-this.moodStart>1.35)this.mood='idle';this.renderer.render(this.scene,this.camera);
    }
    dispose(){this.disposed=true;cancelAnimationFrame(this.raf);window.removeEventListener('pointermove',this.onPointer);if(this.resizeObserver)this.resizeObserver.disconnect();this.scene.traverse(o=>{if(o.isMesh){o.geometry.dispose();if(Array.isArray(o.material))o.material.forEach(m=>m.dispose());else if(o.material)o.material.dispose()}});this.renderer.dispose();this.renderer.domElement.remove();}
  }
  window.PetAvatar3D=PetAvatar3D;
})();