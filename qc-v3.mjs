import { chromium } from 'playwright-core';
import http from 'http'; import fs from 'fs'; import path from 'path';
import { fileURLToPath } from 'url';
const dir=path.dirname(fileURLToPath(import.meta.url));
const mime={'.html':'text/html','.js':'text/javascript','.png':'image/png','.jpg':'image/jpeg','.wav':'audio/wav'};
const server=http.createServer((req,res)=>{const rel=decodeURIComponent(req.url.split('?')[0]);
 const f=path.join(dir,rel==='/'?'index.html':rel);
 fs.readFile(f,(e,d)=>{if(e){res.writeHead(404);res.end();}else{res.writeHead(200,{'Content-Type':mime[path.extname(f)]||'application/octet-stream'});res.end(d);}});});
await new Promise(r=>server.listen(0,r)); const port=server.address().port;
const exe=process.env.HOME+'/.cache/ms-playwright/chromium_headless_shell-1200/chrome-headless-shell-linux64/chrome-headless-shell';
const browser=await chromium.launch({executablePath:exe,args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
const fails=[]; const check=(n,c)=>{console.log((c?'PASS':'FAIL'),n); if(!c)fails.push(n);};
fs.mkdirSync(dir+'/qc',{recursive:true});
for(const vp of [{w:844,h:390,n:'iphone-land'},{w:932,h:430,n:'wide-land'},{w:740,h:360,n:'android-land'},{w:1024,h:768,n:'tablet'}]){
 const ctx=await browser.newContext({viewport:{width:vp.w,height:vp.h},hasTouch:true,isMobile:true});
 const page=await ctx.newPage(); const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.goto(`http://127.0.0.1:${port}/`); await page.waitForTimeout(2200);
 const m=await page.evaluate(()=>{const c=document.querySelector('canvas');const r=c.getBoundingClientRect();
  const b=document.getElementById('fsbtn');const br=b.getBoundingClientRect();
  return{cw:r.width,ch:r.height,cx:r.x,cy:r.y,iw:innerWidth,ih:innerHeight,fsVisible:br.width>0&&getComputedStyle(b).display!=='none',state:window.RS?window.RS.state():null};});
 console.log(vp.n,JSON.stringify(m));
 check(vp.n+' canvas fills viewport no bars',Math.abs(m.cw-m.iw)<=1&&Math.abs(m.ch-m.ih)<=1&&m.cx<=1&&m.cy<=1);
 check(vp.n+' fs button visible',m.fsVisible);
 check(vp.n+' title v3',m.state&&m.state.screen==='title'&&m.state.version==='v3');
 await page.screenshot({path:`${dir}/qc/v3-${vp.n}-title.jpg`,type:'jpeg',quality:88});
 if(vp.n==='android-land'){
   await page.touchscreen.tap(vp.w/2,vp.h/2); await page.waitForTimeout(1000);
   let s=await page.evaluate(()=>window.RS.state()); console.log('play',JSON.stringify(s));
   check('play started wide view',s.screen==='play'&&s.viewW>960);
   await page.screenshot({path:dir+'/qc/v3-android-play.jpg',type:'jpeg',quality:88});
   // resize mid-play (rotate-ish / chrome hide)
   await page.setViewportSize({width:844,height:390}); await page.waitForTimeout(900);
   const m2=await page.evaluate(()=>{const r=document.querySelector('canvas').getBoundingClientRect();return{cw:r.width,ch:r.height,iw:innerWidth,ih:innerHeight,state:window.RS.state()};});
   console.log('resized',JSON.stringify(m2));
   check('resize canvas still fills',Math.abs(m2.cw-m2.iw)<=1&&Math.abs(m2.ch-m2.ih)<=1);
   check('resize still playing',m2.state.screen==='play');
   await page.screenshot({path:dir+'/qc/v3-android-resized.jpg',type:'jpeg',quality:88});
   // fs button click (headless may reject fullscreen; must not crash / must not start game tap-through)
   await page.evaluate(()=>document.getElementById('fsbtn').click()); await page.waitForTimeout(600);
   s=await page.evaluate(()=>window.RS.state()); check('fs click no crash',s.screen==='play');
 }
 check(vp.n+' 0 pageerrors',errors.length===0);
 await ctx.close();
}
// portrait overlay + fs button under overlay
const pctx=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
const pp=await pctx.newPage(); await pp.goto(`http://127.0.0.1:${port}/`); await pp.waitForTimeout(1500);
check('portrait rotate overlay',await pp.evaluate(()=>getComputedStyle(document.getElementById('rotate')).display==='flex'));
await pp.screenshot({path:dir+'/qc/v3-portrait.jpg',type:'jpeg',quality:85}); await pctx.close();
console.log('FAILS',JSON.stringify(fails));
await browser.close(); server.close();
process.exit(fails.length?1:0);
