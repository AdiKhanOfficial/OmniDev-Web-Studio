'use strict';
const EventEmitter=require('events');
class DirectConnection extends EventEmitter {getInfo(){return {status:'connected',type:'local',url:process.env.PUBLIC_URL||null}} async start(){return this.getInfo()} async stop(){}}
module.exports=new DirectConnection();
