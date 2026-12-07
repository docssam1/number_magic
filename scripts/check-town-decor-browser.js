'use strict';
// Local wallet and learners only. Block outbound traffic and all writes.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('./lib/playwright'),{serve}=require('./showreel/lib');
const out=process.env.NM_DECOR_ARTIFACTS;
(async()=>{
  const {base,server}=await serve(),b=await chromium.launch({args:['--disable-webgl','--disable-webgl2']});
  if(out)fs.mkdirSync(out,{recursive:true});
  try{
    for(const [width,height,lang] of [[320,568,'ko'],[390,844,'en'],[667,375,'zh'],[1024,768,'ko'],[1280,800,'ko']]){
      const c=await b.newContext({viewport:{width,height},reducedMotion:'reduce',serviceWorkers:'block'});
      const errors=[],writes=[];
      await c.route('**/*',r=>{
        if(r.request().method()!=='GET')writes.push(r.request().url());
        return r.request().method()==='GET'&&r.request().url().startsWith(base+'/')?r.continue():r.abort();
      });
      await c.route('**/app/entry.js?*',r=>r.fulfill({contentType:'text/javascript',body:'window.NM_ENTRY={mode:"fixture"};'}));
      await c.addInitScript(lang=>{
        const unlocked={'decor_star-lamp':true,decor_blossom:true,decor_balloon:true,decor_rainbow:true,'decor_moon-gem':true};
        if(!localStorage.getItem('nm_preview_state_v1'))localStorage.setItem('nm_preview_state_v1',JSON.stringify({
          lang,onboarded:true,name:'Decor fixture',view:'town',avatar:{kind:'boy',name:'누미'},character:{number:3,color:'gold'},
          coins:200,character_unlocked:unlocked,progress:{'N-01':{done:true}},r0BannerSeen:true,
          attend:{last:new Date(Date.now()+9*3600000).toISOString().slice(0,10),days:1},account:{status:'active'}
        }));
      },lang);
      const p=await c.newPage();p.setDefaultTimeout(7000);
      p.on('pageerror',e=>errors.push(e.message));
      const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem(window.NM_STATE_KEY)));
      const shot=async n=>{if(out)await p.screenshot({path:path.join(out,width+'-'+n+'.png')});};
      const town=async()=>{
        if(!await p.locator('#townVp').count())await p.locator('#ttGame:visible,.t3d-btn[data-id="game"]').first().click();
        await p.waitForSelector('#townVp');
      };
      const open=async()=>{
        if(!await p.locator('#townDecor').isVisible())await p.click('.nm-town-toolbox > summary');
        await p.click('#townDecor');await p.waitForSelector('.nmd-window[open]');
      };
      try{
        await p.goto(base+'/number_magic/index.html?enter=1&live=0');await town();
        const start=await state();
        await open();
        const apply=p.locator('.nmd-apply'),places=await p.locator('.nmd-place option').evaluateAll(es=>es.map(e=>e.value));
        assert.equal(places.length,6);assert.equal(await p.locator('.nmd-card').count(),8);
        await p.evaluate(()=>Promise.all([...document.querySelectorAll('.nmd-window img')].map(img=>img.decode())));
        await shot('decor');
        assert(await p.locator('.nmd-window').evaluate(e=>e.scrollWidth<=e.clientWidth+1&&e.getBoundingClientRect().height<=innerHeight));
        assert(await p.locator('.nmd-window button:not([hidden]),.nmd-window select').evaluateAll(es=>es.every(e=>{
          const r=e.getBoundingClientRect();return r.width>=44&&r.height>=44&&e.scrollWidth<=e.clientWidth+1;
        })));
        await p.click('[data-decor=baby-dragon]');assert(await apply.isDisabled());
        await p.click('[data-decor=pinwheel]');
        await apply.dblclick();
        assert.equal((await state()).coins,start.coins,'double tap cannot buy');
        await p.click('.nmd-cancel');await apply.click();await p.waitForTimeout(450);await apply.click();
        assert.equal((await state()).coins,start.coins-80);
        assert.equal((await state()).character.townDecor[places[0]],'pinwheel');
        await p.selectOption('.nmd-place select',places[1]);await apply.click();
        assert.equal((await state()).character.townDecor[places[1]],'pinwheel','simultaneous reuse');
        await p.waitForTimeout(450);await apply.click();
        assert.equal((await state()).character.townDecor[places[1]],undefined);
        for(const [i,id] of ['star-lamp','blossom','balloon','rainbow','moon-gem'].entries()){
          await p.selectOption('.nmd-place select',places[i+1]);await p.click('[data-decor="'+id+'"]');await apply.click();
        }
        await p.keyboard.press('Escape');await p.waitForSelector('.nmd-window',{state:'detached'});
        assert(await p.locator('#townDecor').evaluate(e=>e===document.activeElement));
        const saved=await state();
        assert.equal(saved.coins,start.coins-80);assert.deepEqual(saved.progress,start.progress);
        assert.equal(saved.coinLedger.filter(e=>e.reason==='purchase').length,1);
        await p.reload();await town();
        assert.equal(await p.locator('[data-roof]').count(),6);
        if(await p.locator('#townDecor').isVisible())await p.click('.nm-town-toolbox > summary');
        await shot('town');
        for(let z=0;z<2;z++){
          const overlaps=await p.evaluate(()=>{
            const world=document.querySelector('#townWorld'),r=world.getBoundingClientRect(),issues=[];
            world.querySelectorAll('[data-roof]').forEach(img=>{
              const i=img.getBoundingClientRect();
              if(i.top<r.top-1||getComputedStyle(img).pointerEvents!=='none')issues.push('roof outside or blocking');
              for(const s of world.querySelectorAll('.nm-zlabel')){
                const a=s.getBoundingClientRect();
                if(Math.min(i.right,a.right)>Math.max(i.left,a.left)+1&&Math.min(i.bottom,a.bottom)>Math.max(i.top,a.top)+1)issues.push([img.dataset.roof,s.textContent]);
              }
            });
            return issues;
          });
          assert.deepEqual(overlaps,[],'ornaments must stay clear of map signs');
          await p.locator('#townVp').dispatchEvent('wheel',{deltaY:-100,clientX:width/2,clientY:height/2});
        }
        if(width===1280){
          // A separate unsaved learner exercises failures without mutating
          // the fixture's real storage adapter or wallet.
          const failures=await p.evaluate(async()=>{
            const S={lang:'ko',coins:700,character:{number:1},coinLedger:[],character_unlocked:{}};
            const before=JSON.stringify(S),el=document.createElement('div');
            el.innerHTML='<div id="townWorld"></div><details open><summary>Menu</summary><nav class="nm-town-place-list"><button data-place="beginner">Prime</button></nav></details>';
            document.body.append(el);
            let saves=0,active=true;
            NM_TOWN_DECOR.mount({scr:el,S,current:()=>active,save:()=>{saves++;return false;}});
            el.querySelector('#townDecor').click();
            const btn=el.querySelector('.nmd-apply'),pause=n=>new Promise(r=>setTimeout(r,n));
            await Promise.all([...el.querySelectorAll('.nmd-scene img')].map(img=>img.decode()));
            await pause(80);
            const spend=async()=>{btn.click();await pause(450);btn.click();};
            await spend();
            const rolledBack=saves===1&&before===JSON.stringify(S)&&!el.querySelector('[data-roof]');
            active=false;
            await spend();
            const staleBlocked=saves===1&&before===JSON.stringify(S);
            const item=NM_AVATAR.decors[1],src=item.src;
            item.src='data:image/png,invalid';
            el.querySelectorAll('.nmd-card')[1].click();
            item.src=src;
            await pause(80);
            const brokenBlocked=btn.disabled&&!!el.querySelector('.nmd-status').textContent;
            el.querySelector('dialog').close();el.remove();
            return {rolledBack,staleBlocked,brokenBlocked};
          });
          assert.deepEqual(failures,{rolledBack:true,staleBlocked:true,brokenBlocked:true});
        }
        assert.deepEqual(errors,[]);assert.deepEqual(writes,[]);
        console.log('DECOR_OK',width,height,lang);
      }catch(e){await shot('failure');throw e;}finally{await c.close();}
    }
  }finally{await b.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
