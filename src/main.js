import * as T from 'three';
import { createFlock } from './flock.js';
const $=id=>document.getElementById(id),sky=$('sky'),fx=$('fx'),S=sky.getContext('2d'),C=fx.getContext('2d'),stage=$('app');
const {PI,sin,cos,abs,min,max,round,exp,sqrt}=Math,TAU=PI*2,rand=(a=0,b=1)=>a+Math.random()*(b-a);
const clamp=(v,a=0,b=1)=>max(a,min(b,v)),mix=(a,b,f)=>a+(b-a)*f,soft=n=>clamp(n)**2*(3-2*clamp(n)),out=n=>1-(1-clamp(n))**3;
const mild=matchMedia('(prefers-reduced-motion: reduce)').matches;
const base=new Image();base.src=BG;
let W,H,D,M,portrait,low,t=0,dt=0,mode='intro',began=0,age=0,last=0,started=false,audible=true;
let aim=0,pan=0,head=0,turn=0,turnAt=-99,countMoves=0,direction=0,close=0,surprise=0,focus=0,fromZ=0,toZ=0,zoomAt=-99,year=2026,shot=0,previousYear=2026,hitAt=-99,taps=0,unveil=-20,party=false,showTime=0,flashAt=-9,universeAt=-20,reprimand='',nextFire=0,cueMode='',allowAgain=0;
let walkAt=-99,firstStep=1e6,blockAim=0;
const delayed=[],bursts=[];
function later(wait,fn){delayed.push([t+wait,fn])}
function manage(){for(let i=delayed.length-1;i>=0;i--)if(delayed[i]&&t>=delayed[i][0]){const item=delayed.splice(i,1)[0];item[1]()}}
const family='"PingFang SC","Microsoft Yahei",sans-serif';
function font(g,txt,x,y,px,color,weight=700,maxWidth=1e4,fam=family){
 g.font=weight+' '+px+'px '+fam;g.textAlign='center';g.textBaseline='middle';g.fillStyle=color;g.fillText(txt,x,y,maxWidth)
}
function rect(g,x,y,w,h,r,c,ink,lw=1){
 g.beginPath();if(g.roundRect)g.roundRect(x,y,w,h,r);else g.rect(x,y,w,h);
 if(c){g.fillStyle=c;g.fill()}if(ink){g.lineWidth=lw;g.strokeStyle=ink;g.stroke()}
}
function oval(g,x,y,rx,ry,c,a=0){g.beginPath();g.ellipse(x,y,rx,ry,a,0,TAU);g.fillStyle=c;g.fill()}
function line(g,x,y,x2,y2,col,lw=1){g.beginPath();g.moveTo(x,y);g.lineTo(x2,y2);g.strokeStyle=col;g.lineWidth=lw;g.stroke()}
function gradient(g,x,y,X,Y,stops){const v=g.createLinearGradient(x,y,X,Y);stops.forEach((c,i)=>v.addColorStop(i/(stops.length-1),c));return v}
function glint(g,x,y,r,c){g.beginPath();for(let j=0;j<8;j++){let a=j*PI/4,d=j%2?.25*r:r;g.lineTo(x+d*cos(a),y+d*sin(a))}g.closePath();g.fillStyle=c;g.fill()}
function halo(g,x,y,r,col){let a=g.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,col);a.addColorStop(1,'#33165500');g.fillStyle=a;g.fillRect(x-r,y-r,2*r,2*r)}
function label(text='',kind=''){
 if(cueMode===text+'|'+kind)return;cueMode=text+'|'+kind;
 $('cue').hidden=!text;$('cue').className=kind;$('cue').textContent=text;
}
function tip(text='',icon=0){
 $('hint').hidden=!text;$('hint').querySelector('span').textContent=text;
 $('glyph').setAttribute('d',['M2 12h20m-5-5 5 5-5 5M7 7l-5 5 5 5','M15 15l6 6M3 10a7 7 0 1 1 14 0 7 7 0 0 1-14 0M7 10h6m-3-3v6','M5 9v3c0 6 4 9 8 9s7-3 7-8v-3a2 2 0 0 0-3-1q-2-3-4-1V4a2 2 0 0 0-4 0v9L6 9a2 2 0 0 0-3 2l3 5'][icon])
}
function aside(text=''){$('aside').textContent=text;$('aside').hidden=!text}
let box=null;
function hitbox(x,y,w,h,name){
 box={x,y,w,h};const a=$('action');a.hidden=false;
 if(a.getAttribute('aria-label')!==name)a.setAttribute('aria-label',name);
 a.style.cssText='left:'+x+'px;top:'+y+'px;width:'+w+'px;height:'+h+'px';
}
function deactivate(){box=null;$('action').hidden=true}
function setMode(next){
 stage.dataset.mode=mode=next;age=0;began=t;delayed.length=0;label();tip();aside();deactivate();
 $('start').hidden=$('intro').hidden=mode!=='intro';
 $('reset').hidden=mode==='intro';
 $('endButtons').hidden=true;$('goLeft').hidden=$('goRight').hidden=true
}
// Live number reading uses the browser's installed Chinese speech engine; all punchlines also have captions.
let ac,bus,bed,music,roar,buffer,noise,spoken,synth=window.speechSynthesis,voiceList=[];
function getVoices(){try{voiceList=synth.getVoices().filter(v=>/^zh(-|_|$)/i.test(v.lang)).sort((a,b)=>Number(b.localService)-Number(a.localService))}catch{}}
getVoices();synth?.addEventListener?.('voiceschanged',getVoices);
function hush(){if(spoken&&synth){synth.cancel();spoken=null}}
function sayLine(txt,role='machine',rate=1){
 hush();if(!audible||!synth||!window.SpeechSynthesisUtterance)return;
 getVoices();const u=new SpeechSynthesisUtterance(txt);u.lang='zh-CN';
 const zh=voiceList.filter(v=>/CN|Hans/i.test(v.lang)),pool=zh.length?zh:voiceList;
 const pick=role==='machine'?pool.find(v=>/Tingting|Ting-Ting|婷婷|Xiaoxiao|Huihui|普通话/i.test(v.name)):pool.find(v=>/Eddy|Yunxi|Reed|Kangkang|Grandpa/i.test(v.name));
 if(pick||pool.length)u.voice=pick||pool[0];
 u.pitch=role==='machine'?1.19:role==='crowd'?.93:1.42;u.rate=rate;u.volume=.93;spoken=u;try{synth.speak(u)}catch{}
}
function unlock(){
 if(!audible)return;
 try{
 if(!ac){
  ac=new (window.AudioContext||window.webkitAudioContext)();bus=ac.createGain();bus.gain.value=.67;
  const comp=ac.createDynamicsCompressor();comp.threshold.value=-8;bus.connect(comp).connect(ac.destination);
  bed=ac.createGain();bed.connect(bus);bed.gain.value=0;
  noise=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const data=noise.getChannelData(0);
  for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
  const bin=atob(AMB.split(',')[1]);const a=Uint8Array.from(bin,c=>c.charCodeAt(0));
  ac.decodeAudioData(a.buffer).then(b=>{buffer=b;playBed()}).catch(()=>{});
 }
 if(ac.state==='suspended')ac.resume().catch(()=>{});
 if(buffer)playBed()
 }catch{}
}
function bedVolume(){
 if(!bed)return;
 const level=!(audible&&started)?0:mode==='sit'||mode==='crowd'||mode==='gap'||mode==='lens'?7.8:mode==='count'?4.3:0;
 bed.gain.cancelScheduledValues(ac.currentTime);bed.gain.setTargetAtTime(level,ac.currentTime,level?.26:.021)
}
function playBed(){
 if(!buffer||!ac)return;
 if(!music){
  music=ac.createBufferSource();music.buffer=buffer;music.loop=true;music.loopStart=.36;music.loopEnd=13.7;music.connect(bed);music.start(0,.12)
 }
 bedVolume()
}
function cheer(){
 if(!buffer||!audible)return;
 stopCheer();roar=ac.createBufferSource();roar.buffer=buffer;const gain=ac.createGain();gain.gain.value=.85;
 roar.connect(gain).connect(bus);roar.start(0,14.02,5.91)
}
function stopCheer(){try{roar?.stop()}catch{}roar=null}
function tone(f,end,len=.13,gain=.14,type='sine',delay=0){
 if(!audible||!ac)return;
 const v=ac.createGain(),osc=ac.createOscillator(),a=ac.currentTime+delay;
 osc.type=type;osc.frequency.setValueAtTime(f,a);osc.frequency.exponentialRampToValueAtTime(end,a+len);
 v.gain.setValueAtTime(.0001,a);v.gain.exponentialRampToValueAtTime(gain,a+.007);v.gain.exponentialRampToValueAtTime(.0001,a+len);
 osc.connect(v).connect(bus);osc.start(a);osc.stop(a+len+.015)
}
function hiss(len,freq,gain=.15,end=180){
 if(!audible||!ac)return;
 const src=ac.createBufferSource(),vol=ac.createGain(),filter=ac.createBiquadFilter(),a=ac.currentTime;
 src.buffer=noise;src.loop=true;filter.type='lowpass';filter.frequency.setValueAtTime(freq,a);filter.frequency.exponentialRampToValueAtTime(end,a+len);
 vol.gain.setValueAtTime(gain,a);vol.gain.exponentialRampToValueAtTime(.0001,a+len);
 src.connect(filter).connect(vol).connect(bus);src.start();src.stop(a+len)
}
function clickKey(){tone(977,941,.092,.17,'triangle');hiss(.075,2100,.13)}
function swoop(){tone(240,730,.26,.063);hiss(.52,1250,.2,6700)}
function tick(){tone(560,536,.11,.1,'triangle');tone(690,870,.14,.053,'sine',.05)}
function toggle(){
 audible=!audible;
 $('sound').setAttribute('aria-pressed',String(audible));$('sound').title=audible?'关闭声音':'打开声音';$('sound').setAttribute('aria-label',$('sound').title);
 if(audible){unlock();tick();if(bus)bus.gain.value=.67}
 else{hush();stopCheer();if(bus)bus.gain.value=0}
}
$('sound').onclick=toggle;
document.addEventListener('visibilitychange',()=>{if(document.hidden){hush();if(ac)ac.suspend().catch(()=>{})}else if(ac&&audible)ac.resume().catch(()=>{})});
// Stage lights, marquee and fireworks.
const motes=Array.from({length:190},()=>[rand(),rand(),rand(.41,1.52),rand(0,TAU)]);
const papers=Array.from({length:98},()=>[rand(),rand(),rand(0,TAU),rand(.55,1.18)]);
const pal=[['#fff8b4','#ffc049','#ff9941'],['#ffb188','#ff678e','#ff88cd'],['#8fffff','#83bfff','#e8afff'],['#fffed3','#a8ffcc','#7fffd7']];
function flare(x,y,amp,col=0,shift=0,sound=true){
 const dots=[],r=amp*min(W*.29,H*.289),n=round((portrait?92:140)*amp);
 for(let i=0;i<n;i++){
  const a=i/n*TAU+rand(-.018,.018),m=rand(.8,1.06)*(i%4?1:rand(.24,.81));
  dots.push({x:r*m*cos(a),y:r*m*sin(a),c:pal[col][i%3],life:rand(1.17,2.28),size:rand(.67,1.44)})
 }
 bursts.push({born:t-shift,dots,x,y,r,col});if(bursts.length>10)bursts.shift();
 if(started&&sound){hiss(1.38,380,.33);tone(128,40,.68,.14)}
}
function startConfetti(){showTime=t;party=true}
function fireworks(){
 const festive=mode==='intro'||mode==='result'&&t>=unveil||mode==='happy';
 if(t>nextFire&&festive&&!mild){
  const main=mode!=='intro',side=shot++%2;
  flare(W*(side?rand(.716,.944):rand(.045,.292)),H*rand(.14,.37),rand(.65,1.16),shot%4,0,main&&t-unveil>3);
  nextFire=t+(main&&t-unveil<5?.47:2.35)
 }
 S.save();S.globalCompositeOperation='lighter';S.lineCap='round';
 for(let i=bursts.length-1;i>=0;i--){
  const b=bursts[i],d=t-b.born;if(d>2.31){bursts.splice(i,1);continue}
  if(d<0)continue;
  let progress=1-exp(-2.83*d),tail=1-exp(-max(0,d-.128)*2.83),p0=1-exp(-max(0,d*.625-.072)*2.83);
  if(d<.72){S.globalAlpha=(.72-d)*.82;halo(S,b.x,b.y,b.r*(.25+d),pal[b.col][0])}
  for(let p of b.dots){
   const f=clamp((p.life-d)*1.34);if(!f)continue;
   let x=b.x+p.x*progress,y=b.y+p.y*progress+b.r*d*d*.189;
   const trailY=b.y+p.y*tail+b.r*(max(0,d-.128))**2*.189;
   if(d<1.43){S.globalAlpha=f*.25;line(S,b.x+p.x*p0,b.y+p.y*p0+b.r*d*d*.052,x,y,p.c,p.size*.92)}
   S.globalAlpha=f*.76;line(S,b.x+p.x*tail,trailY,x,y,p.c,p.size*1.27);
   S.globalAlpha=f*.23;line(S,b.x+p.x*tail,trailY,x,y,p.c,p.size*3.15);
   S.globalAlpha=f*(.75+.25*sin(d*46+p.x));oval(S,x,y,p.size,p.size,'#fffde1')
  }
 }
 S.restore()
}
function confetti(){
 if(!party||t-showTime>8||mild)return;
 let time=t-showTime;
 C.save();C.globalAlpha=clamp(8-time);
 for(const [x,y,a,sp] of papers){
  let v=(y-1+time*sp*.26)*H;
  if(v<-10||v>H+10)continue;
  C.save();C.translate(x*W+sin(a+time*2)*29,v);C.rotate(a+time*sp*3);
  C.fillStyle=['#ffdf6b','#ee605f','#55e8e5','#fff3b3','#ff93db'][Math.floor(a*6)%5];C.fillRect(-3,-7,6*cos(a+time*5),12*sp);C.restore()
 }C.restore()
}
// The two lit spots and both sheep use the same projected plaza coordinates.
function view(){
 const steps=mode==='gap'?soft(age/.86):mode==='lens'?1:0;
 const end=mode==='duo';
 const lane=min(W*.259,H*.374);
 const chase=clamp((t-walkAt)/.57),bounce=mild?0:abs(sin(chase*PI*2))*sin(chase*PI);
 const x=W/2+lane*pan;
 const size=min(W*.103,H*.085);
 const fromY=H*(portrait?.778:.775),targetY=H*(portrait?.625:.664);
 const around=countMoves>1?sin(chase*PI)*1.21:0;
 const y=mix(fromY,targetY,clamp((t-firstStep)/.6))-size*(bounce*.33+sin(steps*PI)*.24-around)-steps*H*.084;
 const ahead=min(W*.168,H*.147);
 const blockX=W/2+lane*head;
 const blockY=H*(portrait?.479:.459);
 const gateY=H*(portrait?.625:.664);
 const blend=end?1:close*(1-focus);
 const stageX=W/2+(end?-min(W*.082,H*.063)*head:pan*lane*.93);
 const stageY=H*(portrait?.437:.386);
 return {steps,end,lane,x,y,size,ahead,blockX,blockY,gateY,blend,stageX,stageY}
}
function plazaFloor(){
 const {blend,stageX,stageY,x,y,size,blockX,blockY,ahead,gateY,lane,end,steps}=view();
 if(blend<.003)return;
 S.save();S.globalAlpha=blend;
 const horizon=stageY+min(H*.118,W*.208);
 const grad=gradient(S,0,horizon-14,0,H,['#13163900','#4a3a5a','#202043','#0c1437','#050a23']);
 S.fillStyle=grad;S.fillRect(0,horizon-14,W,H-horizon+15);
 const depth=H-horizon;
 for(let i=-12;i<=12;i++){
  const start=stageX+i*min(W*.072,H*.09);
  const finish=W/2+i*min(W*.279,H*.4)-pan*lane*.16;
  line(S,start,horizon,finish,H,'#bbabed27',1.2);
 }
 for(let i=0;i<=8;i++){
  const py=horizon+depth*(i/8)**2;
  line(S,0,py,W,py,'#bba5ea2c',1);line(S,0,py+1,W,py+1,'#00031e52',1)
 }
 for(let d of [-1,1]){
  const px=W*.5+d*lane;
  const color=d<0?'#ff916433':'#588aff44';
  S.save();S.translate(px,horizon+depth*.25);S.scale(.6,1.7);halo(S,0,0,depth*.31,color);S.restore();
  for(let j=0;j<19;j++){
   const py=horizon+depth*(.15+.022*j),w=lane*(.01+.021*(1+sin(j*9.1)));
   const xx=px+sin(j*54.1)*lane*.2;
   line(S,xx-w,py,xx+w,py,'#ffdbaf29',1.7)
  }
 }
 for(const [px,py,s] of [[blockX,blockY,ahead],[x,y,size]]){
  S.save();S.translate(px,py+s*1.15);S.scale(1,.22);
  halo(S,0,0,s*1.61,'#06051fe8');oval(S,0,0,s*.92,s*.54,'#05082281');S.restore()
 }
 if(!end&&steps<.8){
  S.beginPath();S.ellipse(x,y+size*1.14,size*1.2,size*.225,0,0,TAU);S.strokeStyle='#66e7ff';S.lineWidth=2;
  S.shadowBlur=14;S.shadowColor='#00b9ff';S.stroke()
 }
 S.restore()
}
function laneButtons(){
 const v=view();
 const {lane,gateY,size,x,y,steps,end,blend}=v;
 const inGame=mode==='crowd',walking=t-walkAt<1.05;
 const a=min(W*.099,H*.079);
 const markH=max(64,a*1.7),markW=max(66,a*2.27);
 for(let side of [-1,1]){
  const btn=side<0?$('goLeft'):$('goRight');
  const gx=W*.5+lane*side;
  const usable=inGame&&!walking&&side!==direction;
  btn.hidden=!usable;
  if(!usable)continue;
  btn.style.cssText='left:'+(gx-markW*.5)+'px;top:'+(gateY-markH*.75)+'px;width:'+markW+'px;height:'+markH+'px';
  C.save();C.translate(gx,gateY);
  const bob=mild?0:sin(t*4)*.074;
  C.shadowBlur=18;C.shadowColor='#ffae18';
  C.fillStyle='#ffba3f39';C.strokeStyle='#ffd66d';C.lineWidth=2.3;
  C.beginPath();C.ellipse(0,0,a,a*.35,0,0,TAU);C.fill();C.stroke();
  C.lineJoin='round';C.lineCap='round';
  for(let j=0;j<2;j++){
   let Y=a*(bob-.4-j*.32);
   C.beginPath();C.moveTo(-a*.345,Y);C.lineTo(0,Y-a*.215);C.lineTo(a*.345,Y);
   C.strokeStyle=j?'#fff7ce':'#ffc04e';C.lineWidth=max(4,a*.108);C.stroke()
  }
  C.restore()
 }
 if(blend<.03||steps>.97)return;
 const py=mix(H+size*1.95,y,blend);
 const s=clamp(size*.55,20,35);
 C.save();C.globalAlpha=blend*(1-steps);
 C.translate(x,py-size*.084);
 C.shadowColor='#07216a50';C.shadowBlur=6;
 rect(C,-.8*s,-s*.59,1.6*s,1.18*s,.5*s,'#1165c9','#baf4ff',1.8);
 C.shadowBlur=0;font(C,'你',0,-.025*s,s*.795,'#fff',800);C.restore()
}
function player(){
 const {blend,x,y,size,steps,end}=view();
 const p=people[N-1];
 const py=mix(H+size*1.95,y,blend);
 const lean=(mild?0:.04*sin(t*2))-.17*(aim-pan);
 const turn=PI+.28*(pan-aim)+.05*sin(t);
 Object.assign(p,{x,y:py,radius:size});
 if(!renderer){
  if(blend>.002)simpleSheep(S,x,py,size,N-1,false,false);
  return
 }
 sheepNode.position.set(x-W*.5,H*.5-py,5480);sheepNode.rotation.set(.091,turn,lean,'ZXY');
 sheepNode.scale.setScalar(blend>.001?size:.00001);sheepNode.updateMatrix();
 const stride=mild?0:sin((t-walkAt)*20)*clamp(1-(t-walkAt)/.73);
 flock.draw(N-1,sheepNode,2,false,t,stride,mild,W,H)
}
function stageDims(){
 const vm=view();
 const sw=max(W*1.04+vm.lane*1.86*vm.blend,min(H*1.745,W*(portrait?2.18:1.59)));
 const sh=min(H*1.14,sw*.563);
 const centerY=mix(H*(portrait?.614:.698),vm.stageY,vm.blend);
 const centerX=mix(W*.5,vm.stageX,vm.blend);
 return {sw,sh,centerX,centerY,x:centerX-sw/2,y:centerY-sh*.719}
}
function background(){
 const {sw,sh,x,y,centerX,centerY}=stageDims();
 S.fillStyle='#05092c';S.fillRect(0,0,W,H);
 if(base.naturalWidth){
  if(y>0)S.drawImage(base,0,0,base.naturalWidth,6,x,0,sw,y+1);
  S.drawImage(base,x,y,sw,sh);
  if(y+sh<H){
   const edge=y+sh;
   S.fillStyle=gradient(S,0,edge-1,0,H,['#150f27','#120c23','#040927']);
   S.fillRect(0,edge-1,W,H-edge+2)
  }
 }
 for(const [px,py,a,b] of motes){
  const fx=px*W,fy=(py*H+13*sin(t*.24+b));if(fy>H*.66)continue;
  S.globalAlpha=.53+.43*sin(t*a*2+b);if(b>5.9)glint(S,fx,fy,a*3.3,'#ffe4a4');else oval(S,fx,fy,a*.81,a*.81,b<3?'#fff6cb':'#f5fbff')
 }S.globalAlpha=1;
 for(let j=0;j<4;j++){
  const k=j%2===0?1:-1,X=centerX+k*sw*(j<2?.255:.15),Y=y+sh*.775,L=X+k*sw*(.29*sin(t*.52+j*2.4)+.06);
  const g=gradient(S,X,Y,L,-H*.12,['#c2caff51','#6ba6ff1f','#4c95ff00']);
  S.beginPath();S.moveTo(X,Y);S.lineTo(L-sw*.056,-6);S.lineTo(L+sw*.056,-6);S.closePath();S.fillStyle=g;S.fill()
 }
 fireworks();
 const timeStr=mode==='count'?'23:59:5'+(10-remaining):year>=2027&&mode!=='result'?'00:00:00':mode==='ready'?'23:59:59':'23:59:55';
 const size=min(sh*.127,sw*.059,W*.138)*(1-(mode==='duo'?0:.215)*view().blend);
 S.save();S.shadowBlur=16;S.shadowColor='#ff9038';
 if(mode==='duo'){
  font(S,'剩 余 观 众',centerX,centerY-size*.581,size*.23,'#ffde90',700);
  font(S,'2 只',centerX,centerY+size*.105,size*.806,'#fff6ce',800)
 }else if(!['happy','chaos','clear','lens'].includes(mode)&&!(mode==='result'&&t>unveil)){
  font(S,timeStr,centerX,centerY+size*.058,size*.835,'#fff1b4',750,sw*.273,'"Courier New",monospace');
  font(S,'跨 年 倒 计 时',centerX,centerY-size*.58,size*.21,'#ffe39a',600)
 }
 S.restore();plazaFloor();
}
// Instanced 3D crowd, including a front row with scarves, earmuffs and party hats.
const rowSize=[23,19,15,11,7,5,3],N=1+rowSize.reduce((a,b)=>a+b,0),people=[];
rowSize.forEach((n,r)=>{for(let j=0;j<n;j++)people.push({r,id:j-(n-1)/2,phase:rand(0,TAU),size:rand(.91,1.06)})});
const hero=people.length-2;
people.push({});
let root,world,renderer,camera,flat,flock;
const sheepNode=new T.Object3D();
function paintedGold(){
 const c=document.createElement('canvas');c.width=c.height=256;
 const g=c.getContext('2d'),p=g.createLinearGradient(90,0,158,256);
 ['#ad541a','#fff4b1','#ffffff','#ffdc84','#f9ac40','#b35713','#6c3012','#ffc352','#ffe5a0','#bc5412','#ffbb53'].forEach((v,i,a)=>p.addColorStop(i/(a.length-1),v));
 g.fillStyle=p;g.fillRect(0,0,256,256);
 const gl=g.createRadialGradient(60,70,0,60,70,70);gl.addColorStop(0,'#fff');gl.addColorStop(1,'#fff9e000');g.fillStyle=gl;g.fillRect(0,0,256,256);
 let map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
 return new T.MeshMatcapMaterial({matcap:map})
}
function setup3D(){
 const elem=$('sheep'),gl=elem.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'});
 if(!gl)throw Error('No WebGL 2');
 renderer=new T.WebGLRenderer({canvas:elem,context:gl,antialias:true,alpha:true});
 renderer.setClearColor(0,0);world=new T.Scene();
 camera=new T.OrthographicCamera(-1,1,1,-1,.1,12800);camera.position.z=6800;
 root=new T.Group();world.add(root);
 world.add(new T.HemisphereLight(0xfff4ec,0xdabbee,1.39));
 function direct(col,n,x,y,z){const a=new T.DirectionalLight(col,n);a.position.set(x,y,z);world.add(a);return a}
 direct(0xffdd90,4.5,1,3,-3);direct(0xffa477,2.5,-3,1,-2);direct(0xffeee0,1.28,-3,5,5);direct(0x9197ff,1.4,5,1,1);
 const colors=[0xf34443,0x269eac,0xff813b,0x8760e2,0xf55582,0x38a4df];
 flock=createFlock(root,N,i=>i===N-1||i===hero+1?0x009fff:colors[i===hero||i===hero-1?0:(i*7+Math.floor(i/5))%6],paintedGold())
}
function twoD(){renderer=null;$('sheep').hidden=true;flat=S}
// Small, cached portraits for the phones, the year sign and the Canvas fallback.
const portraits=new Map();
function simpleSheep(g,x,y,r,idx,looks,hat){
 const surprised=looks&&surprise>.47;
 const color=idx===N-1?'#1596ef':idx===hero?'#ef3730':['#f15042','#469beb','#ed9138','#9858dc','#fa7093','#379b91'][idx%6];
 const key=[color,looks,hat,surprised].join('/');
 if(!portraits.has(key)){
  const img=document.createElement('canvas');img.width=img.height=200;
  const p=img.getContext('2d');p.translate(100,100);p.scale(58,58);
  const fleece=gradient(p,0,-1,0,1,['#fffef5','#fff4d4','#e1b093']);
  const cocoa='#502736',milk='#fffae6';
  for(let s of [-1,1])oval(p,.27*s,1,.19,.123,cocoa);
  oval(p,0,.67,.599,.43,fleece);
  oval(p,0,.45,.676,.157,color);
  if(looks)oval(p,0,.585,.118,.116,'#efac23');
  else oval(p,.1,.85,.16,.16,milk);
  if(hat){
   p.beginPath();p.moveTo(-.243,-.924);p.lineTo(.086,-1.556);p.lineTo(.333,-.924);p.fillStyle=color;p.fill();
   oval(p,.087,-1.55,.085,.085,milk)
  }else{
   p.beginPath();p.arc(0,-.12,.976,PI,TAU);p.strokeStyle=color;p.lineWidth=.145;p.stroke()
  }
  oval(p,0,-.239,.907,.786,fleece);
  for(let j=0;j<13;j++){
   let a=j*TAU/13;
   oval(p,cos(a)*.725,sin(a)*.621-.232,.239,.234,fleece)
  }
  for(let s of [-1,1]){
   if(!hat)oval(p,s*.94,.072,.205,.232,color);
   oval(p,1.029*s,-.31,.347,.145,'#f8c88d',s*.363);
   oval(p,1.085*s,-.297,.204,.073,'#ee8b74',s*.363);
   p.lineCap='round';
   for(let j=0;j<2;j++){
    p.beginPath();
    for(let v=0;v<=40;v++){
     let a=PI*(1.04-v*.065),k=.306-.0066*v;
     p.lineTo(s*(.83+k*cos(a)),-.816-k*sin(a))
    }
    p.strokeStyle=j?'#e6a052':'#8d4625';p.lineWidth=j?.125:.213;p.stroke()
   }
  }
  if(looks){
   oval(p,0,-.17,.69,.571,'#ffbd4d');
   for(let s of [-1,1]){
    oval(p,.285*s,-.206,.074,.11,cocoa);oval(p,.285*s-.022,-.249,.026,.027,milk);
    oval(p,.463*s,-.061,.102,.055,'#ff805e');oval(p,.094*s,-.03,.164,.127,milk);
    if(surprised)line(p,.23*s,-.464,.369*s,-.407,cocoa,.043)
   }
   oval(p,0,-.103,.081,.056,cocoa);
   if(surprised)oval(p,0,.051,.087,.096,cocoa);
   else{
    p.beginPath();p.moveTo(-.157,-.012);p.bezierCurveTo(-.133,.083,-.021,.063,0,-.02);p.bezierCurveTo(.021,.063,.133,.083,.157,-.012);
    p.strokeStyle=cocoa;p.lineWidth=.034;p.stroke()
   }
   for(let j=-2;j<=2;j++)oval(p,j*.184,-.797+.039*j*j,.197,.175,milk)
  }else for(let j=0;j<6;j++)oval(p,.359*cos(j*PI/3),-.22+.323*sin(j*PI/3),.23,.23,'#fff6e548');
  portraits.set(key,img)
 }
 g.drawImage(portraits.get(key),x-r*100/58,y-r*100/58,r*200/58,r*200/58)
}
function updatePeople(){
 if(renderer)flock.begin();
 const left=hero-1;
 const viewing=mode==='intro'||mode==='sit'||mode==='duo',inLens=mode==='lens',crazed=mode==='chaos'||mode==='clear';
 const partyFrame=mode==='result'?soft((t-unveil+.21)/.89):['happy','chaos','clear'].includes(mode)?1:0;
 const vm=view();
 const turnNorm=soft((t-turnAt)*3.1)*(1-soft((t-turnAt-1.28)*2.85));
 for(let i=0;i<N-1;i++){
  const p=people[i],{r,id,phase:a}=p,isHero=i===hero,lastRow=r===6,main=lastRow&&id===0;
  let hat=i===left||(!main&&(i%4===1||r===2&&i%2===0))?1:i%3===0||main||i===hero+1?2:0;
  if(lastRow&&viewing)hat=2;
  let zPos=r*562+(isHero?285:0)+11*cos(i*1.69);
  const sway=mild?0:sin(t*(1.23+r*.103)+a),jitter=cos(phaseTime()+a*2);
  let spacing=max(W/(rowSize[r]-1),M*[.044,.073,.114,.151,.235,.323,.46][r]);
  if(lastRow)spacing=M*(portrait?.288:.465);
  const offset=r%2===0?0:.45;
  let scale=spacing*.565*p.size;
  if(lastRow)scale=portrait?min(M*.211,H*.105):min(W*.158,H*.193);
  let x=W/2+spacing*(id+offset)+sway*scale*.08;
  if(lastRow&&!portrait&&abs(id)===1)x=W/2+id*min(W*.344,M*.53)+.025*scale*sway;
  let y=H*[.86,.892,.942,.982,1.027,1.081,1.109][r]+M*(.039*sway+.025*jitter)*.44;
  if(portrait)y=(.787+.034*r)*H+sway*.013*H;
  if(r===4&&id===0)y+=H*.202;
  if(r===5)y+=M*.065;
  if(r===6&&id===0)y=H+scale*1.19;
  if(lastRow&&id!==0)y=H*(portrait?.813:.842)+sway*scale*.039;
  if(lastRow&&id!==0&&portrait&&viewing)y-=H*.009;
  if(!lastRow&&abs(x-W*.5)<M*.267+scale*.86)y=max(y,(portrait?.697:.772)*H+scale*(hat===1?2.1:1.32));
  const closeWeight=vm.blend;
  if(closeWeight>0){
   let nx,ny,sz;
   if(main){
    nx=vm.blockX;
    ny=vm.blockY+sway*vm.ahead*.037;
    sz=vm.ahead;
    if(!mild)ny-=abs(sin((head-blockAim)*TAU))*sz*.082;
   }else{
    // Keep both aisles clear. Crowd rows fan out on each side of the player.
    const side=id===0?(r%2?1:-1):Math.sign(id);
    const rank=abs(id)-(id===0?0:(side===(r%2?1:-1)?0:1));
    const u=r/6;
    const border=vm.lane+min(W*.133,H*.156)+u*min(W*.113,H*.134);
    sz=min(W*(.053+.091*u),H*(.05+.111*u))*p.size;
    nx=W*.5+side*(border+rank*sz*1.79)-pan*sz*.214+sz*.047*sway;
    ny=H*(.457+.485*u)+sz*(.074*jitter+.149*sin(rank*2+r));
    if(r<2){
     sz=min(W*(.045+r*.012),H*(.053+r*.011))*p.size;
     const stride=max(W/(rowSize[r]-1),sz*1.74);
     nx=W*.5+(id+.36*r)*stride-pan*stride*.28;
     ny=H*(portrait?.532+.027*r:.484+.052*r)+sway*sz*.093;
     if((hat===1&&abs(nx-vm.stageX)<W*.27)||r===1&&abs(abs(nx-W/2)-vm.lane)<sz*2)hat=i%2===0?2:0
    }
    if(r===3&&(id===2||id===-2)){
     sz=min(W*.072,H*.079);
     nx=W*.5+side*sz*1.1-pan*sz*.09;ny=H*(portrait?.622:.665)+sway*sz*.06;
     if(closeWeight>.62)zPos=4450;
     hat=id===2?2:0
    }
    if(r===5&&(id===1||id===-2)){
     sz=min(W*.137,H*.142);
     nx=W*.5+side*min(W*.262,H*.308)-pan*sz*.31;
     ny=H*(portrait?.99:1.037)+sway*sz*.04;hat=id===1?0:2
    }
    if(vm.end){ny=H+sz*3;sz=.0001}
   }
   x=mix(x,nx,closeWeight);y=mix(y,ny,closeWeight);scale=mix(scale,sz,closeWeight);
  }
  if(inLens)y+=focus*M*.043;
  const stageLevel=(!viewing&&!['crowd','gap','lens'].includes(mode))?1:0;
  if(stageLevel){
   y+=H*(main?.32:-.023);
   if(!main&&lastRow)y-=H*.034;
   if(partyFrame>0&&!low){
    if(portrait){
     const f=partyFrame;
     let rowScale=min(W*.143,H*.076),rowY=H*(.453+.024*abs(id));
     if(!lastRow){rowScale=M*(.056+.006*r)*p.size;rowY=H*(.435+.019*r)}
     scale=mix(scale,rowScale,f);
     y=mix(y,rowY+sway*scale*.051,f);
     x=mix(x,W/2+(id+(lastRow?0:offset))*(lastRow?W*.331:rowScale*1.95),f)
    }else if(!main){
     const f=partyFrame*surprise;
     const sz=lastRow?min(H*.169,W*.137):min(M*.197,W/(rowSize[r]-1))*.583*p.size;
     scale=mix(scale,sz,f);
     y=mix(y,H*(lastRow?.684:.588+.036*r)+sway*sz*.111,f);
     x=mix(x,W/2+(id+offset)*(lastRow?min(W*.349,H*.408):W/(rowSize[r]-1)),f)
    }
    // The nearest spectators enter from below when the camera pulls back.
    const front=portrait?(r===1?0:r===2?1:r===4?2:-1):(r===1?0:r===2?1:-1);
    const amount=partyFrame*(portrait?1:surprise);
    if(front>=0&&amount>.01){
     const size=H*(portrait?[.097,.117,.145]:[.114,.153])[front];
     x=W*.5+(id+(front%2===0?.51:0))*size*1.75+.058*size*sway;
     y=H*((portrait?[.637,.801,.996]:[.92,1.088])[front]+.63*(1-amount))+sway*.08*size;
     scale=size*p.size;
     hat=i%4===0?2:0;zPos=4110+front*500+11*cos(i*1.69)
    }
   }
   if(mode==='clear'&&i===left){
    const f=soft(age/.53);y=mix(y,H*(portrait?.551:.675),f);x=mix(x,W*(portrait?.114:.26),f);scale=mix(scale,M*(portrait?.17:.246),f)
   }
  }
  const flip=soft((surprise-.18*(1+sin(i)))*1.57);
  const wave=party?abs(sin((t-showTime)*5.28+a))*clamp(1-(t-showTime)/9)*M*.087:0;
  if(!main)y-=wave*(portrait?.37:1);
  let face=flip;
  if(lastRow&&id===-1)face=max(face,1-closeWeight);
  if(lastRow&&id===1&&mode==='sit')face=1-closeWeight;
  if(lastRow&&id===1&&mode==='intro')face=1;
  if(main)face=vm.end?soft((age-.8)*2.4):max(face,turnNorm);
  if(crazed&&i===left&&mode==='clear')face=1;
  const rotY=mix(PI+.1*jitter,(-.37*id+.081*sway)/(abs(id)+.61),face);
  let rotZ=clamp(sway*.06-id*.037,-.32,.32);
  if(main)rotZ=-(blockAim-head)*.164+.04*jitter;if(i===left)rotZ=-.14+.071*sway;
  Object.assign(p,{x,y,radius:scale,face,hat});
  if(closeWeight>.1&&!vm.end&&!main&&r>0&&y+scale>H*.51){
   S.save();S.globalAlpha=closeWeight*.53;
   oval(S,x,y+scale*1.13,scale*.91,scale*.151,'#0609228c');S.restore()
  }
  if(!renderer){simpleSheep(flat,x,y,scale,i,face>.5,hat===1);continue}
  sheepNode.position.set(x-W/2,H/2-y,zPos);
  sheepNode.rotation.set(.078*sin(a+t),rotY,rotZ,'ZXY');sheepNode.scale.setScalar(scale);sheepNode.updateMatrix();
  const stride=isHero&&!mild?sin(23*t)*clamp(abs(head-blockAim)*3):0;
  flock.draw(i,sheepNode,hat,surprise>.47,t,stride,mild,W,H)
 }
 player();
 if(renderer){flock.finish();renderer.render(world,camera)}
}
function phaseTime(){return t*1.21}
function resize(){
 W=stage.clientWidth;H=stage.clientHeight;M=min(W,H);portrait=W/H<.89;low=H<510;
 D=min(2,devicePixelRatio||1,sqrt(2560000/(W*H)));
 for(let cv of [sky,fx]){cv.width=round(W*D);cv.height=round(H*D);cv.getContext('2d').setTransform(D,0,0,D,0,0)}
 if(renderer){
  renderer.setPixelRatio(min(1.65,D));renderer.setSize(W,H,false);
  Object.assign(camera,{left:-W/2,right:W/2,top:H/2,bottom:-H/2});camera.updateProjectionMatrix()
 }
}
const bezels=[['#8191ae','#121320','#697694'],['#fdc7da','#b31b40','#ff8977'],['#d1f5ff','#225478','#62b3d7']];
function paw(x,y,r,hand){
 C.save();C.translate(x,y);C.rotate(hand*.36);
 const g=gradient(C,-r*.66,0,r*.75,0,['#cc7160','#ffd49c','#fff4d6','#ffd3a3']);
 oval(C,0,r*.65,r*.69,r*1.68,g);
 const f=C.createRadialGradient(-r*.19,-r*.47,.12*r,0,0,r*1.11);
 f.addColorStop(0,'#fffbee');f.addColorStop(.53,'#ffe1b5');f.addColorStop(1,'#d48060');
 C.shadowColor='#56233655';C.shadowBlur=r*.37;oval(C,-r*.11*hand,0,.742*r,1.03*r,f);
 C.shadowBlur=0;
 for(let side of [-1,1])oval(C,r*(side*.302-hand*.09),-r*.54,r*.367,r*.537,gradient(C,0,-r,0,0,['#513037','#92503c']),side*.11);
 for(let i=-1;i<=1;i++)oval(C,r*i*.415,r*.17,r*.31,r*.302,'#ffefcb');
 C.restore()
}
function innerView(x,y,w,h,n){
 C.save();C.translate(x,y);
 const bw=max(h*1.43,w),bh=max(w*.55,h);
 C.fillStyle='#0a1437';C.fillRect(-w/2,-h/2,w,h);
 C.drawImage(base,-bw/2,-bh*.71,bw,bh*1.12);
 C.fillStyle=n===1?'#42002b23':'#071e4a1d';C.fillRect(-w/2,-h/2,w,h);
 const txtSize=min(bw*.044,bh*.108,w*.14);font(C,'23:59:55',0,.088*bh,txtSize,'#ffedaa',700,w*.76,'monospace');
 for(let i=0;i<21;i++){
  const r=min(w,h)*(.1+(.07*(i%3))),j=i%7;
  simpleSheep(C,(j-3)*w/6.1+r*sin(i)*.3,h*(.361+.087*Math.floor(i/7))+r*sin(t*1.34+i)*.07,r,i,false,i%4===0);
 }
 C.restore()
}
function hud(x,y,w,h,n,opacity){
 let a=min(w,h);C.save();C.translate(x,y);C.globalAlpha*=opacity;
 C.shadowColor='#0007';C.shadowBlur=3;C.strokeStyle='#fff9';C.lineWidth=max(1,a*.004);
 const margin=a*.055;
 for(let dx of [-1,1])for(let dy of [-1,1]){
  const xx=(w/2-margin)*dx,yy=(h/2-margin)*dy;
  C.beginPath();C.moveTo(xx-a*.071*dx,yy);C.lineTo(xx,yy);C.lineTo(xx,yy-a*.071*dy);C.stroke()
 }
 C.shadowBlur=0;
 const left=-w/2+margin*1.7,top=-h/2+margin*2.21;
 rect(C,left,top-a*.044,a*.33,a*.084,a*.026,'#1513259e');
 oval(C,left+a*.036,top,.014*a,.014*a,sin(t*6)>-.64?'#ff5143':'#902530');
 const str='00:'+String(4+round(t*1.1+4*n)%52).padStart(2,'0');
 font(C,'REC '+str,left+a*.184,top,a*.043,'white',650,a*.257,'monospace');
 const right=w/2-margin*1.8;
 rect(C,right-a*.123,top-.028*a,.112*a,.056*a,.01*a,null,'white',.006*a);
 rect(C,right-a*.112,top-.019*a,.063*a,.038*a,.003*a,'#fff');
 rect(C,right-a*.006,top-.012*a,.008*a,.023*a,.002*a,'white');
 const b=n?0:w*.425,j=n?h*.411:0;
 C.beginPath();C.arc(b,j,a*.071,0,TAU);C.lineWidth=a*.009;C.strokeStyle='white';C.stroke();
 rect(C,b-a*.033,j-a*.033,.066*a,.066*a,.013*a,'#ff3834');
 C.restore()
}
function deviceSize(n,w,h){
 let ratio=[1.474,.534,.531][n];
 let lim=min(h*(n===0?.545:portrait?.629:.69),w*(n===0?.89:.84)/ratio);return [lim*ratio,lim]
}
function lastCamera(sw,sh,f){
 const sharp=soft((f-.23)/.64);
 const z=mix(min(sw*.52/320,sh*.412/425),min(W*.801/320,H*(low?.65:.608)/431,1.48)*.58,sharp);
 C.save();C.translate(0,sh*.017);
 if(sharp<1){
  C.save();C.scale(z,z);C.globalAlpha=1-sharp;
  const g=gradient(C,-160,-205,160,214,['#555372','#34293a','#171930']);
  rect(C,-160,-212,320,425,34,g,'#ffedce',9);
  oval(C,0,-97,38,38,'#888eae');
  oval(C,0,-97,30,30,'#131426');
  oval(C,-7,-104,8,8,'#e4e9ff');
  font(C,'?',0,61,155,'#ffe286',800);
  paw(-169,63,41,-1);paw(169,63,41,1);C.restore()
 }
 if(sharp>0){C.globalAlpha=sharp;drawCalculator(0,0,z,false,false)}
 C.restore()
}
function portal(n,k,x,y,W0,H0,depth=0){
 const [tw,th]=deviceSize(n,W0,H0);
 const f=soft(k),slide=n===0&&depth===0?1-out(age/.64):0;
 const a=min(tw,th),frame=a*(n?.042:.038);
 let w=mix(tw,max(tw*1.14,W0*1.06+frame*4),f),h=mix(th,max(th*1.14,H0*1.08+frame*4),f);
 let hw=w/2,hh=h/2,sw=w-frame*2,sh=h-frame*2;
 const ty=y+slide*(H0+.5*th)+(-.02+.009*sin(t*1.7+n))*th*(1-f);
 const tx=x+cos(t*1.4+n)*a*.014*(1-f);
 const r=a*(n?.139:.079);
 C.save();C.translate(tx,ty);C.rotate((1-f)*((n===1?.074:-.043)+sin(t*1.29+n)*.022));
 C.shadowBlur=depth?4:31;C.shadowColor='#050416bf';C.shadowOffsetY=depth?2:12;
 rect(C,-hw-3,-hh-3,w+6,h+6,r,gradient(C,-hw,-hh,hw,hh,bezels[n]),'#fff3df80',1.7);
 C.shadowBlur=0;C.shadowOffsetY=0;
 rect(C,-hw,-hh,w,h,r,'#0c0c16');
 rect(C,-sw*.5,-sh*.5,sw,sh,r*.8,'#080b20');C.save();C.clip();
 innerView(0,0,sw,sh,n);
 if(n<2&&depth<2)portal(n+1,0,0,0,sw,sh,depth+1);
 else lastCamera(sw,sh,f);
 hud(0,0,sw,sh,n,1-f);
 const gl=gradient(C,-hw,-hh,hw,hh,['#aaaee635','#ffffff00','#ffffff13']);
 C.fillStyle=gl;C.fillRect(-hw,-hh,w,h);
 C.restore();
 if(n!==0)rect(C,-a*.139,-sh/2+.02*a,.278*a,.072*a,.05*a,'#080912');
 else oval(C,0,-hh+frame/2,.006*a,.006*a,'#596185');
 if(f<.985){
  C.save();C.globalAlpha=1-f;
  for(const sign of [-1,1])paw(sign*(hw+a*.025),hh*.54,a*(n?.238:.178),sign);
  C.restore()
 }
 C.restore();
 if(!depth&&!slide&&k<=.001){
  hitbox(tx-hw,ty-hh,w,h,n===0?'放大前排的平板':'放大这部手机');
  const u=t*1.09%1,pr=mix(10,34,u);
  C.save();C.globalAlpha=.86*(1-u);C.lineWidth=2.2;C.strokeStyle='#fff7c6';C.beginPath();C.arc(tx,ty,pr,0,TAU);C.stroke();C.restore();
 }
}
// Large physical desk calculator. Its equals and clear keys are aligned with the interactive regions.
const keys=[['AC','M–','M+','÷'],['7','8','9','×'],['4','5','6','−'],['1','2','3','+'],['0','00','.','=']];
let calcBox=null;
function drawCalculator(x,y,z,active=false,actionable=true){
 const detailed=z>.31,tiny=z<.29;
 const pressed=active&&t-hitAt<.156;
 C.save();C.translate(x,y);C.scale(z,z);
 C.shadowColor='#05061290';C.shadowBlur=16*z;C.shadowOffsetY=10*z;
 rect(C,-161,-213,322,435,23,'#47273a');C.shadowBlur=0;C.shadowOffsetY=0;
 rect(C,-161,-215,322,429,22,gradient(C,0,-215,0,214,['#fffae5','#f4e6c8','#d4bc9c']),'#ffe9bd',2);
 rect(C,-153,-205,306,163,15,gradient(C,0,-205,0,-48,['#413c43','#2c2e34']),'#897462',2);
 font(C,'咩咩牌',-94,-183,20,'#fff5e4',850);
 font(C,'年 份 专 用',-18,-182,10,'#d0c9c2',500);
 rect(C,49,-193,87,22,3,'#251b23','#121218',2);for(let j=0;j<4;j++)rect(C,52+j*20.5,-190,18.5,16,1,'#63433c');
 rect(C,-139,-162,278,105,8,'#151716','#72685e',2);
 rect(C,-133,-156,266,93,5,gradient(C,-133,-156,115,-66,['#94a98e','#c2ccb2','#adbd9f']));
 const original=!active||mode==='ready'||mode==='count';
 let display=original?'2026 + 1':mode==='clear'&&age>2.24?'0':String(year);
 const small=original?'跨年倒计时':display==='0'?'AC':(year-1)+' + 1 =';
 if(detailed){font(C,small,-72,-137,14,'#324139',680,111);font(C,'DEG',102,-137,11,'#3d4c41',600,37,'monospace')}
 C.textAlign='right';C.textBaseline='middle';C.fillStyle='#182c22';C.font='bold '+(original?47:59)+'px "Courier New",monospace';C.fillText(display,122,-94,245);
 for(let i=0;i<5;i++)for(let j=0;j<4;j++){
  const key=keys[i][j],eq=key==='=',clear=key==='AC',pressedNow=pressed&&(mode==='clear'?clear:eq);
  const px=-140+j*72,py=-27+i*46+(pressedNow?4:0);
  let fill=eq?['#ff9840','#ee421b']:clear?['#ff6555','#c33c39']:j===3||i===0?['#676979','#404357']:['#fffefa','#f4eee2'];
  if(eq&&active&&actionable&&mild===false){C.shadowBlur=(19+sin(t*5)*10)*z;C.shadowColor='#ff8927'}
  if(!pressedNow)rect(C,px,py+4,64,37,8,eq?'#99311c':i===0||j===3?'#2d2736':'#99846e');
  rect(C,px,py,64,37,8,tiny?fill[1]:gradient(C,px,py,px,py+37,fill),'#ffffff5a',.8);
  C.shadowBlur=0;
  font(C,key,px+32,py+19,eq?33:i===0?18:22,i===0||j===3?'#fffdf3':'#242438',800)
 }
 if(!tiny){
  paw(-169,63,41,-1);paw(169,61,41,1);
  if(mode==='clear'&&active&&age>1.46){
   const m=out((age-1.46)/.78);C.save();C.translate(-350+220*m,129-131*m);C.rotate(1.05);paw(0,0,36,1);C.restore()
  }
 }
 if(active){
  calcBox={x,y,z};
  if(actionable){
   const tw=max(44,92*z),th=max(44,66*z);
   hitbox(x+108*z-tw/2,y+177*z-th/2,tw,th,'按等号');
   const pulse=sin(5.6*t);
   C.save();C.globalAlpha=.65+.25*pulse;rect(C,71-2*pulse,152-2*pulse,74+4*pulse,48+4*pulse,12,null,'#fff1a8',3.4);
   C.restore()
  }
 }
 C.restore()
}
function calcPosition(){
 const startZ=min(W*.801/320,H*(low?.65:.608)/431,1.48);
 const hold=low?min(.52,H*.48/431):min(H*(portrait?.328:.396)/431,W*.677/320,1.17);
 const startY=H*(portrait?.527:.546);
 const x1=low?W*.735:W*.5;
 const z1=hold;
 const y1=low?H*.656:H*(portrait?.681:.62);
 let f=mode==='result'?soft((t-unveil+.21)/.89):['happy','chaos','clear'].includes(mode)?1:0;
 if(mode==='count'){const a=1-out(age/.59);return [W*.5,mix(startY,H*.5,a),mix(startZ,startZ*.58,a)]}
 return [mix(W*.5,x1,f),mix(startY,y1,f),mix(startZ,z1,f)]
}
function drawObjects(){
 if(mode==='lens'){
  const u=clamp((t-zoomAt)/.68);
  const lvl=u<1?fromZ:toZ;
  if(lvl<=2)portal(lvl,u<1?u:0,W/2,H*.493,W,H)
 }
 if(['count','ready','result','happy','chaos','clear'].includes(mode)){
  const [x,y,z]=calcPosition();
  drawCalculator(x,y,z,true,['ready','happy','chaos'].includes(mode)&&year<2030)
 }
}
function banner(){
 if(!['happy','chaos','clear'].includes(mode)&&!(mode==='result'&&t>unveil))return;
 const F=out((t-unveil)/.78);if(!F)return;
 const side=low?.291:.5,r=min(H*(portrait?.106:.133),W*.225);
 const y=(low?.531:portrait?.282:.319)*H-(1-F)*H*.8;
 const x=side*W;
 const angle=mode==='chaos'?sin(age*18)*.104*exp(-age*2):.021*sin(t*1.6);
 C.save();C.translate(x,y);C.rotate(angle);
 const k=clamp((t-hitAt)/.36);
 const card=previousYear===2026||k>=.48?year:previousYear;
 const width=r*2.37;
 C.shadowBlur=14;C.shadowColor='#07093088';
 rect(C,-width/2,-r*.462,width,r*.924,r*.046,gradient(C,0,-r*.4,0,r*.4,['#df3f33','#a31d23','#cb3027']),'#ffdc87',r*.034);C.shadowBlur=0;
 for(let i=-1;i<=1;i+=2){
  line(C,-width/2+.06*r,i*r*.386,width/2-.06*r,i*r*.386,'#ffdfa7aa',r*.016);
  glint(C,i*r*.992,0,r*.09,'#ffe48e');
 }
 for(let j=0;j<4;j++){
  C.save();C.translate((j-1.5)*r*.438,0);
  if(j>1&&mode==='chaos')C.scale(1,max(.01,abs(cos(k*PI))));
  font(C,String(card)[j],0,.021*r,r*.747,'#fff2a9',900,r*.434,'Arial Black,Arial,sans-serif');C.restore();
 }
 for(let side of [-1,1]){
  line(C,side*r*1.21,-.56*r,side*r*1.21,.69*r,'#ffce63',r*.062);
  simpleSheep(C,side*r*1.528,r*(.148+.068*sin(t*4+side)),r*.353,side===1?1:0,true,true)
 }
 C.restore()
}
function recenter(){
 head=0;aim=0;pan=0;turnAt=-99;surprise=0;close=0;focus=0;countMoves=0;direction=0;party=false;unveil=-20;
 year=previousYear=2026;taps=0;hitAt=-99;allowAgain=0;nextFire=t+1;calcBox=null;bursts.length=0;
 fromZ=toZ=0;zoomAt=-99;turn=0;universeAt=-20;screenTap.clear();hush();stopCheer();
 walkAt=-99;firstStep=1e6;blockAim=0;
}
function restart(){
 leaveEndingPreview();
 recenter();started=false;setMode('intro');bedVolume();
 flare(W*.176,H*.282,.87,0,.34,false);flare(W*.819,H*.285,.99,1,.228,false)
}
function enter(){
 if(mode!=='intro')return;
 started=true;unlock();setMode('sit');tick();bedVolume();
 later(1.32,()=>{
  setMode('crowd');close=1;
  label('烟花没看见，光看见羊毛了。','note');tip('点发光的空位，往前挤',2)
 })
}
function gap(){
 if(mode!=='crowd')return;
 setMode('gap');tone(415,760,.39,.15);
 later(.32,()=>label('终于能看见了！','note'));
 later(1.46,()=>{
  setMode('lens');swoop();
  later(.59,()=>{label('哪只羊把平板带来了？');tip('放大前排的屏幕看看',1)});
  later(4.7,()=>label('借它的屏幕看一眼。','note'))
 })
}
function moveAside(sign,hit=false){
 if(mode!=='crowd'||t<allowAgain)return;
 if(hit){
  if(t-turnAt<1.35)return;
  turnAt=t;hush();tone(1318,1318,.36,.082);tone(1760,1760,.45,.069,'sine',.08);
  const s=countMoves?'你怎么老跟着我？':'咩？我挡着你啦？';
  label(s,'speech');sayLine(s,'sheep',1.09);
  later(1.68,()=>{if(t-turnAt>1.64)label(countMoves?'另一边空出来了！':'从旁边的空位挤过去。','note')});
  return
 }
 if(!sign||direction===sign)return;
 delayed.length=0;hush();direction=sign;aim=sign;walkAt=t;countMoves++;
 hiss(.32,1380,.085);tone(228,246+126*countMoves,.15,.1);
 tip();label();
 if(countMoves===1){
  firstStep=t;allowAgain=t+1.05;
  later(.5,()=>{blockAim=sign;tone(188,138,.24,.113)});
  later(1.05,()=>{
   label('不是，它怎么也挪过来了？','note');
   tip(sign===1?'左边空了，快挤！':'右边空了，快挤！',2)
  })
 }else{
  allowAgain=t+2;
  later(.6,gap)
 }
}
$('goLeft').onclick=()=>moveAside(-1);
$('goRight').onclick=()=>moveAside(1);
function zoom(){
 if(mode!=='lens'||age<.535||t-zoomAt<.725||toZ>=3)return;
 zoomAt=t;fromZ=toZ;toZ++;swoop();deactivate();label();tip();
 delayed.length=0;
 later(.68,()=>{
  if(toZ===3){beginCount();return}
  label(toZ===1?'这只羊也在看前面的手机。':'这回总该是第一排了吧？','note');
  tip(toZ===1?'再靠近点':'看看它举的是什么',1)
 })
}
let remaining=5;
function countBeat(){
 label(String(remaining),'big');tone(515+40*(5-remaining),512,.22,.14);sayLine('零一二三四五'[remaining],'crowd',1.14)
}
function beginCount(){
 setMode('count');close=0;focus=1;pan=head=aim=0;remaining=5;bedVolume();
 label('等一下……这是台计算器？','note');clickKey();
 later(1.46,()=>{remaining=5;countBeat()});
 for(let i=1;i<5;i++)later(1.46+.86*i,()=>{remaining=5-i;countBeat()});
 later(5.77,()=>{
  setMode('ready');bedVolume();hush();label('就差你按一下了。','note');tip('按下等号，跨年',2)
 })
}
function chime(){
 [523.25,659.25,783.99,1046.5,1318.51].forEach((freq,j)=>tone(freq,freq,1.6,.114,'sine',j*.115));
}
function celebrate(){
 label('元旦快乐！','title');startConfetti();cheer();chime();
 for(let i=0;i<4;i++)flare(W*[.17,.817,.374,.655][i],H*[.226,.229,.317,.159][i],rand(.83,1.32),i,i%2*.11,false);
 nextFire=t+.64
}
function happy(){
 setMode('happy');year=2027;label('元旦快乐！','title');
 later(4,()=>{if(taps===1){tip('要不……再按一次？',2)}})
}
function readYear(n){return '等于，二千零'+(n>=2030?'三十':'二十')+('一二三四五六七八九'[n%10-1]||'')+'。'}
function pressEq(){
 if(!['ready','happy','chaos'].includes(mode)||t<allowAgain||year>=2030)return;
 hush();clickKey();hitAt=t;previousYear=year;year++;taps++;
 if(taps===1){
  setMode('result');unveil=t+2.06;bedVolume();label('等于，二千零二十七。','note');
  sayLine(readYear(2027),'machine',.98);
  later(2.06,celebrate);later(3.01,happy)
 }else{
  setMode('chaos');party=false;stopCheer();bursts.length=0;allowAgain=t+.48;
  if(year===2028){tone(520,50,.45,.17,'sawtooth');hiss(.27,1220,.12)}
  sayLine(readYear(year),'machine',1.25);label(readYear(year),'note');
  const line=year===2028?'不是，谁又按了一下？':year===2029?'快！把横幅上的八改成九！':'别按了！我刚烫的羊毛卷，\n还没发朋友圈呢！';
  later(1.5,()=>{label(line,'speech');sayLine(line,'crowd',1.18)});
  if(year===2030)later(4.55,clearYear);
  else later(3.33,()=>{tip(year===2028?'偷偷再按一下':'最后一下，真的',2)})
 }
}
function clearYear(){
 if(mode!=='chaos')return;
 setMode('clear');deactivate();hush();const text='我来我来，按归零就好了。';label(text,'speech');sayLine(text,'sheep',1.1);
 later(2.24,()=>{hitAt=t;clickKey();label('归零，归零。','note');sayLine('归零，归零。','machine',1.03);tone(100,36,1.23,.22)});
 later(3.43,duoScene)
}
function duoScene(){
 recenter();setMode('duo');bedVolume();head=blockAim=1;
 label('清零成功。','note');
 later(.65,()=>{label('全场就剩两只羊了。','note');tick()});
 later(2.28,()=>{blockAim=0;hiss(.3,950,.08);tone(205,120,.27,.14)});
 later(3.03,()=>{
  const s='这回没人挡你了吧？';label(s,'speech');sayLine(s,'sheep',1.13)
 });
 later(5.19,()=>{
  label('就两只羊！你还挡我？！','retort');
  sayLine('就两只羊！你还挡我？！','crowd',1.09);
  $('endButtons').hidden=false
 })
}
function backToYear(){
 leaveEndingPreview();
 recenter();started=true;unlock();taps=1;year=2027;unveil=t;happy();celebrate();bedVolume()
}
$('start').onclick=enter;$('again').onclick=restart;$('reset').onclick=restart;$('back').onclick=backToYear;
function advance(){
 if(mode==='crowd')moveAside(direction>0?-1:1);
 else if(mode==='lens')zoom();else if(['ready','happy','chaos'].includes(mode))pressEq()
}
$('hint').onclick=advance;
$('action').onclick=e=>{if(e.detail===0)advance()};
const screenTap=new Map();let wheelTime=-1,startSpan=0,multi=false;
function gapFingers(){let [a,b]=[...screenTap.values()];return Math.hypot(b.x-a.x,b.y-a.y)}
stage.addEventListener('pointerdown',e=>{
 if(e.target.closest('button:not(#action)')||mode==='duo'||e.button!==0)return;
 stage.setPointerCapture(e.pointerId);screenTap.set(e.pointerId,{x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY});
 if(screenTap.size===1)multi=false;
 if(screenTap.size===2){multi=true;startSpan=gapFingers()}
});
stage.addEventListener('pointermove',e=>{
 const x=e.clientX,y=e.clientY;let a=screenTap.get(e.pointerId);if(!a)return;
 a.x=x;a.y=y;
 if(mode==='lens'&&screenTap.size===2&&gapFingers()>startSpan+22){zoom();startSpan=Infinity}
 if(mode==='crowd'&&abs(x-a.x0)>min(47,.09*W)){moveAside(Math.sign(x-a.x0));a.x0=x;a.slid=true}
});
stage.addEventListener('pointerup',e=>{
 const p=screenTap.get(e.pointerId);if(!p)return;screenTap.delete(e.pointerId);
 if(multi||p.slid)return;
 const x=e.clientX,y=e.clientY;
 if(mode==='crowd'){
  if(abs(x-p.x0)>27)moveAside(Math.sign(x-p.x0));
  else if(abs(x-people[hero].x)<people[hero].radius*1.08&&abs(y-people[hero].y)<people[hero].radius*1.3)moveAside(0,true);
  else if(abs(x-people[N-1].x)<people[N-1].radius&&abs(y-people[N-1].y)<people[N-1].radius)advance();
  else moveAside(x<W*.5?-1:1)
 }else if(mode==='lens')zoom();
 else if(['ready','happy','chaos'].includes(mode)){
  const inside=box&&x>=box.x-7&&x<=box.x+box.w+7&&y>=box.y-7&&y<=box.y+box.h+7;
  if(inside)pressEq();
  else if(year<2030&&calcBox&&abs(x-calcBox.x)<calcBox.z*164&&abs(y-calcBox.y)<calcBox.z*222){
   if(mode==='chaos'&&x<calcBox.x-68*calcBox.z&&abs(y-calcBox.y+7*calcBox.z)<37*calcBox.z){clearYear();return}
   clickKey();tip('按右下角的等号',2)
  }else if(mode==='happy')flare(x,y,.86,Math.floor(rand(0,4)));
 }
});
stage.addEventListener('pointercancel',e=>screenTap.delete(e.pointerId));
stage.addEventListener('wheel',e=>{
 if(mode!=='lens'&&mode!=='crowd')return;
 e.preventDefault();if(t-wheelTime<.87)return;wheelTime=t;
 if(mode==='lens')zoom();else moveAside(e.deltaX>0||e.deltaY>0?1:-1)
},{passive:false});
document.addEventListener('keydown',e=>{
 if(e.repeat)return;
 if(e.key==='Escape'&&mode!=='intro'){restart();return}
 if(mode==='crowd'&&['ArrowLeft','ArrowRight'].includes(e.key)){moveAside(e.key==='ArrowRight'?1:-1);return}
 if(e.key==='='||e.key==='+'){advance();return}
 if(e.target.closest('button')&&!e.target.hidden)return;
 if(e.key==='Enter'||e.code==='Space'){
  e.preventDefault();if(mode==='intro')enter();else if(mode==='duo'){if(!$('endButtons').hidden)backToYear()}else advance()
 }
});
function frame(now){
 requestAnimationFrame(frame);
 if(document.hidden||now-last<15)return;
 dt=min(.12,(now-last)*.001);last=now;t+=dt;age=t-began;
 manage();age=t-began;
 close=mode==='sit'?soft(age/1.32):['crowd','gap','lens'].includes(mode)?1:0;
 focus=mode==='lens'?soft(age/.72):0;
 pan=mix(pan,aim,1-exp(-dt*6.72));head=mix(head,blockAim,1-exp(-dt*7.5));
 surprise=mix(surprise,mode==='chaos'||mode==='clear'?1:0,1-exp(-dt*4.48));
 if(mode==='clear'&&age>2.35){
  const collapse=1-soft((age-2.35)/1.1);
  for(let el of [sky,fx,$('sheep')])el.style.transform='scale('+collapse+','+collapse**2+') rotate('+((1-collapse)*7)+'deg)'
 }else if(sky.style.transform){for(let el of [sky,fx,$('sheep')])el.style.removeProperty('transform')}
 S.clearRect(0,0,W,H);C.clearRect(0,0,W,H);
 background();updatePeople();
 if(mode==='lens'||mode==='count'||mode==='ready'){
  C.fillStyle='rgba(7,9,36,'+(mode==='lens'?.27*focus:.31)+')';C.fillRect(0,0,W,H)
 }
 banner();drawObjects();confetti();laneButtons();
}
try{setup3D()}catch(e){twoD()}
$('sheep').addEventListener('webglcontextlost',e=>{e.preventDefault();twoD()});
function leaveEndingPreview(){
 if(location.hash==='#ending')history.replaceState(null,'',location.href.split('#')[0])
}
function openScene(){
 if(location.hash==='#ending')duoScene();
 else restart()
}
window.addEventListener('hashchange',openScene);
window.addEventListener('resize',resize);resize();openScene();requestAnimationFrame(frame);
