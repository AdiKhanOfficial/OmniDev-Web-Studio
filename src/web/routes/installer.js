'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
module.exports=function installer(config,app,activate){
 const adminFile=path.join(config.data,'admin.json'),keyFile=path.join(config.data,'setup.key'),policyFile=path.join(config.data,'installation.json');
 if(fs.existsSync(adminFile)||(process.env.OMNIDEV_HEADLESS_SETUP==='1'&&!config.production&&config.origin)){activate();return}
 if(!fs.existsSync(keyFile))fs.writeFileSync(keyFile,crypto.randomBytes(24).toString('hex'),{mode:0o600,flag:'wx'});
 const key=fs.readFileSync(keyFile,'utf8').trim();let attempts=0,until=0,done=false;
 console.log('OmniDev setup required. Read private setup key from '+keyFile);
 const equal=(a,b)=>typeof a==='string'&&Buffer.byteLength(a)===Buffer.byteLength(b)&&crypto.timingSafeEqual(Buffer.from(a),Buffer.from(b));
 const integer=(v,min,max,label)=>{if(!Number.isInteger(v)||v<min||v>max)throw Error('Invalid '+label);return v};
 app.use((req,res,next)=>{
  if(done)return next();
  if(req.method==='GET'&&req.path==='/')return res.sendFile(path.join(config.root,'src/web/views/install.html'));
  if(req.method==='GET'&&req.path==='/healthz')return res.json({status:'setup_required'});
  if(req.method!=='POST'||req.path!=='/install')return res.status(503).json({error:'Installation required'});
  const now=Date.now();if(now>until){attempts=0;until=now+600000}if(++attempts>8)return res.status(429).json({error:'Too many attempts; try again later'});
  const b=req.body||{};if(!equal(b.key,key))return res.status(403).json({error:'Invalid setup key'});
  try{
   if(typeof b.username!=='string'||!b.username.trim()||b.username.length>128)throw Error('Enter a username');
   if(typeof b.password!=='string'||b.password.length<12||b.password.length>1024||b.password!==b.confirm)throw Error('Use matching passwords of at least 12 characters');
   if(!['smart','manual','auto'].includes(b.permissionMode))throw Error('Invalid approval mode');
   const {originOf,setBase}=require('../config');const publicUrl=originOf(b.publicUrl||config.origin||'');if(req.headers.origin&&req.headers.origin!==publicUrl)throw Error('Public URL must match the URL used to open this wizard');if(config.production&&!publicUrl.startsWith('https:'))throw Error('HTTPS is required in production');const candidate={...config};setBase(candidate,b.workspaceRoot||config.base);const maxBackupMiB=integer(b.maxBackupMiB??1024,1,4096,'backup size');const mysqlBin=b.mysqlBin||'mysql',mysqldumpBin=b.mysqldumpBin||'mysqldump';for(const bin of [mysqlBin,mysqldumpBin])if(typeof bin!=='string'||!/^[a-zA-Z0-9_./: -]+$/.test(bin)||bin.length>256)throw Error('Invalid database binary path');const policy={publicUrl,workspaceRoot:candidate.base,maxBackupMiB,mysqlBin,mysqldumpBin,permissionMode:b.permissionMode,shellEnabled:b.shellEnabled===true,databaseEnabled:b.databaseEnabled===true,mcpEnabled:b.mcpEnabled===true,backupKeep:integer(b.backupKeep,2,100,'backup versions'),backupDays:integer(b.backupDays,1,365,'backup days')};
   const salt=crypto.randomBytes(16).toString('hex'),admin={u:b.username.trim(),salt,h:crypto.scryptSync(b.password,salt,64).toString('hex'),strong:true,wizard:true};
   fs.writeFileSync(policyFile,JSON.stringify(policy,null,2),{mode:0o600});
   fs.writeFileSync(adminFile,JSON.stringify(admin),{mode:0o600,flag:'wx'});
   delete process.env.ADMIN_USERNAME;delete process.env.ADMIN_PASSWORD;
   const previous={origin:config.origin,base:config.base};config.origin=publicUrl;config.base=candidate.base;try{activate()}catch(e){Object.assign(config,previous);fs.unlinkSync(adminFile);throw e}
   done=true;fs.rmSync(keyFile,{force:true});return res.json({ok:true});
  }catch(e){return res.status(400).json({error:e.message})}
 });
};
