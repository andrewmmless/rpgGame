// Wayfarer 2D client prototype: a walkable Cindergard region map.
// Reads state from /api/game and sends the same commands as the classic UI.
(async function(){
const W=900,H=680; // same aspect as kingdom-map.svg so node percentages line up
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let csrf,game;
async function api(path,body){
  const headers={};if(body!==undefined){headers[csrf.headerName]=csrf.token;headers['Content-Type']='application/json';}
  const res=await fetch(path,{method:body===undefined?'GET':'POST',headers,body:body===undefined?undefined:JSON.stringify({...body,generation:game?.generation||0}),credentials:'same-origin',cache:'no-store'});
  const text=res.status===204?'':await res.text();let data=null;try{data=JSON.parse(text);}catch{}
  if(!res.ok){const e=new Error(data?.error||'Request failed');e.status=res.status;throw e;}
  return data;
}
function flash(t){const m=$('msg');m.textContent=t;m.style.display='block';clearTimeout(flash.t);flash.t=setTimeout(()=>m.style.display='none',4000);}
csrf=await api('/api/csrf');
const me=await api('/api/me');
if(!me.signedIn){location.href='/';return;}
$('who').textContent=me.username;
game=await api('/api/game');
if(!game||!game.player){location.href='/';return;}

// Node layout matches the classic atlas percentages.
const regionPos=[[15,20],[40,15],[74,20],[88,41]];
const gatherPos=[[17,84],[50,84],[83,84]],gatherNames=['Foraging woods','Mining grounds','Fishing island'];
const px=([x,y])=>({x:x/100*W,y:y/100*H});
const regionArt={WHISPERING_WOODS:'woods',STONEFANG_CAVES:'caves',FORGOTTEN_RUINS:'ruins',DRAGONS_SPIRE:'spire'},gatherArt=['grove','mine','island'];
const nodes=[{id:'CAPITAL',kind:'capital',art:'capital',label:'Cindergard',...px([50,48]),open:true}];
game.regions.forEach((r,i)=>nodes.push({id:r.id,kind:'region',art:regionArt[r.id]||'woods',label:r.name,region:r,...px(regionPos[i]),open:r.unlocked}));
(game.gathering||[]).forEach((g,i)=>nodes.push({id:g.id,kind:'gather',art:gatherArt[i],label:gatherNames[i],g,...px(gatherPos[i]),open:g.open}));

class MapScene extends Phaser.Scene{
  constructor(){super('map');}
  preload(){
    this.load.svg('atlas','/kingdom-map.svg',{width:W,height:H});
    ['capital','woods','caves','ruins','spire','grove','mine','island'].forEach(k=>this.load.svg(k,'/play/art/'+k+'.svg',{width:192,height:192}));
    this.load.svg('hero','/play/art/hero.svg',{width:96,height:96});
    this.load.svg('cloud','/play/art/cloud.svg',{width:320,height:120});
  }
  create(){
    this.add.image(W/2,H/2,'atlas').setDisplaySize(W,H);
    const g=this.add.graphics();g.lineStyle(3,0x8a6a4a,.7);
    const cap=nodes[0];
    nodes.slice(1).forEach(n=>{g.lineBetween(cap.x,cap.y,n.x,n.y);});
    this.nodeObjs=nodes.map(n=>{
      const big=n.kind==='capital',size=big?84:62;
      const plate=this.add.circle(n.x,n.y,size*.58,n.open?0xf3e6d3:0x6b6b6b,.9).setStrokeStyle(3,n.open?0x8a5a2a:0x3a3a3a);
      const c=this.add.image(n.x,n.y-2,n.art).setDisplaySize(size,size).setInteractive({useHandCursor:true});
      if(!n.open){c.setTint(0x777777);}
      const t=this.add.text(n.x,n.y+size*.58+2,n.label+(n.open?'':' 🔒'),{fontFamily:'Georgia',fontSize:'15px',color:'#fff',stroke:'#000',strokeThickness:4}).setOrigin(.5,0);
      c.on('pointerdown',()=>this.walkTo(n));
      c.on('pointerover',()=>this.tweens.add({targets:[c,plate],scale:1.1,duration:120}));
      c.on('pointerout',()=>this.tweens.add({targets:[c,plate],scale:1,duration:120}));
      return {n,c:plate,t};});
    this.hero=this.add.container(cap.x,cap.y+6);
    this.heroSprite=this.add.image(0,-14,'hero').setDisplaySize(44,44);
    this.hero.add(this.heroSprite);
    this.hero.setDepth(10);
    this.bob=this.tweens.add({targets:this.heroSprite,y:-18,yoyo:true,repeat:-1,duration:500,ease:'Sine.easeInOut'});
    const cloudMask=this.make.graphics().fillStyle(0xffffff).fillRoundedRect(0,0,W,H,25).createGeometryMask();
    for(let i=0;i<3;i++){const c=this.add.image(Phaser.Math.Between(0,W),70+i*190,'cloud').setDisplaySize(160,60).setDepth(5).setAlpha(.8);
      c.setMask(cloudMask);this.tweens.add({targets:c,x:W+120,duration:60000+i*15000,repeat:-1,onRepeat:()=>{c.x=-120;}});}this.at=cap;this.moving=false;
    this.tweens.add({targets:this.nodeObjs.filter(o=>o.n.open).map(o=>o.c),scale:1.12,yoyo:true,repeat:-1,duration:900});
    this.keys=this.input.keyboard.createCursorKeys();
    this.input.keyboard.on('keydown-ENTER',()=>this.arrive(this.at));
    this.cameras.main.setBackgroundColor('#14100e');
    this.showPanel(cap);
  }
  update(){
    if(this.moving)return;
    const k=this.keys;let dx=0,dy=0;
    if(Phaser.Input.Keyboard.JustDown(k.left))dx=-1;else if(Phaser.Input.Keyboard.JustDown(k.right))dx=1;
    else if(Phaser.Input.Keyboard.JustDown(k.up))dy=-1;else if(Phaser.Input.Keyboard.JustDown(k.down))dy=1;
    if(!dx&&!dy)return;
    let best=null,bs=1e9;
    for(const n of nodes){if(n===this.at)continue;const vx=n.x-this.at.x,vy=n.y-this.at.y;
      const along=dx?vx*dx:vy*dy;if(along<=10)continue;const side=dx?Math.abs(vy):Math.abs(vx);
      const s=Math.hypot(vx,vy)+side*1.5;if(s<bs){bs=s;best=n;}}
    if(best)this.walkTo(best);
  }
  walkTo(n){
    if(this.moving||n===this.at)return;
    if(!n.open){this.showPanel(n);flash('That road is sealed until the preceding region falls.');return;}
    // Walk via the capital hub so the hero follows the drawn roads.
    const path=[];if(this.at!==nodes[0]&&n!==nodes[0])path.push(nodes[0]);path.push(n);
    this.moving=true;$('panel').innerHTML='<p>Travelling…</p>';
    const step=()=>{const next=path.shift();
      if(!next){this.moving=false;this.at=n;this.arrive(n);return;}
      this.heroSprite.setFlipX(next.x<this.hero.x);const d=Phaser.Math.Distance.Between(this.hero.x,this.hero.y,next.x,next.y);
      this.tweens.add({targets:this.hero,x:next.x,y:next.y+6,duration:d*3.2,ease:'Sine.easeInOut',onComplete:step});};
    step();
  }
  arrive(n){this.showPanel(n);}
  showPanel(n){
    const scene=this,p=$('panel');    const inTown=game.mode==='TOWN';
    if(n.kind==='capital'){
      const away=!inTown?`<p><strong>Expedition in progress${game.route?': '+esc(game.route.name):''}</strong>${game.mode==='COMBAT'?' · in combat':''}</p>`:'';
      p.innerHTML=`<h2>Cindergard</h2>${away}<p>The capital: inn, forge, market and guild.</p><button id="go-town">${inTown?'Enter the capital':'Resume expedition →'}</button>`;
      $('go-town').onclick=()=>{if(inTown)location.href='/';else go(scene);};
    }else if(n.kind==='gather'){
      p.innerHTML=`<h2>${esc(n.label)}</h2><p>${n.open?'Profession level '+esc(n.g.level)+'. Gathering still runs in the classic view for now.':'Story locked.'}</p><button id="go-classic" ${n.open?'':'disabled'}>Open in classic view</button>`;
      $('go-classic').onclick=()=>location.href='/';
    }else{
      const r=n.region,routes=(game.routes||[]).filter(x=>x.area===r.id);
      const cur=routes.find(x=>x.unlocked&&!x.complete)||routes.filter(x=>x.unlocked).at(-1);
      p.innerHTML=`<h2>${esc(r.name)}</h2><p>Recommended levels ${esc(r.minLevel)}–${esc(r.maxLevel)} · ${r.unlocked?'Route open':'Story locked'}</p>`+
        (cur?`<p><strong>${esc(cur.name)}</strong><br><small>${cur.complete?'Patrol route':esc(cur.mission)}</small></p><button id="setout" ${inTown?'':'disabled'}>${cur.complete?'Hunt':'Set out'} →</button>${inTown?'':'<p><small>Finish your current expedition first.</small></p>'}`:'<p>This passage is held by monsters.</p>');
      const b=$('setout');if(b)b.onclick=async()=>{b.disabled=true;
        try{game=await api('/api/command',{version:game.version,action:'adventure',value:cur.area+':'+cur.index});go(scene);}
        catch(e){flash(e.message);if(e.status===409)game=await api('/api/game');b.disabled=false;}};
    }
  }
}

// Pick the right 2D scene for the current game mode; combat and other screens stay in the classic UI for now.
const TRAIL_MODES=['TRAIL','SHRINE','COMPLETE','DEFEAT','OBJECTIVE'];
function go(scene){
  if(game.mode==='TOWN')scene.scene.start('map');
  else if(game.mode==='COMBAT')scene.scene.start('combat');
  else if(TRAIL_MODES.includes(game.mode))scene.scene.start('trail');
  else location.href='/';
}
async function run(scene,action,value){
  if(game.mode==='COMBAT'&&game.enemy)scene.registry.set('prevCombat',{name:game.enemy.name,eh:game.enemy.health,ph:game.player.health,pr:game.player.resource});
  try{game=await api('/api/command',{version:game.version,action,value:value??''});go(scene);}
  catch(e){flash(e.message);if(e.status===409){game=await api('/api/game');go(scene);}}
}

class TrailScene extends Phaser.Scene{
  constructor(){super('trail');}
  preload(){if(!this.textures.exists('land'))this.load.svg('land','/landscape.svg',{width:1200,height:640});if(!this.textures.exists('hero'))this.load.svg('hero','/play/art/hero.svg',{width:96,height:96});}
  create(){
    const route=game.route,room=game.room||0,prev=this.registry.get('prevRoom');
    this.add.image(W/2,H/2,'land').setDisplaySize(W,H);
    this.add.rectangle(W/2,H/2,W,H,0x000000,.25);
    this.add.text(W/2,40,route?route.name:'On the road',{fontFamily:'Georgia',fontSize:'34px',color:'#fff',stroke:'#000',strokeThickness:6}).setOrigin(.5);
    const names=['Departure','Front line','Waystation','Final approach','Guardian'],xs=[110,300,450,600,790],y=470;
    const g=this.add.graphics();g.lineStyle(8,0xddbf8b,.9);g.beginPath();g.moveTo(xs[0],y);xs.slice(1).forEach(x=>g.lineTo(x,y));g.strokePath();
    xs.forEach((x,i)=>{
      const done=i<room,here=i===room,boss=i===4;
      this.add.circle(x,y,boss?20:14,done?0x4f8f4a:here?0xe8a35a:0x555555).setStrokeStyle(3,0xf3e6d3);
      this.add.text(x,y+30,(i+1)+' · '+names[i],{fontFamily:'Georgia',fontSize:'14px',color:'#fff',stroke:'#000',strokeThickness:4}).setOrigin(.5,0);
      if(boss)this.add.text(x,y-8,'☠',{fontSize:'22px',color:'#fff'}).setOrigin(.5);
    });
    const hero=this.add.image(xs[Math.min(prev??room,4)],y-34,'hero').setDisplaySize(52,52).setDepth(5);
    if(prev!==undefined&&prev!==room)this.tweens.add({targets:hero,x:xs[Math.min(room,4)],duration:1200,ease:'Sine.easeInOut'});
    this.tweens.add({targets:hero,y:y-40,yoyo:true,repeat:-1,duration:500});
    this.registry.set('prevRoom',room);
    // Story text for this stop
    const mo=game.missionObjective;
    const text=game.mode==='OBJECTIVE'&&mo?mo.title+': '+mo.help+'  (Work '+mo.progress+'/2'+(mo.escort?', supply integrity '+mo.integrity+'/100':'')+')'
      :game.mode==='SHRINE'?'A mossy spring and an abandoned supply cache. Choose one.'
      :game.mode==='COMPLETE'?(route?.ending||'A trail reclaimed.')
      :game.mode==='DEFEAT'?'The wardens found you. Your expedition is over.'
      :room===4?(route?.guardian||'Your quarry awaits.')+' Watch for heavy attacks.'
      :room===2?'A sheltered waystation. Running water, and a chance to catch your breath.'
      :room===0?(route?.opening||'The road begins.')
      :(route?.mission||'Press forward, or withdraw with your supplies.');
    const box=this.add.rectangle(W/2,200,760,160,0x14100e,.82).setStrokeStyle(2,0x6b4f3a);
    this.add.text(W/2,200,text,{fontFamily:'Georgia',fontSize:'20px',color:'#f3e6d3',wordWrap:{width:720},align:'center'}).setOrigin(.5);
    const p=$('panel'),m=game.mode;
    const b=(id,label,primary)=>`<button id="${id}" ${primary?'':'style="background:#4a3a2e"'}>${label}</button> `;
    p.innerHTML=`<h2>${esc(route?.name||'Expedition')}</h2><p>${m==='TRAIL'||m==='OBJECTIVE'?'Stop '+(room+1)+' of 5.':m==='COMPLETE'?'Expedition complete.':''} HP ${esc(game.player.health)}/${esc(game.player.maxHealth)}</p>`+
      (m==='TRAIL'?b('c-go',room===4?'Face the boss →':'Continue →',true)+b('c-town','Return to town')
      :m==='SHRINE'?b('c-spring','Drink · +45% health',true)+b('c-cache','Take supplies')
      :m==='OBJECTIVE'?b('c-obj',esc(mo?.action||'Finish the task'),true)
      :m==='COMPLETE'?b('c-town','Return to town →',true)
      :b('c-recover','Recover in town →',true));
    const on=(id,a,v)=>{const el=$(id);if(el)el.onclick=()=>{p.querySelectorAll('button').forEach(x=>x.disabled=true);run(this,a,v);};};
    on('c-go','continue');on('c-town','town');on('c-spring','spring');on('c-cache','cache');on('c-recover','recover');on('c-obj','objective');
  }
}

const enemyKind=n=>/Ashwing|Victoria|Wyvern/i.test(n)?'dragon':/Rat/i.test(n)?'rat':/Boar/i.test(n)?'boar':/Spider/i.test(n)?'spider':/Wolf/i.test(n)?'wolf':/Skeleton/i.test(n)?'skeleton':/Knight|Cedric Ashford/i.test(n)?'knight':/Cultist|Lich|Wraith/i.test(n)?'caster':/Golem|Guardian|Warden/i.test(n)?'golem':/Elemental/i.test(n)?'elemental':/Harpy|Gargoyle/i.test(n)?'winged':/Goblin|Orc|Troll/i.test(n)?'orc':'bandit';
const arenaOf=k=>['rat','wolf','boar','bandit'].includes(k)?'woodland':['orc','spider','skeleton'].includes(k)?'cavern':['dragon','elemental','winged'].includes(k)?'spire':'ruins';

class CombatScene extends Phaser.Scene{
  constructor(){super('combat');}
  preload(){
    this.kind=enemyKind(game.enemy.name);
    const k='enemy-'+this.kind;if(!this.textures.exists(k))this.load.svg(k,'/play/art/'+k+'.svg',this.kind==='dragon'?{width:600,height:340}:{width:320,height:320});
    if(!this.textures.exists('land'))this.load.svg('land','/landscape.svg',{width:1200,height:640});
    if(!this.textures.exists('hero'))this.load.svg('hero','/play/art/hero.svg',{width:96,height:96});
  }
  float(x,y,text,color){
    const t=this.add.text(x,y,text,{fontFamily:'Georgia',fontSize:'34px',fontStyle:'bold',color,stroke:'#000',strokeThickness:6}).setOrigin(.5).setDepth(20);
    this.tweens.add({targets:t,y:y-70,alpha:0,duration:1100,onComplete:()=>t.destroy()});
  }
  bar(x,y,w,label,val,max,color,prevVal){
    this.add.text(x,y-31,label,{fontFamily:'Georgia',fontSize:'16px',color:'#fff',stroke:'#000',strokeThickness:4});
    this.add.rectangle(x,y,w,16,0x000000,.7).setOrigin(0,.5).setStrokeStyle(2,0xf3e6d3);
    const fill=this.add.rectangle(x+1,y,0,12,color).setOrigin(0,.5);
    const pct=v=>Math.max(0,Math.min(1,v/Math.max(1,max)))*(w-2);
    fill.width=pct(prevVal??val);
    if(prevVal!==undefined&&prevVal!==val)this.tweens.add({targets:fill,width:pct(val),duration:700,delay:250});
    this.add.text(x+w,y-31,Math.max(0,val)+' / '+max,{fontFamily:'Georgia',fontSize:'15px',color:'#fff',stroke:'#000',strokeThickness:4}).setOrigin(1,0);
  }
  create(){
    const e=game.enemy,p=game.player,kind=this.kind,arena=arenaOf(kind);
    let prev=this.registry.get('prevCombat');this.registry.remove('prevCombat');if(prev&&prev.name!==e.name)prev=null;
    if(arena==='woodland'){this.add.image(W/2,H/2,'land').setDisplaySize(W,H);}
    else{const c={cavern:0x2a2630,spire:0x3a1f26,ruins:0x3d3a32}[arena];this.add.rectangle(W/2,H/2,W,H,c);this.add.rectangle(W/2,H*.72,W,H*.56,0x000000,.25);}
    this.add.rectangle(W/2,H/2,W,H,0x000000,.18);
    this.add.ellipse(660,440,260,40,0x000000,.35);this.add.ellipse(220,520,170,30,0x000000,.35);
    // enemy
    const big=kind==='dragon';
    const enemy=this.add.image(660,big?330:310,'enemy-'+kind).setDisplaySize(big?400:270,big?226:270);
    this.tweens.add({targets:enemy,y:enemy.y-8,yoyo:true,repeat:-1,duration:1400,ease:'Sine.easeInOut'});
    // hero
    const hero=this.add.image(220,420,'hero').setDisplaySize(150,150);
    this.tweens.add({targets:hero,y:hero.y-6,yoyo:true,repeat:-1,duration:600,ease:'Sine.easeInOut'});
    // HUD
    this.add.text(W-30,22,(e.boss?'☠ ':'')+e.name+(e.level?' · Lv '+e.level:''),{fontFamily:'Georgia',fontSize:'26px',color:'#fff',stroke:'#000',strokeThickness:6}).setOrigin(1,0);
    this.bar(W-330,88,300,'ENEMY',e.health,e.maxHealth,0xc0392b,prev?.eh);
    this.bar(30,H-70,300,(p.type||'HERO')+' · Lv '+p.level,p.health,p.maxHealth,0x4f8f4a,prev?.ph);
    this.bar(30,H-26,300,'RESOURCE',p.resource,p.maxResource,0x3b82f6,prev?.pr);
    const heavy=/Heavy/i.test(e.intent||'');
    this.add.rectangle(W/2,150,640,44,heavy?0x7a1e1e:0x14100e,.85).setStrokeStyle(2,heavy?0xff6b4a:0x6b4f3a);
    this.add.text(W/2,150,(heavy?'⚠ Brace for impact: ':'Enemy preparing: ')+(e.intent||''),{fontFamily:'Georgia',fontSize:'18px',color:'#f3e6d3',wordWrap:{width:610},align:'center'}).setOrigin(.5);
    if(heavy)this.tweens.add({targets:enemy,x:enemy.x+4,yoyo:true,repeat:-1,duration:80});
    // animate what just happened
    if(prev){
      const dmg=prev.eh-e.health,hurt=prev.ph-p.health;
      if(dmg>0){this.tweens.add({targets:enemy,x:enemy.x+14,yoyo:true,duration:90,repeat:2});enemy.setTint(0xff9999);this.time.delayedCall(350,()=>enemy.clearTint());this.float(enemy.x,enemy.y-110,'-'+dmg,'#ffd24a');}
      if(hurt>0){this.tweens.add({targets:hero,x:hero.x-14,yoyo:true,duration:90,repeat:2});hero.setTint(0xff6666);this.time.delayedCall(350,()=>hero.clearTint());this.float(hero.x,hero.y-100,'-'+hurt,'#ff6b6b');}
      else if(hurt<0)this.float(hero.x,hero.y-100,'+'+(-hurt),'#7bff9a');
      if(dmg<=0&&hurt<=0&&prev.pr===p.resource)this.float(W/2,260,'Turn resolved','#fff');
    }
    // buttons
    const pan=$('panel'),ab=(game.abilities||[]).filter(a=>a.unlockLevel<=p.level);
    const mo=game.missionObjective;
    const btn=(id,label,dis,prim)=>`<button id="${id}" ${dis?'disabled':''} ${prim?'':'style="background:#4a3a2e"'}>${label}</button> `;
    pan.innerHTML=`<div style="display:flex;flex-wrap:wrap;gap:4px;align-items:center">`+
      btn('a-atk','⚔ Attack',false,true)+btn('a-def','◇ Defend')+btn('a-pot','♜ Potion ('+p.potions+')',p.potions===0||p.health===p.maxHealth)+btn('a-run','↗ Run')+
      (mo?btn('a-obj',esc(mo.action),!mo.escort&&mo.progress>=2,true):'')+`</div><div style="display:flex;flex-wrap:wrap;gap:4px;margin-top:4px">`+
      ab.map(a=>`<button data-ab="${esc(a.id)}" ${a.cooldown>0||a.cost>p.resource?'disabled':''} style="background:#2f4a6b" title="${a.cost} resource · ${a.baseCooldown} turn cooldown">${esc(a.name)} <small>${a.cooldown?a.cooldown+'t':a.cost+'r'}</small></button>`).join('')+`</div>`;
    const lock=()=>pan.querySelectorAll('button').forEach(x=>x.disabled=true);
    const on=(id,a,v)=>{const el=$(id);if(el)el.onclick=()=>{lock();run(this,a,v);};};
    on('a-atk','combat','ATTACK');on('a-def','combat','DEFEND');on('a-pot','combat','POTION');on('a-run','combat','FLEE');on('a-obj','objective','');
    pan.querySelectorAll('[data-ab]').forEach(b=>b.onclick=()=>{lock();run(this,'combat','ability:'+b.dataset.ab);});
    this.input.keyboard.on('keydown-A',()=>{if(!$('a-atk').disabled){lock();run(this,'combat','ATTACK');}});
  }
}

const startScene=game.mode==='TOWN'?'map':game.mode==='COMBAT'?'combat':TRAIL_MODES.includes(game.mode)?'trail':null;
if(!startScene){location.href='/';return;}
new Phaser.Game({type:Phaser.AUTO,parent:'game',width:W,height:H,scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_BOTH},scene:[{map:MapScene,trail:TrailScene,combat:CombatScene}[startScene],...[MapScene,TrailScene,CombatScene].filter(c=>c!=={map:MapScene,trail:TrailScene,combat:CombatScene}[startScene])],backgroundColor:'#14100e'});
})();
