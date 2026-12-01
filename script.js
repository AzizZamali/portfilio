// Interactive Three.js: floating cyber-learning portal / kinetic constellation
const host=document.querySelector('#three-scene');
if(host){
 const scene=new THREE.Scene();
 const camera=new THREE.PerspectiveCamera(42,host.clientWidth/host.clientHeight,.1,100);
 camera.position.set(0,0,7.2);
 const renderer=new THREE.WebGLRenderer({alpha:true,antialias:true});
 renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.8));
 renderer.setSize(host.clientWidth,host.clientHeight);
 renderer.setClearColor(0,0); renderer.outputColorSpace=THREE.SRGBColorSpace;
 host.appendChild(renderer.domElement);
 const universe=new THREE.Group(); scene.add(universe);
 const core=new THREE.Group(); universe.add(core);
 const mat=(color,metalness=.65,roughness=.22,emissive=color,intensity=.22)=>new THREE.MeshStandardMaterial({color,metalness,roughness,emissive,emissiveIntensity:intensity});
 const cobalt=mat(0x345dff,.7,.2,0x1a35ff,.5), cyan=mat(0x32f5e5,.65,.17,0x00bcbf,.7);
 const glass=new THREE.MeshPhysicalMaterial({color:0x121f55,metalness:.6,roughness:.08,transparent:true,opacity:.64,clearcoat:1,clearcoatRoughness:.06});
 const white=mat(0xc8e5ff,.4,.18,0x477cff,.3);
 // Main floating geometric "AZ" monogram: custom extruded strokes
 function stroke(points,material,thickness=.11){
   const g=new THREE.Group();
   points.forEach((p,i)=>{if(i===points.length-1)return;const a=new THREE.Vector3(...p),b=new THREE.Vector3(...points[i+1]),d=b.clone().sub(a);
    const mesh=new THREE.Mesh(new THREE.CylinderGeometry(thickness,thickness,d.length(),10),material);
    mesh.position.copy(a.add(b).multiplyScalar(.5));mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());g.add(mesh);
   }); return g;
 }
 const A=new THREE.Group();
 A.add(stroke([[-.8,-.7,0],[0,.85,0],[.8,-.7,0]],cyan,.09));
 A.add(stroke([[-.48,-.05,.02],[.48,-.05,.02]],white,.065));
 // Z is represented as a bold luminous angular frame
 A.add(stroke([[.95,.72,.1],[1.65,.72,.1],[.95,-.68,.1],[1.65,-.68,.1]],cobalt,.085));
 A.scale.set(.78,.78,.78);core.add(A);
 // Crystal core behind initials
 const crystal=new THREE.Mesh(new THREE.IcosahedronGeometry(1.1,1),glass);crystal.scale.set(1.15,1.15,.7);core.add(crystal);
 const wire=new THREE.Mesh(new THREE.IcosahedronGeometry(1.18,1),new THREE.MeshBasicMaterial({color:0x527aff,wireframe:true,transparent:true,opacity:.3}));core.add(wire);
 // three orbital rings
 const ringA=new THREE.Mesh(new THREE.TorusGeometry(2.05,.018,8,180),new THREE.MeshBasicMaterial({color:0x557bff,transparent:true,opacity:.75}));ringA.rotation.set(1.15,.2,.15);universe.add(ringA);
 const ringB=new THREE.Mesh(new THREE.TorusGeometry(1.72,.012,8,150),new THREE.MeshBasicMaterial({color:0x35f1df,transparent:true,opacity:.6}));ringB.rotation.set(.35,1.1,.7);universe.add(ringB);
 const ringC=new THREE.Mesh(new THREE.TorusGeometry(2.4,.008,6,180),new THREE.MeshBasicMaterial({color:0x8c5bff,transparent:true,opacity:.3}));ringC.rotation.set(.9,-.4,.9);universe.add(ringC);
 // small orbiting satellites: glass cubes, diamond, spheres
 const satellites=[];
 const satGeo=[new THREE.OctahedronGeometry(.13),new THREE.BoxGeometry(.17,.17,.17),new THREE.TetrahedronGeometry(.16)];
 for(let i=0;i<11;i++){
  const m=new THREE.Mesh(satGeo[i%3],i%2?cyan:cobalt);
  const angle=i/11*Math.PI*2,r=2.15+(i%3)*.23;
  m.position.set(Math.cos(angle)*r,Math.sin(angle)*r*.66,(Math.sin(angle*2)*.35));
  universe.add(m);satellites.push({mesh:m,a:angle,r,speed:.12+(i%4)*.045});
 }
 // light nodes and connecting constellation lines
 const nodePoints=[];for(let i=0;i<34;i++){nodePoints.push((Math.random()-.5)*7,(Math.random()-.5)*5,(Math.random()-.5)*3)}
 const particleGeo=new THREE.BufferGeometry();particleGeo.setAttribute('position',new THREE.Float32BufferAttribute(nodePoints,3));
 scene.add(new THREE.Points(particleGeo,new THREE.PointsMaterial({color:0x91baff,size:.028,transparent:true,opacity:.7,blending:THREE.AdditiveBlending})));
 // vertical energy beam + glowing floor disc
 const beam=new THREE.Mesh(new THREE.CylinderGeometry(.025,.12,3.7,16,1,true),new THREE.MeshBasicMaterial({color:0x35e9ef,transparent:true,opacity:.09,side:THREE.DoubleSide}));beam.position.y=-.05;universe.add(beam);
 const disc=new THREE.Mesh(new THREE.CircleGeometry(1.35,80),new THREE.MeshBasicMaterial({color:0x315aff,transparent:true,opacity:.055,side:THREE.DoubleSide}));disc.rotation.x=-Math.PI/2;disc.position.y=-1.45;universe.add(disc);
 // lights
 scene.add(new THREE.AmbientLight(0x8caaff,1.4));
 const key=new THREE.PointLight(0x315dff,4.5,15);key.position.set(3,2,4);scene.add(key);
 const rim=new THREE.PointLight(0x29f3e2,3.5,12);rim.position.set(-3,-1,3);scene.add(rim);
 const violet=new THREE.PointLight(0x8c4dff,2.3,12);violet.position.set(0,3,-2);scene.add(violet);
 let targetX=0,targetY=0,clock=0;
 host.addEventListener('pointermove',e=>{const r=host.getBoundingClientRect();targetX=((e.clientX-r.left)/r.width-.5)*.8;targetY=((e.clientY-r.top)/r.height-.5)*.55});
 host.addEventListener('pointerleave',()=>{targetX=0;targetY=0});
 function animate(){requestAnimationFrame(animate);clock+=.008;
  core.rotation.y+=.003;core.rotation.x+=(targetY-core.rotation.x)*.025;
  universe.rotation.y+=(targetX-universe.rotation.y)*.02;
  core.position.y=Math.sin(clock)*.11;
  crystal.rotation.y-=.002;crystal.rotation.x+=.0015;wire.rotation.y+=.004;wire.rotation.x-=.002;
  ringA.rotation.z+=.002;ringB.rotation.z-=.0017;ringC.rotation.y+=.0012;
  satellites.forEach(s=>{s.a+=s.speed*.008;s.mesh.position.set(Math.cos(s.a)*s.r,Math.sin(s.a)*s.r*.66,Math.sin(s.a*2)*.38);s.mesh.rotation.x+=.012;s.mesh.rotation.y+=.017});
  renderer.render(scene,camera);
 }animate();
 window.addEventListener('resize',()=>{const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h)});
}
// navigation
const hamburger=document.querySelector('#hamburger'),nav=document.querySelector('#navlinks');hamburger.onclick=()=>nav.classList.toggle('open');nav.querySelectorAll('a').forEach(a=>a.onclick=()=>nav.classList.remove('open'));
const sectionObserver=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){nav.querySelectorAll('a').forEach(a=>a.classList.toggle('active',a.hash==='#'+e.target.id))}}),{rootMargin:'-35% 0px -55% 0px'});document.querySelectorAll('main section[id]').forEach(s=>sectionObserver.observe(s));
const revealObserver=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('shown');revealObserver.unobserve(e.target)}}),{threshold:.12});document.querySelectorAll('.reveal').forEach(el=>revealObserver.observe(el));
document.querySelector('#theme').onclick=()=>document.body.classList.toggle('light');
// filters
document.querySelectorAll('.filter').forEach(btn=>btn.onclick=()=>{document.querySelectorAll('.filter').forEach(b=>b.classList.remove('active'));btn.classList.add('active');document.querySelectorAll('.activity').forEach(card=>card.classList.toggle('hide',btn.dataset.filter!=='all'&&card.dataset.category!==btn.dataset.filter))});
// modal PDF
const modal=document.querySelector('#pdfModal'),frame=document.querySelector('#pdfFrame'),missing=document.querySelector('#missing'),title=document.querySelector('#modalTitle'),dl=document.querySelector('#downloadLink');
let currentObjectUrl=null;const fileMap=new Map();
function showPdf(docName,activityTitle){
 title.textContent=activityTitle;modal.classList.add('open');document.body.style.overflow='hidden';
 const local=fileMap.get(docName);const url=local||('documents/'+encodeURIComponent(docName).replace(/%20/g,' '));
 frame.src=url;frame.style.display='block';missing.classList.add('loaded');dl.href=url;dl.download=docName;
 frame.onerror=()=>{frame.style.display='none';missing.classList.remove('loaded')};
 // Local path may not exist; iframe browser won't fire reliable error. fallback timer checks availability.
 if(!local){fetch(url,{method:'HEAD'}).then(r=>{if(!r.ok){frame.style.display='none';missing.classList.remove('loaded')}}).catch(()=>{frame.style.display='none';missing.classList.remove('loaded')})}
}
document.querySelectorAll('.open-doc').forEach(btn=>btn.onclick=()=>{const card=btn.closest('.activity');showPdf(card.dataset.doc,card.dataset.title)});
function closeModal(){modal.classList.remove('open');document.body.style.overflow='';frame.src='about:blank';}
document.querySelector('#closeModal').onclick=closeModal;modal.addEventListener('click',e=>{if(e.target===modal)closeModal()});document.addEventListener('keydown',e=>{if(e.key==='Escape')closeModal()});
const pdfInput=document.querySelector('#pdfUpload');
pdfInput.addEventListener('change',()=>{Array.from(pdfInput.files).forEach(file=>{fileMap.set(file.name,URL.createObjectURL(file));let card=document.querySelector(`[data-doc="${CSS.escape(file.name)}"]`);if(card){card.querySelector('.open-doc').textContent='Consulter ↗'}else{const cardEl=document.createElement('article');cardEl.className='activity reveal shown';cardEl.dataset.category='projet';cardEl.dataset.doc=file.name;cardEl.dataset.title=file.name.replace(/\.pdf$/i,'');cardEl.innerHTML=`<div class="card-top"><span class="card-number">AJOUTÉ</span><span class="card-type">DOCUMENT PDF</span><div class="doc-graphic"><span>PDF</span><i>▤</i></div></div><div class="card-content"><h3>${file.name.replace(/</g,'&lt;')}</h3><p>Document ajouté depuis votre ordinateur, prêt à être consulté.</p><div class="card-bottom"><span class="category">Document personnel</span><button class="open-doc">Consulter <b>↗</b></button></div></div>`;cardEl.querySelector('.open-doc').onclick=()=>showPdf(file.name,file.name);document.querySelector('#cards').prepend(cardEl)} });pdfInput.value=''});
// Upload is local to the current browser session; it is not a server-side admin feature.
document.querySelector('#pickPdf').onclick=()=>pdfInput.click();

// Scroll progress indicator
const progressBar=document.querySelector('#progressBar');
if(progressBar){
 const updateProgress=()=>{const max=document.documentElement.scrollHeight-window.innerHeight;progressBar.style.width=(max>0?Math.min(100,window.scrollY/max*100):0)+'%'};
 window.addEventListener('scroll',updateProgress,{passive:true});updateProgress();
}
// Gentle card tilt on pointer devices only
if(window.matchMedia('(hover:hover) and (pointer:fine)').matches){
 document.querySelectorAll('.activity,.quick-tile,.skill').forEach(el=>{
  el.addEventListener('pointermove',e=>{
   const r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
   el.style.transform=`translateY(-4px) perspective(900px) rotateX(${(-y*2.5).toFixed(2)}deg) rotateY(${(x*2.5).toFixed(2)}deg)`;
  });
  el.addEventListener('pointerleave',()=>el.style.transform='');
 });
}
