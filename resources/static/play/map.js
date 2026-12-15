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
const TRAIL_MODES=['TRAIL','SHRINE','COMPLETE','DEFEAT'];
function go(scene){
  if(game.mode==='TOWN')scene.scene.start('map');
  else if(TRAIL_MODES.includes(game.mode))scene.scene.start('trail');
  else location.href='/';
}
async function run(scene,action,value){
  try{game=await api('/api/command',{version:game.version,action,value:value??''});go(scene);}
  catch(e){flash(e.message);if(e.status===409){game=await api('/api/game');go(scene);}}
}

class TrailScene extends Phaser.Scene{
  constructor(){super('trail');}
  preload(){if(!this.textures.exists('land'))this.load.svg('land','/landscape.svg');if(!this.textures.exists('hero'))this.load.svg('hero','/play/art/hero.svg',{width:96,height:96});}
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
    const text=game.mode==='SHRINE'?'A mossy spring and an abandoned supply cache. Choose one.'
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
    p.innerHTML=`<h2>${esc(route?.name||'Expedition')}</h2><p>${m==='TRAIL'?'Stop '+(room+1)+' of 5.':m==='COMPLETE'?'Expedition complete.':''} HP ${esc(game.player.health)}/${esc(game.player.maxHealth)}</p>`+
      (m==='TRAIL'?b('c-go',room===4?'Face the boss →':'Continue →',true)+b('c-town','Return to town')
      :m==='SHRINE'?b('c-spring','Drink · +45% health',true)+b('c-cache','Take supplies')
      :m==='COMPLETE'?b('c-town','Return to town →',true)
      :b('c-recover','Recover in town →',true));
    const on=(id,a,v)=>{const el=$(id);if(el)el.onclick=()=>{p.querySelectorAll('button').forEach(x=>x.disabled=true);run(this,a,v);};};
    on('c-go','continue');on('c-town','town');on('c-spring','spring');on('c-cache','cache');on('c-recover','recover');
  }
}

const startScene=game.mode==='TOWN'?'map':TRAIL_MODES.includes(game.mode)?'trail':null;
if(!startScene){location.href='/';return;}
new Phaser.Game({type:Phaser.AUTO,parent:'game',width:W,height:H,scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_BOTH},scene:startScene==='map'?[MapScene,TrailScene]:[TrailScene,MapScene],backgroundColor:'#14100e'});
})();
