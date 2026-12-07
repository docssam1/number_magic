'use strict';
// Local map/navigation regression. Network writes and production authentication are blocked.
const fs=require('fs'),path=require('path'),http=require('http'),assert=require('node:assert/strict');
const {chromium}=require('./lib/playwright');
const root=path.resolve(__dirname,'../..'),out=process.env.NM_TOWN_ARTIFACTS;
const server=http.createServer((req,res)=>{const f=path.resolve(root,'.'+decodeURIComponent(req.url.split('?')[0]));if(!f.startsWith(root+'/')||!fs.existsSync(f)||!fs.statSync(f).isFile()){res.writeHead(404);return res.end();}res.setHeader('Content-Type',({'.html':'text/html','.js':'application/javascript','.css':'text/css','.jpg':'image/jpeg','.png':'image/png','.svg':'image/svg+xml'})[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(res);});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port,b=await chromium.launch({args:['--disable-webgl','--disable-webgl2']}),report=[];
try{if(out)fs.mkdirSync(out,{recursive:true});for(const [width,height,lang]of [[390,667,'ko'],[734,734,'ko'],[1280,800,'ko'],[390,844,'en'],[390,844,'zh'],[667,375,'ko']].filter(x=>(!process.env.NM_TOWN_WIDTH||x[0]===Number(process.env.NM_TOWN_WIDTH))&&(!process.env.NM_TOWN_HEIGHT||x[1]===Number(process.env.NM_TOWN_HEIGHT)))){
 const c=await b.newContext({viewport:{width,height},reducedMotion:width===1280?'no-preference':'reduce'}),p=await c.newPage(),errors=[],externalWrites=[];p.on('pageerror',e=>errors.push(e.message));
 await c.route('**/*',r=>{if(r.request().url().startsWith(base+'/')&&r.request().method()==='GET')return r.continue();if(r.request().method()!=='GET')externalWrites.push(r.request().url());return r.abort();});
 await c.route('**/app/entry.js?*',r=>r.fulfill({contentType:'application/javascript',body:'window.NM_ENTRY={mode:"fixture"};'}));
 await c.addInitScript(lang=>{if(!localStorage.getItem('nm_preview_state_v1'))localStorage.setItem('nm_preview_state_v1',JSON.stringify({lang,onboarded:true,name:'Map fixture',view:'town',avatar:{kind:'boy',name:'Map kid'},character:{number:3,color:'gold'},coins:777,progress:{'N-01':{done:true}},r0BannerSeen:true,attend:{last:new Date(Date.now()+9*3600000).toISOString().slice(0,10),days:1},account:{status:'active'}}));},lang);
 await p.goto(base+'/number_magic/index.html?enter=1');
 if(!await p.locator('#townVp').count())await p.locator('#ttGame:visible,.t3d-btn[data-id="game"]').first().click();
 await p.waitForSelector('#townVp.is-illustrated');await p.waitForTimeout(100);
 assert.equal(await p.locator('.nm-town3d,.t3d-joystick').count(),0,'no 3D town controls');assert((await p.locator('#townWorld').evaluate(e=>getComputedStyle(e).backgroundImage)).includes('assets/map.jpg'),'keep original painted map');
 const before=await p.evaluate(()=>{const s=JSON.parse(localStorage.getItem(window.NM_STATE_KEY));return{coins:s.coins,progress:s.progress};});
 const view=await p.evaluate(()=>{const a=document.querySelector('#townVp').getBoundingClientRect(),m=document.querySelector('#townWorld').getBoundingClientRect();return{within:m.x<=a.x+1&&m.y<=a.y+1&&m.right>=a.right-1&&m.bottom>=a.bottom-1,overflow:document.documentElement.scrollWidth>innerWidth};});assert(view.within,'painted map fills the viewport without blue margins');assert.equal(view.overflow,false);
 assert.equal(await p.locator('[data-travel],.nm-town-destinations').count(),0,'no duplicate building toolbar');
 const tierNames=lang==='ko'?['베이직','프라임','어드밴스','챌린지']:lang==='en'?['Basic','Prime','Advance','Challenge']:['BASIC','PRIME','ADVANCE','CHALLENGE'];
 const tierIds=['numberland','beginner','intermediate','advanced'];
 for(const [i,id]of tierIds.entries()){
  const label=p.locator('.nm-zone[data-spot="'+id+'"]');
  assert.equal((await label.locator('.nm-zlabel').evaluate(e=>e.firstChild.textContent)).trim(),tierNames[i],'map uses the catalog brand, not a difficulty alias');
  assert.equal(await p.locator('[data-place="'+id+'"]').textContent(),tierNames[i],'menu uses the same name');
  assert((await label.getAttribute('aria-label')).startsWith(tierNames[i]+' · '),'destination is announced before the entry action');
 }

 const foot=()=>p.evaluate(()=>{const e=document.querySelector('#nbNumi'),m=document.querySelector('#townWorld').getBoundingClientRect();return{x:m.x+parseFloat(e.style.left)/100*m.width,y:m.y+parseFloat(e.style.top)/100*m.height,wx:parseFloat(e.style.left),wy:parseFloat(e.style.top),scale:m.width/2000,buddy:[document.querySelector('#nbBuddy').style.left,document.querySelector('#nbBuddy').style.top],scrollLeft:document.querySelector('#townVp').scrollLeft,scrollTop:document.querySelector('#townVp').scrollTop,transform:document.querySelector('#townWorld').style.transform};});
 // Wandering friends may occupy the old probe points. Sample the other
 // directions at the same walking distance, still requiring unobstructed map.
 const choose=()=>p.evaluate(()=>{const e=document.querySelector('#nbNumi'),m=document.querySelector('#townWorld').getBoundingClientRect(),v=document.querySelector('#townVp').getBoundingClientRect(),x=m.x+parseFloat(e.style.left)/100*m.width,y=m.y+parseFloat(e.style.top)/100*m.height;for(const [dx,dy] of [[85,35],[-85,35],[75,-55],[-75,-55],[0,100],[100,0],[-100,0],[0,-100],[45,80],[-45,80],[45,-80],[-45,-80],[25,90],[-25,90],[25,-90],[-25,-90]]){const px=x+dx,py=y+dy,hit=document.elementFromPoint(px,py);if(px>v.x+16&&px<v.right-16&&py>v.y+55&&py<v.bottom-16&&hit?.closest('#townVp')&&!hit.closest('button,a,.nb'))return{x:px,y:py,wx:(px-m.x)/m.width*100,wy:(py-m.y)/m.height*100};}throw Error('No visible walkable test spot');});
 await p.locator('#nbNumi').click();await p.waitForSelector('#nbNumi .speech.show');
 const from=await foot();assert.equal(from.scrollLeft,0,'focusing the avatar must not natively scroll the camera viewport');assert.equal(from.scrollTop,0);const target=await choose();await p.mouse.click(target.x,target.y);await p.waitForFunction(()=>document.querySelector('#nbNumi .walking'));if(width===1280)assert(await p.locator('#nbNumi .wk-legL').evaluateAll(es=>es.some(e=>getComputedStyle(e).animationName!=='none')),'walking rig must animate when motion is allowed');const frames=await p.evaluate(()=>new Promise(resolve=>{const a=[];function next(t){const e=document.querySelector('#nbNumi');const tr=new DOMMatrixReadOnly(getComputedStyle(e).transform);a.push({t,x:parseFloat(e.style.left),y:parseFloat(e.style.top),facing:e.querySelector('.nm-walker')?.dataset.dir,rotation:Math.abs(tr.b)+Math.abs(tr.c)});if(a.length===18)resolve(a);else requestAnimationFrame(next);}requestAnimationFrame(next);}));assert(frames.every(f=>f.facing==='s'&&f.rotation<.00001),'translate without rotating or flipping the character');assert(Math.hypot(frames.at(-1).x-frames[0].x,frames.at(-1).y-frames[0].y)>.1,'player must move continuously');assert(frames.every((f,i)=>!i||Math.hypot((f.x-frames[i-1].x)*20,(f.y-frames[i-1].y)*13.42)<=220*Math.min(.05,(f.t-frames[i-1].t)/1000)+2),'no teleporting frame');
 await p.waitForFunction(()=>!document.querySelector('#nbNumi .walking'),null,{timeout:7000});await p.waitForTimeout(700);const arrived=await foot();assert(Math.hypot((arrived.wx-target.wx)*20,(arrived.wy-target.wy)*13.42)<2,'feet must arrive at the tapped world point while the camera follows: '+JSON.stringify({width,height,lang,target,arrived}));assert.notDeepEqual(arrived.buddy,from.buddy,'number buddy follows');
 const dragAt=await choose(),beforeDrag=await foot();await p.mouse.move(dragAt.x,dragAt.y);await p.mouse.down();await p.mouse.move(dragAt.x+35,dragAt.y+20,{steps:8});await p.mouse.up();await p.waitForTimeout(150);const afterDrag=await foot();assert(Math.hypot(beforeDrag.wx-afterDrag.wx,beforeDrag.wy-afterDrag.wy)<.02,'panning is not a walking command');
 // Zooming keeps map coordinates stable, then a fresh tap still moves correctly.
 await p.locator('#townVp').dispatchEvent('wheel',{deltaY:-100,clientX:width/2,clientY:height/2});const zoomTarget=await choose();await p.mouse.click(zoomTarget.x,zoomTarget.y);await p.waitForFunction(()=>document.querySelector('#nbNumi .walking'));await p.waitForFunction(()=>!document.querySelector('#nbNumi .walking'),null,{timeout:7000});const zoomed=await foot();assert(Math.hypot((zoomed.wx-zoomTarget.wx)*20,(zoomed.wy-zoomTarget.wy)*13.42)<2,'tap world coordinates remain correct after zoom and camera follow');
 if(width===390&&lang==='ko'){
  const at=await choose(),beforePinch=await foot(),cdp=await c.newCDPSession(p);await cdp.send('Emulation.setTouchEmulationEnabled',{enabled:true});
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:at.x-12,y:at.y,id:1},{x:at.x+12,y:at.y,id:2}]});
  await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:at.x-22,y:at.y,id:1},{x:at.x+22,y:at.y,id:2}]});
  await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await p.waitForTimeout(150);const afterPinch=await foot();assert(Math.hypot(beforePinch.wx-afterPinch.wx,beforePinch.wy-afterPinch.wy)<.02,'pinch must not start a walk');await cdp.detach();
 }
 const buttons=await p.locator('.nm-zone[data-spot]').evaluateAll(es=>es.map(e=>{const r=e.getBoundingClientRect();return{id:e.dataset.spot,w:r.width,h:r.height};}));
 assert.equal(buttons.length,6);assert(buttons.every(e=>e.w>=44&&e.h>=44),'map touch areas remain >=44px');
 if(out)await p.screenshot({path:path.join(out,`${width}-${height}-${lang}-town.png`)});
 // Real touch/click and keyboard routes enter immediately; no intermediate confirmation modal.
 for(const id of ['numberland','beginner','intermediate','advanced','_theater','_closet']){
  const mapButton=p.locator('.nm-zone[data-spot="'+id+'"]');
  const onMap=await mapButton.evaluate(e=>{const r=e.getBoundingClientRect(),hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return r.x>=0&&r.y>=72&&r.right<=innerWidth&&r.bottom<=innerHeight&&!!hit&&(hit===e||e.contains(hit));});
  if(!onMap){if(await p.locator('.nm-town-toolbox').getAttribute('open')===null)await p.locator('.nm-town-toolbox > summary').click();if(await p.locator('.nm-town-more').getAttribute('open')===null)await p.locator('.nm-town-more > summary').click();}
  const button=onMap?mapButton:p.locator('[data-place="'+id+'"]');await button.focus();await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));const departure=await foot();if(id==='beginner')await p.keyboard.press('Enter');else await button.click();
  const back=id==='_closet'?'#backCloset':id==='_theater'?'#backExam':'#backTown';await p.waitForSelector(back);assert.equal(await p.locator('#tmodal.on').count(),0);
  if(tierIds.includes(id))assert.equal(await p.locator('.nm-unit-title').evaluate(e=>e.firstChild.textContent),tierNames[tierIds.indexOf(id)],'arrival heading matches the selected map sign');
  await p.click(back);await p.waitForSelector('#townVp.is-illustrated');await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
  const returned=await foot();assert(Math.hypot(returned.wx-departure.wx,returned.wy-departure.wy)<.01,'building return preserves player position: '+JSON.stringify({id,departure,returned}));
  assert(Math.hypot(returned.x-departure.x,returned.y-departure.y)<2,'building return preserves camera pan and zoom');
  assert(Math.abs(returned.scale-departure.scale)<.00001,'building return preserves the zoom scale');
 }
 await p.locator('.nm-zone[data-spot="beginner"]').click();await p.waitForSelector('#backTown');await p.click('#backTown');await p.waitForSelector('#townVp.is-illustrated');
 if(width===390&&height===667&&lang==='ko'){
  // overflow:clip prevents native focus scrolling, so the camera must reveal keyboard targets.
  await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
  await p.locator('#townVp').focus();await p.keyboard.press('Tab');
  const hidden=await p.locator('.nm-zone[data-spot]').evaluateAll(es=>{const v=document.querySelector('#townVp').getBoundingClientRect();return es.map(e=>({id:e.dataset.spot,r:e.getBoundingClientRect()})).find(({r})=>r.left<v.left||r.right>v.right||r.top<v.top||r.bottom>v.bottom)?.id;});
  assert(hidden,'fixture includes an offscreen keyboard destination');
  const beforeFocus=await foot(),destination=p.locator('.nm-zone[data-spot="'+hidden+'"]');await destination.focus();
  const focused=await destination.evaluate(e=>{const label=e.querySelector('.nm-zlabel'),r=label.getBoundingClientRect(),v=document.querySelector('#townVp').getBoundingClientRect();return{visible:e.matches(':focus-visible')&&parseFloat(getComputedStyle(label).outlineWidth)>=2,within:r.left>=v.left-1&&r.right<=v.right+1&&r.top>=v.top-1&&r.bottom<=v.bottom+1,rect:r.toJSON(),viewport:v.toJSON(),transform:document.querySelector('#townWorld').style.transform};});
  assert(focused.visible&&focused.within,'keyboard focus reveals the complete offscreen destination sign: '+JSON.stringify({hidden,focused}));
  const afterFocus=await foot();assert.equal(afterFocus.scrollLeft,0);assert.equal(afterFocus.scrollTop,0);assert(Math.hypot(beforeFocus.wx-afterFocus.wx,beforeFocus.wy-afterFocus.wy)<.02,'keyboard camera adjustment does not walk the player');
  await destination.click();const back=hidden==='_closet'?'#backCloset':hidden==='_theater'?'#backExam':'#backTown';await p.waitForSelector(back);assert.equal(await p.locator('#tmodal.on').count(),0,'focused destination still opens in one tap');await p.click(back);await p.waitForSelector('#townVp.is-illustrated');
 }
 if(await p.locator('.nm-town-toolbox').getAttribute('open')===null)await p.locator('.nm-town-toolbox > summary').click();await p.locator('.nm-town-more > summary').click();assert.equal(await p.locator('[data-town-gate]').count(),3,'all outside-world gates remain accessible on mobile');
 assert.equal(await p.locator('#townDex').isVisible(),true);await p.keyboard.press('Escape');assert.equal(await p.locator('.nm-town-toolbox').getAttribute('open'),null);
 const after=await p.evaluate(()=>{const s=JSON.parse(localStorage.getItem(window.NM_STATE_KEY));return{coins:s.coins,progress:s.progress};});assert.deepEqual(after,before,'navigation does not award points or change learning progress');assert.deepEqual(errors,[]);assert.deepEqual(externalWrites,[]);report.push({width,height,lang,mapFillsViewport:true,smoothWalk:true,buddyFollows:true,dragDoesNotWalk:true,zoomCoordinates:true,oneTapEntrances:6,keyboardEntrance:true,coinsAndProgressPreserved:true,externalWrites:0});await c.close();
 }if(out)fs.writeFileSync(path.join(out,'town.json'),JSON.stringify(report,null,2));console.log('ILLUSTRATED_TOWN_OK '+JSON.stringify(report));}finally{await b.close();await new Promise(r=>server.close(r));}})().catch(e=>{console.error(e);process.exitCode=1;});
