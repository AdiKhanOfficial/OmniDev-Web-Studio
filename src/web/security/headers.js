'use strict';
module.exports=config=>(req,res,next)=>{
 res.set({'Cache-Control':'no-store','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY'});
 const origin=config.origin;
 if(req.headers.origin&&origin&&req.headers.origin!==origin)return res.sendStatus(403);
 if(req.method==='POST'&&!req.is('application/json'))return res.sendStatus(415);
 if(origin?.startsWith('https:'))res.set('Strict-Transport-Security','max-age=31536000');
 res.set('Content-Security-Policy',"default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; frame-src https: http:; connect-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'");
 next();
};
