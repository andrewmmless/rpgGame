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
  clink:()=>{tone(2200,.07,'square',.05);noise(.05,.1,{lp:6000});},
  parry:()=>{tone(1568,.22,'triangle',.14);tone(2349,.3,'sine',.09,{delay:.02});noise(.08,.16,{lp:7000});},
  break:()=>{noise(.3,.28,{lp:2500});tone(110,.35,'sawtooth',.16,{slide:-60});tone(660,.18,'square',.07,{slide:-400});},
  finish:()=>{noise(.35,.32,{lp:3500});tone(70,.5,'sine',.2,{slide:-30});[0,7,12].forEach((s,i)=>tone(N(s,440),.3,'triangle',.08,{delay:.04+i*.05}));}
};
const moods={
  map:{root:146.8,scale:[0,2,3,5,7,9,10],bpm:48,vol:.045},      // D dorian, calm
  town:{root:196,scale:[0,2,4,7,9],bpm:64,vol:.05},              // G pentatonic, warm
  trail:{root:110,scale:[0,3,5,7,10],bpm:44,vol:.045},           // A minor pentatonic
  combat:{root:82.4,scale:[0,1,3,5,7,8,10],bpm:96,vol:.055,pulse:true}, // E phrygian, tense
  pack:{root:174.6,scale:[0,2,4,7,9],bpm:40,vol:.035}
};
function music(name){
  if(mood===name)return;mood=name;clearInterval(musicTimer);const m=moods[name];if(!m)return;
  let beat=0;const step=60000/m.bpm/2;
  const play=()=>{
    if(muted||!ctx||ctx.state!=='running')return;
    const deg=m.scale[Math.floor(Math.random()*m.scale.length)],oct=Math.random()<.3?2:1;
    tone(m.root*oct*Math.pow(2,deg/12),step/1000*3.2,'sine',m.vol,{attack:.15});
    if(beat%8===0)tone(m.root/2,step/1000*7,'triangle',m.vol*.9,{attack:.3});
    if(m.pulse&&beat%2===0)tone(m.root/2,.12,'square',m.vol*.5);
    beat++;
  };
  musicTimer=setInterval(play,step);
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
  toggleMute(){muted=!muted;localStorage.setItem('wf-muted',muted?'1':'0');audio();if(master)master.gain.value=muted?0:1;return muted;},
  unlock(){audio();},
  // Standard scene setup: fade in, vignette, music, optional ambient particles.
  enter(scene,key,ambient){
    sparkTex(scene);const same=scene.registry.get('lastKey')===key;scene.registry.set('lastKey',key);
    if(!same)scene.cameras.main.fadeIn(450,10,6,12);
    {const cw=typeof CW!=='undefined'?CW:W,fixed=['map','route','town','village'].includes(scene.sys.settings.key),ox=fixed?0:-(cw-W)/2,key='vig'+cw+'x'+H;
      // drawn once into a canvas texture: a Graphics object with gradients is re-tessellated every frame, which made weaker browsers (Safari) lag
      if(!scene.textures.exists(key)){const c=scene.textures.createCanvas(key,cw,H),x=c.getContext(),a=.34,sw=Math.min(220,cw*.12),sh=130,edge=(x0,y0,x1,y1,rx,ry,rw,rh)=>{const g=x.createLinearGradient(x0,y0,x1,y1);g.addColorStop(0,'rgba(10,5,15,'+a+')');g.addColorStop(1,'rgba(10,5,15,0)');x.fillStyle=g;x.fillRect(rx,ry,rw,rh);};
        edge(0,0,sw,0,0,0,sw,H);edge(cw,0,cw-sw,0,cw-sw,0,sw,H);edge(0,0,0,sh,0,0,cw,sh);edge(0,H,0,H-sh,0,H-sh,cw,sh);c.refresh();}
      scene.add.image(ox,0,key).setOrigin(0).setDepth(900).setScrollFactor(fixed?0:1);}
    /* full-screen colour-matrix post effect removed: it forced an extra render pass every frame and made weaker GPUs lag */
    music(key);if(ambient)FX.ambient(scene,ambient);
  },
  ambient(scene,kind){
    const cfg={
      fireflies:{x:{min:typeof OFFX!=='undefined'&&scene.sys.settings.key!=='map'?-OFFX:0,max:typeof CW!=='undefined'?(scene.sys.settings.key==='map'?CW:W+OFFX):W},y:{min:60,max:H-60},lifespan:5000,speed:{min:6,max:18},angle:{min:0,max:360},scale:{start:.35,end:0},alpha:{start:.9,end:0},tint:0xfff2a0,frequency:260,blendMode:'ADD'},
      leaves:{x:{min:-20,max:W},y:-20,lifespan:14000,speedX:{min:8,max:22},speedY:{min:14,max:26},rotate:{min:0,max:360},angle:{min:0,max:0},scale:{start:.32,end:.22},alpha:{onEmit:()=>.5,onUpdate:(p,k,t)=>Math.sin(t*Math.PI)*.5},tint:[0x9db86a,0xc9ae62,0xb8774a],frequency:2600,quantity:1},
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
