'use strict';
const loadConfig=require('./src/web/config');
try {
  process.umask(0o077);
  const config=loadConfig(__dirname);
  process.chdir(config.data);
  const app=require('./src/web/app')(config);
  const listener=app.listen(config.port,()=>console.log('OmniDev Web Studio listening'));
  process.on('SIGTERM',()=>{listener.close(()=>process.exit(0));setTimeout(()=>process.exit(1),10000).unref()});
} catch(error) {
  console.error('OmniDev startup failed:',error.message);
  process.exitCode=1;
}
