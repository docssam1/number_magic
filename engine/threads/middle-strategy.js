/* Focused middle-school strategy prompts. Each answer is derived from the
 * construction so the worksheet, drill, pen grader and photo key agree. */
(function(){
'use strict';

const signed = n => n < 0 ? '('+n+')' : String(n);
const frac = (n,d) => (typeof n==='number'&&n<0?'-':'')+'\\dfrac{'+(typeof n==='number'?Math.abs(n):n)+'}{'+d+'}';
const square = '\\square';
const prompt = (ko,en,zh) => ({ko,en,zh});
const fill = prompt('빈칸에 알맞은 수를 쓰시오.','Fill in the missing number.','在空格中填入合适的数。');
const plotted = (problem, points, ymax) => ({
  ...problem, graph:{kind:'points',pts:points,xr:[0,10],yr:[0,ymax]},
  scatterPlot:{mode:'read',points,plotted:true,showTable:false,xLabel:'x',yLabel:'y'}
});

NM_TGEN.middleStrategy = function({course, lesson}, rng){
  const roll = (min,max) => NM_RNG.R(rng,min,max);
  const pick = values => NM_RNG.pick(rng,values);
  const sign = () => pick([-1,1]);
  const n = roll(2,12), a = n*sign(), b = roll(2,9), c = roll(2,9);
  const plus = (first, second) => first + (second<0?'-'+(-second):'+'+second);
  const list = xs => xs.join(',\\;');
  const exercise = (tex,answer,worked=tex,instruction=fill) => ({
    tex, answer, prompt:instruction, printPrompt:instruction===fill?null:instruction,
    answerType:'number', widget:'numpad', negative:answer<0, independentGuide:true,
    solution:[{tex:worked === tex ? tex.replace(square,String(answer)) : worked}]
  });
  const show = (tex, answer, instruction, worked) => exercise(tex,answer,worked,instruction);

  switch(course){
    case 29:
      switch(lesson){
        case 3:{
          const power = roll(1,3)*2-1, p=pick([2,3,5]), q=pick([7,11,13]), x=p**power*q*q;
          return exercise(x+'\\times'+square+'='+p+'^{'+(power+1)+'}\\times'+q+'^2',p,
            x+'='+p+'^{'+power+'}\\times'+q+'^2');
        }
        case 4:{
          const power=roll(2,5), p=pick([2,3,5]), q=pick([7,11,13]), r=pick([17,19,23]);
          return exercise('\\gcd('+p+'^{'+power+'}\\times'+q+',\\;'+p+'^{'+(power+1)+'}\\times'+r+')='+p+'^{'+square+'}',power);
        }
        case 5:{
          const p=pick([2,3,5,7,11]), x=p*n, y=p*(n+1);
          return show('\\begin{gathered}'+x+',\\;'+y+'\\\\'+
            '\\text{최대공약수}='+p+',\\quad \\text{최소공배수}='+square+'\\end{gathered}',x*y/p,
            prompt('최대공약수를 이용하여 최소공배수를 구하시오.','Use the GCD to find the LCM.','用最大公因数求最小公倍数。'),
            frac(x+'\\times'+y,p)+'='+x*y/p);
        }
        case 6:
          return exercise(frac(a*b,b)+'='+square,a);
        case 7:{
          const distance=roll(2,70), signText=a<0?'<':'>';
          return exercise('|x|='+distance+',\\quad x'+signText+'0\\quad\\Rightarrow\\quad x='+square,Math.sign(a)*distance);
        }
        case 8:{
          const q=n+c;
          return show(list([-q,-n,-q-b])+'\\quad\\Rightarrow\\quad'+square,-n,
            prompt('세 수 중 가장 큰 수를 쓰시오.','Write the greatest of the three numbers.','写出三个数中最大的数。'));
        }
        case 9:
          return exercise(n+'+'+signed(a*b)+'+'+signed(-n)+'='+square,a*b,
            '('+n+'+'+signed(-n)+')+'+signed(a*b)+'='+a*b);
        case 10:{
          const d=n+b+c;
          return exercise(frac(-n,d)+'+'+frac(b,d)+'='+frac(square,d),b-n);
        }
        case 11:
          return exercise(a+'<'+(a+b)+',\\quad |'+a+'-('+ (a+b)+')|='+square,b,
            (a+b)+'-('+a+')='+b);
        case 12:
          return exercise(signed(a)+'+'+signed(b)+'-'+signed(a)+'-'+signed(c)+'='+square,b-c,
            '('+signed(a)+'-'+signed(a)+')+('+b+'-'+c+')='+ (b-c));
        case 13:
          return exercise('|x|='+n+',\\quad |y|='+b+',\\quad x>0,\\ y<0\\quad\\Rightarrow\\quad x-y='+square,n+b);
      }
      break;
    case 30:
      switch(lesson){
        case 1:{
          const [p,q]=pick([[2,5],[4,5],[4,25],[5,20],[8,125]]);
          const x=p*sign(), y=q*sign();
          return exercise(signed(x)+'\\times'+signed(a)+'\\times'+signed(y)+'='+square+'\\times'+signed(a),x*y,
            '('+signed(x)+'\\times'+signed(y)+')\\times'+signed(a));
        }
        case 3:
          return exercise(signed(a)+'\\times'+(100-b)+'='+signed(a*100)+'+'+square,-a*b,
            signed(a)+'\\times(100-'+b+')='+signed(a*100)+'-'+signed(a*b));
        case 4:{
          const divisor=b*sign(), factor=b*c*sign();
          return exercise(signed(a)+'\\times'+signed(factor)+'\\div'+signed(divisor)+'='+signed(a)+'\\times'+square,factor/divisor,
            frac(factor,divisor<0?-divisor:divisor)+(divisor<0?'\\times(-1)':''));
        }
        case 5:{
          const numerator=c*b*Math.sign(a), denominator=n*b;
          return exercise(frac(numerator,denominator)+'\\times'+frac(square,c)+'=1',a);
        }
        case 6:{
          const m=b*c+n;
          return exercise(frac(a,b)+'\\div'+frac(m,b)+'='+frac(square,m),a,
            frac(a,b)+'\\times'+frac(b,m)+'='+frac(a,m));
        }
        case 7:{
          const m=b*c+n, product=a*sign();
          return exercise(frac(a,m)+'\\times\\left['+frac(product,b)+'\\div'+frac(m,b)+'\\right]='+frac(square,m*m),a*product,
            frac(a,m)+'\\times'+frac(product,m)+'='+frac(a*product,m*m));
        }
      }
      break;
    case 31:
      switch(lesson){
        case 1:{
          const parts=roll(2,45);
          return exercise(n+'x\\div '+parts+'+'+b+'x\\div '+parts+'='+frac(square+' x',parts),n+b);
        }
        case 2:{
          const x=-n;
          return exercise('x='+x+',\\quad '+b+'x^2='+b+'\\times'+square,n*n,'('+x+')^2='+n*n);
        }
        case 3:
          return exercise(signed(a)+'(x+'+b+')+'+c+'x='+square+' x+'+signed(a*b),a+c);
        case 4:{
          const d=a+b*n;
          return exercise((c+b)+'x'+(a<0?String(a):'+'+a)+'='+c+'x'+(d<0?String(d):'+'+d)+
            '\\quad\\Rightarrow\\quad '+b+'x='+square,b*n);
        }
        case 5:{
          const d=n*b+a;
          return exercise(frac('x',n)+'+'+frac(a,n)+'='+frac(d,n)+'\\quad\\Rightarrow\\quad x='+square+'-'+signed(a),d);
        }
        case 6:{
          const x=a,y=b*sign();
          return show('('+x+',\\;'+y+')\\quad\\Rightarrow\\quad'+square,x>0?(y>0?1:4):(y>0?2:3),
            prompt('사분면의 번호를 쓰시오.','Write the quadrant number.','写出象限的编号。'));
        }
        case 7:{
          const x=a,y=b*sign(), acrossX=rng()<0.5;
          return exercise(acrossX?'('+x+',\\;'+y+')\\;\\xrightarrow{x\\text{축 대칭}}\\;('+x+',\\;'+square+')'
            :'('+x+',\\;'+y+')\\;\\xrightarrow{y\\text{축 대칭}}\\;('+square+',\\;'+y+')',acrossX?-y:-x);
        }
        case 8:
          return exercise('y=\\dfrac{k}{x},\\quad ('+a+',\\;'+b+')\\quad\\Rightarrow\\quad k='+square,a*b);
        case 9:{
          const m=roll(16,50), values=[m,m-b,m+b,m-b-c,m+b+c];
          return show(list(values)+'\\quad\\Rightarrow\\quad'+square,m,
            prompt('가장 작은 수와 큰 수를 짝지어 제외하고 중앙값을 구하시오.','Pair off the extremes to find the median.','从两端配对去掉数字，求中位数。'),list([...values].sort((x,y)=>x-y)));
        }
        case 10:{
          const m=roll(13,50), lo=m-b, hi=m+b, values=[hi,m+c+b,lo,m-b-c];
          return show(list(values)+'\\quad\\Rightarrow\\quad'+square,m,
            prompt('가운데 두 수의 평균으로 중앙값을 구하시오.','Average the middle two numbers to find the median.','用中间两个数的平均值求中位数。'),frac(lo+'+'+hi,2)+'='+m);
        }
        case 11:{
          const m=roll(15,45), values=[m-b,m+b,m,m-b-c,m+b+c,m];
          return show(list(values)+'\\quad\\Rightarrow\\quad'+square,m,
            prompt('가장 자주 나온 수를 구하시오.','Find the number that appears most often.','找出出现次数最多的数。'));
        }
      }
      break;
    case 32:
      switch(lesson){
        case 1:{
          const d=pick([4,5,8,10,16,20,25,32,40,50,100]), f=pick([3,7,11,13]);
          return exercise(frac(f,d*f)+'='+frac(1,square),d);
        }
        case 2:{
          const x=roll(1,8), y=roll(11,98), whole=100*x+y;
          return exercise('x=0.'+x+'\\overline{'+y+'},\\quad 1000x-10x='+square,whole-x);
        }
        case 3:{
          const x=roll(1,8), y=x+1, p=roll(20,95);
          return show('0.\\overline{'+x+y+'}\\quad\\quad'+p+'\\quad\\Rightarrow\\quad'+square,p%2?x:y,
            prompt('순환소수의 소수점 아래 주어진 번째 자리의 숫자를 쓰시오.','Write the digit at the indicated decimal place.','写出小数点后指定位置上的数字。'),p+'=2\\times'+Math.floor(p/2)+'+'+(p%2));
        }
        case 4:
          return exercise('(x^'+n+'y^'+b+')^'+c+'=x^{'+square+'}y^{'+b*c+'}',n*c);
        case 5:
          return exercise(frac('('+b+'x^{'+(n+b)+'})\\times'+c+'x^'+n,b*c+'x^{'+n+'}')+'=x^{'+square+'}',n+b);
        case 6:
          return exercise(square+' x^'+n+'\\times '+signed(a)+'x='+signed(a*b)+'x^{'+(n+1)+'}',b);
        case 7:
          return exercise(n+'x-\\bigl['+b+'x-('+c+'x+'+n+')\\bigr]='+square+' x+'+n,n-b+c);
        case 8:
          return exercise(signed(a)+'x(x^2+'+b+'x-'+c+')='+a+'x^3+'+signed(a*b)+'x^2+'+square+' x',-a*c);
        case 9:
          return exercise(frac(n*b+'x^3+'+b*c+'x^2-'+b+'x',b+'x')+'='+n+'x^2+'+square+' x-1',c);
        case 10:{
          const den=pick([2,4,5,10,20,25,50]), factor=100/den;
          return exercise(frac(n,den)+'='+frac(square,100),n*factor,
            frac(n+'\\times'+factor,den+'\\times'+factor)+'='+frac(n*factor,100));
        }
        case 11:
          return show(n+'x('+b+'x+'+c+')='+n*b+'x^2+'+square+' x',n*c,
            prompt('직사각형의 넓이를 나타낸 식입니다. 괄호를 풀어 빈칸을 채우시오.','Expand the expression for the rectangle’s area.','展开矩形面积表达式并填空。'),
            n+'x\\times'+b+'x+'+n+'x\\times'+c+'='+n*b+'x^2+'+n*c+'x');
      }
      break;
    case 33:
      switch(lesson){
        case 1:
          return exercise(n+'x<'+n*b+'\\quad\\Rightarrow\\quad x<'+square,b);
        case 2:{
          const total=(c+1)*n+b;
          return exercise('y=x+'+b+',\\quad '+c+'x+y='+total+
            '\\quad\\Rightarrow\\quad('+c+'+1)x='+square,total-b);
        }
        case 3:{
          const x=b*n+a, y=c*n-a;
          return exercise('\\begin{cases}'+b+'x+y='+x+'\\\\'+c+'x-y='+y+'\\end{cases}'+
            '\\quad\\Rightarrow\\quad ('+b+'+'+c+')x='+square,x+y);
        }
        case 4:
          return exercise(plus(-n+'x',b)+'>'+c+'x\\quad\\Rightarrow\\quad ('+(-n-c)+')x>'+square,-b);
        case 5:{
          const same=rng()<0.5, x=b*n+a, y=(b+1)*n+(same?a:-a);
          return show('\\begin{cases}'+b+'x+y='+x+'\\\\'+(b+1)+'x'+(same?'+':'-')+'y='+y+'\\end{cases}'+
            '\\qquad (1)\\; +\\quad(2)\\; -\\quad\\Rightarrow\\quad'+square,same?2:1,
            prompt('y를 한 번에 없애는 계산의 번호를 쓰시오.','Write the number of the operation that eliminates y.','写出能消去 y 的运算的编号。'));
        }
        case 6:{
          const reversed=rng()<0.5;
          return exercise((reversed?-n:n)+'x\\le '+n*b+'\\quad\\Rightarrow\\quad x'+(reversed?'\\ge ':'\\le ')+square,reversed?-b:b);
        }
      }
      break;
    case 34:
      switch(lesson){
        case 1:{
          const delta=c+1, x0=a, y0=b, y1=y0+delta*n;
          return exercise('('+x0+','+y0+'),\\;('+ (x0+delta)+','+y1+')\\quad\\Rightarrow\\quad m='+frac(square,delta),delta*n);
        }
        case 2:
          return exercise(n+'y='+n*b+'x+'+n*c+'\\quad\\Rightarrow\\quad y='+b+'x+'+square,c);
        case 3:{
          const m=b+1;
          return exercise('y='+plus(m+'x',a)+',\\quad y='+plus(b+'x',a+c)+'\\quad\\Rightarrow\\quad x='+square,c,
            plus(m+'x',a)+'='+plus(b+'x',a+c));
        }
        case 4:{
          const x0=roll(1,9), x1=x0+c, f0=a*x0+b, f1=a*x1+b;
          return exercise('f('+x0+')='+f0+',\\quad f('+x1+')='+f1+'\\quad\\Rightarrow\\quad m='+frac(square,c),f1-f0);
        }
        case 5:
          return exercise('y='+plus(a+'x',b)+',\\quad '+n+'y=kx+'+n*c+'\\quad\\Rightarrow\\quad k='+square,n*a);
        case 6:{
          const rise=a*c, run=c;
          return exercise('\\Delta x='+run+',\\quad \\Delta y='+rise+'\\quad\\Rightarrow\\quad m='+square,a,frac(rise,run)+'='+a);
        }
        case 7:{
          const comp=pick([12,16,20,24]), other=roll(5,19);
          return show('\\begin{array}{c|c|c} & A & B \\\\ \\hline\n'+
            '\\text{경우의 수}&'+comp+'&'+other+'\\end{array}\\quad\\Rightarrow\\quad'+square,comp+other,
            prompt('A와 B가 동시에 일어날 수 없을 때, A 또는 B인 경우를 모두 세시오.','Count outcomes in either of two disjoint cases.','求互斥的 A 或 B 的总情况数。'),comp+'+'+other+'='+(comp+other));
        }
        case 8:{
          const people=roll(4,14), slots=roll(3,Math.min(people,6));
          const remaining=Array.from({length:slots-1},(_,i)=>people-1-i);
          return show(people+'\\text{명 중 }'+slots+'\\text{명}\\quad\\Rightarrow\\quad'+square,
            remaining.reduce((total,k)=>total*k,1),
            prompt('한 사람을 첫 자리에 고정합니다. 남은 자리까지 모두 채우는 경우의 수를 구하시오.','One person is fixed in the first seat. Count ways to fill the rest.','第一位已固定一人，求填满其余位置的方法数。'),
            remaining.join('\\times'));
        }
      }
      break;
    case 35:
      switch(lesson){
        case 1:{
          const magnitude=roll(2,90);
          return exercise('\\sqrt{x^2}='+magnitude+',\\quad x<0\\quad\\Rightarrow\\quad x='+square,-magnitude);
        }
        case 2:{
          const m=n*n+b;
          return exercise('\\sqrt{'+m+'}<'+(n+b)+'\\quad\\Leftrightarrow\\quad '+m+'<'+square,(n+b)**2);
        }
        case 3:{
          const p=pick([2,3,5,7]);
          return exercise(signed(a)+'\\sqrt{'+b*b*p+'}='+square+'\\sqrt{'+p+'}',a*b);
        }
        case 4:{
          const [p,q]=pick([[2,3],[2,5],[2,7],[3,5],[3,7],[5,7]]);
          return exercise('\\sqrt{'+n*n*p+'}\\times\\sqrt{'+b*b*q+'}='+square+'\\sqrt{'+p*q+'}',n*b);
        }
        case 5:{
          const p=pick([2,3,5,7]), k=c*sign();
          return exercise(plus('\\sqrt{'+n*n*p+'}',k)+'\\sqrt{'+p+'}='+square+'\\sqrt{'+p+'}',n+k);
        }
        case 6:{
          const p=pick([2,3,5,7]);
          return exercise(n+'\\sqrt{'+p+'}(\\sqrt{'+p+'}+'+b+')='+n*p+'+'+square+'\\sqrt{'+p+'}',n*b);
        }
        case 7:{
          const k=roll(3,23), m=k*k+roll(1,2*k);
          return exercise(square+'<\\sqrt{'+m+'}<'+(k+1),k);
        }
      }
      break;
    case 36:
      switch(lesson){
        case 1:{
          const base=pick([20,30,50,100]), d=roll(2,18), product=base*base-d*d;
          return exercise((base-d)+'\\times'+(base+d)+'='+base+'^2-'+d+'^2='+square, product,
            '('+base+'-'+d+')('+base+'+'+d+')='+base+'^2-'+d+'^2='+product);
        }
        case 2:{
          const p=pick([2,3,5,7]), q=roll(3,12);
          return exercise(frac(1,q+'+\\sqrt{'+p+'}')+'='+frac(q+'-\\sqrt{'+p+'}',square),q*q-p,
            '('+q+'+\\sqrt{'+p+'})('+q+'-\\sqrt{'+p+'})='+q+'^2-'+p);
        }
        case 3:
          return exercise('(x+'+(n+c)+')^2-(x+'+n+')^2='+c+'(2x+'+square+')',2*n+c);
        case 4:{
          const x=sign()*roll(2,25);
          return exercise('x^2'+(x<0?'-':'+')+Math.abs(2*x)+'x+'+square+'=('+plus('x',x)+')^2',x*x);
        }
        case 5:
          return exercise(n*b+'x^2'+(a<0?'-':'+')+n*Math.abs(a)+'x='+n+'x('+b+'x+'+square+')',a);
        case 6:
          return exercise(plus('x^2',2*a)+'x='+b+'\\quad\\Rightarrow\\quad('+plus('x',a)+')^2='+square,b+a*a,
            b+'+'+signed(a)+'^2='+(b+a*a));
        case 7:{
          const x=roll(2,15), z=roll(x*x-4,x*x+5);
          return exercise('x^2'+(a<0?'-':'+')+Math.abs(2*x)+'x+'+z+'=0\\quad\\Rightarrow\\quad D='+square,4*(x*x-z));
        }
        case 8:{
          const x=a, y=b*sign();
          return exercise('('+plus('x',-x)+')('+plus('x',-y)+')=x^2+'+square+' x+'+signed(x*y),-(x+y));
        }
        case 9:
          return exercise('( '+n+'x+'+b+' )( x-'+c+' )='+n+'x^2+'+square+' x-'+b*c,b-n*c);
        case 10:
          return exercise('('+plus('x',a)+')^2='+b*b+'\\quad\\Rightarrow\\quad x='+(-a-b) +',\\;'+square,b-a,
            plus('x',a)+'=\\pm '+b+'\\quad\\Rightarrow\\quad x='+(-a-b)+',\\;'+(b-a));
        case 11:
          return show((n+b)+'^2-'+n+'^2='+square,(n+b)**2-n*n,
            prompt('두 정사각형의 넓이 차를 구하시오. 식에 두 정사각형의 넓이가 차례로 나와 있습니다.',
              'Find the difference between the areas of the two squares shown.','求式中两个正方形面积的差。'),
            '('+(n+b)+'+'+n+')('+ (n+b)+'-'+n+')='+(2*n+b)+'\\times'+b+'='+((n+b)**2-n*n));
      }
      break;
    case 37:
      switch(lesson){
        case 1:{
          const y=a*b*b;
          return exercise('y=kx^2,\\quad ('+b+','+y+')\\quad\\Rightarrow\\quad '+y+'=k\\times'+square,b*b);
        }
        case 2:
          return exercise('f(x)='+a+'x^2,\\quad f('+b+')='+a*b*b+',\\quad f(-'+b+')='+square,a*b*b);
        case 3:
          return exercise('y='+a+'(x-'+b+')^2+'+c+',\\quad x='+n+
            '\\quad\\Rightarrow\\quad y='+a+'\\times('+square+')^2+'+c,n-b);
        case 4:
          return exercise('y='+n+'x^2+'+2*n*b+'x+'+c+'='+n+'(x+'+square+')^2+'+signed(c-n*b*b),b);
        case 5:
          return show('y='+a+'(x-'+b+')^2+'+c+'\\quad\\Rightarrow\\quad'+square,c,
            a>0?prompt('함수의 최솟값을 쓰시오.','Write the minimum value.','写出最小值。'):
              prompt('함수의 최댓값을 쓰시오.','Write the maximum value.','写出最大值。'),a+'\\times 0^2+'+c+'='+c);
        case 6:
          return exercise('0=(x-'+n+')(x+'+b+'),\\quad x>0\\quad\\Rightarrow\\quad x='+square,n);
        case 7:{
          const y=a*c*(n+c+b);
          return exercise('y=k(x-'+n+')(x+'+b+'),\\quad ('+(n+c)+','+y+')\\quad\\Rightarrow\\quad k='+square,a);
        }
        case 8:
          return exercise(list([a,b,-c,square])+'\\quad\\text{편차의 합}=0',-a-b+c);
        case 9:{
          const m=roll(25,55), values=[m-3*b,m-2*b,m-b,m+b,m+2*b,m+3*b];
          return show(list(values)+'\\quad\\Rightarrow\\quad Q_1='+square,m-2*b,
            prompt('크기순으로 정리한 자료에서 제1사분위수를 구하시오.','Find the lower quartile of the sorted data.','求已排序数据的下四分位数。'));
        }
        case 10:{
          const low=roll(2,18), q1=low+b, q3=q1+c+n, med=q1+c;
          return exercise('\\begin{array}{c|c|c|c|c}\\text{최소}&Q_1&\\text{중앙값}&Q_3&\\text{최대}\\\\'+
            list([low,q1,med,q3,q3+b]).replaceAll(',\\;','&')+'\\end{array}'+
            '\\quad Q_3-Q_1='+square,q3-q1);
        }
        case 11:{
          const points=Array.from({length:6},(_,i)=>[i+1,roll(1,9)]), threshold=roll(3,8);
          return plotted(show('y\\ge '+threshold+'\\quad\\Rightarrow\\quad'+square,
            points.filter(([,y])=>y>=threshold).length,
            prompt('산점도에서 조건을 만족하는 점의 개수를 쓰시오.','Count the plotted points meeting the condition.','数出散点图中满足条件的点。')),points,10);
        }
        case 12:{
          const direction=sign(), start=roll(2,4), rise=roll(1,2);
          const points=Array.from({length:5},(_,i)=>[i+1,start+rise*(direction>0?i:4-i)+roll(0,1)]);
          return plotted(show('(1)\\;\\text{양의 상관}\\quad(2)\\;\\text{음의 상관}\\quad\\Rightarrow\\quad'+square,
            direction>0?1:2,prompt('산점도를 보고 상관관계를 번호로 쓰시오.','Use the scatter plot to choose the correlation.','看散点图，写出相应的相关关系编号。')),points,14);
        }
      }
      break;
  }
  throw new Error('Unknown middle strategy C'+course+' lesson '+lesson);
};
})();
