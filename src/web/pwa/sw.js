'use strict';
const CACHE='omnidev-public-offline-v1',PUBLIC=['/pwa/offline.html','/pwa/icon-192.png','/pwa/icon-512.png','/pwa/icon-180.png'];
self.addEventListener('install',e=>e.waitUntil((async()=>{const c=await caches.open(CACHE);for(const u of PUBLIC){const r=await fetch(u,{credentials:'omit',cache:'reload'});if(!r.ok)throw Error('Offline asset missing');await c.put(u,r)}await self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('omnidev-public-offline-')&&k!==CACHE)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==self.location.origin)return;if(PUBLIC.includes(u.pathname)&&!u.search)e.respondWith(caches.match(u.pathname).then(v=>v||fetch(r)));else if(r.mode==='navigate')e.respondWith(fetch(r,{cache:'no-store'}).catch(()=>caches.match('/pwa/offline.html')))});
