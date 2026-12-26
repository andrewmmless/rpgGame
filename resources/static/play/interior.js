// Walk-in building interiors. A door on the overworld opens a room (painted backdrop, walkable floor);
// the way out is the doorway at the bottom centre. Part of the 2D client: plain scripts loaded in order by index.html.
// Which painted interior belongs to which painted building (Part 7, section G). Missing art falls back to a plain room.
const INTERIOR_FOR={
  'bldg-house-a':'int-cind-house','bldg-house-b':'int-cind-house','bldg-house-c':'int-cind-house',
  'bldg-inn':'int-cind-tavern','bldg-shop':'int-cind-shop','bldg-smithy':'int-cind-warehouse',
  'bldg-chapel':'int-cind-chapel','bldg-cathedral':'int-cind-chapel','bldg-keep':'int-cind-guild',
  'bldg-cind-royal-stable':'int-cind-royal-stable','bldg-cind-lodge':'int-cind-lodge','bldg-cind-market-hall':'int-cind-market-hall','bldg-cind-forge':'int-cind-forge','bldg-cind-guild-estate':'int-cind-guild-estate',
  'bldg-teahouse':'int-peaks-teahouse','bldg-herb-shop':'int-peaks-herbshop','bldg-sect-hall':'int-peaks-sect-hall',
  // Part 8/9 buildings and their rooms
  'bldg-peaks-alchemy':'int-peaks-alchemy','bldg-peaks-barracks':'int-peaks-barracks','bldg-peaks-bathhouse':'int-peaks-bathhouse','bldg-peaks-cloud-hall':'int-peaks-cloud-hall',
  'bldg-peaks-ferry-office':'int-peaks-ferry-office','bldg-peaks-guild':'int-peaks-guild','bldg-peaks-harbour-tavern':'int-peaks-harbour-tavern','bldg-peaks-inn':'int-peaks-inn',
  'bldg-peaks-mountain-shrine':'int-peaks-mountain-shrine','bldg-peaks-noodle-shop':'int-peaks-noodle-shop','bldg-peaks-shop':'int-peaks-shop','bldg-peaks-smithy':'int-peaks-smithy',
  'bldg-peaks-stable':'int-peaks-stable','bldg-peaks-temple':'int-peaks-temple','bldg-peaks-warehouse':'int-peaks-warehouse',
  'bldg-peaks-cottage-a':'int-peaks-house','bldg-peaks-cottage-b':'int-peaks-house','bldg-peaks-terrace-a':'int-peaks-house','bldg-peaks-terrace-b':'int-peaks-house',
  'bldg-cind-apothecary':'int-cind-apothecary','bldg-cind-bakery':'int-cind-bakery','bldg-cind-barracks':'int-cind-barracks','bldg-cind-cottage-a':'int-cind-cottage','bldg-cind-cottage-b':'int-cind-cottage',
  'bldg-cind-guildhall':'int-cind-keep-hall','bldg-cind-library':'int-cind-library','bldg-cind-stable':'int-cind-stable','bldg-cind-lighthouse':'int-cind-harbour-office',
  'bldg-cind-terrace-a':'int-cind-terrace','bldg-cind-terrace-b':'int-cind-terrace','bldg-cind-terrace-c':'int-cind-terrace','bldg-cind-tavern':'int-cind-tavern',
  'bldg-house':'int-peaks-house','bldg-house-2':'int-peaks-house','bldg-house-3':'int-peaks-house','bldg-pilgrim-inn':'int-peaks-teahouse','bldg-training-post':'int-peaks-dojo'
};
const DOOR_NAME={'bldg-peaks-alchemy':'the alchemy hall','bldg-peaks-barracks':'the barracks','bldg-peaks-bathhouse':'the bathhouse','bldg-peaks-cloud-hall':'the cloud hall','bldg-peaks-ferry-office':'the ferry office','bldg-peaks-guild':'the guild','bldg-peaks-harbour-tavern':'the harbour tavern','bldg-peaks-inn':'the inn','bldg-peaks-mountain-shrine':'the mountain shrine','bldg-peaks-noodle-shop':'the noodle shop','bldg-peaks-shop':'the shop','bldg-peaks-smithy':'the smithy','bldg-peaks-stable':'the stable','bldg-peaks-temple':'the temple','bldg-peaks-warehouse':'the warehouse','bldg-peaks-cottage-a':'a cottage','bldg-peaks-cottage-b':'a cottage','bldg-peaks-terrace-a':'a terrace house','bldg-peaks-terrace-b':'a terrace house',
  'bldg-cind-apothecary':'the apothecary','bldg-cind-bakery':'the bakery','bldg-cind-barracks':'the barracks','bldg-cind-cottage-a':'a cottage','bldg-cind-cottage-b':'a cottage','bldg-cind-guildhall':'the guildhall','bldg-cind-library':'the library','bldg-cind-stable':'the stable','bldg-cind-lighthouse':'the lighthouse','bldg-cind-terrace-a':'a terrace house','bldg-cind-terrace-b':'a terrace house','bldg-cind-terrace-c':'a terrace house','bldg-cind-tavern':'the tavern','bldg-inn':'the inn','bldg-shop':'the shop','bldg-smithy':'the smithy','bldg-chapel':'the chapel','bldg-cathedral':'the cathedral','bldg-keep':'the keep',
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
  preload(){kload(this);const d=this.registry.get('door')||{};if(d.int)artNeed(this,[d.int]);if(homeIs(d))artNeed(this,homeArt());}
  create(){
    // borrow the village panel code so a building can run its own inn / shop / elder menu
    for(const m of ['act','showPanel','peaksPanel','openPack','leaveVillage'])if(!this[m]&&(VillageScene.prototype[m]||TownScene.prototype[m]))this[m]=VillageScene.prototype[m]||TownScene.prototype[m];
    const d=this.d=this.registry.get('door')||{},cam=this.cameras.main;
    this.floor={x0:70,x1:W-70,y0:Math.round(H*.58),y1:H-26};
    const bg=d.int&&artReady(this,d.int)?artCover(this,d.int,0,0,W,H,{depth:-6}):null;
    if(!bg){this.add.rectangle(W/2,H/2,W,H,0x2a2018).setDepth(-6);this.add.rectangle(W/2,H*.8,W-140,H*.4,0x5a4330).setDepth(-5);}
    this.add.rectangle(W/2,H-4,120,8,0xffe08a,.5).setDepth(1); // the doorway
    this.add.text(W/2,H-20,'▼ Leave',{fontFamily:UFONT,fontSize:'13px',fontStyle:'bold',color:'#ffe9b0',stroke:'#000',strokeThickness:3}).setOrigin(.5).setDepth(1);
    this.add.text(12,126,(d.town?d.town+' · ':'')+(homeIs(d)?'Your home':d.name||'Inside'),{fontFamily:UFONT,fontSize:'16px',color:'#ffe08a',stroke:'#000',strokeThickness:4}).setDepth(60);
    this.hshadow=this.add.ellipse(W/2,H-38+24,36,12,0x000000,.38).setDepth(9);
    this.hero=heroImg(this,W/2,H-60,60).setDepth(10);
    this.keys=this.input.keyboard.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT');
    this.leaving=false;this.places=[];
    this.vid=d.vid||null;this.V=d.vid?VILLAGES[d.vid]:null;this.svc=d.svc&&(d.cap||(this.V&&this.V[SERVICE_KEY[d.svc]]))?d.svc:null;
    // counters: the main service, plus the noticeboard in the keep's guild hall
    this.counters=[];
    if(this.svc)this.counters.push({svc:this.svc,x:W/2,y:this.floor.y0+16,who:d.cap?CAPITAL_WHO[this.svc]:this.V[SERVICE_KEY[this.svc]].who});
    if(d.cap&&this.svc==='barracks'){this.counters[0].x=W*.58;this.counters.push({svc:'board',x:W*.3,y:this.floor.y0+16,who:'The noticeboard'});}
    if(d.academy)this.counters.push(...ACADEMY_HALL.map(([x,screen,who,verb])=>({svc:'academy-'+screen,screen,x:W*x,y:this.floor.y0+16,who,verb})));
    this.home=d.visit||homeIs(d)||homeForSale(d)?new HomeRoom(this):null;
    this.counters.forEach(c=>{
      c.glow=this.add.ellipse(c.x,c.y+8,90,22,0xffe08a,.35).setDepth(2);this.tweens.add({targets:c.glow,alpha:.12,yoyo:true,repeat:-1,duration:700});
      this.add.text(c.x,c.y-34,'✦ '+c.who,{fontFamily:UFONT,fontSize:'14px',fontStyle:'bold',color:'#ffe9b0',stroke:'#000',strokeThickness:4}).setOrigin(.5).setDepth(3);});
    setupInteract(this,()=>{const c=this.nearCounter();if(this.home?.carry){this.home.use();return;}if(c?.screen){this.openNow();showScreen(this,c.screen);}else if(c?.svc.startsWith('home-')){this.openNow();this.near=c.svc;this.home.reading=null;this.home.panel(c.svc);}else if(this.home?.near()&&!this.atDoor()){this.home.use();}else if(c){this.openNow();this.near=c.svc;this.showPanel(c.svc);}else if(this.nearDoor())this.leave();},()=>this.leave());
    this.refreshHint=()=>this.registry.set('hint',this.home?.carry?this.home.hint():this.nearCounter()?this.nearCounter().verb||'Talk to '+this.nearCounter().who:this.home?.hint()&&!this.atDoor()?this.home.hint():this.nearDoor()?'Leave':'');
    cam.fadeIn(250,0,0,0);
    this.registry.set('noNav',true);
    this.events.once('shutdown',()=>this.registry.set('noNav',false));
  }
  /** The counter you stand at: the closest one, unless a piece of your furniture is closer still. */
  nearCounter(){
    const far=c=>Math.hypot(this.hero.x-c.x,this.hero.y-c.y-24),c=(this.counters||[]).filter(q=>far(q)<95).sort((a,b)=>far(a)-far(b))[0]||null,p=c&&this.home?.near();
    return p&&Math.hypot(this.hero.x-p.px,this.hero.y+24-p.py)<far(c)?null:c;
  }
  atDoor(){return this.nearDoor()&&Math.abs(this.hero.x-W/2)<34;} // right in the doorway, leaving wins over furniture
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
      const ox=this.hero.x,oy=this.hero.y,nx=Phaser.Math.Clamp(ox+dx/n*v,f.x0,f.x1),ny=Phaser.Math.Clamp(oy+dy/n*v,f.y0,f.y1),H0=this.home;
      if(!H0?.blocked(nx,ny,ox,oy)){this.hero.x=nx;this.hero.y=ny;}else if(!H0.blocked(nx,oy,ox,oy))this.hero.x=nx;else if(!H0.blocked(ox,ny,ox,oy))this.hero.y=ny; // slide along furniture
      if(dx)this.hero.setFlipX(dx<0);}
    this.hshadow.setPosition(this.hero.x,this.hero.y+22);
    if(this.home?.mine||this.home?.guest){this.home.step();const dp=5+(this.hero.y+24)/1000;this.hero.setDepth(dp);this.hshadow.setDepth(4.9);}
    const nc=this.nearCounter(),near=(this.home?.near()?.n??'')+(nc?nc.svc:'')+(this.nearDoor()?this.atDoor()?'|in':'|door':'');if(near!==this._near){this._near=near;this.refreshHint();}
  }
}
