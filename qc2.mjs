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
const page=await browser.newPage({viewport:{width:960,height:540}});
const errors=[]; page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
page.on('pageerror',e=>errors.push('PAGEERROR: '+e.message));
const state=()=>page.evaluate(()=>window.RS?window.RS.state():null).catch(()=>null);
const log=async(tag)=>console.log(tag,JSON.stringify(await state()));
await page.goto(`http://127.0.0.1:${port}/`); await page.waitForTimeout(2200);
await page.screenshot({path:dir+'/qc/01-title.jpg',type:'jpeg',quality:85}); await log('title');
await page.keyboard.press('Space'); await page.waitForTimeout(700);
// run+fire+jump+aim up/diag/crouch checks
await page.keyboard.down('ArrowRight'); await page.keyboard.down('x'); await page.waitForTimeout(3500);
await page.keyboard.press('Space'); await page.waitForTimeout(900);
await page.screenshot({path:dir+'/qc/02-jungle.jpg',type:'jpeg',quality:85}); await log('jungle');
await page.keyboard.up('ArrowRight'); await page.keyboard.down('ArrowDown'); await page.waitForTimeout(700);
await page.screenshot({path:dir+'/qc/02b-crouch.jpg',type:'jpeg',quality:85});
await page.keyboard.up('ArrowDown'); await page.keyboard.down('ArrowUp'); await page.waitForTimeout(700);
await page.screenshot({path:dir+'/qc/02c-aimup.jpg',type:'jpeg',quality:85});
await page.keyboard.up('ArrowUp');
// teleport near boss arena (flow test), keep hp topped
await page.evaluate(()=>{const sc=window.RS.scene; sc.hero.setPosition(3850,380);});
await page.keyboard.down('ArrowRight');
for(let i=0;i<90;i++){ await page.waitForTimeout(500);
  await page.evaluate(()=>{const sc=window.RS.scene; if(sc.hp!==undefined){sc.hp=3;sc.lives=3;}});
  const s=await state(); if(i%10===0)console.log('bossfight',i,JSON.stringify(s));
  if(s&&s.level===1)break; if(s&&s.screen==='end')break;
}
await log('after-boss1');
await page.screenshot({path:dir+'/qc/03-city.jpg',type:'jpeg',quality:85});
// level2 boss
await page.evaluate(()=>{const sc=window.RS.scene; if(sc.hero)sc.hero.setPosition(3850,380);}); await page.keyboard.up('ArrowRight'); await page.keyboard.down('ArrowRight'); await page.keyboard.down('x');
for(let i=0;i<120;i++){ await page.waitForTimeout(500);
  await page.evaluate(()=>{const sc=window.RS.scene; if(sc.hp!==undefined){sc.hp=3;sc.lives=3;}});
  const s=await state(); if(i%10===0)console.log('boss2',i,JSON.stringify(s));
  if(s&&s.bossActive&&i%10===0)await page.screenshot({path:dir+'/qc/04-boss.jpg',type:'jpeg',quality:85});
  if(s&&s.screen==='end')break;
}
await log('final');
await page.screenshot({path:dir+'/qc/05-end.jpg',type:'jpeg',quality:85});
console.log('errors',JSON.stringify(errors));
await browser.close(); server.close();
