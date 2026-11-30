'use strict';
const fs=require('node:fs'),path=require('node:path');
module.exports=function directories({root,data,base,within},app,guard){
 let outside=false;const systemRoot=path.parse(base).root;
 function canonical(p){
  if(typeof p!=='string'||!p.trim())throw Error('Directory path required');
  const target=path.resolve(base,p);if(!outside&&!within(base,target))throw Error('Outside account directory');
  let cur=target,tail=[];
  while(!fs.existsSync(cur)){const parent=path.dirname(cur);if(parent===cur)throw Error('Invalid path');try{if(fs.lstatSync(cur).isSymbolicLink())throw Error('Broken symbolic link')}catch(e){if(e.code!=='ENOENT')throw e}tail.unshift(path.basename(cur));cur=parent}
  const real=path.join(fs.realpathSync(cur),...tail);
  if((!outside&&!within(base,real))||[root,data].some(x=>within(x,target)||within(x,real)))throw Error('Protected directory');
  return real;
 }
 function checked(p){return canonical(p)}
 checked.containsProtected=p=>[root,data].some(x=>within(path.resolve(p),x));
 checked.appParent=path.dirname(root);checked.base=base;checked.getOutside=()=>outside;checked.setOutside=v=>{outside=v===true};checked.isBroad=p=>!within(base,path.resolve(p))||checked.containsProtected(p);
 app.get('/directories',guard,(req,res)=>{try{
  const dir=canonical(req.query.path||base);if(!fs.statSync(dir).isDirectory())throw Error('Not a directory');
  let selectable=true;try{checked(dir)}catch{selectable=false}
  const folders=fs.readdirSync(dir,{withFileTypes:true}).filter(x=>x.isDirectory()&&!x.name.startsWith('.')).map(x=>({name:x.name,path:path.join(dir,x.name)})).filter(x=>{try{canonical(x.path);return true}catch{return false}}).sort((a,b)=>a.name.localeCompare(b.name));
  res.json({path:dir,parent:dir===(outside?path.parse(dir).root:base)?null:path.dirname(dir),folders,selectable,root:base,appParent:outside||within(base,path.dirname(root))?path.dirname(root):null,allowOutsideAccount:outside});
 }catch(e){res.status(400).json({error:e.message})}});
 app.post('/directories',guard,(req,res)=>{try{const p=checked(req.body.path);fs.mkdirSync(p,{recursive:true,mode:0o750});res.json({path:p})}catch(e){res.status(400).json({error:e.message})}});
 return checked;
};
