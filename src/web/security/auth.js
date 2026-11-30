'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const SessionStore=require('../../main/session-store');
module.exports=function auth({data,origin,production}){
  const file=path.join(data,'admin.json');
  const hash=(p,s)=>crypto.scryptSync(p,s,64).toString('hex');
  const equal=(a,b)=>typeof a==='string'&&typeof b==='string'&&Buffer.byteLength(a)===Buffer.byteLength(b)&&crypto.timingSafeEqual(Buffer.from(a),Buffer.from(b));
  function save(u,p,initial=false){
    if(typeof u!=='string'||!u.trim()||u.length>128||typeof p!=='string'||p.length<1||p.length>1024)throw Error('Username and non-empty password required');
    const salt=crypto.randomBytes(16).toString('hex'),a={u:u.trim(),salt,h:hash(p,salt)};
    if(initial)fs.writeFileSync(file,JSON.stringify(a),{mode:0o600,flag:'wx'});
    else {const tmp=file+'.tmp';fs.writeFileSync(tmp,JSON.stringify(a),{mode:0o600});fs.renameSync(tmp,file)}
    return a;
  }
  const configuredUser=process.env.ADMIN_USERNAME||'admin';const configuredPassword=process.env.ADMIN_PASSWORD||'admin';const existing=fs.existsSync(file);let admin=existing?JSON.parse(fs.readFileSync(file,'utf8')):save(configuredUser,configuredPassword,true);const explicit=process.env.ADMIN_USERNAME!==undefined||process.env.ADMIN_PASSWORD!==undefined;let changed=false;if(existing&&!admin.wizard&&explicit&&(!equal(configuredUser,admin.u)||!equal(hash(configuredPassword,admin.salt),admin.h))){admin=save(configuredUser,configuredPassword);changed=true}const publicHost=production||!['localhost','127.0.0.1','[::1]'].includes(new URL(origin).hostname);let restricted=publicHost&&(admin.wizard?!admin.strong:explicit||!existing?configuredPassword.length<12:!admin.strong);if(!admin.wizard&&(explicit||!existing)){admin.strong=configuredPassword.length>=12;fs.writeFileSync(file,JSON.stringify(admin),{mode:0o600})}
  delete process.env.ADMIN_PASSWORD;
  const sessions=new SessionStore(data),attempts=new Map();if(changed)sessions.clear();
  const cookie=req=>/^(?:.*;\s*)?omni_session=([a-f0-9]{64})(?:;|$)/.exec(req.headers.cookie||'')?.[1];
  const authenticated=req=>(sessions.get(cookie(req))||0)>Date.now();
  const sessionGuard=(req,res,next)=>authenticated(req)?next():res.status(401).json({error:'Login required'});const guard=(req,res,next)=>sessionGuard(req,res,()=>restricted?res.status(403).json({error:'Change your administrator password to enable development tools'}):next());
  const valid=(u,p)=>typeof p==='string'&&p.length<=1024&&equal(u,admin.u)&&equal(hash(p,admin.salt),admin.h);
  const options={httpOnly:true,sameSite:'strict',secure:origin.startsWith('https:'),path:'/'};
  function mount(app){
    app.post('/login',(req,res)=>{const key=req.socket.remoteAddress,now=Date.now();for(const [k,v] of attempts)if(v.until<now)attempts.delete(k);const a=attempts.get(key)||{count:0,until:now+600000};if(a.count>=8)return res.sendStatus(429);a.count++;attempts.set(key,a);if(!valid(req.body?.username,req.body?.password))return res.status(401).json({error:'Invalid credentials'});attempts.delete(key);const token=crypto.randomBytes(32).toString('hex');sessions.set(token,now+28800000);res.cookie('omni_session',token,{...options,maxAge:28800000}).json({ok:true})});
    app.post('/logout',sessionGuard,(req,res)=>{sessions.delete(cookie(req));res.clearCookie('omni_session',options).json({ok:true})});
    app.get('/admin/account',sessionGuard,(req,res)=>res.json({username:admin.u}));
    app.post('/admin/credentials',sessionGuard,(req,res)=>{try{const b=req.body;if(!valid(admin.u,b.currentPassword))return res.status(403).json({error:'Current password is incorrect'});if(publicHost&&b.password.length<12)throw Error('Public deployment requires a strong password to enable development tools');admin=save(b.username,b.password);admin.wizard=true;restricted=publicHost&&b.password.length<12;admin.strong=b.password.length>=12;fs.writeFileSync(file,JSON.stringify(admin),{mode:0o600});sessions.clear();res.clearCookie('omni_session',options).json({ok:true})}catch(e){res.status(400).json({error:e.message})}});
  }
  return {mount,guard,authenticated,restricted:()=>restricted};
};
