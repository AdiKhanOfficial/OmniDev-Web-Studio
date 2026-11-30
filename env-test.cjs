const fs=require('fs'),os=require('os'),path=require('path'),assert=require('assert/strict'),{spawnSync}=require('child_process');
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'omni-env-'));
try{
 const root=path.join(temp,'app');fs.mkdirSync(root);
 const config=require('./src/web/config');
 const env={...process.env};for(const k of ['NODE_ENV','PUBLIC_URL','ADMIN_PASSWORD','WORKSPACE_ROOT','OMNIDEV_DATA_DIR','PORT'])delete env[k];
 fs.writeFileSync(path.join(root,'.env'),['NODE_ENV=development','PUBLIC_URL=http://localhost:43872','ADMIN_PASSWORD=temporary-test-password','WORKSPACE_ROOT='+path.join(temp,'work').replaceAll('\\','/'),'OMNIDEV_DATA_DIR='+path.join(temp,'data').replaceAll('\\','/')].join('\n'));
 const script='const c=require('+JSON.stringify(require.resolve('./src/web/config'))+')('+JSON.stringify(root)+'); console.log(JSON.stringify({origin:c.origin,created:require("fs").existsSync(c.base),passwordLoaded:process.env.ADMIN_PASSWORD==="temporary-test-password"}))';
 const r=spawnSync(process.execPath,['-e',script],{env,encoding:'utf8'});assert.equal(r.status,0,r.stderr);assert.deepEqual(JSON.parse(r.stdout),{origin:'http://localhost:43872',created:true,passwordLoaded:true});
 console.log('PASS .env configuration and automatic directory creation');
}finally{fs.rmSync(temp,{recursive:true,force:true})}
