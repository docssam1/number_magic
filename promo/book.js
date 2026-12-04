/* Promo presentation only. Course data and generators are read-only. */
(function () {
'use strict';
const $ = s => document.querySelector(s), $$ = s => Array.from(document.querySelectorAll(s));
const app=$('.magic-book-app'), cover=$('[data-scene="cover"]'), reader=$('[data-scene="reader"]'), content=$('#bookContent');
const panels=new Map($$('.book-content > [data-panel]').map(p=>[p.dataset.panel,p]));
const order=['video','menu','labs','village','worksheet','roadmap'];
const reduced=matchMedia('(prefers-reduced-motion:reduce)'), narrow=matchMedia('(max-width:700px)');
const I=window.NMPromoI18n, tr=(ko,en,zh)=>I?I.text(ko,en,zh):ko, localized=value=>I?I.pick(value):value.ko;
let view='cover',turning=false,hero=null,lab=null,highLab=null,level='middle',sample='preschool',sheetIndex=0,sampleOpen=false,activeCut='full',allCourses=false,stageIndex=0;
let tourTimer=0,exampleTimer=0,tourStep=0;
let pace=2;
const teaser=$('#teaserVideo'),film=$('#introVideo'),frame=$('#villageFrame');
const cuts={full:['showreel-full.mp4','poster-full.jpg'],short:['showreel-60s.mp4','poster-60s.jpg'],worksheet:['worksheet-modes-20261205.mp4','worksheet-modes-20261205.jpg']};
const modes={
 preschool:{title:'두 친구에게 똑같이 나누어 주세요.',meaning:'옮기며 관계를 찾고, 조건에 맞게 해결해요.'},
 elementary:{title:'곱해서 10이 되는 짝을 찾아요.',meaning:'같은 수를 묶어 보는 힘, 곱셈.'},
 middle:{title:'한 수가 바뀌면, 다른 수는?',meaning:'곱이 일정한 두 수의 관계를 발견합니다.'},
 high:{title:'잘게 나눌수록, 넓이가 보입니다.',meaning:'눈으로 본 변화를 수와 식으로 다룹니다.'}
};
const samples={
 preschool:{course:0,lesson:9,pages:6,topic:'모으기와 가르기',headline:'다섯을 두 손에<br>어떻게 나눌까요?',copy:'나눈 수를 그림으로 나타내고, 이야기를 읽으며 수가 어떻게 바뀌는지 살펴봅니다.',word:4,caption:'가르기 · 그림으로 나타내기 · 이야기 셈'},
 elementary:{course:9,lesson:1,pages:8,topic:'나눗셈 문장제',headline:'몇 개씩 나눌까요?<br>몇 묶음이 될까요?',copy:'쿠키 12개를 3명이 똑같이 나누는 경우와 3개씩 묶는 경우를 비교합니다.',word:3,caption:'나눗셈의 뜻 · 예제 · 문장제'},
 middle:{course:31,lesson:4,pages:6,topic:'정비례와 반비례',headline:'한 수가 두 배가 되면<br>다른 수는요?',copy:'두 양이 함께 변하는 관계를 식으로 나타내고, 그래프 위의 점을 읽어 봅니다.',word:null,caption:'정비례와 반비례 · 그래프 읽기'},
 high:{course:73,lesson:2,pages:6,topic:'정적분과 넓이',headline:'곡선과 가로축 사이의<br>넓이를 구해 보세요.',copy:'교점으로 적분 구간을 정하고, 함수값의 부호를 확인해 넓이를 구합니다.',word:null,caption:'교점 · 정적분 · 넓이'}
};
const sampleTranslations={
 en:{
 preschool:{topic:'Combining and splitting',headline:'How can you split five?',copy:'Draw two groups and read stories about how quantities change.',caption:'Splitting · pictures · stories'},
 elementary:{topic:'Division word problems',headline:'How many in each?<br>How many groups?',copy:'Share 12 cookies among three people, then group them in threes.',caption:'Division · examples · word problems'},
 middle:{topic:'Direct and inverse proportion',headline:'What if one value doubles?',copy:'Express the relationship as an equation and read the points on its graph.',caption:'Proportion · reading graphs'},
 high:{topic:'Definite integrals and area',headline:'Find the area between<br>a curve and the x-axis.',copy:'Find the intersections and check the sign of the function before integrating.',caption:'Intersections · integrals · area'}},
 zh:{
 preschool:{topic:'分与合',headline:'把五分成两组，<br>可以怎样分？',copy:'画出两组，再读故事，看看数量怎样变化。',caption:'分与合 · 画图 · 故事题'},
 elementary:{topic:'除法应用题',headline:'每份有几个？<br>可以分几份？',copy:'把12块饼干平均分给3个人，再试试每3块分成一组。',caption:'除法的意义 · 例题 · 应用题'},
 middle:{topic:'正比例与反比例',headline:'一个量变为两倍，<br>另一个量怎么变？',copy:'用式子表示两个量的关系，再读出图像上点的坐标。',caption:'正比例与反比例 · 读图'},
 high:{topic:'定积分与面积',headline:'求曲线与横轴<br>围成的面积。',copy:'先找交点，判断函数值的正负，再用定积分求面积。',caption:'交点 · 定积分 · 面积'}}
};
function currentSample(){return Object.assign({},samples[sample],sampleTranslations[I?.getLanguage()]?.[sample]||{});}
function labText(){
 const middleLabel=$('[data-lab-page="middle"] .lab-stage-label'),highLabel=$('[data-lab-page="high"] .lab-stage-label');
 if(middleLabel)middleLabel.textContent=tr('중등 · 반비례','Middle school · inverse proportion','初中 · 反比例');
 if(highLabel)highLabel.textContent=tr('고등 · 미적분','High school · calculus','高中 · 微积分');
 $('#labsTitle').textContent=tr(modes.middle.title,'When one number changes, what happens to the other?','一个数变了，另一个数会怎样？');
 $('#labMeaning').textContent=tr(modes.middle.meaning,'Discover two numbers whose product stays constant.','发现乘积保持不变的两个数。');
 if($('#labsHighTitle'))$('#labsHighTitle').textContent=tr(modes.high.title,'Smaller pieces. A clearer area.','分得越细，面积越清楚。');
 if($('#highLabMeaning'))$('#highLabMeaning').textContent=tr(modes.high.meaning,'Describe a changing model with numbers and equations.','用数字与式子描述模型中的变化。');
 $('#labToSheet').textContent=tr('중등 학습지 보기 →','Middle-school worksheets →','查看初中学习单 →');
 if($('#highLabToSheet'))$('#highLabToSheet').textContent=tr('고등 학습지 보기 →','High-school worksheets →','查看高中学习单 →');
}
function syncLabs(){if(lab)lab.setActive(!document.hidden&&view==='labs'&&(!narrow.matches||level==='middle'));if(highLab)highLab.setActive(!document.hidden&&view==='labs'&&(!narrow.matches||level==='high'));}
function play(v){const p=v.play();if(p)p.catch(()=>syncMedia());}
/* 휴대폰(폭 900px 이하)이나 데이터 절약 모드면 같은 영상의 720p 가벼운 판을 쓴다(2026-11-16, 원장 「광고에 소개 부분 로딩」).
   원본(1080p)은 그대로 두고 PC 에서 쓴다 — 가벼운 판은 원본을 줄인 사본이다(파일 이름 끝 -720). */
function lightMedia(){try{const c=navigator.connection;return matchMedia('(max-width:900px)').matches||!!(c&&(c.saveData||/(^|-)(2g|3g)$/.test(c.effectiveType||'')));}catch(e){return false;}}
function mediaSource(v,name,poster){if(lightMedia() && name.startsWith('showreel-'))name=name.replace(/\.mp4$/,'-720.mp4');const src='../assets/promo/video/'+name;if(v.getAttribute('src')!==src){v.src=src;if(poster)v.poster='../assets/promo/video/'+poster;v.load();}}
function syncMedia(){
 $('#teaserPlay').textContent=teaser.paused?'▶':'Ⅱ';$('#teaserPlay').setAttribute('aria-label',teaser.paused?tr('미리보기 재생','Play preview','播放预览'):tr('미리보기 일시정지','Pause preview','暂停预览'));
 $('#teaserSound').textContent=teaser.muted?'×♪':'♪';$('#teaserSound').setAttribute('aria-label',teaser.muted?tr('배경음 켜기','Unmute preview','开启预览声音'):tr('배경음 끄기','Mute preview','关闭预览声音'));
 $('#cinemaPlay').hidden=!film.paused||film.ended;$('#cinemaPlay').setAttribute('aria-label',tr('소개 영상 재생','Play the film','播放介绍视频'));$('#playToggle').textContent=film.paused?'▶':'Ⅱ';$('#playToggle').setAttribute('aria-label',film.paused?tr('재생','Play','播放'):tr('일시정지','Pause','暂停'));
 $('#muteToggle').textContent=film.muted?'×♪':'♪';$('#muteToggle').setAttribute('aria-label',film.muted?tr('소리 켜기','Unmute','开启声音'):tr('음소거','Mute','静音'));
}
function updateWorksheetCaptions(){
 film.querySelectorAll('track[data-worksheet]').forEach(track=>track.remove());
 if(activeCut!=='worksheet')return;
 const lang=I?.getLanguage()||'ko';
 const track=document.createElement('track');
 track.dataset.worksheet='1';track.kind=lang==='ko'?'captions':'subtitles';track.srclang=lang;
 track.label={ko:'한국어',en:'English',zh:'中文'}[lang];
 track.src='../assets/promo/video/worksheet-modes-20261205-'+lang+'.vtt';
 track.default=lang!=='ko';film.append(track);
}
function setCut(key,autoplay){
 if(!cuts[key])return;
 activeCut=key;const [file,poster]=cuts[key];mediaSource(film,file,poster);
 updateWorksheetCaptions();
 $$('[data-cut]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.cut===key)));
 $('#videoFinish').hidden=true;
 if(autoplay)play(film);
}
function frameActive(active){if(frame.getAttribute('src')){frame.contentWindow.postMessage({type:'nm-promo-language',lang:I?.getLanguage()||'ko'},location.origin);frame.contentWindow.postMessage({type:'nm-promo-active',active},location.origin);}}
function prepare(next,autoplay){
 if(window.NMCoverMath)window.NMCoverMath.setActive(next==='cover');
 $('#cinemaControls').hidden=next!=='video';
 teaser.pause();film.pause();
 stopTour();clearInterval(exampleTimer);
 if(hero)hero.setActive(false);if(lab)lab.setActive(false);if(highLab)highLab.setActive(false);frameActive(false);
 if(next==='menu'){
   if(!hero)hero=window.NMPromoExperience.create($('#heroExperience'),{mode:'preschool',compact:true});
   hero.setActive(!document.hidden);mediaSource(teaser,'showreel-15s-vertical.mp4');teaser.volume=.6;
   if(autoplay&&!reduced.matches)play(teaser);
 }
 if(next==='video'){setCut(activeCut,autoplay);}
 if(next==='labs'){if(!lab)lab=window.NMPromoExperience.create($('#labExperience'),{mode:'middle'});if(!highLab&&$('#highLabExperience'))highLab=window.NMPromoExperience.create($('#highLabExperience'),{mode:'high'});labText();syncLabs();}
 if(next==='village'){if(!frame.getAttribute('src')){const url=new URL(frame.dataset.src,location.href);url.searchParams.set('lang',I?.getLanguage()||'ko');frame.src=url.href;}else frameActive(!document.hidden);}
 if(next==='worksheet')renderSample();
 if(next==='roadmap')renderRoadmap();
 syncMedia();
}
function snapshot(panel){
 const clone=panel.cloneNode(true);clone.removeAttribute('hidden');clone.removeAttribute('inert');clone.removeAttribute('data-panel');clone.removeAttribute('aria-labelledby');clone.classList.add('turn-snapshot');clone.setAttribute('aria-hidden','true');clone.inert=true;
 [clone,...clone.querySelectorAll('[id]')].forEach(n=>n.removeAttribute('id'));
 clone.querySelectorAll('button,a,input,iframe').forEach(n=>n.tabIndex=-1);
 const originals=panel.querySelectorAll('canvas');
 clone.querySelectorAll('canvas').forEach((n,i)=>{const im=document.createElement('img');try{const ctl=originals[i].closest('#heroExperience')?hero:originals[i].closest('#highLabExperience')?highLab:lab;im.src=(ctl&&ctl.capture&&ctl.capture())||originals[i].toDataURL();}catch(e){}im.alt='';im.style.cssText=n.style.cssText;im.style.width='100%';im.style.height='100%';n.replaceWith(im);});
 const videos=panel.querySelectorAll('video');
 clone.querySelectorAll('video').forEach((n,i)=>{const original=videos[i],im=document.createElement('img');im.src=n.poster;try{if(original.readyState>=2){const c=document.createElement('canvas');c.width=original.videoWidth;c.height=original.videoHeight;c.getContext('2d').drawImage(original,0,0);im.src=c.toDataURL('image/jpeg',.88);}}catch(e){}im.alt='';im.style.cssText='width:100%;height:100%;object-fit:'+getComputedStyle(original).objectFit;im.dataset.mediaSnapshot='true';n.replaceWith(im);});
 clone.querySelectorAll('iframe').forEach(n=>{const im=document.createElement('img');im.src='../assets/promo/shots/village.webp';im.alt='';im.style.cssText='width:100%;height:100%;object-fit:cover';n.replaceWith(im);});
 return clone;
}
function turn(from,to,direction,done){
 if(reduced.matches){done();return;}
 turning=true;content.classList.add('is-turning');updateNav();
 // Keep the outgoing spread visible while the incoming local WebGL scene renders.
 const hold=snapshot(from);hold.classList.add('curl-staging');
 hold.style.setProperty('display',from.classList.contains('panel-menu')?'grid':from.classList.contains('panel-video')||from.classList.contains('panel-village')?'block':'flex','important');
 content.append(hold);
 requestAnimationFrame(()=>{
   const finish=()=>{hold.remove();content.classList.remove('is-turning');done();};
   window.NMPageCurl.turn({container:content,from,to:snapshot(to),direction,narrow:narrow.matches,duration:1400,onComplete:finish});
   hold.remove();
 });
}
// Freeze the physical spread while a sheet turns. Only after it settles does the
// whole bound book ease into the destination aspect ratio (especially 16:9 film).
function lockSpread(){
 const book=$('.open-book'),r=book.getBoundingClientRect(),c=content.getBoundingClientRect();
 const state={book,width:r.width,height:r.height,top:c.top-r.top,contentHeight:c.height,header:$('.book-toolbar').getBoundingClientRect().height,footer:$('.book-footer').getBoundingClientRect().height};
 book.style.width=r.width+'px';book.style.height=r.height+'px';
 book.style.setProperty('--turn-content-top',state.top+'px');book.style.setProperty('--turn-content-height',state.contentHeight+'px');book.style.setProperty('--turn-header-height',state.header+'px');book.style.setProperty('--turn-footer-height',state.footer+'px');book.classList.add('is-shared-turn');return state;
}
function settleSpread(s,done){
 if(!s){turning=false;updateNav();done();return;}
 const b=s.book;b.classList.remove('is-shared-turn');b.style.removeProperty('width');b.style.removeProperty('height');
 const r=b.getBoundingClientRect(),c=content.getBoundingClientRect(),top=c.top-r.top;
 if(Math.abs(r.width-s.width)<1&&Math.abs(r.height-s.height)<1){turning=false;updateNav();done();return;}
 b.classList.add('is-shared-turn');b.style.setProperty('--turn-content-top',top+'px');b.style.setProperty('--turn-content-height',c.height+'px');b.style.setProperty('--turn-header-height',$('.book-toolbar').getBoundingClientRect().height+'px');
 const options={duration:620,easing:'cubic-bezier(.4,0,.2,1)',fill:'both'};
 const resize=b.animate([{width:s.width+'px',height:s.height+'px'},{width:r.width+'px',height:r.height+'px'}],options);
 const page=content.animate([{top:s.top+'px',height:s.contentHeight+'px'},{top:top+'px',height:c.height+'px'}],options);
 Promise.all([resize.finished,page.finished]).catch(()=>{}).then(()=>{resize.cancel();page.cancel();b.classList.remove('is-shared-turn');turning=false;updateNav();done();});
}
function updateNav(){
 const i=order.indexOf(view);$('#bookBack').disabled=turning;$('#bookNext').disabled=turning||i===order.length-1;
 $$('[data-promo-language]').forEach(select=>select.disabled=turning);
 $$('.chapter-nav [data-route]').forEach(b=>{if(b.dataset.route===view)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');b.disabled=turning;});
}
function go(next,{historyMode='push',animate=true,autoplay=false,focus=true}={}){
 if(turning)return;if(!order.includes(next)&&next!=='cover')next='cover';if(view===next&&next!=='cover')return;
 const from=view,fromPanel=panels.get(from),toPanel=panels.get(next);let fromSnapshot,spread;
 if(animate&&fromPanel&&toPanel&&!reduced.matches){fromSnapshot=snapshot(fromPanel);spread=lockSpread();}
 view=next;app.dataset.view=next;const closed=next==='cover';
 cover.classList.toggle('is-active',closed);cover.setAttribute('aria-hidden',String(!closed));cover.inert=!closed;
 reader.classList.toggle('is-active',!closed);reader.setAttribute('aria-hidden',String(closed));reader.inert=closed;
 panels.forEach((p,id)=>{const on=id===next;p.hidden=!on;p.inert=!on;p.setAttribute('aria-hidden',String(!on));});
 prepare(next,autoplay);
 if(historyMode==='push'&&location.hash!=='#'+next)history.pushState({nmBook:true,view:next},'','#'+next);
 if(historyMode==='replace')history.replaceState({nmBook:true,view:next},'','#'+next);
 const finish=()=>{if(focus){const t=closed?$('#openBook'):(toPanel.querySelector('h1,h2')||$('#bookContent'));t.focus({preventScroll:true});}};
 if(fromSnapshot){turn(fromSnapshot,toPanel,order.indexOf(next)>=order.indexOf(from)?1:-1,()=>settleSpread(spread,finish));}else finish();
 updateNav();
}
function previous(){const i=order.indexOf(view);go(i>0?order[i-1]:'cover',{autoplay:false});}
function next(){const i=order.indexOf(view),target=order[i+1];if(target)go(target,{autoplay:target==='video'||target==='menu'});}
$('#openBook').addEventListener('click',()=>{
 if(turning)return;
 const source=$('#openBook').getBoundingClientRect(),face=$('.book-cover-face').cloneNode(true);
 [face,...face.querySelectorAll('[id]')].forEach(n=>n.removeAttribute('id'));
 face.querySelectorAll('canvas').forEach((n,i)=>{const im=document.createElement('img');im.src=$('.book-cover-face').querySelectorAll('canvas')[i].toDataURL();im.className=n.className;n.replaceWith(im);});
 // The first spread is the full two-minute film, never the split teaser page.
 // Start from the explicit click so mobile browsers allow its audio to play.
 teaser.pause();setCut('full',false);film.currentTime=0;play(film);
 if(window.NMCoverMath)window.NMCoverMath.setActive(false);
 if(reduced.matches){go('video',{animate:false,autoplay:true});return;}
 app.classList.add('is-book-opening');cover.classList.add('is-opening');
 go('video',{animate:false,autoplay:true,focus:false});turning=true;updateNav();
 const book=$('.open-book'),target=book.getBoundingClientRect(),stage=document.createElement('div'),board=document.createElement('div'),back=document.createElement('span');
 stage.className='cover-opening-stage';stage.inert=true;stage.setAttribute('aria-hidden','true');board.className='cover-opening-board';back.className='cover-opening-back';board.style.width=source.width+'px';board.style.height=source.height+'px';board.append(face,back);stage.append(board);app.append(stage);
 let start=null,raf=0,finished=false;
 const smooth=p=>p*p*(3-2*p),mix=(a,b,p)=>a+(b-a)*p;
 function finish(){if(finished)return;finished=true;cancelAnimationFrame(raf);stage.remove();book.style.removeProperty('transform');book.style.removeProperty('transform-origin');book.style.removeProperty('clip-path');app.classList.remove('is-book-opening');cover.classList.remove('is-opening');turning=false;updateNav();content.focus({preventScroll:true});window.removeEventListener('resize',finish);document.removeEventListener('visibilitychange',hidden);}
 function hidden(){if(document.hidden)finish();}
 function draw(now){if(start===null)start=now;const p=Math.min(1,(now-start)/1400),e=smooth(p),hingeX=mix(source.left,target.left+target.width/2,e),y=mix(source.top,target.top,e),w=mix(source.width,target.width/2,e),h=mix(source.height,target.height,e),angle=-180*smooth(Math.min(1,p/0.93));
  stage.dataset.progress=p.toFixed(3);stage.dataset.hingeX=hingeX.toFixed(2);board.style.transform='translate3d('+hingeX+'px,'+y+'px,0) scale('+w/source.width+','+h/source.height+') rotateY('+angle+'deg)';board.style.opacity=String(1-smooth(Math.max(0,(p-.86)/.14)));
  book.style.transformOrigin='0 0';book.style.transform='translate('+(hingeX-w-target.left)+'px,'+(y-target.top)+'px) scale('+(2*w/target.width)+','+(h/target.height)+')';book.style.clipPath='inset(0 0 0 '+(50*(1-smooth(Math.max(0,Math.min(1,(p-.45)/.45)))) )+'%)';
  if(p<1)raf=requestAnimationFrame(draw);else finish();
 }
 draw(performance.now());window.addEventListener('resize',finish,{once:true});document.addEventListener('visibilitychange',hidden);
});
$('#bookHome').addEventListener('click',()=>go('cover'));$('#bookBack').addEventListener('click',previous);$('#bookNext').addEventListener('click',next);
$$('[data-route]').forEach(b=>b.addEventListener('click',()=>go(b.dataset.route,{autoplay:b.dataset.route==='video'})));
$$('[data-cut]').forEach(b=>b.addEventListener('click',()=>setCut(b.dataset.cut,true)));
$('#teaserPlay').addEventListener('click',()=>teaser.paused?play(teaser):teaser.pause());
$('#teaserSound').addEventListener('click',()=>{teaser.muted=!teaser.muted;syncMedia();});
[$('#cinemaPlay'),$('#playToggle'),film].forEach(b=>b.addEventListener('click',()=>{if(film.paused){$('#videoFinish').hidden=true;play(film);}else film.pause();}));
$('#muteToggle').addEventListener('click',()=>{film.muted=!film.muted;syncMedia();});
[film,teaser].forEach(v=>{v.addEventListener('play',syncMedia);v.addEventListener('pause',syncMedia);v.addEventListener('volumechange',syncMedia);v.addEventListener('contextmenu',e=>e.preventDefault());v.addEventListener('error',syncMedia);});
film.addEventListener('timeupdate',()=>{$('#videoProgress').value=film.duration?Math.round(film.currentTime/film.duration*1000):0;const t=film.currentTime||0;$('#videoTime').textContent=Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');});
$('#videoProgress').addEventListener('input',e=>{if(Number.isFinite(film.duration))film.currentTime=+e.target.value/1000*film.duration;});
film.addEventListener('ended',()=>{$('#videoFinish').hidden=false;syncMedia();});
function changeLevel(id){if(!['middle','high'].includes(id))return;level=id;app.dataset.labPage=id;$$('[data-lab-select]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.labSelect===id)));labText();syncLabs();}
$$('[data-lab-select]').forEach(b=>b.addEventListener('click',()=>changeLevel(b.dataset.labSelect)));
function labToSheet(id){sample=id;sheetIndex=0;sampleOpen=false;go('worksheet');}
$('#labToSheet').addEventListener('click',()=>labToSheet('middle'));
$('#highLabToSheet')?.addEventListener('click',()=>labToSheet('high'));
frame.addEventListener('load',()=>frameActive(view==='village'));
window.addEventListener('message',e=>{
 if(e.origin!==location.origin||e.source!==frame.contentWindow||!e.data)return;
 if(e.data.type==='nm-promo-ready')frameActive(view==='village');
 if(e.data.type==='nm-promo-route'&&['labs','worksheet','roadmap'].includes(e.data.view))go(e.data.view);
});
function samplePath(i){return 'lessons-20261203/'+sample+'/page-'+(i+1)+'.webp';}
function renderSample(){
 const s=currentSample();$$('[data-sample]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.sample===sample)));
 $('#sampleTopic').textContent=s.topic;$('#sampleHeadline').innerHTML=s.headline;$('#sampleCopy').textContent=s.copy;const source=$('#sampleSource'), latest=document.createElement('a');
 const {course,lesson}=s;
 source.textContent=tr('실제 학습지 · 과정 '+course+' · '+lesson+'회차 ','Course '+course+' · Lesson '+lesson+' ','课程'+course+' · 第'+lesson+'课 ');
 latest.href='../ws.html?c=C'+course+'&r='+lesson+'&auto=0&l='+(I?I.getLanguage():'ko');
 latest.textContent=tr('한 권 보기 →','Full lesson →','查看全课 →');
 latest.style.cssText='color:#16417c;text-decoration:underline;font-weight:700;font-size:13px;display:inline-block;line-height:24px';
 source.append(latest);
 $('#sampleCover').src=samplePath(0);$('#sampleCover').alt=s.topic+tr(' 실제 학습지',' — original Korean worksheet',' — 韩语原版学习单');
 $('#wordPreview').hidden=s.word===null;$('#sampleEditorial').hidden=sampleOpen;$('#sampleReader').hidden=!sampleOpen;$('#sampleCaption').textContent=s.caption;
 renderSheets();
}
function renderSheets(){const total=samples[sample].pages,step=narrow.matches?1:2,s=currentSample();sheetIndex=Math.max(0,Math.min(sheetIndex,total-step));$('#sheetA').src=samplePath(sheetIndex);$('#sheetA').alt=s.topic+tr(' 발췌 ',' extract, page ',' 节选，第')+(sheetIndex+1)+tr('쪽','','页');$('#sheetB').src=samplePath(Math.min(sheetIndex+1,total-1));$('#sheetB').alt=s.topic+tr(' 발췌 ',' extract, page ',' 节选，第')+Math.min(sheetIndex+2,total)+tr('쪽','','页');$('#sheetCounter').textContent=(sheetIndex+1)+(step===2?'–'+Math.min(total,sheetIndex+2):'')+' / '+total;$('#sheetPrev').disabled=sheetIndex===0;$('#sheetNext').disabled=sheetIndex>=total-step;}
$$('[data-sample]').forEach(b=>b.addEventListener('click',()=>{sample=b.dataset.sample;sheetIndex=0;sampleOpen=false;renderSample();}));
function openSample(index=0){sheetIndex=index;sampleOpen=true;renderSample();}
$('#openSamples').addEventListener('click',()=>openSample());$('#samplePreview').addEventListener('click',()=>openSample());
$('#wordPreview').addEventListener('click',()=>openSample(samples[sample].word||0));$('#closeSamples').addEventListener('click',()=>{sampleOpen=false;renderSample();});
function turnSheet(d){const step=narrow.matches?1:2;sheetIndex+=d*step;renderSheets();const spread=$('.sheet-spread');spread.classList.remove('is-changing');requestAnimationFrame(()=>spread.classList.add('is-changing'));}
$('#sheetPrev').addEventListener('click',()=>turnSheet(-1));$('#sheetNext').addEventListener('click',()=>turnSheet(1));
function zoom(offset=0){$('#zoomImage').src=samplePath(Math.min(sheetIndex+offset,samples[sample].pages-1));$('#sheetZoom').showModal();}
$$('[data-zoom]').forEach(b=>b.addEventListener('click',()=>zoom(+b.dataset.zoom)));$('#zoomSheet').addEventListener('click',()=>zoom());$('#zoomClose').addEventListener('click',()=>$('#sheetZoom').close());
narrow.addEventListener('change',()=>{if(sampleOpen)renderSheets();syncLabs();});
function escapeHTML(t){return String(t||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function renderRoadmap(){
 const stages=window.NM_STAGES||[],specs=window.NM_COURSE_SPEC||[];
 if(!$('#roadmapRows').children.length){stages.forEach((s,i)=>{const b=document.createElement('button');b.className='roadmap-stop';b.dataset.stage=s.key;b.innerHTML='<span class="station">'+(i+1)+'</span><strong></strong><small></small>';b.addEventListener('click',()=>{stopTour();stageIndex=i;allCourses=false;renderRoadmap();});$('#roadmapRows').append(b);});const traveller=document.createElement('span');traveller.className='roadmap-traveller';traveller.setAttribute('aria-hidden','true');traveller.textContent='✦';$('#roadmapRows').append(traveller);}
 $$('.roadmap-stop').forEach((b,i)=>{const s=stages[i];b.querySelector('strong').textContent=localized(s.name).split(' — ')[0];b.querySelector('small').textContent=tr('과정 ','Courses ','课程 ')+s.courses.from+(s.courses.to!==s.courses.from?'–'+s.courses.to:'');});
 $$('.roadmap-stop').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===stageIndex&&!allCourses)));
 const selected=stages[stageIndex];if(!selected)return;
 $('#stageTitle').textContent=allCourses?tr('전체 '+specs.length+'과정','All '+specs.length+' courses','全部'+specs.length+'门课程'):localized(selected.name);
 $('#stageLearn').textContent=allCourses?tr('과정 번호순으로 전체 학습 내용을 확인하세요.','Browse every course in order.','按课程编号查看全部学习内容。'):localized(selected.learn);
 updatePace(selected);
 const filtered=allCourses?specs:specs.filter(s=>s.id>=selected.courses.from&&s.id<=selected.courses.to);
 $('#courseRows').innerHTML=filtered.map(s=>'<article class="course-row" data-course="'+s.id+'"><strong>'+String(s.id).padStart(2,'0')+'</strong><b>'+escapeHTML(localized(s.title))+'</b></article>').join('');
 $('#courseRows').scrollTop=0;$('#allCourses').setAttribute('aria-pressed',String(allCourses));$('#allCourses').textContent=allCourses?tr('단계별로 보기 ↗','View by stage ↗','按阶段查看 ↗'):tr('전체 과정표 보기 ↗','All courses ↗','全部课程 ↗');
 const pin=$('.roadmap-traveller');pin.hidden=allCourses;
 requestAnimationFrame(()=>{const station=$$('.roadmap-stop .station')[stageIndex],r=station.getBoundingClientRect(),rail=$('#roadmapRows').getBoundingClientRect();pin.style.transform='translate('+(r.left-rail.left+r.width-5)+'px,'+(r.top-rail.top-6)+'px)';});
 clearInterval(exampleTimer);$('#stageExample').hidden=allCourses;
 const steps=localized(selected.exampleI18n||selected.example).split('→').map(s=>s.trim());let exampleStep=0;
 function example(){const el=$('#stageExpression');el.textContent=steps[exampleStep];el.classList.remove('is-revealing');requestAnimationFrame(()=>el.classList.add('is-revealing'));exampleStep=(exampleStep+1)%steps.length;}
 example();$('#stageExample').classList.toggle('is-multi',steps.length>1&&!reduced.matches);
 if(!allCourses&&!reduced.matches&&steps.length>1)exampleTimer=setInterval(example,2400);
}
function tourLabel(){const b=$('#roadmapPlay');b.setAttribute('aria-pressed',String(Boolean(tourTimer)));b.textContent=tourTimer?tr('여정 멈춤 Ⅱ','Pause journey Ⅱ','暂停旅程 Ⅱ'):tr('여정 재생 ▶','Play journey ▶','播放旅程 ▶');}
function stopTour(){clearInterval(tourTimer);tourTimer=0;tourLabel();}
$('#roadmapPlay').addEventListener('click',()=>{if(tourTimer){stopTour();return;}allCourses=false;stageIndex=0;tourStep=0;renderRoadmap();tourTimer=setInterval(()=>{tourStep++;if(tourStep>=window.NM_STAGES.length){stopTour();return;}stageIndex=tourStep;renderRoadmap();},3000);tourLabel();});
$('#allCourses').addEventListener('click',()=>{stopTour();allCourses=!allCourses;renderRoadmap();});
function updatePace(stage){const match=(stage.meta&&stage.meta.ko||'').match(/주 2회 기준\s*(\d+)주/),weeks=pace===1?stage.weeks:(match?Number(match[1]):null);$('#paceEstimate').textContent=!allCourses&&weeks?tr('선택한 단계 · 약 '+weeks+'주','Selected stage · about '+weeks+' weeks','所选阶段 · 约'+weeks+'周'):'';$$('[data-pace]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.pace===pace)));}
$$('[data-pace]').forEach(b=>b.addEventListener('click',()=>{pace=+b.dataset.pace;updatePace(window.NM_STAGES[stageIndex]);}));
window.addEventListener('resize',()=>{if(view==='roadmap')renderRoadmap();});
function hashView(){const v=location.hash.slice(1);return order.includes(v)?v:({story1:'labs',story2:'village',story3:'worksheet'}[v]||'cover');}
window.addEventListener('popstate',()=>{if(turning){setTimeout(()=>go(hashView(),{historyMode:'none',animate:false}),2200);return;}go(hashView(),{historyMode:'none'});});
window.addEventListener('hashchange',()=>{const v=hashView();if(v!==view&&!turning)go(v,{historyMode:'none'});});
window.addEventListener('keydown',e=>{
 if($('#sheetZoom').open||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)||e.target.isContentEditable)return;
 if(e.key==='Escape'&&view!=='cover'){e.preventDefault();previous();}
 if(e.key==='PageDown'){e.preventDefault();next();}
 if(e.key==='PageUp'){e.preventDefault();previous();}
});
document.addEventListener('visibilitychange',()=>{if(hero)hero.setActive(!document.hidden&&view==='menu');syncLabs();frameActive(!document.hidden&&view==='village');if(document.hidden){teaser.pause();film.pause();stopTour();clearInterval(exampleTimer);}else if(view==='roadmap')renderRoadmap();});
window.addEventListener('nm-promo-languagechange',()=>{labText();syncMedia();updateWorksheetCaptions();renderSample();if(view==='roadmap')renderRoadmap();tourLabel();frameActive(!document.hidden&&view==='village');});
changeLevel('middle');labText();renderSample();
const initial=hashView();go(initial,{historyMode:'replace',animate:false,focus:false});
window.NMPromoBook={getState:()=>({view,level,sample,sheetIndex,sampleOpen,turning}),go,experience:()=>({hero,lab,highLab})};
})();
