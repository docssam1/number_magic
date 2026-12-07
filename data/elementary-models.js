/* Korean worksheet examples. The bars show equal parts of one whole.
   Keep mappings explicit so a new level never inherits a different operation. */
(function(root){
'use strict';
const teal='#086c69', rust='#a34622', ink='#203446';
const span=(s,css)=>`<span style="${css}">${s}</span>`;
const a=s=>span(s,'color:'+teal), b=s=>span(s,'color:'+rust);
const row=(...items)=>span(items.join(''),'display:inline-flex;align-items:center;justify-content:center;gap:6px');
const stack=(...items)=>span(items.map(i=>span(i,'display:block')).join(''),
  'display:inline-flex;flex-direction:column;align-items:center;gap:4px');
const note=s=>span(s,'display:inline-block;font-size:16px;font-weight:600;line-height:1.25');
function frame(...items){
  return `<div class="nm-elem-strip" style="display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:8px 24px;padding:5px 0;color:${ink};font-size:21px;font-weight:700;line-height:1.15;font-variant-numeric:tabular-nums;text-align:center;-webkit-print-color-adjust:exact;print-color-adjust:exact">${items.map(i=>span(i,'white-space:nowrap')).join('')}</div>`;
}
function f(n,d,w=''){
  return w+span(span(n,'display:block;padding:0 2px 1px;border-bottom:1.6px solid')+
    span(d,'display:block;padding:1px 2px 0'),
    'display:inline-block;vertical-align:middle;margin:0 2px;line-height:1.05;font-size:19px');
}
// Hatching and a diagonal strike distinguish the second addend and removed parts in grayscale.
function strip(d,n,m=0,width=170,minus=false){
  const stripe='repeating-linear-gradient(135deg,#fff2df 0 5px,#ce825f 5px 7px)';
  const strike='linear-gradient(135deg,#dbede9 46%,#a34622 47% 53%,#dbede9 54%)';
  let cells='';
  for(let i=0;i<d;i++){
    const bg=i<n?'#70beb6':i<n+m?(minus?strike:stripe):'#fff';
    cells+=span('',`background:${bg};${i?'border-left:1px solid '+ink:''}`);
  }
  return span(cells,`display:inline-grid;vertical-align:middle;grid-template-columns:repeat(${d},1fr);box-sizing:border-box;border:1.5px solid ${ink};width:${width}px;height:25px`);
}
function mixed(){
  const picture=stack(row(strip(3,3,0,62),strip(3,3,0,62),strip(3,0,1,62)),
    note('막대 하나는 1, 한 칸은 3분의 1'));
  const mix=f(b(1),3,a(2)), improper=f(7,3);
  return frame(stack(improper+' → '+mix,'7 ÷ 3 = '+a(2)+' ⋯ '+b(1)),
    picture,stack(mix+' → '+improper,a(2)+' × 3 + '+b(1)+' = 7'));
}
function different(minus,mixed){
  const x=mixed?2:'',y=mixed?1:'',op=minus?' − ':' + ';
  return frame(stack(strip(6,minus?1:3,2,162,minus),note(mixed?'자연수는 2 + 1, 한 칸은 6분의 1':'1을 6등분하면 반은 3칸, 3분의 1은 2칸')),
    a(f(1,2,x))+op+b(f(1,3,y))+' = '+a(f(3,6,x))+op+b(f(2,6,y))+' = '+f(minus?1:5,6,mixed?(minus?1:3):''));
}
function groups(count,size,left=0){
  const dot=c=>span('',`display:block;border:6px solid ${c};border-radius:50%`);
  const group=span(dot(teal).repeat(size),`display:grid;grid-template-columns:repeat(${size>5?5:size},12px);gap:3px;padding:4px;border:1.5px solid ${teal};border-radius:10px`);
  return row(group.repeat(count),dot(rust).repeat(left));
}
function sharing(count,size,share){
  return frame(groups(count,size),stack(`${count*size} ÷ ${share?count:size} = ${a(share?size:count)}`,
    note(share?`${count}명에게 똑같이 나누면 한 명이 ${a(size+'개')}씩 받아요`:`${size}개씩 묶으면 ${a(count+'묶음')}이에요`)));
}
function remainder(r){
  return frame(groups(3,4,r),stack(`${12+r} ÷ 4 = ${a(3)} ⋯ ${b(r)}`,
    note(`4개씩 ${a('3묶음')}을 만들면 ${b(r+'개')}가 남아요`)));
}
function factors(){
  const rung=(p,n)=>span(a(p)+' '+span(n,'display:inline-block;width:52px;border-left:2px solid;border-bottom:2px solid'),'display:block');
  const ladder=span(rung(2,28)+rung(2,14)+span(b(7),'display:block;margin-left:auto;width:52px'),'display:inline-block');
  return frame(ladder,stack('28 ÷ 2 = 14','14 ÷ 2 = 7'),
    stack('28 = '+a('2 × 2')+' × '+b(7)+' = '+a('2²')+' × '+b(7),
      note('나눈 소수 '+a('2, 2')+'와 마지막 몫 '+b(7)+'을 곱해요')));
}
function column(x,op,y,z,caption,explain){
  const css='display:block;text-align:right;letter-spacing:1px;';
  const c=span(span(a(x),css)+span(op+' '+b(y),css)+span(z,css+'border-top:2px solid'),
    'display:inline-block;font-family:Menlo,Consolas,monospace');
  return frame(c,stack(note(caption),explain));
}
function divisionBox(x,y,q){
  return span(span(q,'grid-column:2;padding:0 5px 2px')+span(b(y),'padding:4px 5px')+
    span(a(x),'border-top:2px solid;border-left:2px solid;padding:2px 5px'),
    'display:inline-grid;grid-template-columns:auto auto;text-align:right;letter-spacing:2px');
}
function longDivision(x,y){
  const q=Math.floor(x/y), r=x%y;
  const box=divisionBox(x,y,q);
  if(q<10)return frame(box,stack(note(x+' 이하인 '+y+'의 배수 중 가장 큰 수'),
    b(y)+' × '+q+' = '+(x-r)),stack(a(x)+' − '+(x-r)+' = '+r,note(r?'나머지는 '+r:'나누어떨어져요')));
  const digits=String(q).split('');
  const bringDown=String(x).slice(1-digits.length);
  let current=Math.floor(x/10**(digits.length-1));
  const steps=digits.map((digit,i)=>{
    const rest=current%y, next=bringDown[i];
    const eq=a(current)+' ÷ '+b(y)+' = '+digit+(rest?' ⋯ '+rest:'');
    if(!next)return stack(eq,note('몫 '+q+(r?', 나머지 '+r:'')));
    const caption=(rest?'남은 '+rest+' 옆에 ':'')+next+('2459'.includes(next)?'를':'을')+' 내려요';
    current=rest*10+Number(next);
    return stack(eq,note(caption));
  });
  return frame(box,...steps);
}
function scale(x,y,times,u,v,z,vertical){
  const result=vertical?divisionBox(u,v,z):a(u)+' ÷ '+b(v)+' = '+z;
  return frame(stack(a(x)+' ÷ '+b(y),note('두 수에 '+times+'을 곱해도 몫은 같아요')),
    '→',result,...(vertical&&String(u).includes('.')?[note('소수점 바로 위에<br>몫의 소수점을 찍어요')]:[]));
}
function html(id,lv){
  switch(id+':'+lv){
    case 'FR1:1':
      return frame(stack(strip(5,2,1),note('한 칸은 5분의 1이에요')),
        a(f(2,5))+' + '+b(f(1,5))+' = '+f(3,5),f(3,5)+' − '+b(f(1,5))+' = '+a(f(2,5)));
    case 'FR9:1':
      return frame(strip(5,2,1),a(f(2,5))+' + '+b(f(1,5))+' = '+f(3,5),note('2칸에 1칸을 더하면 3칸'));
    case 'FR9:2':
      return frame(strip(5,2,1,170,true),f(3,5)+' − '+b(f(1,5))+' = '+a(f(2,5)),note('3칸에서 1칸을 빼면 2칸'));
    case 'FR2:1': return mixed();
    case 'FR3:1':
      return frame(stack(strip(4,2,1),note('자연수는 2 + 1, 분수 부분은 2칸 + 1칸')),
        f(a(2),4,2)+' + '+f(b(1),4,1)+' = '+f(3,4,3));
    case 'FR3:2':
      return frame(stack(row(strip(4,3,1,95,true),strip(4,0,1,95,true)),note('3에서 1을 빌려 4칸으로 바꿔요')),
        stack(f(1,4,3)+' − '+f(b(2),4,1)+' = 1 + '+f('5 − 2',4)+' = '+f(a(3),4,1),
          note('자연수는 2 − 1, 분수 부분은 5칸 − 2칸')));
    case 'FR4:1': case 'FR10:1': return different(false,false);
    case 'FR4:2': return different(false,true);
    case 'FR10:2': return different(true,false);
    case 'FR5:1':
      return frame(stack(strip(6,4),strip(3,2)),a(f(4,6))+' = '+f('4 ÷ 2','6 ÷ 2')+' = '+a(f(2,3)),note('두 칸씩 묶어 봐요'));
    case 'FR5:2':
      return frame(stack(strip(6,3),strip(6,0,2)),
        stack(a(f(1,2)+' = '+f('1 × 3','2 × 3')+' = '+f(3,6))+'　'+b(f(1,3)+' = '+f('1 × 2','3 × 2')+' = '+f(2,6)),
          note('2와 3의 최소공배수인 6으로 분모를 맞춰요')));
    case 'FR6:1': case 'FR11:1':
      return frame(stack(strip(6,2,2),note('색칠한 4칸의 절반은 '+a('2칸'))),
        f(2,3)+' × '+f(1,2)+' = '+f('2 × 1','3 × 2')+' = '+a(f(2,6))+' = '+a(f(1,3)));
    case 'FR6:2':
      return frame(stack(row(strip(4,3,0,94),strip(4,3,0,94)),note('막대마다 4칸 중 3칸을 색칠해요')),
        '2 × '+f(3,4)+' = '+a(f(6,4))+' = '+f(3,2));
    case 'FR6:3':
      return frame(f(1,2)+' × '+f(2,3)+' × '+f(3,5)+' = '+f('1 × '+a('2 × 3'),a('2 × 3')+' × 5')+' = '+f(1,5),
        note('분자와 분모에서 '+a('2와 3')+'을 약분해요'));
    case 'FR11:2':
      return frame(stack(strip(4,2,1),note('2칸씩 묶으면 한 묶음과 반 묶음')),
        f(3,4)+' ÷ '+b(f(1,2))+' = '+f(3,4)+' × '+b(f(2,1))+' = '+f(6,4)+' = '+a(f(3,2)));
    case 'FR7:1':
      return frame(stack(strip(4,3),note('4분의 1이 '+a('3개')+' 있어요')),
        f(3,4)+' ÷ '+b(f(1,4))+' = '+f(3,4)+' × '+b(f(4,1))+' = '+a(3));
    case 'FR7:2':
      return frame(stack(strip(4,1),note('1을 똑같이 4등분한 한 몫')), '1 ÷ 4 = '+a(f(1,4)));
    case 'FR7:3':
      return frame(stack(strip(5,2,2),note('4칸을 둘로 나누면 한 몫은 2칸')),
        f(4,5)+' ÷ 2 = '+f(4,5)+' × '+f(1,2)+' = '+f(4,10)+' = '+a(f(2,5)));
    case 'FR7:4':
      return frame(stack(strip(6,2,1),note('3칸을 2칸씩 묶으면 한 묶음과 반 묶음')),
        f(1,2)+' ÷ '+f(1,3)+' = '+f(3,6)+' ÷ '+f(2,6)+' = 3 ÷ 2 = '+a(f(3,2)));
    case 'FR7:5':
      return frame(stack(row(strip(4,3,1,100),strip(4,0,2,100)),note('3칸씩 묶으면 2묶음')),
        f(1,2,1)+' ÷ '+f(3,4)+' = '+f(3,2)+' × '+f(4,3)+' = '+f(12,6)+' = 2');
    case 'FR8:1': return frame(stack(strip(5,3),strip(10,6)),
      stack(a(f(3,5)+' = '+f(6,10)+' = '+f(60,100)+' = 0.6'),note('칸마다 반으로 나누면 0.1이 6개예요')));
    case 'DV1:1': return sharing(2,5,true);
    case 'DV2:1': case 'DV13:1': return sharing(4,3,false);
    case 'DV13:2': return sharing(3,6,false);
    case 'DV12:1': return sharing(3,4,true);
    case 'DV12:2': return sharing(6,3,true);
    case 'DV12:3': return sharing(2,10,true);
    case 'DV13:3':
      return frame(stack(groups(3,4),note('3명에게 나누면 한 명이 4개씩')),
        '12 ÷ 3 = 4',stack(groups(4,3),note('3개씩 묶으면 4묶음')));
    case 'DV18:1': case 'DV18:2': case 'DV18:3': return remainder(Number(lv));
    case 'DV3:1': case 'DV18:4': return remainder(2);
    case 'DV19:1': return longDivision(24,4);
    case 'DV19:2': return longDivision(26,4);
    case 'DV19:3': return longDivision(72,4);
    case 'DV18:5': case 'DV19:4': return longDivision(74,4);
    case 'DV4:1': return frame(divisionBox(132,4),stack('120 ÷ 4 = 30','12 ÷ 4 = 3'),
      stack(note('132를 120과 12로 갈라 나눠요'),'132 ÷ 4 = 30 + 3 = 33'));
    case 'DV4:2': return longDivision(134,4);
    case 'DV19:5': return longDivision(414,4);
    case 'DV14:1': case 'DV14:2': {
      const r=Number(lv)-1;
      return frame(groups(3,4,r),stack(`${12+r} − 4 − 4 − 4 = ${b(r)}`,note('4를 '+a('3번')+' 뺐어요. '+(12+r)+' ÷ 4 = '+a(3)+(r?' ⋯ '+b(r):''))));
    }
    case 'DV15:1': return frame(groups(3,4),'4 × 3 = 12',stack('12 ÷ 3 = 4','12 ÷ 4 = 3'));
    case 'DV15:2': return frame(groups(3,4),'□ ÷ 4 = 3','□ = 4 × 3 = '+a(12));
    case 'DV15:3': return frame(groups(3,4),'12 ÷ □ = 3','□ = 12 ÷ 3 = '+a(4));
    case 'DV17:1': return frame(groups(3,4),'4 × □ = 12',stack('12 ÷ 4 = '+a(3),note('□는 묶음 수 '+a(3))));
    case 'DV17:2': return frame(groups(3,4),'□ × 3 = 12',stack('12 ÷ 3 = '+a(4),note('□는 한 묶음의 점 수 '+a(4))));
    case 'DV17:3': return frame(groups(3,6),'6 × □ = 18',stack('18 ÷ 6 = '+a(3),note('□는 묶음 수 '+a(3))));
    case 'DV8:1': case 'DV8:2': case 'DV8:7': return factors();
    case 'DV8:3':
      return frame(stack('12 = '+a('2²')+' × '+b('3¹'),note('각 지수에 1을 더해 곱해요')),
        a('(2 + 1)')+' × '+b('(1 + 1)')+' = 6',note('약수는 6개'));
    case 'DV8:4':
      return frame(stack(a('7은 소수'),note('약수는 1, 7 두 개')),
        stack(b('8은 합성수'),note('약수는 1, 2, 4, 8 네 개')),stack('1은 둘 다 아니에요',note('약수는 1 한 개')));
    case 'DV8:5': return frame(a('3 × 3 × 3 × 3')+' = 3'+b('⁴'),note(a('3')+'을 '+b('4번')+' 곱했어요'));
    case 'DV8:6': return frame(stack(note('12의 약수'),'1, '+a('2, 3')+', 4, 6, 12'),'→',stack(note('그중 소수인 약수'),a('2, 3')));
    case 'DV8:8': return frame(stack('12 = '+a('2²')+' × '+b(3),note('짝이 없는 '+b(3)+'을 찾았어요')),
      stack('12 × '+b(3)+' = 2² × 3² = 6²','12 ÷ '+b(3)+' = 2²'));
    case 'DC1:1': return frame(stack(strip(10,3,4),note('한 칸은 0.1')),
      stack(a('0.3')+' + '+b('0.4')+' = 0.7','0.7 − '+b('0.4')+' = '+a('0.3')));
    case 'DC1:2': return frame(stack(note('0.01이 몇 개일까요?'),'38 + 24 = 62'),
      stack(a('0.38')+' + '+b('0.24')+' = 0.62','0.62 − '+b('0.24')+' = '+a('0.38')));
    case 'DC1:3': return column('2.40','+','1.35','3.75','소수점을 맞춰 쓰고 빈자리에 0을 써요','2.4 = '+a('2.40'));
    case 'DC1:4': return column('2.40','−','1.35','1.05','소수점을 맞춰 쓰고 빈자리에 0을 써요','2.4 = '+a('2.40'));
    case 'DC2:1': case 'DC2:6': return frame(stack('6 × 4 = '+a(24),note('소수 한 자리씩, 합쳐서 두 자리')),'0.6 × 0.4 = '+a(24)+' ÷ 100 = 0.24');
    case 'DC2:2': return frame('24 × 3 = '+a(72),'→','2.4 × 3 = '+a(72)+' ÷ 10 = 7.2');
    case 'DC2:3': return column('2.4','×','3','7.2','24에 3을 곱한 뒤 10으로 나눠요','72 ÷ 10 = 7.2');
    case 'DC2:4': return frame('3 × 24 = '+a(72),'→','3 × 2.4 = '+a(72)+' ÷ 10 = 7.2');
    case 'DC2:5': return column('3','×','2.4','7.2','3에 24를 곱한 뒤 10으로 나눠요','72 ÷ 10 = 7.2');
    case 'DC2:7': return column('1.2','×','0.4','0.48','12에 4를 곱한 뒤 100으로 나눠요','48 ÷ 100 = 0.48');
    case 'DC3:1': return frame(stack(strip(10,4,4),note('0.1이 8개, 반씩 나누면 '+a('4개'))),'0.8 ÷ 2 = '+a('0.4'));
    case 'DC3:2': return frame(stack(strip(4,1),note('1은 0.01이 100개예요')),
      stack('100 ÷ 4 = 25',note('한 몫은 0.01이 25개')),'1 ÷ 4 = '+a('0.25'));
    case 'DC3:3': case 'DC3:4': return scale('2.4','0.6',10,24,6,4,Number(lv)===4);
    case 'DC3:5': case 'DC3:6': return scale('6.72','0.4',10,'67.2',4,'16.8',Number(lv)===6);
    case 'DC3:7': case 'DC3:8': return scale(3,'0.5',10,30,5,6,Number(lv)===8);
    case 'DC6:1': return frame(strip(10,6,4),a('0.6')+' + '+b('0.4')+' = 1');
    default: return '';
  }
}
root.NM_ELEM_MODELS={html};
})(window);

/* Regrouping conserves value. Show each exchange explicitly, from ones upwards. */
(function(w){
  const sums={
    AD3:[[32,5],[27,6],[127,6],null,[27,6],[27,6]],
    AD5:[[32,25],[27,16],[62,51],[68,57],[27,16],[27,16],[27,16]],
    AD6:[[321,45],[327,46],[321,245],[327,246],[368,257],[368,257],[368,257]],
    SB2:[[30,7],[100,26]],
    SB3:[[36,4],[32,7],[32,7],[32,7]],
    SB4:[[56,24],[52,27],[52,27],[52,27]],
    SB6:[[568,235],[562,237],[532,257],[502,237],null,[532,257]]
  };
  const units=['일','십','백'];
  function place(a,b,sub,vertical){
    const answer=sub?a-b:a+b,n=String(Math.max(a,answer)).length;
    const digit=(x,i)=>Math.floor(x/10**i)%10;
    const cols=Array.from({length:n},(_,i)=>digit(a,i)+(sub?0:digit(b,i)));
    const rows=[cols.slice()],why=[],carried=[];
    function borrow(i){
      if(!cols[i+1])borrow(i+1);
      cols[i+1]--;cols[i]+=10;
      why.push(units[i+1]+' 1개를 '+units[i]+' 10개로 바꿔요.');
      rows.push(cols.slice());
    }
    for(let i=0;i<n-1;i++){
      if(sub&&cols[i]<digit(b,i))borrow(i);
      else if(!sub&&cols[i]>=10){
        cols[i]-=10;cols[i+1]++;
        carried[i+1]=true;
        why.push(units[i]+' 10개를 '+units[i+1]+' 1개로 바꿔요.');
        rows.push(cols.slice());
      }
    }
    const cell=(x,i)=>'<b class="nm-pv-'+i+'">'+x+'</b>';
    const num=x=>String(x).split('').map((v,i)=>cell(v,String(x).length-1-i)).join('');
    const table=row=>'<span class="nm-exchange">'+row.map((v,i)=>'<span><small>'+units[i]+'</small>'+cell(v,i)+'</span>').reverse().join('')+'</span>';
    const op=sub?' − ':' + ';
    const calc=cols.map((v,i)=>{
      if(sub)return cell(v+op+digit(b,i)+' = '+(v-digit(b,i)),i);
      const extra=vertical&&carried[i]?1:0;
      return cell(digit(a,i)+op+digit(b,i)+(extra?' + 1':'')+' = '+(rows[0][i]+extra),i);
    });
    const sum=vertical?
      '<div style="text-align:right;line-height:1.18;font-size:21px;letter-spacing:.08em;font-variant-numeric:tabular-nums">'+num(a)+'<br>'+op+num(b)+'<div style="border-top:2px solid">'+num(answer)+'</div></div><div>'+calc.join('<br>')+'</div>':
      '<div><strong>'+num(a)+op+num(b)+' = '+num(answer)+'</strong><div>'+calc.reverse().join('　')+'</div></div>';
    return '<div class="nm-place">'+sum+'<div>'+
      '<div class="nm-row-model">'+rows.map(table).join(' → ')+'</div>'+
      (why.length?why.join(' '):'같은 자리끼리 '+(sub?'빼요.':'더해요.'))+'</div></div>';
  }
  function dots(n,cls=''){
    return '<span class="nm-dot-set '+cls+'">'+('<i></i>'.repeat(n))+'</span>';
  }
  const tables={ML2:[3,4,5,2,6],ML3:[6,9,7,8,9],ML4:[4,4]};
  function groups(id,l){
    const a=tables[id]?.[l-1];
    const blue=x=>'<b class="nm-pv-0">'+x+'</b>',red=x=>'<b class="nm-pv-1">'+x+'</b>';
    let fig,eq,words;
    if(a){
      fig=dots(a).repeat(3);
      eq=id==='ML4'&&l===2?'4 × □ = 12　 □ = '+red(3):blue(a)+' × '+red(3)+' = '+(a*3);
      words=id==='ML4'&&l===2?'12개를 4개씩 묶으면 '+red(3)+'묶음이에요.':blue(a)+'개씩 '+red(3)+'묶음이에요.';
    }else if(id==='AD1'&&l===1){
      fig=dots(4)+' + '+dots(3,'rust');
      eq=blue(4)+' + '+red(3)+' = 7';
      words=blue(4)+'에서 '+red(3)+'개를 더 세어요. 다섯, 여섯, 일곱!';
    }else if(id==='SB1'&&l===1){
      fig=dots(4)+dots(3,'rust crossed');
      eq='7 − '+red(3)+' = '+blue(4);
      words='7개에서 '+red(3)+'개를 지우면 '+blue(4)+'개가 남아요.';
    }else if(id==='AD2'&&l===1){
      fig='<span class="nm-dot-set ten">'+('<i></i>'.repeat(8))+'<i></i><i></i></span> + '+dots(3,'rust');
      eq=blue(8)+' + '+red(5)+' = 10 + '+red(3)+' = 13';
      words=red(5)+'를 '+red(2)+'와 '+red(3)+'으로 가르고, '+blue(8)+'에 '+red(2)+'를 더해요.';
    }else return '';
    return '<div class="nm-place"><div class="nm-row-model">'+fig+'</div><div><strong>'+eq+'</strong>'+words+'</div></div>';
  }
  w.NM_PLACE_INTRO=(id,l)=>{
    const size=tables[id]?.[l-1];
    if(size){
      if(id==='ML4'&&l===2)return '4 × □ = 12에서 □는 묶음 수예요. 점 12개를 4개씩 묶어 세어 볼까요?';
      if(size>5)return '한 묶음에서 윗줄은 5개, 아랫줄은 '+(size-5)+'개예요. 세 묶음의 윗줄 15개와 아랫줄 '+((size-5)*3)+'개를 더해요.';
      return '한 묶음에 점이 '+size+'개 있어요. 세 묶음이니 '+size+' + '+size+' + '+size+(size===3?'을':'를')+' 곱셈식으로 써 볼까요?';
    }
    if(id==='AD2'&&l===1)return '8에 얼마를 더하면 10이 될까요? 5개 중에서 2개를 옮겨 두 줄을 채워요.';
    if(id==='AD1'&&l===1)return '왼쪽에 점이 4개 있어요. 오른쪽 점을 하나씩 짚으며 이어서 세어 봐요.';
    if(id==='SB1'&&l===1)return '점 7개 중에서 3개에 빗금을 그었어요. 남은 점은 몇 개일까요?';
    const pair=sums[id]?.[l-1];
    if(!pair)return '';
    if((id==='SB6'&&l===4)||(id==='SB2'&&l===2))return '십의 자리가 0이에요. 백 1개를 십 10개로 바꾼 뒤, 그중 십 1개를 일 10개로 바꿔요.';
    if(id.startsWith('AD')&&w.NM_THREADS?.[id]?.levels[l-1]?.params.orient==='v')return '일의 자리를 맞춰 쓰고 오른쪽부터 더해요. 10개를 묶어 왼쪽으로 올린 1도 더해요.';
    if(['AD3:1','AD5:1','AD6:1','AD6:3'].includes(id+':'+l))return '같은 자리끼리 더해요. 일의 자리부터 더한 수를 표에 적어 볼까요?';
    if(['SB3:1','SB4:1','SB6:1'].includes(id+':'+l))return '표는 빼기 전의 수를 나타내요. 일의 자리부터 같은 자리끼리 빼요.';
    return id.startsWith('SB') ? '표는 빼기 전의 수를 나타내요. 일의 자리부터 살펴보고, 모자라면 왼쪽 자리에서 1을 받아내려요.'
      : '같은 자리끼리 더해 표에 놓아요. 일의 자리부터 10개가 모이면 바로 왼쪽 자리로 1을 올려요.';
  };
  w.NM_PLACE_MODEL=(id,l)=>{
    const pair=sums[id]?.[l-1];
    const vertical=w.NM_THREADS?.[id]?.levels[l-1]?.params.orient==='v';
    return pair?place(...pair,id.startsWith('SB'),vertical):groups(id,l);
  };
})(window);
