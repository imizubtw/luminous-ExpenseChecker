const C='chi-tieu-v1', SDK=['app','auth','firestore'].map(n=>`https://www.gstatic.com/firebasejs/13.5.1/firebase-${n}.js`);
const FILES=['./','index.html','style.css','js/app.js','js/logic.js','js/firebase.js','js/config.js','manifest.json','icon.png',...SDK];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)));});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||(u.origin!==location.origin&&u.host!=='www.gstatic.com'))return;
  e.respondWith(fetch(e.request).then(r=>{if(r.ok){const copy=r.clone();caches.open(C).then(c=>c.put(e.request,copy));}return r;}).catch(()=>caches.match(e.request)));
});
