/* Turn-In Clock: the page itself is fetched from the network first; if there is no answer within 4 seconds (or no network at all),
   the copy saved on the last good visit is shown, so it still opens at a fairground with no signal. Only loads of the page itself
   fall back and only HTML is saved; nothing else under /turn-in-clock/ is touched. */
var CACHE = 'tic-v1', PAGE = '/turn-in-clock/';
self.addEventListener('install', function(e){ self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(function(c){ return c.add(PAGE); }).catch(function(){})); });
self.addEventListener('activate', function(e){ e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', function(e){
  var u = new URL(e.request.url);
  if(e.request.method !== 'GET' || e.request.mode !== 'navigate' || u.origin !== location.origin || (u.pathname !== PAGE && u.pathname !== PAGE + 'index.html')) return;
  e.respondWith(new Promise(function(resolve){
    var done = false;
    function cached(){ return caches.match(PAGE).then(function(r){ return r || fetch(e.request); }); }
    var t = setTimeout(function(){ cached().then(function(r){ if(!done){ done = true; resolve(r); } }, function(){}); }, 4000);
    fetch(e.request).then(function(r){
      if(r && r.ok && /text\/html/.test(r.headers.get('content-type') || '')){ var c = r.clone(); caches.open(CACHE).then(function(cc){ cc.put(PAGE, c); }); }
      if(!done){ done = true; clearTimeout(t); resolve(r); }
    }, function(){
      clearTimeout(t);
      cached().then(function(r){ if(!done){ done = true; resolve(r); } }, function(){ if(!done){ done = true; resolve(Response.error()); } });
    });
  }));
});
self.addEventListener('notificationclick', function(e){ e.notification.close(); e.waitUntil(self.clients.matchAll({type:'window'}).then(function(cs){ if(cs[0]) return cs[0].focus(); })); });
