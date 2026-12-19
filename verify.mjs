import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,readdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {createServer} from 'node:http';
import {chromium} from 'playwright-core';

process.chdir(fileURLToPath(new URL('.',import.meta.url)));
const assets=new Map();
for(const name of readdirSync('game')){
  const body=readFileSync('game/'+name,'utf8');
  assert.doesNotMatch(body,/https?:|\b(fetch|XMLHttpRequest|WebSocket|sendBeacon|EventSource|importScripts)\s*\(|@import|url\s*\(/i);
  assets.set('/'+name,body);
}
const server=createServer((req,res)=>{
  const path=req.url.split('?')[0];
  if(!assets.has(path)){res.writeHead(404);res.end();return;}
  res.setHeader('content-type',path.endsWith('.js')?'text/javascript':'text/html; charset=utf-8');
  res.end(assets.get(path));
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const origin='http://127.0.0.1:'+server.address().port;
let browser;
try{
  browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||'chrome',headless:true});
  const context=await browser.newContext({viewport:{width:1280,height:720},serviceWorkers:'block'});
  const faults=[];
  await context.route('**/*',route=>{
    const url=new URL(route.request().url());
    if(url.origin===origin && assets.has(url.pathname))return route.continue();
    faults.push('Unexpected request to '+url);return route.abort();
  });
  const page=await context.newPage();
  page.on('pageerror',e=>faults.push(e.message));
  page.on('websocket',socket=>faults.push(socket.url()));
  const load=async query=>{
    await page.goto(origin+'/index.html'+query);
    assert.deepEqual(faults,[]);
    await page.waitForSelector('canvas[data-mode]',{timeout:3000});
  };
  await load('?seed=1');
  await page.keyboard.press('Enter');
  await page.waitForSelector('[data-mode="play"]');
  await page.keyboard.press('p');
  await page.waitForSelector('[data-mode="paused"]');
  await page.keyboard.press('r');
  await page.waitForSelector('[data-mode="play"]');
  const run=()=>page.evaluate(async()=>{
    const {routes,launch,fly,autopilot,grade,dt}=await import('./flight.js');
    return routes.map(({name},i)=>{
      const s=launch(i,1),events=[];
      for(let step=0;s.status==='flying' && step<90/dt;step++){
        fly(s,autopilot(s));
        if(s.event)events.push(s.event);
      }
      return {route:name,stamps:s.count,mail:s.status,hull:s.hull,time:s.t.toFixed(3),rank:grade(s),events};
    });
  });
  const first=await run(),second=await run();
  assert.equal(JSON.stringify(first),JSON.stringify(second));
  assert.equal(first.length,5);
  for(const r of first){
    assert.equal(r.stamps,3);assert.equal(r.mail,'delivered');assert.ok(r.hull>0);
    assert.deepEqual(r.events.filter(e=>e==='stamp'||e==='mail'),['stamp','stamp','stamp','mail']);
    console.log(JSON.stringify(r));
  }
  const photos=JSON.parse(readFileSync('shots.json','utf8'));
  photos.push({query:'?shot=4&seed=1',name:'frost-steppe.jpg'});
  for(const {query,name} of photos){
    await load(query);
    assert.equal(await page.locator('canvas').getAttribute('data-mode'),'photo');
    if(process.argv.includes('--capture')){
      let bytes;
      for(let quality=94;quality>=76;quality-=2){
        bytes=await page.screenshot({type:'jpeg',quality});
        if(bytes.length<=231000)break;
      }
      assert.ok(bytes.length<=240000);
      writeFileSync((name==='frost-steppe.jpg'?'../':'screenshots/')+name,bytes);
      console.log(name,bytes.length);
    }
  }
  assert.deepEqual(faults,[]);
  console.log('PASS 5 deliveries, 15 stamps, two identical simulations. Static scan clean. External requests: 0.');
}finally{
  await browser?.close();server.close();
}
