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
    constructor(host,pet){this.host=host;this.pet=pet;this.lookX=0;this.lookY=0;this.mood='idle';this.clock=new THREE.Clock();this.disposed=false;this.host.classList.add('pet-3d-host');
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
      sphere(this.head,nose,[0,-.10,.62],[pet==='fox'?.09:.075,.06,.07]);curveTube(this.head,shade,[[0,-.15,.62],[0,-.25,.63],[-.10,-.29,.58]],.018,12);curveTube(this.head,shade,[[0,-.25,.63],[0,-.29,.60],[.10,-.29,.58]],.018,12);
      // eyebrows and freckles give a crafted, expressive face
      for(const x of [-.255,.255]){curveTube(this.head,shade,[[x-.12,.39,.48],[x,.43,.51],[x+.12,.39,.48]],.022,12);}
      if(pet!=='fox'){for(const x of [-1,1])for(let j=0;j<2;j++)sphere(this.head,shade,[x*(.26+j*.06),-.20+(j%2)*.07,.55],[.018,.018,.012],12);}
      // ground shadow and soft decorative sparkle kept inside the model viewport
      const shadow=new THREE.Mesh(new THREE.CircleGeometry(.68,48),new THREE.MeshBasicMaterial({color:0x59734f,transparent:true,opacity:.11,depthWrite:false}));shadow.rotation.x=-Math.PI/2;shadow.position.set(0,.015,0);this.root.add(shadow);
      this.root.position.y=-.02;this.root.scale.setScalar(1);this.mood='idle';
    }
    react(mood){this.mood=mood||'idle';this.moodStart=this.clock.getElapsedTime();}
    animate(){if(this.disposed)return;this.raf=requestAnimationFrame(()=>this.animate());const t=this.clock.getElapsedTime();const progress=this.mood==='idle'?0:THREE.MathUtils.clamp((t-this.moodStart)/1.2,0,1);const cheer=this.mood==='happy'?Math.sin(progress*Math.PI):0;const slump=this.mood==='sad'?Math.sin(progress*Math.PI):0;this.root.position.y=-.02+cheer*.20-slump*.065;this.root.rotation.z=cheer*Math.sin(progress*Math.PI*2)*.045-slump*.045;this.body.scale.y=1+Math.sin(t*1.35)*.004;this.tail.rotation.y=-.25+Math.sin(t*.9)*.035+cheer*.28;this.head.rotation.z=Math.sin(t*.65)*.008;
      this.head.rotation.y=0;this.head.rotation.x=THREE.MathUtils.lerp(this.head.rotation.x,this.mood==='sad'?.10:0,.08);const gaze=this.mood==='sad'?-.12:0;this.eyeGroups.forEach((eye,i)=>{eye.position.x=(i===0?-.255:.255)+this.lookX*.045;eye.position.y=.12-this.lookY*.035+gaze});if(this.mood==='happy'){this.leftArm.rotation.z=THREE.MathUtils.lerp(this.leftArm.rotation.z,.95*cheer,.11);this.rightArm.rotation.z=THREE.MathUtils.lerp(this.rightArm.rotation.z,-.95*cheer,.11)}else{this.leftArm.rotation.z=THREE.MathUtils.lerp(this.leftArm.rotation.z,this.mood==='sad'?.35:0,.06);this.rightArm.rotation.z=THREE.MathUtils.lerp(this.rightArm.rotation.z,this.mood==='sad'?-.35:0,.06)}
      if(this.mood!=='idle'&&t-this.moodStart>1.55)this.mood='idle';this.renderer.render(this.scene,this.camera);
    }
    dispose(){this.disposed=true;cancelAnimationFrame(this.raf);window.removeEventListener('pointermove',this.onPointer);if(this.resizeObserver)this.resizeObserver.disconnect();this.scene.traverse(o=>{if(o.isMesh){o.geometry.dispose();if(Array.isArray(o.material))o.material.forEach(m=>m.dispose());else if(o.material)o.material.dispose()}});this.renderer.dispose();this.renderer.domElement.remove();}
  }
  window.PetAvatar3D=PetAvatar3D;
})();