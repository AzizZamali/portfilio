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
function showPdf(docName,activityTitle,cloudUrl=null){
 title.textContent=activityTitle;modal.classList.add('open');document.body.style.overflow='hidden';
 const local=fileMap.get(docName);const url=cloudUrl||local||('documents/'+encodeURIComponent(docName).replace(/%20/g,' '));
 frame.src=url;frame.style.display='block';missing.classList.add('loaded');dl.href=url;dl.download=docName;
 frame.onerror=()=>{frame.style.display='none';missing.classList.remove('loaded')};
 // Local path may not exist; iframe browser won't fire reliable error. fallback timer checks availability.
 if(!local){fetch(url,{method:'HEAD'}).then(r=>{if(!r.ok){frame.style.display='none';missing.classList.remove('loaded')}}).catch(()=>{frame.style.display='none';missing.classList.remove('loaded')})}
}
document.querySelectorAll('.open-doc').forEach(btn=>btn.onclick=()=>{const card=btn.closest('.activity');showPdf(card.dataset.doc,card.dataset.title)});
function closeModal(){modal.classList.remove('open');document.body.style.overflow='';frame.src='about:blank';}
document.querySelector('#closeModal').onclick=closeModal;modal.addEventListener('click',e=>{if(e.target===modal)closeModal()});document.addEventListener('keydown',e=>{if(e.key==='Escape')closeModal()});
const pdfInput=document.querySelector('#pdfUpload');
// Supabase persistence: configure URL and anon key below after creating your project.
const SUPABASE_URL='YOUR_SUPABASE_PROJECT_URL';
const SUPABASE_ANON_KEY='YOUR_SUPABASE_ANON_KEY';
const SUPABASE_BUCKET='portfolio-pdfs';
let supabase=null, adminSession=null;
const cloudDocs=[];
const cloudReady=SUPABASE_URL.startsWith('https://') && !SUPABASE_URL.includes('YOUR_') && !SUPABASE_ANON_KEY.includes('YOUR_');
if(cloudReady && window.supabase){supabase=window.supabase.createClient(SUPABASE_URL,SUPABASE_ANON_KEY);}
function safeText(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function addCloudCard(doc){
 const existing=document.querySelector(`[data-cloud-id="${CSS.escape(doc.id)}"]`);
 if(existing){if(adminSession&&!existing.querySelector('.cloud-delete')){const del=document.createElement('button');del.className='btn mini cloud-delete';del.textContent='Supprimer';del.style.marginTop='10px';del.onclick=()=>deleteCloudDoc(doc);existing.querySelector('.card-content').append(del);}return;}
 const cardEl=document.createElement('article');cardEl.className='activity reveal shown';cardEl.dataset.category=doc.category||'projet';cardEl.dataset.cloudId=doc.id;cardEl.dataset.title=doc.title;
 cardEl.innerHTML=`<div class="card-top"><span class="card-number">CLOUD</span><span class="card-type">DOCUMENT PDF</span><div class="doc-graphic"><span>PDF</span><i>▤</i></div></div><div class="card-content"><h3>${safeText(doc.title)}</h3><p>${safeText(doc.description||'Document ajouté au portfolio.')}</p><div class="card-bottom"><span class="category">${safeText(doc.category||'Document personnel')}</span><button class="open-doc">Consulter <b>↗</b></button></div></div>`;
 cardEl.querySelector('.open-doc').onclick=()=>showPdf(doc.file_name,doc.title,doc.public_url);
 if(adminSession){const del=document.createElement('button');del.className='btn mini cloud-delete';del.textContent='Supprimer';del.style.marginTop='10px';del.onclick=()=>deleteCloudDoc(doc);cardEl.querySelector('.card-content').append(del);}
 document.querySelector('#cards').prepend(cardEl);
}
async function loadCloudDocs(){if(!supabase)return;const {data,error}=await supabase.from('portfolio_documents').select('*').order('created_at',{ascending:false});if(error){console.warn('Supabase:',error.message);return;}data.forEach(addCloudCard);}
async function adminLogin(){
 if(!supabase){alert('Supabase n’est pas encore configuré. Consulte README_SETUP_SUPABASE.txt.');return false;}
 if(adminSession){return true;}
 const email=prompt('Email administrateur Supabase :');if(!email)return false;
 const password=prompt('Mot de passe administrateur :');if(!password)return false;
 const {data,error}=await supabase.auth.signInWithPassword({email,password});if(error){alert('Connexion refusée : '+error.message);return false;}
 adminSession=data.session;await loadCloudDocs();document.querySelectorAll('[data-cloud-id]').forEach(el=>{const docId=el.dataset.cloudId;});alert('Session administrateur ouverte. Tu peux ajouter des PDF. Pour supprimer, le bouton apparaît sur les documents chargés après connexion.');return true;
}
async function deleteCloudDoc(doc){if(!adminSession)return;if(!confirm(`Supprimer « ${doc.title} » ?`))return;
 const {error:storageError}=await supabase.storage.from(SUPABASE_BUCKET).remove([doc.storage_path]);
 const {error:dbError}=await supabase.from('portfolio_documents').delete().eq('id',doc.id);
 if(storageError||dbError){alert('Erreur de suppression : '+(storageError||dbError).message);return;}
 document.querySelector(`[data-cloud-id="${CSS.escape(doc.id)}"]`)?.remove();alert('PDF supprimé.');
}
async function uploadToCloud(file){
 if(!supabase||!adminSession){alert('Connexion admin requise.');return;}
 const title=prompt('Titre du document :',file.name.replace(/\.pdf$/i,''));if(title===null)return;
 const description=prompt('Description (facultatif) :','Document ajouté au portfolio.')||'';
 const category=prompt('Catégorie (organisation / recherche / orientation / projet) :','projet')||'projet';
 const path=`${Date.now()}-${crypto.randomUUID()}-${file.name.replace(/[^a-zA-Z0-9._-]/g,'_')}`;
 const {error:uploadError}=await supabase.storage.from(SUPABASE_BUCKET).upload(path,file,{contentType:'application/pdf',upsert:false});
 if(uploadError){alert('Upload échoué : '+uploadError.message);return;}
 const {data:urlData}=supabase.storage.from(SUPABASE_BUCKET).getPublicUrl(path);
 const {data,error}=await supabase.from('portfolio_documents').insert({title,description,category,file_name:file.name,storage_path:path,public_url:urlData.publicUrl}).select().single();
 if(error){await supabase.storage.from(SUPABASE_BUCKET).remove([path]);alert('Enregistrement DB échoué : '+error.message);return;}
 addCloudCard(data);alert('PDF ajouté au portfolio en ligne !');
}
pdfInput.addEventListener('change',async()=>{const files=Array.from(pdfInput.files||[]);for(const file of files){if(file.type!=='application/pdf'){alert(`${file.name} n'est pas un PDF.`);continue;}if(supabase&&adminSession){await uploadToCloud(file);}else{fileMap.set(file.name,URL.createObjectURL(file));let card=document.querySelector(`[data-doc="${CSS.escape(file.name)}"]`);if(card){card.querySelector('.open-doc').textContent='Consulter ↗'}else{const cardEl=document.createElement('article');cardEl.className='activity reveal shown';cardEl.dataset.category='projet';cardEl.dataset.doc=file.name;cardEl.dataset.title=file.name.replace(/\.pdf$/i,'');cardEl.innerHTML=`<div class="card-top"><span class="card-number">LOCAL</span><span class="card-type">DOCUMENT PDF</span><div class="doc-graphic"><span>PDF</span><i>▤</i></div></div><div class="card-content"><h3>${safeText(file.name)}</h3><p>Document temporaire dans ce navigateur.</p><div class="card-bottom"><span class="category">Document personnel</span><button class="open-doc">Consulter <b>↗</b></button></div></div>`;cardEl.querySelector('.open-doc').onclick=()=>showPdf(file.name,file.name);document.querySelector('#cards').prepend(cardEl)}}}pdfInput.value='';});
// Upload control requires real Supabase Auth when configured; local preview remains available without it.
document.querySelector('.upload-btn').addEventListener('click',async e=>{e.preventDefault();if(cloudReady&&supabase){const ok=await adminLogin();if(ok)pdfInput.click();}else{alert('Upload permanent non configuré. Les PDFs locaux restent temporaires. Configure Supabase via README_SETUP_SUPABASE.txt.');}});
loadCloudDocs();
