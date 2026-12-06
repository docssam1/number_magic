// Convert UNIPEN and UJI v2 strokes to the same raster representation as the app.
// Inputs: a directory containing pendigits-orig.tra, pendigits-orig.tes and
// ujipenchars2.txt. All generated data stays in that directory.
const fs = require('node:fs');
const path = require('node:path');
const { rasterize } = require('../../app/pen-digits.js');
const folder = process.argv[2];
if(!folder)throw new Error('Pass the directory containing the unpacked source data.');

const lines = name => fs.readFileSync(path.join(folder,name),'latin1').split(/\r?\n/);
function penDigits(name){
  const samples=[];
  let sample;
  for(const line of lines(name)){
    if(line.startsWith('.SEGMENT')){
      sample={label:Number(line.split('"')[1]),strokes:[]};
      samples.push(sample);
    }else if(sample && line.startsWith('.PEN_DOWN'))sample.strokes.push([]);
    else if(sample && /^\s*\d/.test(line)){
      const [x,y]=line.trim().split(/\s+/).map(Number);
      sample.strokes.at(-1).push([x*.1,(500-y)*.1]);
    }
  }
  return samples;
}
function uji(){
  const samples=[];
  let sample;
  for(const line of lines('ujipenchars2.txt')){
    if(line.startsWith('WORD ')){
      const [,label,id]=line.split(' ');
      sample=/^[0-9xX]$/.test(label)?{label:/[xX]/.test(label)?10:Number(label),id,strokes:[]}:null;
      if(sample)samples.push(sample);
    }else if(sample && line.startsWith('  POINTS ')){
      const [header,body]=line.split('#');
      const scale=(96/25.4)/(sample.id.includes('UPV')?152:100);
      const points=body.trim().split(/\s+/).map(Number);
      if(points.length!==2*Number(header.trim().split(' ')[1]))throw new Error('Incomplete UJI stroke.');
      const stroke=[];
      for(let i=0;i<points.length;i+=2)stroke.push([points[i]*scale, points[i+1]*scale]);
      sample.strokes.push(stroke);
    }
  }
  return samples;
}
function write(name,samples){
  const out=Buffer.alloc(785*samples.length);
  for(const [i,{label,strokes}] of samples.entries()){
    const image=rasterize(strokes);
    if(!image || !Number.isInteger(label) || label<0 || label>10)throw new Error('Invalid stroke sample.');
    out[785*i]=label;
    image.forEach((value,j)=>{out[785*i+1+j]=Math.round(255*value);});
  }
  fs.writeFileSync(path.join(folder,name+'.bin'),out);
}
const ujiSamples=uji();
write('train',penDigits('pendigits-orig.tra').concat(ujiSamples.filter(s=>!s.id.startsWith('tst'))));
write('test',penDigits('pendigits-orig.tes'));
write('uji',ujiSamples.filter(s=>s.id.startsWith('tst')));
