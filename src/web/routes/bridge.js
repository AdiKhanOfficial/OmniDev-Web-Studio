'use strict';
module.exports=function bridge(app,guard,origin,checked,policy,power){
  let seq=0;const handlers=new Map(),events=[];
  const main=require('../../main/web-main');
  main.setup({handlers,emit:(name,payload)=>{events.push({id:++seq,name,payload});if(events.length>500)events.shift()},origin,checked,policy,power});
  app.get('/events',guard,(req,res)=>res.json({events:events.filter(e=>e.id>Number(req.query.after||0)),last:seq}));
  app.post('/rpc',guard,async(req,res)=>{try{if(!req.body||typeof req.body.name!=='string'||!Array.isArray(req.body.args)||req.body.args.length>4)throw Error('Invalid RPC arguments');const h=handlers.get(req.body.name);if(!h)throw Error('Unavailable in web edition');res.json({result:await h({},...req.body.args)})}catch(e){res.status(400).json({error:e.message})}});
  app.use('/api',guard,(req,res,next)=>{req.headers.authorization='Bearer '+require('../../main/settings').get().mcpSecretToken;next()});
  app.use(main.server.app);
};
