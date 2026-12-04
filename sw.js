/* Turn-In Clock: network first, cached copy only when offline (fairgrounds with no signal). Never serves an old page when the network works. */
var CACHE = 'tic-v1';
self.addEventListener('install', function(e){ self.skipWaiting(); });
self.addEventListener('activate', function(e){ e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', function(e){
  var u = new URL(e.request.url);
  if(e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.indexOf('/turn-in-clock/') !== 0) return;
  e.respondWith(fetch(e.request).then(function(r){
    if(r && r.ok && (u.pathname === '/turn-in-clock/' || u.pathname === '/turn-in-clock/index.html')){ var c = r.clone(); caches.open(CACHE).then(function(cc){ cc.put('/turn-in-clock/', c); }); }
    return r;
  }).catch(function(){ return caches.match(u.pathname === '/turn-in-clock/index.html' ? '/turn-in-clock/' : e.request, {ignoreSearch:true}).then(function(r){ return r || caches.match('/turn-in-clock/'); }); }));
});
self.addEventListener('notificationclick', function(e){ e.notification.close(); e.waitUntil(self.clients.matchAll({type:'window'}).then(function(cs){ if(cs[0]) return cs[0].focus(); })); });
