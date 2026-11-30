'use strict';
const fs=require('fs'),path=require('node:path'),express=require('express');
module.exports=function createApp(config){
 const {root}=config,app=express();app.disable('x-powered-by');
 app.use(require('./security/headers')(config));app.use(express.json({limit:'10mb'}));
 require('./routes/pwa')(app,root);
 let runtime=null;
 require('./routes/installer')(config,app,()=>{
  const policyFile=path.join(config.data,'installation.json');
  const policy=fs.existsSync(policyFile)?JSON.parse(fs.readFileSync(policyFile,'utf8')):null;const origin=config.origin;
  if(policy){process.env.BACKUP_KEEP=String(policy.backupKeep);process.env.BACKUP_RETENTION_DAYS=String(policy.backupDays);if(policy.maxBackupMiB)process.env.MAX_BACKUP_BYTES=String(policy.maxBackupMiB*1048576);if(policy.mysqlBin)process.env.MYSQL_BIN=policy.mysqlBin;if(policy.mysqldumpBin)process.env.MYSQLDUMP_BIN=policy.mysqldumpBin}if(origin)process.env.PUBLIC_URL=origin;
  const r=express.Router(),auth=require('./security/auth')(config);auth.mount(r);
  r.get('/',(req,res)=>res.sendFile(path.join(root,auth.authenticated(req)?(auth.restricted()?'src/web/views/setup-required.html':'src/renderer/index.html'):'src/web/views/login.html')));
  r.get('/healthz',(req,res)=>res.json({status:'ok'}));
  r.use('/static',auth.guard,express.static(path.join(root,'src/renderer'),{dotfiles:'deny'}));
  r.use('/assets',auth.guard,express.static(path.join(root,'assets'),{dotfiles:'deny'}));
  r.use('/codemirror',auth.guard,express.static(path.join(root,'node_modules/codemirror'),{dotfiles:'deny'}));
  const checked=require('./routes/directories')(config,r,auth.guard);
  const power=require('./security/mcp-power')(config.data,policy?.mcpEnabled);
  r.use((req,res,next)=>{if(/^\/(mcp|sse|messages)(\/|$)/i.test(req.path)&&(auth.restricted()||!power.enabled))return res.status(403).json({error:'MCP access disabled'});next()});
  require('./routes/bridge')(r,auth.guard,origin,checked,policy,power);runtime=r;
 });
 app.use((req,res,next)=>runtime?runtime(req,res,next):res.status(503).json({error:'Setup required'}));
 app.use((req,res)=>res.status(404).json({error:'Not found'}));
 app.use((err,req,res,next)=>{if(res.headersSent)return next(err);res.status(400).json({error:'Invalid request'})});
 return app;
};
