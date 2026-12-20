// Wayfarer 2D client: sound, music, particles and polish. No external assets: sound is synthesised, particles use generated textures.
(function(){
const W=900,H=680;
let ctx=null,master=null,muted=localStorage.getItem('wf-muted')==='1',musicTimer=null,mood=null;
function audio(){
  if(!ctx){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return null;ctx=new AC();master=ctx.createGain();master.gain.value=muted?0:1;master.connect(ctx.destination);}
  if(ctx.state==='suspended')ctx.resume();return ctx;
}
function tone(freq,dur=.15,type='sine',vol=.12,{slide=0,delay=0,attack=.005,dest}={}){
  const c=audio();if(!c)return;const t=c.currentTime+delay,o=c.createOscillator(),g=c.createGain();
  o.type=type;o.frequency.setValueAtTime(freq,t);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(20,freq+slide),t+dur);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+attack);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  o.connect(g).connect(dest||master);o.start(t);o.stop(t+dur+.05);
}
function noise(dur=.12,vol=.15,{lp=2000,delay=0}={}){
  const c=audio();if(!c)return;const n=Math.floor(c.sampleRate*dur),buf=c.createBuffer(1,n,c.sampleRate),d=buf.getChannelData(0);
  for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n);
  const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=buf;f.type='lowpass';f.frequency.value=lp;g.gain.value=vol;
  s.connect(f).connect(g).connect(master);s.start(c.currentTime+delay);
}
const N=(semi,base=220)=>base*Math.pow(2,semi/12);
const sfxs={
  click:()=>tone(520,.06,'triangle',.07),
  step:()=>noise(.05,.04,{lp:600}),
  hit:()=>{noise(.14,.2,{lp:1800});tone(140,.16,'square',.12,{slide:-80});},
  crit:()=>{noise(.2,.26,{lp:3000});tone(200,.2,'sawtooth',.14,{slide:-120});tone(880,.1,'triangle',.08,{delay:.05});},
  hurt:()=>{noise(.18,.22,{lp:900});tone(90,.22,'sawtooth',.14,{slide:-40});},
  heal:()=>[0,4,7,12].forEach((s,i)=>tone(N(s,330),.25,'sine',.09,{delay:i*.07})),
  coin:()=>{tone(1318,.09,'square',.05);tone(1760,.16,'square',.05,{delay:.07});},
  spell:()=>{tone(300,.4,'sawtooth',.07,{slide:700});noise(.35,.08,{lp:4000});},
  equip:()=>{noise(.06,.12,{lp:3500});tone(700,.1,'triangle',.07,{delay:.04});},
  victory:()=>[0,4,7,12,16].forEach((s,i)=>tone(N(s,262),.4,'triangle',.1,{delay:i*.11})),
  defeat:()=>[7,4,0,-5].forEach((s,i)=>tone(N(s,196),.5,'sine',.1,{delay:i*.22})),
  level:()=>[0,4,7,12,16,19,24].forEach((s,i)=>tone(N(s,330),.5,'triangle',.1,{delay:i*.09})),
  deny:()=>tone(160,.12,'square',.06),
  fury:()=>{tone(110,.9,'sawtooth',.12,{slide:330});noise(.8,.18,{lp:1200});[0,7,12,19].forEach((x,i)=>tone(N(x,220),.35,'square',.06,{delay:.5+i*.06}));},
  toast:()=>{tone(988,.12,'triangle',.07);tone(1319,.22,'triangle',.07,{delay:.1});}
};
// Procedural score: each mood has a key, a chord progression and a seeded melody that repeats in
// phrases (A A' B A), so every area has a recognisable tune instead of random notes.
const moods={
  map:{root:50,mode:[0,2,3,5,7,9,10],prog:[0,5,3,4],bpm:84,lead:'triangle',pad:'sine',vol:.05,seed:3},        // D dorian, wandering
  town:{root:55,mode:[0,2,4,5,7,9,11],prog:[0,3,4,0,5,3,4,4],bpm:100,lead:'square',pad:'triangle',vol:.04,seed:11,swing:true}, // G major, lively
  route:{root:57,mode:[0,2,3,5,7,8,10],prog:[0,5,6,4],bpm:92,lead:'triangle',pad:'sine',vol:.045,seed:7},      // A minor, travelling
  trail:{root:57,mode:[0,2,3,5,7,8,10],prog:[0,5,6,4],bpm:92,lead:'triangle',pad:'sine',vol:.045,seed:7},
  combat:{root:52,mode:[0,1,3,5,7,8,10],prog:[0,0,6,5],bpm:138,lead:'square',pad:'sawtooth',vol:.04,seed:5,drive:true}, // E phrygian, urgent
  boss:{root:50,mode:[0,1,3,5,6,8,10],prog:[0,1,0,6],bpm:150,lead:'sawtooth',pad:'sawtooth',vol:.04,seed:13,drive:true}, // D locrian-ish, menacing
  pack:{root:53,mode:[0,2,4,7,9],prog:[0,3,0,4],bpm:70,lead:'sine',pad:'sine',vol:.035,seed:2}
};
const midi=n=>440*Math.pow(2,(n-69)/12);
let musicGain=null,musicOff=localStorage.getItem('wf-music-off')==='1';
function musicOut(){const c=audio();if(!c)return null;if(!musicGain){musicGain=c.createGain();musicGain.gain.value=musicOff?0:1;musicGain.connect(master);}return musicGain;}
function seeded(n){let x=n*9301+49297;return()=>{x=(x*9301+49297)%233280;return x/233280;};}
function compose(m){
  const r=seeded(m.seed),deg=d=>{const L=m.mode.length,o=Math.floor(d/L);return m.mode[((d%L)+L)%L]+12*o;};
  // a two-bar motif of 16th-note slots: 1 = new note, 0 = rest/hold
  const rhythm=()=>Array.from({length:32},(_,i)=>i%4===0?(r()<.85?1:0):i%2===0?(r()<.45?1:0):(r()<.12?1:0));
  const line=(rh,chords,shift)=>{let cur=4+shift;return rh.map((on,i)=>{if(!on)return null;const ch=chords[Math.floor(i/16)%chords.length];
    if(i%8===0)cur=ch+[0,2,4][Math.floor(r()*3)]+(cur>6?7:0);else cur+=[-2,-1,-1,1,1,2][Math.floor(r()*6)];cur=Math.max(-1,Math.min(11,cur));return cur;});};
  const rhA=rhythm(),rhB=rhythm(),P=m.prog;
  const A=line(rhA,P.slice(0,2),0),A2=line(rhA,P.slice(2,4).length?P.slice(2,4):P,1),B=line(rhB,P.slice(-2),2);
  return {deg,phrase:[...A,...A2,...B,...A]};
}
let seq=null;
function music(name){
  if(name==='trail'&&moods.route)name='route';
  if(mood===name)return;mood=name;if(seq){clearInterval(seq.timer);seq=null;}clearInterval(musicTimer);
  const m=moods[name];if(!m)return;const song=compose(m),c=audio();if(!c)return;
  const step=60/m.bpm/4;let n=0,next=c.currentTime+.1;
  const play=(freq,t,dur,type,vol,attack=.01)=>{const out=musicOut();if(!out)return;const o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(freq,t);
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+attack);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g).connect(out);o.start(t);o.stop(t+dur+.05);};
  const tick=()=>{
    if(muted||musicOff||c.state!=='running'){next=c.currentTime+.1;return;}
    while(next<c.currentTime+.15){
      const i=n%song.phrase.length,bar=Math.floor(n/16),ch=m.prog[bar%m.prog.length],t=next+(m.swing&&n%2?step*.18:0),root=m.root;
      // pad chord on each bar
      if(n%16===0)[0,2,4].forEach(k=>play(midi(root+song.deg(ch+k)),t,step*15,m.pad,m.vol*.35,.25));
      // bass: root on beats, octave bounce when driving
      if(n%4===0)play(midi(root-12+song.deg(ch)+(m.drive&&n%8===4?12:0)),t,step*(m.drive?1.6:3.6),'triangle',m.vol*1.2);
      // melody
      const d=song.phrase[i];if(d!==null)play(midi(root+12+song.deg(d)),t,step*(m.drive?1.8:3),m.lead,m.vol*.8);
      // light percussion
      if(m.drive&&n%2===0){const nb=c.createBufferSource(),len=Math.floor(c.sampleRate*.04),buf=c.createBuffer(1,len,c.sampleRate),dd=buf.getChannelData(0);for(let k=0;k<len;k++)dd[k]=(Math.random()*2-1)*(1-k/len);nb.buffer=buf;const g=c.createGain();g.gain.value=n%8===4?m.vol*1.4:m.vol*.5;const out=musicOut();if(out){nb.connect(g).connect(out);nb.start(t);}}
      else if(!m.drive&&n%8===4){play(1800,t,.03,'square',m.vol*.12);}
      n++;next+=step;
    }
  };
  seq={timer:setInterval(tick,40)};
}
function sparkTex(scene){
  if(scene.textures.exists('spark'))return;
  const g=scene.make.graphics({x:0,y:0,add:false});g.fillStyle(0xffffff,1).fillCircle(8,8,8);g.generateTexture('spark',16,16);g.destroy();
  const g2=scene.make.graphics({x:0,y:0,add:false});g2.fillStyle(0xffffff,1).fillEllipse(8,5,14,8);g2.generateTexture('leaf',16,10);g2.destroy();
  const cw=typeof CW!=='undefined'?CW:W,cv=scene.textures.createCanvas('vig',cw,H),c=cv.getContext();c.scale(cw/W,1);const gr=c.createRadialGradient(W/2,H/2,H*.32,W/2,H/2,H*.78);
  gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(10,5,15,.62)');c.fillStyle=gr;c.fillRect(0,0,W,H);cv.refresh();
}
const FX={
  sfx(n){try{(sfxs[n]||(()=>{}))();}catch(e){}},
  music,
  get muted(){return muted;},
  get musicOff(){return musicOff;},
  toggleMusic(){musicOff=!musicOff;localStorage.setItem('wf-music-off',musicOff?'1':'0');if(musicGain)musicGain.gain.value=musicOff?0:1;return musicOff;},
  toggleMute(){muted=!muted;localStorage.setItem('wf-muted',muted?'1':'0');audio();if(master)master.gain.value=muted?0:1;return muted;},
  unlock(){audio();},
  // Standard scene setup: fade in, vignette, music, optional ambient particles.
  enter(scene,key,ambient){
    sparkTex(scene);const same=scene.registry.get('lastKey')===key;scene.registry.set('lastKey',key);
    if(!same)scene.cameras.main.fadeIn(450,10,6,12);
    {const cw=typeof CW!=='undefined'?CW:W,fixed=['map','route','town','village'].includes(scene.sys.settings.key),ox=fixed?0:-(cw-W)/2,key='vig'+cw+'x'+H;
      // drawn once into a canvas texture: a Graphics object with gradients is re-tessellated every frame, which made weaker browsers (Safari) lag
      if(!scene.textures.exists(key)){const c=scene.textures.createCanvas(key,cw,H),x=c.getContext(),a=.55,sw=Math.min(220,cw*.12),sh=130,edge=(x0,y0,x1,y1,rx,ry,rw,rh)=>{const g=x.createLinearGradient(x0,y0,x1,y1);g.addColorStop(0,'rgba(10,5,15,'+a+')');g.addColorStop(1,'rgba(10,5,15,0)');x.fillStyle=g;x.fillRect(rx,ry,rw,rh);};
        edge(0,0,sw,0,0,0,sw,H);edge(cw,0,cw-sw,0,cw-sw,0,sw,H);edge(0,0,0,sh,0,0,cw,sh);edge(0,H,0,H-sh,0,H-sh,cw,sh);c.refresh();}
      scene.add.image(ox,0,key).setOrigin(0).setDepth(900).setScrollFactor(fixed?0:1);}
    /* full-screen colour-matrix post effect removed: it forced an extra render pass every frame and made weaker GPUs lag */
    music(key);if(ambient)FX.ambient(scene,ambient);
    if(['map','town','route'].includes(key)&&!scene.sys.settings.key.startsWith('guild'))FX.weather(scene);
  },
  // Shared weather: everyone online sees the same sky, changing every four minutes.
  weatherNow(){const slot=Math.floor(Date.now()/240000),h=((slot*2654435761)>>>0)%10;return h<6?'clear':h<8?'rain':h<9?'fog':'storm';},
  weather(scene){
    sparkTex(scene);
    if(!scene.textures.exists('drop')){const g=scene.make.graphics({x:0,y:0,add:false});g.fillStyle(0xffffff,1).fillRect(0,0,2,14);g.generateTexture('drop',2,14);g.destroy();}
    if(!scene.textures.exists('bird')){const g=scene.make.graphics({x:0,y:0,add:false});g.lineStyle(2,0xffffff,1);g.beginPath();g.moveTo(0,5);g.lineTo(5,1);g.lineTo(9,5);g.lineTo(13,1);g.lineTo(18,5);g.strokePath();g.generateTexture('bird',18,7);g.destroy();}
    const cw=typeof CW!=='undefined'?CW:W,ox=scene.sys.settings.key==='map'||scene.sys.settings.key==='town'||scene.sys.settings.key==='village'||scene.sys.settings.key==='route'?0:-(cw-W)/2;
    const rain=scene.add.particles(0,0,'drop',{x:{min:ox-100,max:ox+cw},y:-20,lifespan:900,speedY:{min:620,max:760},speedX:{min:-120,max:-90},rotate:8,alpha:{start:.55,end:.25},tint:0xa8c4ff,frequency:-1,quantity:3}).setScrollFactor(0).setDepth(870);
    const fog=[];for(let i=0;i<6;i++){const f=scene.add.ellipse(ox+Math.random()*cw,120+Math.random()*(H-200),420+Math.random()*300,120+Math.random()*60,0xdfe6ee,0).setScrollFactor(0).setDepth(865);scene.tweens.add({targets:f,x:f.x+160,yoyo:true,repeat:-1,duration:14000+i*2000,ease:'Sine.easeInOut'});fog.push(f);}
    const gloom=scene.add.rectangle(ox,0,cw,H,0x1a2030,0).setOrigin(0).setScrollFactor(0).setDepth(864);
    let cur=null;
    const apply=()=>{const w=FX.weatherNow();if(w===cur)return;const first=cur===null;cur=w;
      const wet=w==='rain'||w==='storm';rain.frequency=wet?(w==='storm'?12:28):-1;rain.quantity=w==='storm'?5:3;if(wet)rain.start();else rain.stop();
      scene.tweens.add({targets:gloom,fillAlpha:w==='storm'?.28:w==='rain'?.14:w==='fog'?.08:0,duration:first?0:4000});
      fog.forEach(f=>scene.tweens.add({targets:f,fillAlpha:w==='fog'?.22:w==='rain'?.06:0,duration:first?0:5000}));
      if(!first&&w!=='clear')FX.banner(w==='rain'?'Rain sweeps in':w==='storm'?'A storm breaks':'Fog rolls over the land','The weather changes for everyone on the road.');};
    apply();
    scene.time.addEvent({delay:5000,loop:true,callback:()=>{apply();
      if(cur==='storm'&&Math.random()<.18){scene.cameras.main.flash(160,220,225,255);scene.time.delayedCall(400+Math.random()*900,()=>{noise(1.4,.22,{lp:260});});}
      if(cur==='clear'&&Math.random()<.22)FX.birds(scene,ox,cw);}});
    if(cur==='clear')scene.time.delayedCall(2500,()=>FX.birds(scene,ox,cw));
  },
  birds(scene,ox,cw){
    const n=3+Math.floor(Math.random()*4),left=Math.random()<.5,y0=80+Math.random()*200,dur=9000+Math.random()*5000;
    for(let i=0;i<n;i++){const row=Math.ceil(i/2)*(i%2?1:-1),b=scene.add.image(left?ox-40-Math.abs(row)*22:ox+cw+40+Math.abs(row)*22,y0+row*16,'bird').setScrollFactor(0).setDepth(866).setTint(0x2a2420).setAlpha(.75).setScale(.9+Math.random()*.3);
      if(!left)b.setFlipX(true);
      scene.tweens.add({targets:b,scaleY:{from:b.scaleY,to:b.scaleY*.3},yoyo:true,repeat:-1,duration:220+Math.random()*80});
      scene.tweens.add({targets:b,x:left?ox+cw+80:ox-80,y:b.y-40+Math.random()*30,duration:dur,onComplete:()=>b.destroy()});}
  },
  ambient(scene,kind){
    const cfg={
      fireflies:{x:{min:typeof OFFX!=='undefined'&&scene.sys.settings.key!=='map'?-OFFX:0,max:typeof CW!=='undefined'?(scene.sys.settings.key==='map'?CW:W+OFFX):W},y:{min:60,max:H-60},lifespan:5000,speed:{min:6,max:18},angle:{min:0,max:360},scale:{start:.35,end:0},alpha:{start:.9,end:0},tint:0xfff2a0,frequency:260,blendMode:'ADD'},
      leaves:{x:{min:-20,max:W},y:-20,lifespan:9000,speedX:{min:20,max:50},speedY:{min:25,max:50},rotate:{min:0,max:360},scale:{start:.7,end:.5},alpha:{start:.9,end:0},tint:[0x8fbf5a,0xc8a24a,0xb5532a],frequency:700},
      embers:{x:{min:0,max:W},y:H+10,lifespan:6000,speedY:{min:-50,max:-25},speedX:{min:-12,max:12},scale:{start:.4,end:0},alpha:{start:.9,end:0},tint:[0xff8a3a,0xffc04a],frequency:180,blendMode:'ADD'},
      dust:{x:{min:0,max:W},y:{min:0,max:H},lifespan:6000,speed:{min:4,max:12},angle:{min:0,max:360},scale:{start:.3,end:0},alpha:{start:.5,end:0},tint:0xcfc6b0,frequency:240}
    }[kind];
    if(cfg){const e=scene.add.particles(0,0,kind==='leaves'?'leaf':'spark',cfg);e.setDepth(800);if(scene.walk)e.setScrollFactor(0);}
  },
  burst(scene,x,y,color=0xffd24a,n=18,speed=260){
    sparkTex(scene);
    const e=scene.add.particles(x,y,'spark',{lifespan:520,speed:{min:speed*.4,max:speed},angle:{min:0,max:360},scale:{start:.6,end:0},alpha:{start:1,end:0},tint:color,blendMode:'ADD',emitting:false});
    e.setDepth(850);e.explode(n);scene.time.delayedCall(800,()=>e.destroy());
  },
  smoke(scene,x,y){
    sparkTex(scene);
    scene.add.particles(x,y,'spark',{lifespan:2600,speedY:{min:-28,max:-14},speedX:{min:-6,max:10},scale:{start:.35,end:1.1},alpha:{start:.35,end:0},tint:0xcfcfd8,frequency:420}).setDepth(5);
  },
  spellColor(action){return /frost|ice/i.test(action)?0x7fd6ff:/heal|prayer|light|renew|holy|smite/i.test(action)?0xfff0a0:/poison|shadow|venom/i.test(action)?0xb36bff:0xff8a3a;},
  banner(text,sub){
    const m=document.getElementById('msg');m.innerHTML='<strong style="font-size:22px">'+text+'</strong>'+(sub?'<br><small>'+sub+'</small>':'');
    m.style.background='#8a5a12';m.style.display='block';m.style.textAlign='center';
    clearTimeout(FX._bt);FX._bt=setTimeout(()=>{m.style.display='none';m.style.background='#7a2a1e';},3500);
  }
};
window.FX=FX;
// First user gesture unlocks audio; every panel button gets a click sound.
addEventListener('pointerdown',()=>FX.unlock(),{once:true});
addEventListener('keydown',()=>FX.unlock(),{once:true});
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#panel button'))FX.sfx('click');});
})();
