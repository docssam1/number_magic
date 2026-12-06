/* Original practice for a shorter calculation or an intermediate decision. */
(function(){
'use strict';

const L = (ko,en,zh) => ({ko,en,zh});
const box = '\\square';
const multiply = '\\times ';
const divide = '\\div ';
const signed = x => x < 0 ? '('+x+')' : String(x);
const term = x => x < 0 ? ' - '+(-x) : ' + '+x;
const frac = (a,b) => '\\dfrac{'+a+'}{'+b+'}';
const rngTools = rng => ({
  n:(lo,hi)=>NM_RNG.R(rng,lo,hi),
  take:xs=>NM_RNG.pick(rng,xs)
});
function problem(tex,answer,work,rule){
  const prompt = rule || L('빈칸에 알맞은 수를 쓰시오.','Fill in the box.','在空格中填入合适的数。');
  return {
    tex, answer, prompt, printPrompt:rule, widget:'numpad', answerType:'number',
    negative:answer<0, independentGuide:true,
    solution:work ? [{tex:work}] : undefined
  };
}
function facts(rng, mode){
  const {n,take}=rngTools(rng);
  const a=n(2,9);
  const [b,p]=take({
    3:[[2,1],[5,2]],
    4:[[3,2],[4,2]],
    5:[[4,2],[5,2]],
    6:[[6,5],[7,5]],
    7:[[3,2],[6,3]],
    8:[[8,10],[9,10]],
    9:[[6,3],[7,5],[8,4],[9,5]],
    10:[[4,2],[8,4],[7,5],[9,10]]
  }[mode]);
  const q=b-p, side=q<0?' - ':' + ';
  if(n(0,1))return problem(a+multiply+b+'='+a+multiply+p+side+box,a*Math.abs(q),
    a+multiply+'('+p+term(q)+')='+a*p+term(a*q));
  return problem(a+multiply+b+'='+signed(a*p)+side+a+multiply+Math.abs(q)+'='+box,a*b,
    a+multiply+'('+p+term(q)+')='+a*p+term(a*q));
}

NM_TGEN.elementaryLessonStrategy=function({mode},rng){
  if(mode>=3&&mode<=10)return facts(rng,mode);
  const {n,take}=rngTools(rng);
  const a=n(2,9), b=n(2,9), m=n(12,85), d=n(3,12);
  switch(mode){
    case 1:{
      const tens=n(1,9);
      return problem(10*tens+a+'+'+box+'='+10*(tens+1),10-a,
        a+'+'+(10-a)+'=10');
    }
    case 2:{
      const k=n(11,20);
      return problem(a+'+'+box+'='+k,k-a,k+'-'+a+'='+(k-a));
    }
    case 11:{
      const count=a*b;
      return problem(count+divide+a+'='+box,b,a+multiply+b+'='+count);
    }
    case 12:{
      const total=a*b;
      return problem(a+multiply+b+'='+total+'\\quad\\Rightarrow\\quad '+total+divide+b+'='+box,a);
    }
    case 13:{
      const r=n(1,b-1), total=b*a+r;
      return problem(total+'='+b+multiply+a+'+'+box,r,total+'-'+b*a+'='+r);
    }
    case 14:{
      const tens=n(1,7), total=b*(10*tens+a);
      return problem(total+divide+b+'='+10*tens+'+'+box,a,
        (10*b*tens)+divide+b+'+'+(a*b)+divide+b+'='+10*tens+'+'+a);
    }
    case 15:{
      const r=n(1,b-1), total=b*m+r;
      return problem(total+'='+box+multiply+b+'+'+r,m,
        '('+total+'-'+r+')'+divide+b+'='+m);
    }
    case 16:{
      const total=a*m;
      return problem(box+divide+a+'='+m,total,m+multiply+a+'='+total);
    }
    case 17:{
      const whole=n(1,8), count=d*whole+n(1,d-1);
      return problem(frac(count,d)+'='+whole+'+'+frac(box,d),count%d,
        count+'='+d+multiply+whole+'+'+(count%d));
    }
    case 18:{
      const x=n(73,99), y=10*n(1,4)+n(1,9), delta=10-y%10;
      return problem((x/10).toFixed(1)+' - '+(y/10).toFixed(1)+'='+(x/10+delta/10).toFixed(1)+' - '+frac(box,10),y+delta,
        (y/10).toFixed(1)+'+'+frac(delta,10)+'='+frac(y+delta,10));
    }
    case 19:{
      const total=a*m;
      return problem(total+'='+a+multiply+box,m,total+divide+a+'='+m);
    }
    case 20:{
      const k=n(2,13);
      return problem(a+multiply+k+'='+box,a*k,
        a+multiply+(k-1)+'+'+a+'='+a*k,
        L(a+'의 '+k+'번째 배수를 쓰시오.','Write multiple number '+k+' of '+a+'.','写出'+a+'的第'+k+'个倍数。'));
    }
    case 21:{
      const p=n(2,15);
      return problem(a*p+divide+a+'='+box+'='+(a+1)*p+divide+(a+1),p,
        a*p+divide+p+'='+a+',\\;'+(a+1)*p+divide+p+'='+(a+1));
    }
    case 22:{
      const p=n(2,11), k=n(3,9);
      return problem(p*k+multiply+(k+1)+'='+box,p*k*(k+1),p*(k+1)+multiply+k+'='+p*k*(k+1),
        L((p*k)+'와 '+(p*(k+1))+'의 가장 작은 공배수를 구하시오.','Find the least common multiple of '+p*k+' and '+p*(k+1)+'.','求'+p*k+'和'+p*(k+1)+'的最小公倍数。'));
    }
    case 23:{
      const p=take([2,3,5]), q=take([7,11,13]), z=n(1,4), total=p**z*q;
      return problem(total+'='+p+'^{'+z+'}'+multiply+box,q,total+divide+(p**z)+'='+q);
    }
    case 24:{
      const p=take([2,3,5]), q=take([7,11,13]), u=n(1,5), v=n(1,3);
      return problem(p+'^{'+u+'}'+multiply+q+'^{'+v+'}\\quad\\Rightarrow\\quad ('+(u+1)+')'+multiply+'('+(v+1)+')='+box,(u+1)*(v+1),undefined,
        L('두 소인수의 지수에 각각 1을 더해 곱하여 약수의 개수를 구하시오.','Multiply the two counts of allowed exponents to find the number of divisors.','将两个质因数各自可用的指数个数相乘，求因数总数。'));
    }
    case 25:{
      const k=n(2,8);
      return problem(frac(a*k,d*k)+'='+frac(box,d),a,
        frac(a*k+divide+k,d*k+divide+k)+'='+frac(a,d));
    }
    case 26:{
      const k=n(2,8);
      return problem(frac(a,d)+'='+frac(box,d*k),a*k);
    }
    case 27:{
      const k=n(2,8), den=d*k;
      return problem(frac(1,d)+' - '+frac(1,den)+'='+frac(box,den),k-1,frac(k,den)+' - '+frac(1,den)+'='+frac(k-1,den));
    }
    case 28:
      return problem(m+'+'+a+multiply+b+'='+box,m+a*b,m+'+'+(a*b)+'='+(m+a*b));
    case 29:
      return problem(m+'+('+a+'+'+b+')'+multiply+d+'='+box,m+(a+b)*d);
    case 30:
      return problem(d+multiply+'\\left\\{'+a+'+('+b+'+2)\\right\\}='+box,d*(a+b+2));
    case 31:{
      const f=n(14,98), g=n(1,8);
      return problem((f/10).toFixed(1)+multiply+(g/10).toFixed(1)+'='+frac(box,100),f*g);
    }
    case 32:{
      const p=take([2,3,5,10]), x=n(2,5), y=n(2,5);
      return problem(p+'^{'+x+'}'+multiply+p+'^{'+y+'}='+p+'^{'+box+'}',x+y);
    }
    case 33:{
      const k=n(11,65);
      return problem((k+1)+'^2-'+k+'^2='+box,2*k+1,(k+1)+'+'+k+'='+(2*k+1));
    }
    case 34:{
      const k=n(2,6);
      return problem(frac(a,d)+divide+k+'='+frac(a,box),d*k,
        frac(a,d)+multiply+frac(1,k)+'='+frac(a,d*k));
    }
    case 35:{
      const k=n(11,87), q=take([2,4,5,10]);
      return problem(k+divide+q+'='+frac(box,100),k*(100/q));
    }
    case 36:{
      const k=take([2,4,5,10,20,25,50]), p=n(1,k-1);
      return problem(frac(p,k)+'='+frac(box,100),100*p/k);
    }
    case 37:{
      const k=n(2,27), offset=n(1,k-1);
      return problem('\\text{평균}='+box+'\\quad('+[k-offset,k,k+offset,k+a,k-a].join(',')+')',k,
        '('+(k-offset)+'+'+(k+offset)+')+('+ (k-a)+'+'+(k+a)+')+'+k+'='+5*k);
    }
    case 38:{
      const k=n(12,48), delta=n(3,9);
      return problem('\\text{평균}='+k+'\\quad ('+(k-2)+',\\;'+(k+delta)+',\\;'+box+')',k+2-delta,
        3+multiply+k+'-'+(k-2)+'-'+ (k+delta)+'='+(k+2-delta));
    }
    case 39:{
      const k=n(2,10);
      return problem(k*a+' : '+k*(a+1)+'='+a+' : '+box,a+1);
    }
    case 40:{
      const k=n(2,18);
      return problem(a+' : '+(a+1)+'='+k*a+' : '+box,k*(a+1));
    }
    case 41:{
      const k=n(2,18), parts=a+b;
      return problem(k*parts+'\\quad A:B='+a+':'+b+'\\quad A='+box,k*a,
        k*parts+divide+parts+multiply+a+'='+k*a,
        L('주어진 수를 A와 B의 비로 나누어 A에 해당하는 수를 구하시오.','Split the total in the given ratio and find A’s share.','按给定比例分配总量，求A所得的量。'));
    }
    case 42:{
      const j=n(11,89), k=n(11,92);
      return problem(frac(j,100)+'+'+(k/100).toFixed(2)+'='+frac(box,100),j+k);
    }
    case 43:{
      const k=n(11,34), end=2*k;
      return problem('2+4+\\cdots+'+end+'=2(1+2+\\cdots+'+k+')='+box,k*(k+1));
    }
    case 44:{
      const base=take([2,3,4,5,6,7,8,9]), first=n(1,base-1), second=n(0,base-1), last=n(0,base-1);
      return problem('('+first+second+last+')_{('+base+')}='+first+multiply+base+'^2+'+second+multiply+base+'+'+last+'='+box,first*base*base+second*base+last);
    }
    case 45:{
      const k=n(1,8), j=n(1,8);
      return problem((100-k)+multiply+(100+j)+'=(100-'+k+')'+multiply+'(100+'+j+')='+box,(100-k)*(100+j));
    }
    case 46:{
      const digits='0123456789ABCDEF', f=n(1,15), q=n(0,15);
      const first=digits[f], last=digits[q];
      return problem('('+first+last+')_{(16)}='+f+multiply+'16+'+q+'='+box,16*f+q);
    }
  }
  throw Error('Unknown primary strategy '+mode);
};

NM_TGEN.highLessonStrategy=function({mode},rng){
  const {n,take}=rngTools(rng);
  const a=n(2,12), b=n(2,12), c=n(2,12), k=n(2,9);
  switch(mode){
    case 40:
      return problem('i^{'+(4*a+k)+'}=i^{'+box+'}',k%4, '(i^4)^{'+(a+Math.floor(k/4))+'}i^{'+k%4+'}',
        L('0부터 3까지의 정수 중에서 빈칸에 알맞은 지수를 쓰시오.','Write an exponent from 0 to 3.','在0至3之间填入合适的整数指数。'));
    case 43:
      return problem('(x-'+a+')(x^2-'+(a+b)**2+')=0,\\quad x>0,\ x\ne '+a+'\\quad\\Rightarrow\\quad x='+box,a+b,
        'x^2='+ (a+b)**2 +'\\quad\\Rightarrow\\quad x='+ (a+b));
    case 45:
      return problem('(x-'+a+')(x-'+(a+b)+')<0\\quad\\Rightarrow\\quad '+a+'<x<'+box,a+b);
    case 46:
      return problem('\\text{A: }'+a+'\\quad\\text{B: }'+b+'\\quad\\Rightarrow\\quad '+box,a*b, a+multiply+b+'='+a*b,
        L('A의 방법을 하나, B의 방법을 하나 고르는 경우의 수를 구하시오.','Count the ways to choose one method from A and one from B.','从A与B各选一种方法，求总情况数。'));
    case 48:
      return problem('\\begin{pmatrix}'+a+'&'+b+'\\\\'+c+'&'+k+'\\end{pmatrix}'+
        '\\begin{pmatrix}'+k+'&'+c+'\\\\'+b+'&'+a+'\\end{pmatrix}'+
        '\\quad c_{12}='+box,a*c+b*a,a+multiply+c+'+'+b+multiply+a+'='+(a*c+b*a));
    case 49:
      return problem('A('+a+','+b+'),\\quad B('+(a+3*k)+','+(b+4*k)+')\\quad\\Rightarrow\\quad AB='+box,5*k,
        '\\sqrt{('+3*k+')^2+('+4*k+')^2}='+5*k);
    case 53:{
      const overlap=n(1,Math.min(a,b));
      return problem('n(A)='+a+',\\quad n(B)='+b+',\\quad n(A\\cap B)='+overlap+',\\quad n(A\\cup B)='+box,a+b-overlap);
    }
    case 58:{
      const root=take([2,3]), base=n(2,6);
      return problem((base**root)+'^{'+frac(k,root)+'}='+base+'^{'+box+'}',k);
    }
    case 62:
      return problem('\\frac{'+a+'\\pi}{'+b+'}\\,\\mathrm{rad}='+frac(box,b)+'^{\\circ}',180*a);
    case 65:{
      const p=n(2,15), q=n(2,15);
      return problem('a='+p+',\\; b='+q+',\\; C=30^{\\circ}\\quad\\Rightarrow\\quad S='+frac(box,4),p*q,
        frac(1,2)+multiply+p+multiply+q+multiply+frac(1,2)+'='+frac(p*q,4));
    }
    case 66:
      return problem('a_1='+a+',\\quad d='+b+',\\quad n='+c+'\\quad\\Rightarrow\\quad a_n='+box,a+(c-1)*b,
        a+'+('+c+'-1)'+multiply+b+'='+(a+(c-1)*b));
    case 70:
      return problem('\\displaystyle\\lim_{x\\to '+a+'}'+frac('x^2+'+b+'x-'+(a*a+a*b),'x-'+a)+'='+box,2*a+b,
        'x\\ne '+a+'\\quad\\Rightarrow\\quad '+frac('(x-'+a+')(x+'+(a+b)+')','x-'+a)+'=x+'+(a+b));
    case 71:
      return problem('f(x)='+a+'x^2+'+b+'x+'+c+',\\quad f^{\\prime}('+k+')='+box,2*a*k+b,
        'f^{\\prime}(x)='+2*a+'x+'+b);
    case 72:
      return problem('f^{\\prime}(x)='+b+'('+a+'-x),\\quad x='+box,a,
        'x<'+a+'\\Rightarrow f^{\\prime}(x)>0,\\quad x>'+a+'\\Rightarrow f^{\\prime}(x)<0',
        L('함수 f가 극댓값을 갖는 x를 구하시오.','Find the x-coordinate of the local maximum.','求函数取得极大值时的x坐标。'));
  }
  throw Error('Unknown high strategy '+mode);
};
})();
