'use strict';
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const within=(a,b)=>{const r=path.relative(a,b);return r===''||(r!=='..'&&!r.startsWith('..'+path.sep)&&!path.isAbsolute(r))};
function originOf(value){
 const u=new URL(value);
 if(!['http:','https:'].includes(u.protocol)||u.username||u.password||u.pathname!=='/'||u.search||u.hash)throw Error('Enter a domain URL without a path');
 if(u.protocol!=='https:'&&!['localhost','127.0.0.1','[::1]'].includes(u.hostname))throw Error('Public domain requires HTTPS');
 return u.origin;
}
function setBase(config,value){
 const base=path.resolve(value||os.homedir());const home=fs.realpathSync(os.homedir());
 if(!fs.existsSync(base)||!fs.statSync(base).isDirectory())throw Error('Workspace browser root must be an existing directory');
 const real=fs.realpathSync(base);
 if(!within(home,real)&&!within(config.base,real))throw Error('Choose a directory within your hosting account');
 if(within(config.root,real)||within(config.data,real))throw Error('Cannot browse inside protected directories');
 config.base=real;
}
function load(root){
 const file=path.join(root,'.env');if(fs.existsSync(file))process.loadEnvFile(file);
 const env=process.env,production=env.NODE_ENV==='production';
 const data=path.resolve(root,env.OMNIDEV_DATA_DIR||path.join(os.homedir(),'.omnidev-web'));
 const base=path.resolve(root,env.WORKSPACE_ROOT||os.homedir());
 if(within(root,data)||within(data,root))throw Error('Private data must be outside application directory');
 if(production&&process.getuid?.()===0)throw Error('Do not run as root');
 fs.mkdirSync(data,{recursive:true,mode:0o700});fs.mkdirSync(base,{recursive:true,mode:0o750});
 const realRoot=fs.realpathSync(root),realData=fs.realpathSync(data),realBase=fs.realpathSync(base);
 if(within(realRoot,realData)||within(realData,realRoot))throw Error('Private data must be outside application directory (real paths)');
 if(within(realRoot,realBase)||within(realData,realBase))throw Error('Directory browser cannot start inside protected application or data');
 const port=Number(env.PORT||3721);if(!Number.isInteger(port)||port<1||port>65535)throw Error('Invalid PORT');
 const installed=fs.existsSync(path.join(realData,'admin.json'));
 const settingsFile=path.join(realData,'installation.json');
 const saved=installed&&fs.existsSync(settingsFile)?JSON.parse(fs.readFileSync(settingsFile,'utf8')):null;
 const migrationFile=path.join(realData,'server-config.json');const migrated=installed&&fs.existsSync(migrationFile)?JSON.parse(fs.readFileSync(migrationFile,'utf8')):null;const configured=saved?.publicUrl||migrated?.publicUrl||env.PUBLIC_URL;
 const origin=configured?originOf(configured):null;
 if(installed&&!origin&&production)throw Error('Existing installation has no saved public URL; retain legacy PUBLIC_URL for migration');
 const config={root:realRoot,data:realData,base:realBase,origin:origin||(installed?'http://localhost:'+port:null),port,production,within};
 if(saved?.workspaceRoot||migrated?.workspaceRoot)setBase(config,saved?.workspaceRoot||migrated.workspaceRoot);
 if(installed&&origin&&!saved?.publicUrl&&!migrated){fs.writeFileSync(migrationFile,JSON.stringify({publicUrl:origin,workspaceRoot:config.base}),{mode:0o600});}
 return config;
}
module.exports=load;
module.exports.originOf=originOf;
module.exports.setBase=setBase;
