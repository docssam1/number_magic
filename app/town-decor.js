/* Preview and live view use the same building anchors. The watchtower's
   decoration stands on the hilltop so its roof can extend above the viewport.
   Coordinates are object bases in a half-size 1000 × 671 map. */
(function(root){
'use strict';
const roofs={
  numberland:[211,470],beginner:[490,292],intermediate:[627,443],
  advanced:[359,132],_theater:[631,249],_closet:[168,264]
};
const size=64;
function mount({scr,S,save,current}){
  const av=root.NM_AVATAR,items=av?.decors,world=scr.querySelector('#townWorld');
  const places=scr.querySelector('.nm-town-place-list');
  if(!world||!places||!items?.length||scr.querySelector('#townDecor'))return;
  const lang=S.lang,T=(ko,en,zh)=>lang==='en'?en:lang==='zh'?zh:ko;
  const title=T('건물 꾸미기','Decorate buildings','装饰建筑');
  const rarities={common:T('일반','Common','普通'),rare:T('희귀','Rare','稀有'),epic:T('영웅','Epic','史诗'),legendary:T('전설','Legendary','传说')};
  const name=item=>item[lang]||item.ko;
  const owns=item=>!!(item.free||S.character_unlocked?.['decor_'+item.id]);
  const equipped=key=>items.find(item=>item.id===S.character?.townDecor?.[key]&&owns(item));
  const balance=()=>Number.isSafeInteger(S.coins)&&S.coins>=0?S.coins:0;
  const coins=n=>T(n+'코인',n+' coins',n+'金币');
  const elem=(tag,cls,text)=>{
    const e=document.createElement(tag);
    if(tag==='button')e.type='button';
    if(cls)e.className=cls;
    if(text!==undefined)e.textContent=text;
    return e;
  };
  const image=(src,cls)=>{
    const img=elem('img',cls);img.alt='';img.draggable=false;img.src=src;return img;
  };
  const locations=[...places.querySelectorAll('[data-place]')].filter(e=>roofs[e.dataset.place]);
  if(!locations.length)return;
  function decorate(key){
    world.querySelector('[data-roof="'+key+'"]')?.remove();
    const item=equipped(key);
    if(!item)return;
    const [x,y]=roofs[key],img=image(item.src,'nmd-roof');
    img.dataset.roof=key;img.alt=name(item);
    img.style.left=x/10+'%';img.style.top=y*100/671+'%';img.style.width=size/10+'%';
    world.append(img);
  }
  locations.forEach(e=>decorate(e.dataset.place));

  const launch=elem('button','nm-iconbtn',title);
  launch.id='townDecor';launch.setAttribute('aria-haspopup','dialog');
  places.after(launch);
  let key=locations[0].dataset.place;
  launch.onclick=()=>{
    if(scr.querySelector('.nmd-window'))return;
    const modal=elem('dialog','nmd-window');
    modal.setAttribute('aria-labelledby','nmd-title');
    const head=elem('header','nmd-head'),h=elem('h2','',title),wallet=elem('span','nmd-balance');
    h.id='nmd-title';
    const close=elem('button','nmd-close','×');close.setAttribute('aria-label',T('닫기','Close','关闭'));
    close.onclick=()=>modal.close();head.append(h,wallet,close);

    const body=elem('div','nmd-body'),studio=elem('div','nmd-studio');
    const label=elem('label','nmd-place',T('꾸밀 건물','Building','建筑'));
    const select=elem('select');select.autofocus=true;
    locations.forEach(e=>select.add(new Option(e.textContent,e.dataset.place)));
    select.value=key;label.append(select);
    const scene=elem('div','nmd-scene'),base=image('assets/map.jpg','nmd-base');
    scene.append(base);
    const caption=elem('p','nmd-caption'),status=elem('p','nmd-status');
    caption.setAttribute('aria-live','polite');status.setAttribute('role','status');
    const actions=elem('div','nmd-actions'),apply=elem('button','nmd-apply'),cancel=elem('button','nmd-cancel',T('취소','Cancel','取消'));
    actions.append(apply,cancel);studio.append(label,scene,caption,actions,status);

    const gallery=elem('section','nmd-gallery');
    gallery.setAttribute('aria-label',T('장식 고르기','Choose a decoration','选择装饰'));
    const hint=elem('p','nmd-hint',T('한 번 산 장식은 여러 건물에 함께 쓸 수 있어요.',
      'Buy once and use on several buildings at the same time.','购买一次就能同时装饰多座建筑。'));
    const grid=elem('div','nmd-grid');
    const cards=items.map(item=>{
      const b=elem('button','nmd-card'),note=elem('small');
      b.dataset.decor=item.id;b.dataset.rarity=item.rarity;
      b.append(image(item.src),elem('span','',name(item)),note);
      b.onclick=()=>pick(item);
      grid.append(b);return {item,b,note};
    });
    const swipe=elem('p','nmd-swipe',T('옆으로 밀어 장식을 더 보세요.','Swipe to see more.','左右滑动查看更多装饰。'));
    gallery.append(hint,grid,swipe);body.append(studio,gallery);modal.append(head,body);scr.append(modal);

    let chosen,confirming=false,previewLoaded=false,allowAfter=0;
    function update(){
      wallet.textContent=coins(balance());
      const active=equipped(key),owned=owns(chosen),need=chosen.price-balance();
      cards.forEach(({item,b,note})=>{
        b.setAttribute('aria-pressed',String(item===chosen));
        note.textContent=active===item?T('사용 중','Placed','使用中'):owns(item)?T('보유','Owned','已拥有'):coins(item.price);
      });
      caption.textContent=[rarities[chosen.rarity],name(chosen)].filter(Boolean).join(' · ');
      cancel.hidden=!confirming;
      apply.disabled=(chosen!==active&&(!previewLoaded||!base.naturalWidth))||(!owned&&need>0);
      apply.dataset.action=chosen===active?'remove':owned?'place':confirming?'confirm':'buy';
      if(chosen===active)apply.textContent=T('이 건물에서 빼기','Remove from building','移除这座建筑的装饰');
      else if(owned)apply.textContent=T('이 건물에 놓기','Place on building','放在这座建筑上');
      else if(need>0)apply.textContent=T(coins(need)+' 더 필요해요',coins(need)+' more needed','还差'+coins(need));
      else if(confirming)apply.textContent=T(coins(chosen.price)+' 쓰고 놓기','Spend '+coins(chosen.price)+' & place','花'+coins(chosen.price)+'并放置');
      else apply.textContent=T(coins(chosen.price)+'에 사기','Buy for '+coins(chosen.price),coins(chosen.price)+'购买');
    }
    function pick(item){
      chosen=item;confirming=false;allowAfter=0;status.textContent='';previewLoaded=false;
      const [x,y]=roofs[key],w=246,h=150;
      const left=x-w/2,top=Math.max(0,y-h*(key==='advanced'?.76:.55));
      base.style.width=100000/w+'%';base.style.left=-left*100/w+'%';base.style.top=-top*100/h+'%';
      scene.querySelector('.nmd-roof')?.remove();
      const img=image(item.src,'nmd-roof');
      img.style.left=(x-left)*100/w+'%';img.style.top=(y-top)*100/h+'%';img.style.width=size*100/w+'%';
      img.alt=select.selectedOptions[0].text+' · '+name(item);
      img.onload=()=>{if(img.isConnected){previewLoaded=true;update();}};
      img.onerror=()=>{if(img.isConnected)imageFailed();};
      scene.append(img);update();
      if(modal.open&&grid.scrollWidth>grid.clientWidth){
        const target=cards.find(c=>c.item===item).b;
        grid.scrollLeft+=target.getBoundingClientRect().left-grid.getBoundingClientRect().left-(grid.clientWidth-target.offsetWidth)/2;
      }
    }
    const imageFailed=()=>{status.textContent=T('그림을 불러오지 못했어요.','Image unavailable.','无法加载图片。');};
    base.onload=()=>{if(modal.isConnected)update();};
    base.onerror=imageFailed;
    select.onchange=()=>{key=select.value;pick(equipped(key)||chosen);};
    cancel.onclick=()=>{confirming=false;allowAfter=0;status.textContent='';update();apply.focus();};
    apply.onclick=e=>{
      if(e.detail>1||!modal.open||!world.isConnected||apply.disabled||performance.now()<allowAfter)return;
      const remove=equipped(key)===chosen,buy=!owns(chosen);
      if(buy&&!confirming){
        confirming=true;allowAfter=performance.now()+400;
        status.textContent=T('이 장식을 살까요?','Buy this decoration?','购买这件装饰吗？');
        update();cancel.focus();return;
      }
      const before={character:S.character,coins:S.coins,character_unlocked:S.character_unlocked,coinLedger:S.coinLedger};
      const fail=()=>{confirming=false;update();status.textContent=T('저장하지 못했어요. 다시 골라 주세요.',
        'Could not save. Please try again.','保存失败，请重新选择。');};
      if(current&&!current()){fail();return;}
      try{
        if(buy&&!root.NM_CHARACTER_STATE.purchase(S,'decor',chosen.id,av).ok){fail();return;}
        const townDecor={...S.character?.townDecor};
        if(remove)delete townDecor[key];else townDecor[key]=chosen.id;
        S.character={...S.character,townDecor};
        if(!save())throw Error('save');
      }catch(_){Object.assign(S,before);fail();return;}
      decorate(key);
      allowAfter=performance.now()+400;
      document.querySelectorAll('.nm-coins b').forEach(e=>{e.textContent=balance();});
      confirming=false;update();
      status.textContent=remove?T('장식을 뺐어요.','Removed.','已移除。'):T('건물에 놓았어요.','Placed.','已放置。');
    };
    modal.addEventListener('close',()=>{
      modal.remove();
      if(launch.isConnected){
        launch.closest('details').open=true;launch.focus();
      }
    },{once:true});
    modal.showModal();pick(equipped(key)||items[0]);
  };
}
root.NM_TOWN_DECOR={mount};
})(window);
