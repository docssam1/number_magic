/* Learner age/actual grade are independent of the selected math topic. */
(function(root){
  'use strict';
  const E=v=>String(v==null?'':v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const day=now=>new Date(new Date(+new Date(now||Date.now())+9*3600000).toISOString().slice(0,10)+'T00:00:00Z');
  const age=(birth,now)=>day(now).getUTCFullYear()-Number(birth)+1;
  function profile(s,now){
    const d=day(now),a=Number(s.age),birth=Number(s.birthYear)||d.getUTCFullYear()-a+1;
    if(!s.age||!Number.isInteger(a)||a<4||a>20||!Number.isInteger(birth))return null;
    const academic=d.getUTCFullYear()-(d.getUTCMonth()<2?1:0);let g=s.profileGrade;
    if(s.entryYear&&s.profileAt){const n=academic-Number(s.entryYear)+1;g=n<1?'pre':n<7?'e'+n:n<10?'m'+(n-6):'h'+Math.min(3,n-9);}
    const actualAge=age(birth,now);if(actualAge<4||actualAge>20)return null;
    const m=/^([emh])([1-6])$/.exec(g||'');
    if(g!=='pre'&&(!m||m[1]!=='e'&&Number(m[2])>3))return null;
    const n=m?Number(m[2])+(m[1]==='m'?6:m[1]==='h'?9:0):null;
    const entry=g==='pre'?Math.max(academic+1,birth+7):academic-n+1;
    return {age:String(age(birth,now)),birthYear:birth,profileGrade:g,entryYear:entry,profileAt:d.toISOString().slice(0,10)};
  }
  /* 나이·학년 한 칸(2026-10-27 원장 「5·6·7세, 초1·초2… 이렇게 두면 되지 실제 학년을 굳이 물어봐」
     「몇 년생 필요없어」). 저장은 예전처럼 출생연도·입학 연도로 하되, 둘 다 이 한 칸에서 계산한다.
     미취학은 한국 나이 5~7세, 학생은 초1~고3(출생연도 = 입학 연도 − 7로 본다). */
  const LEVELS=['a5','a6','a7','e1','e2','e3','e4','e5','e6','m1','m2','m3','h1','h2','h3'];
  function levelLabel(code,t){
    const m=/^([aemh])(\d)$/.exec(code||'');if(!m)return '';const n=Number(m[2]);
    return m[1]==='a'?t(n+'세','Age '+n,n+'岁'):m[1]==='e'?t('초'+n,'Grade '+n,'小学'+n+'年级'):m[1]==='m'?t('중'+n,'Grade '+(n+6),'初中'+n+'年级'):t('고'+n,'Grade '+(n+9),'高中'+n+'年级');
  }
  function levelOptions(t){return LEVELS.map(code=>[code,levelLabel(code,t)]);}
  function fromLevel(code,now){
    if(!LEVELS.includes(code))return null;
    const d=day(now),Y=d.getUTCFullYear(),academic=Y-(d.getUTCMonth()<2?1:0),kind=code[0],n=Number(code.slice(1));
    let birth,entry,grade;
    if(kind==='a'){birth=Y-n+1;grade='pre';entry=Math.max(academic+1,birth+7);}
    else{const g=n+(kind==='m'?6:kind==='h'?9:0);grade=code;entry=academic-g+1;birth=entry-7;}
    return {age:String(Y-birth+1),birthYear:birth,profileGrade:grade,entryYear:entry,profileAt:d.toISOString().slice(0,10)};
  }
  function toLevel(s,now){
    if(!s)return '';
    const d=day(now),Y=d.getUTCFullYear(),academic=Y-(d.getUTCMonth()<2?1:0);
    if(Number(s.entryYear)){const g=academic-Number(s.entryYear)+1;if(g>=1&&g<=12)return g<=6?'e'+g:g<=9?'m'+(g-6):'h'+(g-9);}
    else if(/^[emh][1-6]$/.test(s.profileGrade||'')&&LEVELS.includes(s.profileGrade))return s.profileGrade;
    const birth=Number(s.birthYear)||(Number(s.age)?Y-Number(s.age)+1:0);if(!birth)return '';
    const a=Y-birth+1;if(a<5)return '';
    if(a<8||Number(s.entryYear)||s.profileGrade==='pre')return 'a'+Math.min(7,a);
    const g=a-7;return g<=6?'e'+g:g<=9?'m'+(g-6):g<=12?'h'+(g-9):'';
  }
  function addMonths(value,count){
    const d=new Date(value),target=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+count,1)),last=new Date(Date.UTC(target.getUTCFullYear(),target.getUTCMonth()+1,0)).getUTCDate();
    target.setUTCDate(Math.min(d.getUTCDate(),last));return target;
  }
  function standardCard(result,course,t){
    const no=Number(String(course).slice(1));
    const ends=new Set([0,7,16,25,28,31,34,37,48,57,69,73]);
    const milestones=(result.milestones||[]).filter(m=>ends.has(Number(m.key.slice(1)))&&Number(m.key.slice(1))>=no).slice(0,12);
    const scope=m=>({C0:t('유아 수 기초','Early number concepts','幼儿数基础'),C7:t('계산의 새싹','Calculation foundations','计算基础'),C16:t('계산의 도약','Growing calculation','计算进阶'),C25:t('계산의 정복','Calculation mastery','计算掌握'),C28:t('경시의 탑','Tower of Challenge','竞赛之塔'),C31:t('중1 연산','Grade 7 arithmetic','初一运算'),C34:t('중2 연산','Grade 8 arithmetic','初二运算'),C37:t('중3 연산·고등 연결','Grade 9 arithmetic and bridge','初三运算及高中衔接'),C48:t('공통수학1 연산','Common Math 1 arithmetic','共同数学1运算'),C57:t('공통수학2 연산','Common Math 2 arithmetic','共同数学2运算'),C69:t('대수 연산','Algebra practice','代数运算'),C73:t('미적분Ⅰ 연산','Calculus I practice','微积分Ⅰ运算')})[m.key];
    return '<section class="pd-lead-rule" id="pdStandardPlan"><h3>'+t('먼저, 현재 진도에서 이어지는 표준 로드맵','First: the standard roadmap from your current progress','先看从当前进度开始的标准路线')+'</h3><p>'+t('현재 출발 과정과 회차부터 계산했어요. 중등은 각 학년의 1학기 연산을 기본 약 2.5개월로 잡아요. 심화를 선택하면 기본을 포함해 총 약 4개월이에요. 고등 공통수학1·공통수학2·대수·미적분Ⅰ은 과목당 약 3개월이에요.','Calculated from the current starting course and session. Each middle-school grade’s first-semester arithmetic targets about 2.5 months. Optional deeper study brings the total to about 4 months. Each high-school subject targets about 3 months.','从当前起始课程和课次计算。初中各年级上学期运算基础约2.5个月，选择进阶后合计约4个月。高中各科约3个月。')+'</p><div class="pd-calendar-table" tabindex="0"><table><thead><tr><th>'+t('연산 범위','Arithmetic scope','运算范围')+'</th><th>'+t('표준 완료 예상','Standard estimated finish','标准预计完成')+'</th></tr></thead><tbody>'+milestones.map(m=>'<tr><th>'+E(scope(m))+'</th><td>'+E(m.date)+'<br><small>'+E(m.schoolLabel)+'</small></td></tr>').join('')+'</tbody></table></div><p class="pd-note">'+t('기하를 포함한 교과 전체의 완료표는 아니에요. 이미 끝낸 앞부분은 다시 넣지 않으며, 실제 이해와 연습에 따라 일정은 달라져요.','This covers arithmetic, not the entire curriculum including geometry. Completed earlier sessions are not restarted; understanding and practice may change the dates.','这是运算计划，并非含几何在内的全部课程。已完成的前段不重新安排，日期随理解和练习情况变化。')+'</p></section>';
  }
  function mount(host,opts){
    const {selection:s,lang}=opts,t=(ko,en,zh)=>lang==='en'?en:lang==='zh'?zh:ko;
    const actual=profile(s,opts.now),P=root.NM_LEARNING_PLAN;if(!P)return;
    if(!actual){
      host.innerHTML='<h2>'+t('월별 계획에 필요한 나이·학년','Age / grade for the monthly plan','月度计划所需年龄/年级')+'</h2><p>'+t('이전 진단 답은 그대로 보관해요. 지금 나이나 학년만 골라 주세요.','Your previous answers are preserved. Just choose the current age or grade.','保留此前答案，只需选择目前年龄或年级。')+'</p><label>'+t('나이·학년','Age / grade','年龄/年级')+'<select id="pdResultLevel"><option value="">—</option>'+levelOptions(t).map(([v,l])=>'<option value="'+v+'"'+(toLevel(s,opts.now)===v?' selected':'')+'>'+E(l)+'</option>').join('')+'</select></label><button type="button" class="pd-secondary" id="pdResultProfile">'+t('월별 계획 보기','Show monthly plan','查看月度计划')+'</button><p role="alert" class="pd-error"></p>';
      host.querySelector('#pdResultProfile').onclick=()=>{const p=fromLevel(host.querySelector('#pdResultLevel').value,opts.now);if(!p||!profile(p,opts.now)){host.querySelector('.pd-error').textContent=t('나이나 학년을 골라 주세요.','Choose an age or grade.','请选择年龄或年级。');return;}Object.assign(s,p);s.gradeInferred=false;opts.onProfile?.(p);opts.save?.();mount(host,opts);};return;
    }
    const defaultCadence=Number(String(opts.course).slice(1))>=29?'w2':'w1',now=day(opts.now),base=Object.assign({courseKey:opts.course,sessionIndex:opts.session,pace:'p2',speed:1,cadence:s.cadence||defaultCadence},opts.settings,{courseKey:opts.course,sessionIndex:opts.session,entryYear:actual.entryYear,birthYear:actual.birthYear,startDate:now.toISOString().slice(0,10)});
    let speed=Number(s.previewSpeed)||base.speed,cad=s.previewCadence||base.cadence,months=Number(s.previewMonths)||12,reference=s.previewReference||'';
    const ref=root.NM_DIAGNOSTIC_REFERENCE,rows=ref?.rows||[];
    const courseNo=Number(opts.course.slice(1)),section=courseNo>=38?'S4':courseNo>=29?'S3':Number(actual.age)<8?'S1':'S2';
    if(!rows.some(r=>r.id===reference))reference=(rows.find(r=>r.section===section)||rows[0])?.id||'';
    const isMiddle=courseNo>=29&&courseNo<=37,isCalculus=courseNo>=70&&courseNo<=73;
    const standard=P.standard?P.standard(root.NM_COURSES,base,{lang,months,now:opts.now||new Date()}):P.project(root.NM_COURSES,{...base,speed:1,cadence:'w1'},{lang,months,now:opts.now||new Date()});
    const speedName=v=>t(({0.7:'1단계 · 천천히',0.85:'2단계 · 여유 있게',1:'3단계 · 표준',1.25:'4단계 · 빠르게',1.5:'5단계 · 더 빠르게'})[v],({0.7:'1 · Slow',0.85:'2 · Steady',1:'3 · Standard',1.25:'4 · Fast',1.5:'5 · Faster'})[v],({0.7:'1 · 慢速',0.85:'2 · 从容',1:'3 · 标准',1.25:'4 · 快速',1.5:'5 · 更快'})[v]);
    const compareOn=!!(root.NM_ACADEMY_COMPARE&&root.NM_ACADEMY_COMPARE.eligible(toLevel(actual,opts.now)));
    const draw=()=>{
      const settings={...base,speed,cadence:cad},result=P.project(root.NM_COURSES,settings,{lang,months,now:opts.now||new Date()});
      const finish=result.milestones||[],current=rows.find(r=>r.id===reference);
      host.innerHTML='<h2>'+t('지금부터의 연산 계획','Arithmetic plan from now','从现在开始的运算计划')+'</h2><p>'+E(actual.profileAt)+' · '+E(levelLabel(toLevel(actual,opts.now),t)||actual.age+t('세',' (Korean age)','岁'))+t(' · 나이·학년과 배운 수학은 따로 기록했어요.',' · age/grade and math progress are recorded separately.',' · 年龄/年级与数学进度分开记录。')+'</p><p class="pd-note">'+t('진단의 출발 후보와 현재 설정으로 만든 계획 예시예요. 보강·휴식·실제 학습 속도에 따라 바뀌며, 진단 점수로 속도를 자동으로 높이지 않아요.','A planning example from this starting candidate and current settings. Practice, breaks and observed pace may change it; scores never increase the pace automatically.','依据起点候选和当前设置生成计划示例。补充练习、休息及实际速度会影响计划，不按分数自动提速。')+'</p>'+
        (courseNo>=38&&courseNo<=73?'<p class="pd-note">'+t('고등 각 과목은 표준 속도로 약 3개월입니다. 공통수학1·공통수학2·대수는 각각 24묶음이며, 미적분Ⅰ은 점검을 포함한 20회차를 12주에 나누어 배정합니다. 선택한 횟수와 속도에 따라 날짜가 바뀝니다.','Each high-school subject targets about 3 months at standard pace. Common Math 1, Common Math 2 and Algebra each have 24 bundles. Calculus I distributes its 20 sessions, including checks, over 12 weeks. Frequency and pace change the dates.','高中各科标准进度约3个月。共同数学1、共同数学2、代数各有24组，微积分Ⅰ将含检查的20课次分配到12周。日期随所选次数和速度变化。')+'</p>':'')+
        standardCard(standard,opts.course,t)+(compareOn?'<section class="pd-compare" id="pdCompare"></section>':'')+'<label>'+t('학습 목표','Learning goal','学习目标')+'<select id="pdGoal" data-calendar="goal">'+(s.goal?'':'<option value="" selected disabled>'+t('학습 목표를 골라 주세요','Choose a learning goal','请选择学习目标')+'</option>')+(root.NM_PLACEMENT_PATHS?.goals||[]).map(g=>'<option value="'+g.id+'"'+(s.goal===g.id?' selected':'')+'>'+E(g.label[lang]||g.label.ko)+'</option>').join('')+'</select></label>' +
        '<details class="pd-optional" id="pdCustomPlan"><summary>'+t('그다음, 내 속도로 바꿔 보기 · 5단계','Then customize your pace · 5 steps','再调整自己的速度 · 5档')+'</summary><div class="pd-profile-fields"><label>'+(isMiddle?t('중등 학습 경로','Middle-school route','初中学习路径'):t('주당 학습 묶음','Study bundles per week','每周学习组'))+'<select data-calendar="cadence">'+['w1','w2'].map(v=>'<option value="'+v+'"'+(cad===v?' selected':'')+'>'+(isMiddle?t(v==='w1'?'주 1묶음 · 천천히':'주 2묶음 · 기본 약 2.5개월',v==='w1'?'1 bundle per week · slower':'2 bundles per week · core about 2.5 months',v==='w1'?'每周1组 · 慢速':'每周2组 · 基础约2.5个月'):isCalculus?t(v==='w1'?'천천히 · 24주':'기본 · 12주',v==='w1'?'Slower · 24 weeks':'Standard · 12 weeks',v==='w1'?'慢速 · 24周':'标准 · 12周'):t(v==='w1'?'주 1묶음':'주 2묶음',v==='w1'?'1 per week':'2 per week',v==='w1'?'每周1组':'每周2组'))+'</option>').join('')+'</select></label><label>'+t('계획 속도','Planned pace','计划速度')+'<select data-calendar="speed">'+[0.7,0.85,1,1.25,1.5].map(v=>'<option value="'+v+'"'+(speed===v?' selected':'')+'>'+E(speedName(v))+' · '+v+t('배','×','倍')+'</option>').join('')+'</select></label></div><p class="pd-note">'+t('참고표와 아이의 학습 모습을 보며 조절하세요. 선택하면 완료 예상일이 먼저 바뀌고, 적용 버튼을 눌러야 학습 설정에 저장돼요.','Use the reference and observed learning to adjust. Dates update first; save with Apply to change study settings.','结合参考表和实际学习情况调整。先预览日期，点击应用后才保存学习设置。')+'</p><div data-calendar="comparison"></div><button type="button" id="pdApplyPace" class="pd-secondary"'+(!opts.onPaceApply||opts.paceManaged?' disabled':'')+'>'+t('이 속도로 학습 설정','Apply this study pace','应用此学习速度')+'</button><p role="status" id="pdPaceStatus">'+(opts.paceManaged?t('원장님이 정한 계획이에요. 변경은 관리자에서 적용해 주세요.','This plan is managed by the director. Apply changes in administration.','此计划由园长管理，请在管理页面应用更改。'):'')+'</p></details>'+
        '<div class="pd-lead-rule"><h3>'+t('교과 선행은 연산을 2개월 먼저','Arithmetic starts 2 months before new school topics','新课程前提前2个月准备运算')+'</h3><p>'+t('새 교과를 시작한다면 지금 연산을 준비하고, ','For a new curriculum topic, prepare arithmetic now and begin school study around ','开始新课程前先准备运算，课程可在 ')+E(addMonths(now,2).toISOString().slice(0,10))+t('부터 교과를 연결하는 계획이에요. 이미 배우는 교과는 그대로 기록하고, 부족한 연산을 보강하며 다음 범위를 준비해요.',' . If already studying the topic, retain that record, fill arithmetic gaps and prepare the next topic.',' 左右衔接。已经在学的课程保留记录，补足运算并准备下一范围。')+'</p></div>'+
        '<h3>'+t('현재 선택한 설정의 월별 계획','Monthly plan with your selected settings','当前所选设置的月度计划')+'</h3><label>'+t('월별 계획 기간','Monthly plan window','月度计划范围')+'<select data-calendar="months">'+[12,24,36].map(v=>'<option value="'+v+'"'+(months===v?' selected':'')+'>'+v+t('개월',' months','个月')+'</option>').join('')+'</select></label><div class="pd-calendar-table" id="pdMonthlyPlan" tabindex="0"><table><thead><tr><th>'+t('연월 · 나이/학년','Month · age/grade','年月 · 年龄/年级')+'</th><th>'+t('연산 과정 · 회차','Arithmetic course · sessions','运算课程 · 课次')+'</th><th>'+t('교과 연결 예정월','School-topic month','课程衔接月份')+'</th></tr></thead><tbody>'+result.rows.map(r=>'<tr><th>'+E(r.month)+'<br><small>'+E(r.schoolLabel)+(lang!=='ko'&&P.academicGrade(actual.entryYear,new Date(r.month+'-15T12:00:00Z'))<1?' · '+age(actual.birthYear,r.month+'-15T12:00:00Z')+t('세',' (Korean age)','岁'):'')+'</small></th><td>'+(r.courseLabels.map((c,i)=>E(c)+'<br><small>'+E(r.sessionLabels[i])+'</small>').join('<hr>')||'—')+'</td><td>'+E(addMonths(new Date(r.month+'-01T00:00Z'),2).toISOString().slice(0,7))+'</td></tr>').join('')+'</tbody></table></div><p class="pd-note">'+t('교과 연결 월은 해당 연산을 시작한 월보다 2개월 뒤의 준비 계획입니다. 교과를 완료했다는 기록이 아니며, 2개월이 지났다는 이유만으로 진도를 올리지 않아요.','School-topic months follow arithmetic-start months by two months. They are preparation dates, not completion records; time alone does not advance study.','课程衔接月比运算准备月晚2个月，不是课程完成记录，也不会仅凭时间自动升级。')+'</p>'+
        '<details class="pd-optional"><summary>'+t('몇 학년 때 어떤 과정을 마칠까요?','Which courses finish in each grade?','各年级预计完成哪些课程？')+'</summary><div class="pd-calendar-table" tabindex="0"><table><thead><tr><th>'+t('완료 예상','Estimated finish','预计完成')+'</th><th>'+t('연산 과정','Arithmetic course','运算课程')+'</th></tr></thead><tbody>'+finish.map(m=>'<tr><th>'+E(m.date)+'<br><small>'+E(m.schoolLabel)+'</small></th><td>'+E(m.key+' · '+m.title)+'</td></tr>').join('')+'</tbody></table></div></details>'+
        '<details class="pd-optional"><summary>'+t('프리미어·필즈·소마·이과 최상위 참고표','Premier · Fields · SOMA · advanced pathway references','Premier · Fields · SOMA · 理科高阶参考表')+'</summary><label>'+t('비교할 원표 경로','Reference path','参考路径')+'<select data-calendar="reference">'+rows.map(r=>'<option value="'+E(r.id)+'"'+(r.id===reference?' selected':'')+'>'+E(r.section+' · '+r.name)+'</option>').join('')+'</select></label><p class="pd-note">'+E(current?.note||'')+'</p><div class="pd-calendar-table" tabindex="0"><table><thead><tr><th>'+t('원표 나이·학년 / 월','Original age/grade and month','原表年龄/年级及月份')+'</th><th>'+t('원표의 연산·교과','Reference arithmetic / curriculum','原表运算/课程')+'</th></tr></thead><tbody>'+(current?.blocks||[]).map(b=>'<tr><th>'+E(b.from)+' – '+E(b.to)+'</th><td>'+E(b.label)+(b.edge?' *':'')+(b.outside?t(' (표 밖 기간 포함)',' (includes dates outside the grid)','（含原表外日期）'):'')+'</td></tr>').join('')+'</tbody></table></div><p class="pd-note">'+t('원장님 제공 사례·원표입니다. *는 원표 표시 범위의 끝이며 과정 완료일로 추정하지 않습니다. 교재 번호와 앱 과정은 다르며, 연산 20문항으로 사고력 레벨·반 배정·합격을 판정하지 않아요.','Director-provided reference cases. * marks a table boundary, not a certified finish. Book numbers differ from app courses; 20 arithmetic questions do not assign reasoning levels, classes or admission.','园长提供的原表案例。*为原表边界，不推定为完成日期。教材编号不等于应用课程，20道运算题不判断思维等级、分班或录取。')+'</p><a target="_blank" rel="noopener" href="'+(current?.source==='current'?'https://lete-on.gfieldacademy.net/roadmap/index.html':'https://lete-on.gfieldacademy.net/roadmap/v31/reference/display/'+E(current?.section||'S2')+'.html')+'">'+t('전체 원표 보기','Open full reference','查看完整原表')+'</a></details>';
      /* 8세 이하: 소마·필즈 반별 연산 진도와 견주는 그래프(원장 2026-11-17, app/academy-compare.js) */
      if(compareOn){const box=host.querySelector('#pdCompare');if(box)root.NM_ACADEMY_COMPARE.mount(box,{lang,birthYear:actual.birthYear,course:opts.course,session:opts.session,settings:{...base,speed},selection:s,save:opts.save,now:opts.now});}
      const first=finish[0],was=standard.milestones?.[0];
      host.querySelector('[data-calendar=comparison]').textContent=first&&was?t('표준: ','Standard: ','标准：')+was.date+' → '+t('선택한 속도: ','Selected pace: ','所选速度：')+first.date+' · '+first.key+' '+t('완료 예상','estimated finish','预计完成'):'';
      host.querySelector('#pdApplyPace').onclick=()=>{
        if(!opts.onPaceApply||opts.paceManaged)return;
        const applied=opts.onPaceApply({speed,cadence:cad});if(applied===false)return;
        base.speed=speed;base.cadence=cad;Object.assign(opts.settings||{},{speed,cadence:cad});
        host.querySelector('[data-calendar=comparison]').textContent=first?t('적용한 계획: ','Applied plan: ','已应用计划：')+first.date+' · '+first.key+' '+t('완료 예상','estimated finish','预计完成'):'';
        host.querySelector('#pdPaceStatus').textContent=t('학습 속도와 횟수를 저장했어요. 과정·회차와 완료 기록은 그대로예요.','Study pace and frequency saved. Course, session and completed records are preserved.','已保存学习速度和次数。课程、课次及完成记录保持不变。');
      };
      host.querySelectorAll('[data-calendar]').forEach(el=>el.onchange=()=>{if(el.dataset.calendar==='goal'){s.goal=el.value;s.goalTarget='';opts.save?.();opts.onGoalChange?.();return;}const opens=[...host.querySelectorAll('details')].map(x=>x.open);if(el.dataset.calendar==='cadence'){cad=el.value;s.previewCadence=cad;}if(el.dataset.calendar==='speed'){speed=Number(el.value);s.previewSpeed=speed;}if(el.dataset.calendar==='months'){months=Number(el.value);s.previewMonths=months;}if(el.dataset.calendar==='reference'){reference=el.value;s.previewReference=reference;}opts.save?.();draw();[...host.querySelectorAll('details')].forEach((x,i)=>x.open=opens[i]);});
    };draw();
  }
  const api={profile,age,addMonths,mount,levels:LEVELS.slice(),levelLabel,levelOptions,fromLevel,toLevel};root.NM_DIAGNOSTIC_ROADMAP=api;if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
