'use strict';
// Synthetic pen traces. Exercise the recognizer without giving it the expected
// answer, including near neighbours that must remain two separate digits.
const assert = require('node:assert/strict');
global.window=globalThis;
require('../app/pen-digits-model');
const D=require('../app/pen-digits');
const hook=[[1,31],[0,2]], top=[[0,2],[12,0],[30,2]], leg=[[30,2],[26,47],[27,88],[25,94]];
const cases={
  one:[hook.concat(top.slice(1),leg.slice(1))],
  two:[hook,top.concat(leg.slice(1))],
  gap:[hook.map(([x,y])=>[x-3,y]),top.concat(leg.slice(1))],
  three:[hook,top,leg]
};
const one=[[-16,11],[-18,63]], zero=[[57,14],[48,26],[51,50],[59,60],[71,59],[81,51],[80,36],[75,21],[68,14],[57,14]];
let n=0;
function test(strokes,want,label){
  const r=D.readNumber(strokes);
  assert.equal(r?.text,want,label);
  assert(r.conf>=.8,label+' needs review');
  n++;
}
for(const [label,paths] of Object.entries(cases)){
  for(const sx of [.88,1,1.24])for(const slant of [-.06,0,.06])for(const size of [.19,.42,1]){
    const convert = strokes=>strokes.map(s=>s.map(([x,y])=>[220+(sx*x+slant*y)*size,180+y*size]));
    const another=paths.map(s=>s.map(([x,y])=>[x+101,y-8]));
    const key=[label,sx,slant,size].join('/');
    test(convert([one,...paths,zero,...another]),'1707',key);
    test(convert([...paths].reverse().map(s=>[...s].reverse())),'7',key+' reversed');
    test(convert([one,...paths]),'17',key+' separate 1');
  }
}
test([[[-4,3],[-4,86]],top.concat(leg.slice(1))],'17','close full-height 1');
test([[[-14,2],[-13,31]],top.concat(leg.slice(1))],'17','short but spaced 1');
const four=[[[9,1],[3,41],[27,43]],[[32,8],[29,73]]];
test(four,'4','open 4');
test([...four,[[42,4],[44,71]]],'41','open 4 next to 1');
test([[[24,2],[13,8],[8,24],[24,29],[31,42],[29,54],[17,64],[6,58]],[[23,2],[55,1]]],
  '5','detached top bar');
test([[[2,5],[32,3],[14,60]],[[1,33],[40,32]]],'7','crossed 7');
const nine=[[32,14],[28,6],[18,5],[8,10],[5,17],[8,23],[18,25],[27,20],[32,14],[34,27],[34,38],[34,46],[30,55],[18,60],[6,62],[0,61]];
const three=[[5,8],[12,3],[19,1],[29,3],[35,12],[30,21],[18,29],[26,30],[36,38],[38,44],[32,55],[20,61],[12,62],[5,60]];
// Both bitmaps resemble 3. Only the first begins with a closed loop.
for(const size of [.35,1])for(const rev of [true,false]){
  const shift=(s,x)=> (rev?s.slice().reverse():s).map(([a,b])=>[(x+a)*size,100+b*size]);
  test([shift(nine,0),shift(three,40)],'93','loop then open 3');
  test([shift(three,0),shift(nine,41)],'39','open 3 then loop');
}
const openLoop=[[32,8],...nine.slice(1)];
assert(D.readNumber([openLoop]).conf<.6,'a nearly closed loop needs review');
n++;
for(const paths of [
  [[[4,3],[24,12],[39,49]],[[42,2],[27,18],[6,49]]],
  [[[2,8],[8,18],[19,25],[22,28],[13,42],[5,47]],[[46,7],[29,22],[26,28],[35,43],[47,48]]],
  [[[4,17],[29,36]],[[28,17],[4,36]]],
]){
  assert.equal(D.classify(D.rasterize(paths)).digit,'×','classify crossed or curved arms without a digit');
  n++;
}
console.log('handwritten digit groups',n,'passed');
