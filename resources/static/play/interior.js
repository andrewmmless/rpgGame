// Walk-in building interiors. A door on the overworld opens a room (painted backdrop, walkable floor);
// the way out is the doorway at the bottom centre. Part of the 2D client: plain scripts loaded in order by index.html.
// Which painted interior belongs to which painted building (Part 7, section G). Missing art falls back to a plain room.
const INTERIOR_FOR={
  'bldg-house-a':'int-cind-house','bldg-house-b':'int-cind-house','bldg-house-c':'int-cind-house',
  'bldg-inn':'int-cind-tavern','bldg-shop':'int-cind-shop','bldg-smithy':'int-cind-warehouse',
  'bldg-chapel':'int-cind-chapel','bldg-cathedral':'int-cind-chapel','bldg-keep':'int-cind-guild',
  'bldg-cind-royal-stable':'int-cind-royal-stable','bldg-cind-lodge':'int-cind-lodge','bldg-cind-market-hall':'int-cind-market-hall','bldg-cind-forge':'int-cind-forge','bldg-cind-guild-estate':'int-cind-guild-estate',
  'bldg-teahouse':'int-peaks-teahouse','bldg-herb-shop':'int-peaks-herbshop','bldg-sect-hall':'int-peaks-sect-hall',
  'bldg-house':'int-peaks-house','bldg-house-2':'int-peaks-house','bldg-house-3':'int-peaks-house','bldg-pilgrim-inn':'int-peaks-teahouse','bldg-training-post':'int-peaks-dojo'
};
const DOOR_NAME={'bldg-inn':'the inn','bldg-shop':'the shop','bldg-smithy':'the smithy','bldg-chapel':'the chapel','bldg-cathedral':'the cathedral','bldg-keep':'the keep',
  'bldg-teahouse':'the teahouse','bldg-herb-shop':'the herb shop','bldg-sect-hall':'the sect hall','bldg-training-post':'the training hall','bldg-pilgrim-inn':'the pilgrim inn'};
// Which village service a painted building hosts (the same panels the village scene opens).
const VILLAGE_SERVICE={'bldg-inn':'vinn','bldg-shop':'vshop','bldg-chapel':'velder','bldg-teahouse':'vinn','bldg-herb-shop':'vshop','bldg-sect-hall':'velder'};
const SERVICE_KEY={vinn:'inn',vshop:'shop',velder:'elder'};
// Villages are part of the open map: you walk up to a building and go in. The old separate village screen is no longer entered by walking onto the village.
const OPEN_VILLAGES=true,OPEN_CAPITAL=true;
// The capital's buildings and the service each one hosts (same panels the capital town scene opened).
const CAPITAL_SERVICE={'bldg-keep':'barracks','bldg-inn':'inn','bldg-cind-market-hall':'market','bldg-cind-forge':'forge','bldg-cind-guild-estate':'guild-estate','bldg-cind-royal-stable':'stable','bldg-cind-lodge':'lodge'};
const CAPITAL_WHO={barracks:'Captain Elin',inn:'Mara, innkeeper',market:'Nell, herbalist',forge:'Iven, blacksmith','guild-estate':'Guild steward',stable:'The stablemaster',lodge:'Lodge host'};
const CAPITAL_DOOR_NAME={'bldg-cind-royal-stable':'the royal stable','bldg-cind-lodge':'the lodge','bldg-cind-market-hall':'the market hall','bldg-cind-forge':'the forge','bldg-cind-guild-estate':'the guild estate'};
const doorLabel=(art,cap)=>(cap&&CAPITAL_DOOR_NAME[art])||DOOR_NAME[art]||'a house';
class InteriorScene extends Phaser.Scene{
  constructor(){super('interior');}
  preload(){kload(this);const d=this.registry.get('door')||{};if(d.int)artNeed(this,[d.int]);}
  create(){
    // borrow the village panel code so a building can run its own inn / shop / elder menu
    for(const m of ['act','showPanel','peaksPanel','openPack','leaveVillage'])if(!this[m]&&(VillageScene.prototype[m]||TownScene.prototype[m]))this[m]=VillageScene.prototype[m]||TownScene.prototype[m];
    const d=this.d=this.registry.get('door')||{},cam=this.cameras.main;
    this.floor={x0:70,x1:W-70,y0:Math.round(H*.58),y1:H-26};
    const bg=d.int&&artReady(this,d.int)?artCover(this,d.int,0,0,W,H,{depth:-6}):null;
    if(!bg){this.add.rectangle(W/2,H/2,W,H,0x2a2018).setDepth(-6);this.add.rectangle(W/2,H*.8,W-140,H*.4,0x5a4330).setDepth(-5);}
    this.add.rectangle(W/2,H-4,120,8,0xffe08a,.5).setDepth(1); // the doorway
    this.add.text(W/2,H-20,'▼ Leave',{fontFamily:UFONT,fontSize:'13px',fontStyle:'bold',color:'#ffe9b0',stroke:'#000',strokeThickness:3}).setOrigin(.5).setDepth(1);
    this.add.text(12,104,(d.town?d.town+' · ':'')+(d.name||'Inside'),{fontFamily:UFONT,fontSize:'16px',color:'#ffe08a',stroke:'#000',strokeThickness:4}).setDepth(60);
    this.hshadow=this.add.ellipse(W/2,H-38+24,36,12,0x000000,.38).setDepth(9);
    this.hero=heroImg(this,W/2,H-60,60).setDepth(10);
    this.keys=this.input.keyboard.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT');
    this.leaving=false;this.places=[];
    this.vid=d.vid||null;this.V=d.vid?VILLAGES[d.vid]:null;this.svc=d.svc&&(d.cap||(this.V&&this.V[SERVICE_KEY[d.svc]]))?d.svc:null;
    // counters: the main service, plus the noticeboard in the keep's guild hall
    this.counters=[];
    if(this.svc)this.counters.push({svc:this.svc,x:W/2,y:this.floor.y0+16,who:d.cap?CAPITAL_WHO[this.svc]:this.V[SERVICE_KEY[this.svc]].who});
    if(d.cap&&this.svc==='barracks'){this.counters[0].x=W*.58;this.counters.push({svc:'board',x:W*.3,y:this.floor.y0+16,who:'The noticeboard'});}
    this.counters.forEach(c=>{
      c.glow=this.add.ellipse(c.x,c.y+8,90,22,0xffe08a,.35).setDepth(2);this.tweens.add({targets:c.glow,alpha:.12,yoyo:true,repeat:-1,duration:700});
      this.add.text(c.x,c.y-34,'✦ '+c.who,{fontFamily:UFONT,fontSize:'14px',fontStyle:'bold',color:'#ffe9b0',stroke:'#000',strokeThickness:4}).setOrigin(.5).setDepth(3);});
    setupInteract(this,()=>{const c=this.nearCounter();if(c){this.openNow();this.near=c.svc;this.showPanel(c.svc);}else if(this.nearDoor())this.leave();},()=>this.leave());
    this.refreshHint=()=>this.registry.set('hint',this.nearCounter()?'Talk to '+this.nearCounter().who:this.nearDoor()?'Leave':'');
    cam.fadeIn(250,0,0,0);
    this.registry.set('noNav',true);
    this.events.once('shutdown',()=>this.registry.set('noNav',false));
  }
  nearCounter(){return (this.counters||[]).find(c=>Math.hypot(this.hero.x-c.x,this.hero.y-c.y-24)<95)||null;}
  nearDoor(){return this.hero.y>H-70&&Math.abs(this.hero.x-W/2)<90;}
  leave(){
    if(this.leaving)return;this.leaving=true;
    this.registry.set('resume',this.d.from||{k:'map',x:0,y:0});
    this.cameras.main.fadeOut(200,0,0,0);
    this.time.delayedCall(210,()=>this.scene.start(this.d.from?.k||'map'));
  }
  update(time,dt){
    if(this.leaving||!this.hero||this.open)return;
    const k=this.keys,dx=(k.RIGHT.isDown||k.D.isDown)-(k.LEFT.isDown||k.A.isDown),dy=(k.DOWN.isDown||k.S.isDown)-(k.UP.isDown||k.W.isDown);
    if(dx||dy){const n=Math.hypot(dx,dy),v=190*dt/1000,f=this.floor;
      this.hero.x=Phaser.Math.Clamp(this.hero.x+dx/n*v,f.x0,f.x1);this.hero.y=Phaser.Math.Clamp(this.hero.y+dy/n*v,f.y0,f.y1);
      if(dx)this.hero.setFlipX(dx<0);}
    this.hshadow.setPosition(this.hero.x,this.hero.y+22);
    const nc=this.nearCounter(),near=(nc?nc.svc:'')+(this.nearDoor()?'|door':'');if(near!==this._near){this._near=near;this.refreshHint();}
  }
}
