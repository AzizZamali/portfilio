import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
// 3D open-book hologram / orbiting study symbols
const host=document.querySelector('#three-scene');
if(host){
 const scene=new THREE.Scene();const camera=new THREE.PerspectiveCamera(37,host.clientWidth/host.clientHeight,.1,100);camera.position.set(0,0,5.4);
 const renderer=new THREE.WebGLRenderer({alpha:true,antialias:true});renderer.setPixelRatio(Math.min(window.devicePixelRatio,2));renderer.setSize(host.clientWidth,host.clientHeight);renderer.setClearColor(0,0);host.appendChild(renderer.domElement);
 const group=new THREE.Group();scene.add(group);
 const book=new THREE.Group();group.add(book);
 const mat=new THREE.MeshStandardMaterial({color:0x1c5ab0,metalness:.45,roughness:.25,transparent:true,opacity:.92});
 const cyanMat=new THREE.MeshStandardMaterial({color:0x18d7e8,metalness:.5,roughness:.2,emissive:0x064c66,emissiveIntensity:.7});
 const left=new THREE.Mesh(new THREE.BoxGeometry(1.02,.09,1.32),mat);left.position.x=-.5;left.rotation.z=.12;book.add(left);
 const right=new THREE.Mesh(new THREE.BoxGeometry(1.02,.09,1.32),mat);right.position.x=.5;right.rotation.z=-.12;book.add(right);
 const coverL=new THREE.Mesh(new THREE.BoxGeometry(1.04,.04,1.36),new THREE.MeshStandardMaterial({color:0x0c2350,metalness:.3,roughness:.3}));coverL.position.set(-.5,-.07,0);coverL.rotation.z=.12;book.add(coverL);
 const coverR=coverL.clone();coverR.position.x=.5;coverR.rotation.z=-.12;book.add(coverR);
 // page-line accents
 for(let i=0;i<7;i++){let line=new THREE.Mesh(new THREE.BoxGeometry(.72,.012,.015),cyanMat);line.position.set(-.48,.065,-.42+i*.13);book.add(line);let line2=line.clone();line2.position.x=.48;book.add(line2);}
 const spine=new THREE.Mesh(new THREE.CylinderGeometry(.07,.07,.1,24),cyanMat);spine.rotation.z=Math.PI/2;spine.position.y=-.01;book.add(spine);
 const halo=new THREE.Mesh(new THREE.TorusGeometry(1.65,.012,6,150),new THREE.MeshBasicMaterial({color:0x287dff,transparent:true,opacity:.6}));halo.rotation.x=1.2;group.add(halo);
 const halo2=new THREE.Mesh(new THREE.TorusGeometry(1.45,.008,6,120),new THREE.MeshBasicMaterial({color:0x13d6e9,transparent:true,opacity:.3}));halo2.rotation.x=.55;halo2.rotation.y=.7;group.add(halo2);
 const particleGeometry=new THREE.BufferGeometry(),arr=[];for(let i=0;i<450;i++){arr.push((Math.random()-.5)*5,(Math.random()-.5)*4,(Math.random()-.5)*2)}particleGeometry.setAttribute('position',new THREE.Float32BufferAttribute(arr,3));
 scene.add(new THREE.Points(particleGeometry,new THREE.PointsMaterial({color:0x55aaff,size:.018,transparent:true,opacity:.7})));
 scene.add(new THREE.AmbientLight(0x99bbff,1.2));const light=new THREE.PointLight(0x168aff,3,12);light.position.set(2,2,3);scene.add(light);const light2=new THREE.PointLight(0x14e0e8,2,12);light2.position.set(-2,-1,2);scene.add(light2);
 let mx=0,my=0;host.addEventListener('pointermove',e=>{const r=host.getBoundingClientRect();mx=((e.clientX-r.left)/r.width-.5)*.5;my=((e.clientY-r.top)/r.height-.5)*.3});
 function animate(){requestAnimationFrame(animate);book.rotation.y+=.004;book.rotation.x+=(my-book.rotation.x)*.03;group.rotation.y+=(mx-group.rotation.y)*.02;group.position.y=Math.sin(Date.now()*.0007)*.06;halo.rotation.z+=.002;halo2.rotation.z-=.001;renderer.render(scene,camera)}animate();
 window.addEventListener('resize',()=>{const w=host.clientWidth,h=host.clientHeight;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h)});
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
