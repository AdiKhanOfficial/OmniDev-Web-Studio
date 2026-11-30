const fs=require('fs'),path=require('path'),crypto=require('crypto');
module.exports=class SessionStore {
constructor(dir){this.file=path.join(dir,'sessions.json');this.map=new Map();if(fs.existsSync(this.file)){for(const [k,v] of Object.entries(JSON.parse(fs.readFileSync(this.file,'utf8'))))if(v>Date.now())this.map.set(k,v)}}
key(t){return crypto.createHash('sha256').update(String(t||'')).digest('hex')}
save(){const tmp=this.file+'.tmp';fs.writeFileSync(tmp,JSON.stringify(Object.fromEntries(this.map)),{mode:0o600});fs.renameSync(tmp,this.file)}
get(t){return this.map.get(this.key(t))}
set(t,v){for(const [k,e] of this.map)if(e<Date.now())this.map.delete(k);while(this.map.size>=32)this.map.delete(this.map.keys().next().value);this.map.set(this.key(t),v);this.save()}
delete(t){this.map.delete(this.key(t));this.save()}
clear(){this.map.clear();this.save()}
*[Symbol.iterator](){yield* []}
}
