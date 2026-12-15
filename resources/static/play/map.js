// Wayfarer 2D client prototype: a walkable Cindergard region map.
// Reads state from /api/game and sends the same commands as the classic UI.
(async function(){
const W=1000,H=620;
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
const nodes=[{id:'CAPITAL',kind:'capital',label:'Cindergard',...px([50,48]),open:true}];
game.regions.forEach((r,i)=>nodes.push({id:r.id,kind:'region',label:r.name,region:r,...px(regionPos[i]),open:r.unlocked}));
(game.gathering||[]).forEach((g,i)=>nodes.push({id:g.id,kind:'gather',label:gatherNames[i],g,...px(gatherPos[i]),open:g.open}));

class MapScene extends Phaser.Scene{
  constructor(){super('map');}
  preload(){this.load.svg('atlas','/kingdom-map.svg',{width:W,height:H});}
  create(){
    this.add.image(W/2,H/2,'atlas').setDisplaySize(W,H);
    const g=this.add.graphics();g.lineStyle(3,0x8a6a4a,.7);
    const cap=nodes[0];
    nodes.slice(1).forEach(n=>{g.lineBetween(cap.x,cap.y,n.x,n.y);});
    this.nodeObjs=nodes.map(n=>{
      const col=n.kind==='capital'?0xe8a35a:n.open?(n.kind==='region'?0xc0392b:0x4f8f4a):0x555555;
      const c=this.add.circle(n.x,n.y,n.kind==='capital'?20:15,col).setStrokeStyle(3,0xf3e6d3).setInteractive({useHandCursor:true});
      const t=this.add.text(n.x,n.y+26,n.label+(n.open?'':' 🔒'),{fontFamily:'Georgia',fontSize:'15px',color:'#fff',stroke:'#000',strokeThickness:4}).setOrigin(.5,0);
      c.on('pointerdown',()=>this.walkTo(n));return {n,c,t};});
    this.hero=this.add.container(cap.x,cap.y);
    this.hero.add([this.add.circle(0,0,9,0x3b82f6).setStrokeStyle(2,0xffffff),this.add.text(0,-2,'♞',{fontSize:'14px',color:'#fff'}).setOrigin(.5)]);
    this.hero.setDepth(10);this.at=cap;this.moving=false;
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
    this.moving=true;$('panel').style.display='none';
    const step=()=>{const next=path.shift();
      if(!next){this.moving=false;this.at=n;this.arrive(n);return;}
      const d=Phaser.Math.Distance.Between(this.hero.x,this.hero.y,next.x,next.y);
      this.tweens.add({targets:this.hero,x:next.x,y:next.y,duration:d*3.2,ease:'Sine.easeInOut',onComplete:step});};
    step();
  }
  arrive(n){this.showPanel(n);}
  showPanel(n){
    const p=$('panel');p.style.display='block';
    const inTown=game.mode==='TOWN';
    if(n.kind==='capital'){
      p.innerHTML=`<h2>Cindergard</h2><p>The capital: inn, forge, market and guild. ${inTown?'':'You are away on an expedition.'}</p><button id="go-town">Enter the capital</button>`;
      $('go-town').onclick=()=>location.href='/';
    }else if(n.kind==='gather'){
      p.innerHTML=`<h2>${esc(n.label)}</h2><p>${n.open?'Profession level '+esc(n.g.level)+'. Gathering still runs in the classic view for now.':'Story locked.'}</p><button id="go-classic" ${n.open?'':'disabled'}>Open in classic view</button>`;
      $('go-classic').onclick=()=>location.href='/';
    }else{
      const r=n.region,routes=(game.routes||[]).filter(x=>x.area===r.id);
      const cur=routes.find(x=>x.unlocked&&!x.complete)||routes.filter(x=>x.unlocked).at(-1);
      p.innerHTML=`<h2>${esc(r.name)}</h2><p>Recommended levels ${esc(r.minLevel)}–${esc(r.maxLevel)} · ${r.unlocked?'Route open':'Story locked'}</p>`+
        (cur?`<p><strong>${esc(cur.name)}</strong><br><small>${cur.complete?'Patrol route':esc(cur.mission)}</small></p><button id="setout" ${inTown?'':'disabled'}>${cur.complete?'Hunt':'Set out'} →</button>${inTown?'':'<p><small>Finish your current expedition first.</small></p>'}`:'<p>This passage is held by monsters.</p>');
      const b=$('setout');if(b)b.onclick=async()=>{b.disabled=true;
        try{game=await api('/api/command',{version:game.version,action:'adventure',value:cur.area+':'+cur.index});location.href='/';}
        catch(e){flash(e.message);if(e.status===409)game=await api('/api/game');b.disabled=false;}};
    }
  }
}
new Phaser.Game({type:Phaser.AUTO,parent:'game',width:W,height:H,scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_BOTH},scene:MapScene,backgroundColor:'#14100e'});
})();
