'use strict';
// Separate official-web baseline. It does not claim to render the Luna TV UI.
// The provider owns sign-in, MusicKit tokens and protected-media playback.
const {app,BrowserWindow,session,components,Menu} = require('electron');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const {allowedNavigation,chromeUserAgent} = require('./official-web-policy.cjs');
function runOfficialWebProof() {
  process.umask(0o077);
  const base = process.env.XDG_CONFIG_HOME && path.isAbsolute(process.env.XDG_CONFIG_HOME) ? process.env.XDG_CONFIG_HOME : path.join(os.homedir(),'.config');
  const profile = path.join(base,'apple-music-tv-linux-official-web-proof');
  fs.mkdirSync(profile,{recursive:true,mode:0o700});
  const profileInfo=fs.lstatSync(profile);
  if(!profileInfo.isDirectory()||profileInfo.isSymbolicLink()||fs.realpathSync(profile)!==profile||profileInfo.uid!==process.getuid()||(profileInfo.mode&0o077)){
    console.error('OFFICIAL_WEB_PROFILE_NOT_PRIVATE');app.exit(78);return;
  }
  app.setName('Apple Music official web proof'); app.setPath('userData',profile);
  const ua = chromeUserAgent(process.versions.chrome); app.userAgentFallback = ua;
  const evidence = {format:'apple-music-official-web-proof-v1',platform:process.platform,arch:process.arch,chrome:process.versions.chrome,electron:process.versions.electron,mode:'official-web-not-luna-tv-ui',freshSeparateProfile:true,existingBrowserSessionCopied:false,ownDeveloperTokenUsed:false,cdmReady:false,authorizationRequested:false,authorizationCompleted:false,audioPlaybackVerified:false,events:[]};
  const output = path.join(__dirname,'../build/research/official-web-proof'); fs.mkdirSync(output,{recursive:true,mode:0o700});
  const statusPath = path.join(output,'status.json');
  function record(event) { evidence.events.push(event); if(evidence.events.length>80)evidence.events.shift();fs.writeFileSync(statusPath,JSON.stringify(evidence,null,2)+'\n',{mode:0o600}); }
  const windows = new Set(); let mainWindow;
  const captureInitialUi = process.argv.includes('--capture-initial-ui');
  function safeOrigin(url) { try { const parsed = new URL(url); return parsed.protocol === 'https:' ? parsed.origin : parsed.protocol; } catch { return 'invalid'; } }
  const webPreferences = remote => ({session:remote,nodeIntegration:false,contextIsolation:true,sandbox:true,webSecurity:true,backgroundThrottling:false});
  function attach(win) {
    windows.add(win); win.on('closed',()=>windows.delete(win));
    win.on('page-title-updated',event=>event.preventDefault());
    win.webContents.on('will-navigate',(event,url)=>{if(!allowedNavigation(url)){event.preventDefault();record('navigation-blocked:'+safeOrigin(url));}});
    win.webContents.on('will-redirect',(event,url,_inPlace,isMainFrame)=>{if(isMainFrame!==false&&!allowedNavigation(url)){event.preventDefault();record('redirect-blocked:'+safeOrigin(url));}});
    win.webContents.on('render-process-gone',(_event,details)=>record('renderer-'+details.reason));
    win.webContents.on('did-fail-load',(_event,code,_description,_url,isMainFrame)=>{if(isMainFrame)record('main-load-failed-'+code);});
    win.webContents.on('before-input-event',(event,input)=>{
      if(input.type==='keyDown'&&input.key==='F11'){event.preventDefault();win.setFullScreen(!win.isFullScreen());}
      if(input.type==='keyDown'&&input.key==='Escape'&&win.isFullScreen()){event.preventDefault();win.setFullScreen(false);}
    });
    win.webContents.setWindowOpenHandler(({url})=>allowedNavigation(url)?{action:'allow',overrideBrowserWindowOptions:{width:640,height:760,title:'Apple Music — official Apple sign-in',webPreferences:webPreferences(win.webContents.session)}}:{action:'deny'});
    win.webContents.on('did-create-window',child=>{
      attach(child);record('official-auth-window-opened');
      let authCaptureWritten=false;
      child.webContents.on('did-finish-load',()=>{setTimeout(async()=>{
        if(!captureInitialUi||authCaptureWritten||child.isDestroyed()||safeOrigin(child.webContents.getURL())!=='https://idmsa.apple.com')return;
        authCaptureWritten=true;
        try { const image=await child.webContents.capturePage();fs.writeFileSync(path.join(output,'official-auth-initial.png'),image.toPNG(),{mode:0o600,flag:'wx'});record('auth-capture-written:'+safeOrigin(child.webContents.getURL())); }
        catch {record('auth-capture-unavailable');}
      },1500);});
    });
  }
  async function requestSignIn() {
    if(!mainWindow||mainWindow.isDestroyed())return;
    const state = await mainWindow.webContents.executeJavaScript(`(() => {
      if(typeof MusicKit==='undefined')return 'not-ready';
      let instance;try{instance=MusicKit.getInstance();}catch{return 'not-ready';}
      if(typeof instance.authorize!=='function')return 'not-ready';
      if(window.__appleMusicProofAuthorizationRequested)return 'already-requested';
      window.__appleMusicProofAuthorizationRequested=true;
      instance.authorize().then(()=>{window.__appleMusicProofAuthorized=true;}).catch(()=>{window.__appleMusicProofAuthorizationFailed=true;});
      return 'requested';
    })()`,true).catch(()=> 'page-unavailable');
    if(state==='requested'){evidence.authorizationRequested=true;record('official-musickit-authorization-requested');}
    return state;
  }
  app.whenReady().then(async()=>{
    if(!components||typeof components.whenReady!=='function')throw Error('CASTLABS_RUNTIME_REQUIRED');
    const remote = session.fromPartition('persist:apple-music-official-web-proof'); remote.setUserAgent(ua); session.defaultSession.setUserAgent(ua);
    const allowedPermission=(permission,origin)=>['mediaKeySystem','fullscreen','storage-access','top-level-storage-access'].includes(permission)&&allowedNavigation(origin);
    remote.setPermissionCheckHandler((_contents,permission,origin)=>allowedPermission(permission,origin));
    remote.setPermissionRequestHandler((contents,permission,done)=>done(allowedPermission(permission,contents.getURL())));
    await components.whenReady(); evidence.cdmReady=true;
    evidence.cdmComponents=Object.values(components.status()).map(value=>({title:value.title,version:value.version,status:value.status}));record('cdm-ready');
    mainWindow=new BrowserWindow({width:1280,height:840,title:'Apple Music — official web playback test',show:true,webPreferences:webPreferences(remote)});attach(mainWindow);
    Menu.setApplicationMenu(Menu.buildFromTemplate([{label:'Apple Music',submenu:[{label:'Open official Apple sign-in',click:()=>void requestSignIn()},{role:'reload'},{type:'separator'},{role:'quit'}]},{label:'View',submenu:[{role:'togglefullscreen'},{role:'zoomIn'},{role:'zoomOut'},{role:'resetZoom'}]}]));
    await mainWindow.loadURL('https://music.apple.com/gr/new',{userAgent:ua}); record('official-music-page-loaded');
    let attempts=0;
    const check=setInterval(async()=>{
      if(!mainWindow||mainWindow.isDestroyed()){clearInterval(check);return;}
      try {
        const state=await mainWindow.webContents.executeJavaScript(`({musicKitAvailable:typeof MusicKit!=='undefined',authorizationCompleted:window.__appleMusicProofAuthorized===true,authorizationFailed:window.__appleMusicProofAuthorizationFailed===true,playingMedia:[...document.querySelectorAll('audio,video')].some(element=>!element.paused&&element.currentTime>0)})`);
        evidence.authorizationCompleted=state.authorizationCompleted;
        if(state.playingMedia)record('media-element-advancing-not-audibility-proof');
        if(process.argv.includes('--sign-in')&&!evidence.authorizationRequested&&attempts<12)await requestSignIn();
        if(captureInitialUi&&attempts===2){
          const capture=await mainWindow.webContents.capturePage();
          fs.writeFileSync(path.join(output,'official-web-initial.png'),capture.toPNG(),{mode:0o600,flag:'wx'});record('initial-capture-written');
        }
        if(state.authorizationCompleted){record('official-authorization-completed');clearInterval(check);}
      }catch{record('readiness-check-unavailable');}
      if(++attempts>=24)clearInterval(check);
    },2500);
  }).catch(error=>{record(error.message==='CASTLABS_RUNTIME_REQUIRED'?error.message:'OFFICIAL_WEB_START_FAILED');app.quit();});
  app.on('window-all-closed',()=>app.quit());
  record('starting');
}
module.exports = {runOfficialWebProof};
