'use strict';
// Research host: original JavaScript/resources are never included in this repository.
const {app,BrowserWindow,session}=require('electron');
const fs=require('node:fs');
const path=require('node:path');
const os=require('node:os');
const crypto=require('node:crypto');
const {pathToFileURL}=require('node:url');
const {loadResources}=require('./resources.cjs');
const {installOriginalSplash}=require('./renderer.cjs');
const args=process.argv.slice(2);
const resourceArgument=args.find(x=>x.startsWith('--resources='));
const captureArgument=args.find(x=>x.startsWith('--capture='));
if(args.includes('--official-web')){require('./official-web.cjs').runOfficialWebProof();}
else if(!resourceArgument){console.error('Supply --resources=/absolute/path/to/your/extracted/res');app.exit(2);}
else{
 const resourcesPath=resourceArgument.slice('--resources='.length);
 const capturePath=captureArgument?.slice('--capture='.length);
 let resources;
 try{
  if(capturePath&&(!path.isAbsolute(capturePath)||fs.existsSync(capturePath)||fs.existsSync(capturePath+'.proof.json')))throw Error('NEW_ABSOLUTE_CAPTURE_PATH_REQUIRED');
  resources=loadResources(resourcesPath);
 }catch(error){console.error(['RESOURCE_SIZE_INVALID','RESOURCE_IDENTITY_UNSUPPORTED','ABSOLUTE_RESOURCE_DIRECTORY_REQUIRED','NEW_ABSOLUTE_CAPTURE_PATH_REQUIRED'].includes(error.message)?error.message:'LOCAL_RESOURCES_UNAVAILABLE');app.exit(2);}
 if(resources){
  const configRoot=process.env.XDG_CONFIG_HOME&&path.isAbsolute(process.env.XDG_CONFIG_HOME)?process.env.XDG_CONFIG_HOME:path.join(os.homedir(),'.config');
  const privateRoot=path.join(configRoot,'apple-music-linux-research');
  fs.mkdirSync(privateRoot,{recursive:true,mode:0o700});
  app.setName('Apple Music Linux research');app.setPath('userData',path.join(privateRoot,'chromium'));
  app.commandLine.appendSwitch('disable-background-networking');
  app.whenReady().then(async()=>{
   const isolated=session.fromPartition('apple-music-original-splash-offline');
   const htmlPath=path.join(privateRoot,'offline-splash.html');
   fs.writeFileSync(htmlPath,'<!doctype html><meta charset="utf-8"><title>Apple Music original splash research</title><style>html,body{margin:0;background:#000;overflow:hidden}canvas{display:block;width:100vw;height:100vh}</style><canvas id="screen"></canvas>',{mode:0o600});
   const allowedPage=pathToFileURL(htmlPath).href;
   isolated.webRequest.onBeforeRequest((request,done)=>done({cancel:request.url!==allowedPage&&!request.url.startsWith('data:image/')}));
   isolated.setPermissionRequestHandler((_contents,_permission,done)=>done(false));
   isolated.setPermissionCheckHandler(()=>false);
   const window=new BrowserWindow({width:1280,height:720,useContentSize:true,show:!capturePath,backgroundColor:'#000000',webPreferences:{session:isolated,sandbox:true,nodeIntegration:false,contextIsolation:true,backgroundThrottling:false}});
   window.webContents.setWindowOpenHandler(()=>({action:'deny'}));
   window.webContents.on('will-navigate',event=>event.preventDefault());
   window.webContents.on('will-redirect',event=>event.preventDefault());
   await window.loadURL(allowedPage);
   const input={...resources,dataPath:path.join(privateRoot,'unavailable-app-data'),resourcePath:resourcesPath,arch:process.arch};
   await window.webContents.executeJavaScript('('+installOriginalSplash.toString()+')('+JSON.stringify(input)+')');
   if(capturePath)setTimeout(async()=>{
    let failed=false;
    try{
     const proof=await window.webContents.executeJavaScript('window.__probe');
     const capture=await window.webContents.capturePage();const bytes=capture.toPNG();
     fs.writeFileSync(capturePath,bytes,{flag:'wx',mode:0o600});
     proof.capture={bytes:bytes.length,sha256:crypto.createHash('sha256').update(bytes).digest('hex'),dimensions:capture.getSize()};
     proof.runtime={electron:process.versions.electron,chrome:process.versions.chrome,platform:process.platform,arch:process.arch};
     proof.scope='Original main.js splash only. No welcome, login, account or playback verification.';
     fs.writeFileSync(capturePath+'.proof.json',JSON.stringify(proof,null,2)+'\n',{flag:'wx',mode:0o600});
     console.log(JSON.stringify({stage:proof.stage,mainEvaluated:proof.mainEvaluated,rootSet:proof.rootSet,capture:proof.capture}));
    }catch{console.error('CAPTURE_FAILED');failed=true;}
    finally{if(!window.isDestroyed())window.destroy();if(failed)app.exit(1);else app.quit();}
   },2200);
  }).catch(()=>{console.error('RESEARCH_HOST_FAILED');app.exit(1);});
  app.on('window-all-closed',()=>app.quit());
 }
}
