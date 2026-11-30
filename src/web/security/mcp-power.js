'use strict';
const fs=require('node:fs'),path=require('node:path');
module.exports=function createMcpPower(data,initialEnabled){
 const file=path.join(data,'mcp-power.json');
 let enabled=initialEnabled!==false,epoch=0;
 if(fs.existsSync(file)){try{const s=JSON.parse(fs.readFileSync(file,'utf8'));enabled=s.enabled===true}catch{enabled=false}}
 const streams=new Set();
 return {get enabled(){return enabled},get epoch(){return epoch},streams,
 set(value){
  if(typeof value!=='boolean')throw Error('Invalid MCP power state');
  const temp=file+'.tmp';fs.writeFileSync(temp,JSON.stringify({enabled:value}),{mode:0o600});fs.renameSync(temp,file);
  if(enabled!==value)epoch++;enabled=value;
  if(!enabled){for(const res of streams){try{res.end()}catch{}}streams.clear()}
  return enabled;
 }};
};
