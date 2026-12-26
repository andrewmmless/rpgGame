// Scene routing (go/run) and the route walking scene.
// Part of the 2D client: plain scripts loaded in order by index.html, sharing globals. boot.js starts the game.
// Pick the right 2D scene for the current game mode; combat and other screens stay in the classic UI for now.
const TRAIL_MODES=['TRAIL','SHRINE','COMPLETE','DEFEAT','OBJECTIVE'];
let lastLevel=1; // set by boot.js
function go(scene){
  if(game.player.level>lastLevel){FX.sfx('level');FX.banner('LEVEL UP!','You reached level '+game.player.level);}
  lastLevel=game.player.level;
  if(game.mode==='TOWN')homeScene(scene);
  else if(game.mode==='COMBAT')scene.scene.start(game.action?'route':'combat'); // real-time fights happen on the road itself
  else if(TRAIL_MODES.includes(game.mode))scene.scene.start('route');
  else location.href='/?classic=1';
}
async function run(scene,action,value){
  const returningToEmberwick=action==='town' && game.mode==='COMPLETE' &&
    game.route?.name==='Old Timberline';

  const wasCombat=game.mode==='COMBAT'&&game.enemy;
  if(wasCombat)scene.registry.set('prevCombat',{name:game.enemy.name,eh:game.enemy.health,ph:game.player.health,pr:game.player.resource,act:String(value||'')});
  if(action==='combat'&&scene.heroSprite&&scene.enemySprite){
    const h=scene.heroSprite,e=scene.enemySprite,v=String(value||'');let wait=0;
    if(v==='DEFEND'){const r=scene.add.circle(h.x,h.y,64,0x66aaff,.25).setStrokeStyle(5,0x9ad0ff).setDepth(15);scene.tweens.add({targets:r,scale:1.6,alpha:0,duration:520});FX.sfx('click');wait=320;}
    else if(v==='POTION'){FX.burst(scene,h.x,h.y-20,0x7bff9a,26,200);wait=320;}
    else if(v!=='FLEE'){scene.tweens.add({targets:h,x:e.x-160,duration:150,yoyo:true,hold:70,ease:'Quad.easeOut'});if(v.startsWith('ability:'))FX.burst(scene,e.x,e.y,FX.spellColor?FX.spellColor(v):0xffd24a,24,300);wait=340;}
    if(wait)await new Promise(r=>setTimeout(r,wait));
  }
  try{
    game=await api('/api/command',{version:game.version,action,value:value??''});
    if(returningToEmberwick && game.mode==='TOWN'){
      scene.registry.set('village','hearthglen');
      scene.scene.start('village');
      return;
    }
    if(wasCombat&&game.mode!=='COMBAT'&&scene.enemySprite&&action==='combat'&&value!=='FLEE'){
      if(game.mode==='DEFEAT'){FX.sfx('defeat');scene.cameras.main.shake(400,.01);scene.tweens.add({targets:scene.heroSprite,angle:90,alpha:.3,y:scene.heroSprite.y+30,duration:700,onComplete:()=>go(scene)});return;}
      beastNote({name:scene.registry.get('prevCombat')?.name||''},true);FX.sfx('victory');FX.burst(scene,scene.enemySprite.x,scene.enemySprite.y,0xffd24a,40,380);
      scene.tweens.add({targets:scene.enemySprite,alpha:0,scale:scene.enemySprite.scale*.4,angle:25,duration:800,onComplete:()=>go(scene)});return;
    }
    go(scene);
  }
  catch(e){
    flash(e.message);
    // A lost response can mean the command already succeeded. Reconcile
    // with a read before restoring movement or unlocking combat controls.
    if (e.status === 409 || scene instanceof RouteScene || wasCombat) {
      try {
        game = await api('/api/game');
      } catch (refreshError) {
        flash(refreshError.message);
      }
      if (scene.scene.isActive()) go(scene);
    }
  }
}

// How each region's road is dressed: ground painting, small plants, trees or rocks behind, and the colour of the worn path.
const STAGE={WHISPERING_WOODS:['woods','woods','kings-forest',0x7a5a38],STONEFANG_CAVES:['highland-rock','highland-rock','stonefang',0x4a4048],
  FORGOTTEN_RUINS:['heath','heath','lanternfall',0x5c5648],DRAGONS_SPIRE:['barrens','barrens','ashwatch',0x5a4440],CLOUDFOOT_VALLEY:['cloudfoot','cloudfoot','cloudfoot',0x9a8a6a],
  JADE_RIVER_GORGES:['jade-gorge','jade-gorge','jade-gorge',0x8a806a],SECT_PEAKS:['sect-stone','sect-stone','sect-peaks',0x8c8884],HEAVENS_RIDGE:['ridge','ridge','heavens-ridge',0x8e8c92],
  // the Wilds borrow painted ground until their own art arrives
  MOSSFALL_WOOD:['woods','woods','kings-forest',0x6a5c34],WINDSEA_PLAINS:['heath','heath','kings-forest',0x8a7a48],WHITEPINE_TAIGA:['ridge','ridge','heavens-ridge',0x8a8c98],HEARTWOOD:['cloudfoot','woods','lanternfall',0x5a5440]};
const stageArt=area=>{const s=STAGE[area];return s?['ground-v3-'+s[0],'ground-v3-objects-'+s[1],'scenery-'+s[2]]:[];};
/** The road as a place: one painted ground, a worn path with ragged soft edges, scenery standing behind it and plants in
 *  front. False when the pictures are not in yet, so the old tiles are drawn. */
function stageRoad(scene,area,top,bottom,WW,WH,seed,stops){
  const [gn,on,sn]=stageArt(area);if(!gn||!artReady(scene,gn)||!artReady(scene,on)||!artReady(scene,sn))return false;
  const rnd=new Phaser.Math.RandomDataGenerator(['stage'+seed]);
  scene.add.tileSprite(0,top-4,WW,WH-top+4,artKey(gn)).setOrigin(0).setDepth(.5);
  const key='stage-path-'+area,pw=512,ph=bottom-top+40;
  if(!scene.textures.exists(key)){
    const c=scene.textures.createCanvas(key,pw,ph),x=c.getContext(),col=Phaser.Display.Color.IntegerToColor(STAGE[area][3]),rgb=col.red+','+col.green+','+col.blue;
    // whole waves across the width, so the strip repeats without a seam
    const wave=(px,a,b,off)=>Math.sin(px/pw*Math.PI*2*a+off)*5+Math.sin(px/pw*Math.PI*2*b+off*2)*3;
    for(let px=0;px<pw;px+=2){const t=18+wave(px,2,7,1),d=ph-18+wave(px,3,5,4),g=x.createLinearGradient(0,t-14,0,d+14),e=28/(d-t+28);
      g.addColorStop(0,'rgba('+rgb+',0)');g.addColorStop(e,'rgba('+rgb+',.68)');g.addColorStop(.5,'rgba('+rgb+',.8)');g.addColorStop(1-e,'rgba('+rgb+',.68)');g.addColorStop(1,'rgba('+rgb+',0)');x.fillStyle=g;x.fillRect(px,t-14,2,d-t+28);}
    for(let i=0;i<420;i++){const px=rnd.between(4,pw-8),py=rnd.between(24,ph-26),v=rnd.frac();x.fillStyle=v<.5?'rgba(30,20,10,.22)':'rgba(255,240,215,.16)';x.beginPath();x.ellipse(px,py,rnd.between(1,4),rnd.between(1,2),0,0,7);x.fill();}
    c.refresh();
  }
  scene.add.tileSprite(0,top-20,WW,ph,key).setOrigin(0).setDepth(.6);
  const frames=(n,w,h,count)=>{const t=scene.textures.get(artKey(n));for(let i=0;i<count;i++)if(!t.has('s'+i))t.add('s'+i,0,i*w,0,w,h);return artKey(n);};
  const back=frames(sn,64,72,6),small=frames(on,64,64,8);
  // behind the road: two rows of scenery hide where the painting meets the ground; gaps are left at the stops' gates
  for(const [y,lo,hi,step,tint] of [[top-22,1.4,2,110,0x9aa6a8],[top+4,1.7,2.7,190,0xffffff]])
    for(let x=rnd.between(0,80);x<WW;x+=rnd.between(step*.6,step*1.4)){const sc=rnd.realInRange(lo,hi);if(y>top&&stops.some(s=>Math.abs(s-x)<150))continue;
      scene.add.image(x,y+rnd.between(-6,8),back,'s'+rnd.between(0,5)).setOrigin(.5,1).setScale(sc).setFlipX(rnd.frac()<.5).setTint(tint).setDepth(2+(y>top?.5:0));}
  for(let x=20;x<WW;x+=rnd.between(40,100)){const near=rnd.frac()<.45,y=near?rnd.between(WH-70,WH+10):rnd.between(bottom+14,bottom+64);
    scene.add.image(x,y,small,'s'+rnd.between(0,7)).setOrigin(.5,1).setScale(near?rnd.realInRange(1.1,1.6):rnd.realInRange(.6,1)).setFlipX(rnd.frac()<.5).setDepth(near?11:2);}
  for(let x=60;x<WW;x+=rnd.between(130,300))scene.add.image(x,rnd.between(top+2,top+16),small,'s'+rnd.between(0,7)).setOrigin(.5,1).setScale(rnd.realInRange(.6,.95)).setDepth(3);
  return true;
}

// Expedition road: a walkable scrolling route. Encounters are visible on the road; walking into one starts the fight.
class RouteScene extends Phaser.Scene{
  constructor(){super('route');}
  preload(){kload(this);artLater(this,[...fxNames(),'fx-dust-step','fx-dodge-trail','fx-perfect-dodge','fx-counter','fx-enemy-windup']);artNeed(this,[...stageArt(game.area||(inPeaks()?'CLOUDFOOT_VALLEY':'WHISPERING_WOODS')),backdropName(),...(game.enemy&&game.mode==='COMBAT'?enemyArtAll(game.enemy.name,enemyKind(game.enemy.name)):[]),...(game.nextEnemy?enemyArtAll(game.nextEnemy,enemyKind(game.nextEnemy)):[]),...(game.route?.guardian?enemyArtAll(game.route.guardian,enemyKind(game.route.guardian)):[]),...(game.enemy?.elite?['enemy-elite-glow']:[]),...(game.action?['ui-telegraph-ring','ui-damage-digits','ui-flow-pips']:[]),...routeTileNames()]);if(!this.textures.exists('cloud'))this.load.svg('cloud','/play/art/cloud.svg',{width:320,height:120});}
  // the painted region behind the road: mirrored copies side by side, scrolling slower than the road
  paintSky(bottom,WW){
    const n=backdropName();if(!artReady(this,n))return false;
    const f=ART_FILES[n],sc=bottom/f.h,tw=f.w*sc,par=.35,need=(WW-CW)*par+CW;
    for(let i=0,x=0;x<need;i++,x+=tw)this.add.image(x,bottom,artKey(n)).setOrigin(0,1).setScale(sc).setFlipX(i%2===1).setScrollFactor(par,1).setDepth(1);
    const key='rt-fade-'+CW;if(!this.textures.exists(key)){const c=this.textures.createCanvas(key,CW,60),x=c.getContext(),g=x.createLinearGradient(0,0,0,60);g.addColorStop(0,'rgba(20,16,14,0)');g.addColorStop(1,'rgba(20,16,14,.55)');x.fillStyle=g;x.fillRect(0,0,CW,60);c.refresh();}
    this.add.image(0,bottom-60,key).setOrigin(0).setScrollFactor(0,1).setDepth(1);
    return true;
  }
  // painted ground tiles: the road band and the verge below it
  paintGround(top,bottom,WW,WH){
    const [gs,gc,rs,rc]=ROUTE_TILES[routeTileKey()],gk=tileTexture(this,gs,gc,4,4,128),rk=tileTexture(this,rs,rc,4,2,(bottom-top)/2);
    if(!gk||!rk)return false;
    this.add.tileSprite(0,bottom,WW,WH-bottom,gk).setOrigin(0).setDepth(.5);
    this.add.tileSprite(0,top,WW,bottom-top,rk).setOrigin(0).setDepth(.6);
    const g=this.add.graphics().setDepth(.7);g.fillStyle(0x000000,.28).fillRect(0,bottom,WW,6).fillStyle(0x000000,.12).fillRect(0,bottom+6,WW,10);
    return true;
  }
  create(){
    const route=game.route||{},room=Math.min(game.room||0,4),live=game.mode==='COMBAT'&&!!game.action,area=live&&!game.route?.name&&inPeaks()?'CLOUDFOOT_VALLEY':game.area||(inPeaks()?'CLOUDFOOT_VALLEY':'WHISPERING_WOODS'),shrine=['SHRINE','OBJECTIVE','COMPLETE','DEFEAT'].includes(game.mode),mo=game.missionObjective;
    const S=48,COLS=90,WW=COLS*S,WH=H,xs=[820,1580,2340,3100,3880],ROAD0=8,ROAD1=10;
    this.WW=WW;this.xs=xs;this.room=room;this.shrine=shrine;this.trig=false;this.puff=0;
    this.walk = new WalkSpace(60, ROAD0*S+30, xs[room]-70, (ROAD1+1)*S+50);
    this.foe = null;
    this.live = null; // a restarted scene keeps its fields: drop the finished fight, or update() keeps feeding it and the hero cannot move
    this.open = false;
    FX.enter(this,'route',null);
    const rnd=new Phaser.Math.RandomDataGenerator(['road'+(route.name||area)]);
    const BIOME={WHISPERING_WOODS:{tint:0xffffff,ov:0x0c1a0c,oa:.08,spark:0xcfe88a,kind:'wolf'},STONEFANG_CAVES:{tint:0x9a98b4,ov:0x120c1c,oa:.3,spark:0xffb870,kind:'spider'},FORGOTTEN_RUINS:{tint:0xb4b8a4,ov:0x0c1620,oa:.28,spark:0x9ad8ff,kind:'skeleton'},DRAGONS_SPIRE:{tint:0xc29a9a,ov:0x240c10,oa:.34,spark:0xff9a4a,kind:'winged'},CLOUDFOOT_VALLEY:{tint:0xc8dcd0,ov:0x1c2a3a,oa:.12,spark:0xffffff,kind:'wolf'}}[area]||{tint:0xffffff,ov:0,oa:0,spark:0xffffff,kind:'wolf'};
    this.biome=BIOME;
    const tile = sceneryTiles(this, 0, BIOME.tint);
    const rows=Math.ceil(WH/S);
    for(let y=0;y<rows;y++)for(let x=0;x<COLS;x++){
      const road=y>=ROAD0&&y<=ROAD1,edge=road&&(y===ROAD0||y===ROAD1);
      if(road)tile(x,y,edge?(y===ROAD0?13:37):(rnd.frac()<.18?39+rnd.between(0,3):25),0);
      else if(area==='STONEFANG_CAVES'){if(y<2)tile(x,y,40,0,'kd',0x8a8698);else{const r=rnd.frac();this.add.rectangle(x*S+S/2,y*S+S/2,S,S,r<.3?0x2c2934:r<.6?0x322e3a:0x38343f).setDepth(0);if(r<.35)this.add.rectangle(x*S+rnd.between(6,40),y*S+rnd.between(6,40),rnd.between(3,7),3,0x4a4654).setDepth(0);}} // dark slate cave floor, rock wall above
      else{const r=rnd.frac();tile(x,y,r<.07?1:r<.12?2:0,0);}
    }
    const painted=this.paintSky(ROAD0*S+2,WW),staged=painted&&stageRoad(this,area,ROAD0*S,(ROAD1+1)*S,WW,WH,route.name||area,xs),ground=staged||this.paintGround(ROAD0*S,(ROAD1+1)*S,WW,WH);
    for(let i=0;i<(staged?0:260);i++){
      const x=rnd.between(0,COLS-1),y=rnd.between(0,rows-2);
      if(y>=ROAD0-1&&y<=ROAD1)continue;
      if(painted&&y<ROAD0||ground&&y>ROAD1)continue;
      if(xs.some(sx=>Math.abs(sx-x*S)<110&&y>=ROAD0-3&&y<=ROAD1+3))continue;
      const k=rnd.between(0,3);
      if(area==='WHISPERING_WOODS'){tile(x,y,k===0?3:k===1?4:k===2?27:28,2);if(k<2)tile(x,y+1,k===0?15:16,2);}
      else if(area==='STONEFANG_CAVES'){if(y<2)continue;const g=this.add.graphics().setDepth(2),bx=x*S+24,by=y*S+30,w=18+k*6;g.fillStyle(0x000000,.35).fillEllipse(bx+4,by+12,w*1.6,10);g.fillStyle(0x5a5666).fillEllipse(bx,by,w*1.5,w);g.fillStyle(0x76728a).fillEllipse(bx-w*.2,by-w*.2,w*.8,w*.45);}
      else if(area==='CLOUDFOOT_VALLEY'){if(k<2){tile(x,y,k?27:28,2,'kt',0x5f7f78);}else{tile(x,y,43,2,'kt',0xb0b4bc);}}
      else if(area==='FORGOTTEN_RUINS'){tile(x,y,k%2?64:65,2,'kd',0xb8c4b0);if(k===0)tile(x,y-1,64,2,'kd',0xb8c4b0);}
      else{tile(x,y,43,2);if(k<2)tile(x+1,y,k?27:28,2,'kt',0x9a6a6a);}
    }
    this.add.rectangle(WW/2,WH/2,WW,WH,BIOME.ov,BIOME.oa).setDepth(30);
    if(area==='CLOUDFOOT_VALLEY')for(let i=0;i<(staged?3:6);i++)this.add.rectangle(WW/2,80+i*110,WW,26,0xffffff,.07+.03*(i%2)).setDepth(31); // mountain mist
    // start sign: walk here and press Enter to return to town
    const duel=live&&!route.name; // trials, the Vigil, rivals and lessons are not a walk: no road signs
    this.signX=150;if(!duel)this.add.text(this.signX,ROAD0*S+10,'◀',{fontSize:'30px',color:'#ffe08a',stroke:'#000',strokeThickness:5}).setOrigin(.5).setDepth(5);
    if(!duel)this.add.text(this.signX,ROAD0*S-22,'Back to camp',{fontFamily:UFONT,fontSize:'15px',color:'#fff',stroke:'#000',strokeThickness:4}).setOrigin(.5).setDepth(5);
    // stops
    const names=['Departure','Front line','Waystation','Final approach','Guardian'];
    xs.forEach((sx,i)=>{
      if(duel&&i!==room)return;
      const y=ROAD0*S+S*1.5;
      if(i<room||((game.mode==='OBJECTIVE'||game.mode==='COMPLETE')&&i===room)){this.add.text(sx,y+36,'✔',{fontSize:'26px',color:'#7bff9a',stroke:'#000',strokeThickness:5}).setOrigin(.5).setDepth(5);return;}
      if(i===2){ // waystation: campfire and spring
        this.add.rectangle(sx,y+12,70,18,0x3a2a1e).setDepth(4);
        const fire=this.add.text(sx,y-6,'🔥',{fontSize:'42px'}).setOrigin(.5).setDepth(6);this.tweens.add({targets:fire,scale:1.15,yoyo:true,repeat:-1,duration:420});
        this.add.text(sx-80,y+4,'⛺',{fontSize:'44px'}).setOrigin(.5).setDepth(5);this.add.text(sx+78,y+10,'💧',{fontSize:'34px'}).setOrigin(.5).setDepth(5);
        this.add.text(sx,y-52,i===room?'Waystation':'Waystation ahead',{fontFamily:UFONT,fontSize:'15px',color:'#ffe08a',stroke:'#000',strokeThickness:4}).setOrigin(.5).setDepth(6);
        if(i===room&&!shrine)this.stopObj=null;
        return;
      }
      const boss=live&&i===room?!!game.enemy.boss:i===4,next=!live&&i===room&&!boss?game.nextEnemy:null,kind=live&&i===room?enemyKind(game.enemy.name):boss?enemyKind(route.guardian||''):next?enemyKind(next):BIOME.kind;
      if(boss){ // gate
        for (const x of [sx-130, sx+90]) this.walk.add(x, ROAD0*S+108, 40, 32);
        const g=this.add.graphics().setDepth(4);if(painted)g.setAlpha(0);g.fillStyle(0x2a2230,1).fillRect(sx-130,ROAD0*S-90,40,230).fillRect(sx+90,ROAD0*S-90,40,230).fillRect(sx-130,ROAD0*S-120,260,36);g.lineStyle(3,0xffd24a,1).strokeRect(sx-130,ROAD0*S-120,260,36);
        if(!duel)this.add.text(sx,ROAD0*S-102,route.guardian?'☠ '+route.guardian:'☠ Guardian',{fontFamily:UFONT,fontSize:'17px',color:'#ffd24a',stroke:'#000',strokeThickness:4}).setOrigin(.5).setDepth(6);
      }
      if(i===room&&game.mode==='OBJECTIVE'){
        const esc2=mo&&mo.escort;const prop=this.add.text(sx,y,esc2?'🛒':'✦',{fontSize:esc2?'54px':'60px',color:'#9ad8ff',stroke:'#1a4a7a',strokeThickness:5}).setOrigin(.5).setDepth(8);
        this.tweens.add({targets:prop,scale:1.18,yoyo:true,repeat:-1,duration:700});this.add.text(sx,y-62,esc2?'Supply wagon':'Hostile ward',{fontFamily:UFONT,fontSize:'16px',color:'#bfe9ff',stroke:'#000',strokeThickness:4}).setOrigin(.5).setDepth(9);
      }else if(i===room&&(game.mode==='COMPLETE'||game.mode==='DEFEAT')){}
      else if(i===room){
        const sp=enemyImg(this,sx,y,kind,boss?150:92,live&&i===room?game.enemy.name:boss?route.guardian:next).setDepth(8);sp.setFlipX(true);this.foe=sp;
        this.foeShadow=this.add.ellipse(sx,y+40,boss?120:70,16,0x000000,.35).setDepth(7);
        this.tweens.add({targets:sp,y:sp.y-8,yoyo:true,repeat:-1,duration:900,ease:'Sine.easeInOut'});
        const ex=this.foeMark=this.add.text(sx,y-(boss?110:70),'!',{fontFamily:'Georgia',fontSize:'34px',fontStyle:'bold',color:'#ff6b4a',stroke:'#000',strokeThickness:6}).setOrigin(.5).setDepth(9);this.tweens.add({targets:ex,y:ex.y-8,yoyo:true,repeat:-1,duration:420});
      }else this.add.text(sx,y,'?',{fontFamily:'Georgia',fontSize:'30px',color:'#cdbfa3',stroke:'#000',strokeThickness:5}).setOrigin(.5).setDepth(5).setAlpha(.7);
    });
    // clouds and ambience (screen space)
    const amb=this.add.particles(0,0,'spark',{x:{min:0,max:CW},y:{min:0,max:H},lifespan:5200,speed:{min:5,max:14},angle:{min:0,max:360},scale:{start:.35,end:0},alpha:{start:.8,end:0},tint:BIOME.spark,frequency:150,blendMode:'ADD'}).setDepth(800).setScrollFactor(0);
    // hero
    const sx0=live?xs[room]-170:room===0?220:xs[room-1]+110;
    const spawnY = ROAD0*S + (room === 4 ? 66 : 102);
    this.hshadow=this.add.ellipse(sx0,spawnY+26,40,12,0x000000,.4).setDepth(9);
    this.hero=heroImg(this,sx0,spawnY,54).setDepth(10);
    this.walk.place(this.hero);
    if(game.companion)petFollower(this,this.hero,26); // the beast walks the road and stands by in fights
    const prev=this.registry.get('prevRoom');this.registry.set('prevRoom',room);
    this.keys=this.input.keyboard.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT');
    const cam=this.cameras.main;cam.setBackgroundColor('#14100e');cam.setSize(CW,H);cam.setBounds(0,0,WW,WH);cam.startFollow(this.hero,true,.12,.12,-60,0);cam.setRoundPixels(true);
    this.target=null;
    this.input.on('pointerdown',p=>{if(this.open||this.shrine||this.trig||this.live||p.y>H)return;this.target={x:Phaser.Math.Clamp(p.worldX,60,this.walk.bounds.right),y:Phaser.Math.Clamp(p.worldY,ROAD0*S+30,(ROAD1+1)*S+50)};});
    // HUD
    const hudW=Math.max(320,Math.min(460,(CW-560)/2+40)),hudBg=this.add.rectangle(6,120,hudW,56,0x0c0806,.62).setOrigin(0,0).setStrokeStyle(1,0xc8a050,.35).setScrollFactor(0).setDepth(59);
    const hud=this.add.text(14,128,live&&!route.name?(game.ascension?.inTrial?'Your '+(game.ascension.trial||'trial')+' · inner duel':game.tutorial?'Training at the gate':game.enemy.name):(route.name||'Expedition')+'  ·  Stop '+(room+1)+' of 5: '+names[room],{fontFamily:UFONT,fontSize:'18px',color:'#ffe08a',stroke:'#000',strokeThickness:5}).setScrollFactor(0).setDepth(60);
    this.add.text(14,152,live?(TouchPad.supported()?'⚔ strike · DODGE as the ring closes · pad to move':'Space strike · Shift dodge as the ring closes · WASD move · number keys for techniques'):room===4?(route.guardianScene||'The guardian waits beyond the gate. Watch for heavy strikes.'):room===2?'Reach the waystation to rest and choose supplies.':'Walk east to meet what is ahead. Esc for the menu.',{fontFamily:UFONT,fontSize:'14px',color:'#f3e6d3',stroke:'#000',strokeThickness:4}).setScrollFactor(0).setDepth(60);
    if(game.routeHazard&&!inPeaks())this.add.text(14,174,'⚑ '+game.routeHazard.title+': '+game.routeHazard.rule,{fontFamily:UFONT,fontSize:'14px',color:'#ffd24a',stroke:'#000',strokeThickness:4,wordWrap:{width:hudW-20}}).setScrollFactor(0).setDepth(60);
    {const kids=this.children.list.filter(o=>o.depth===60&&o.scrollFactorX===0&&o.type==='Text');const bottom=Math.max(...kids.map(o=>o.y+o.height),40);const right=Math.max(...kids.map(o=>o.x+o.width),hudW);hudBg.setSize(Math.min(right+12,CW-20),bottom+8-120);}
    if(prev!==room&&!(live&&!route.name))FX.banner('Stop '+(room+1)+': '+names[room],room===0?shortLine(route.opening||'',100):room===4?shortLine(route.guardian||'',120):shortLine(route.mission||'',120));
    if(shrine){
      this.events.once('shutdown',()=>{$('panel').innerHTML='';this.registry.set('closable',false);});
      const p=$('panel'),m=game.mode;
      p.innerHTML=m==='SHRINE'?'<h2>The waystation</h2><p>'+(route.waystation?esc(route.waystation)+'\n\n':'')+'A spring and a supply cache. Pick one.</p><button id="c-spring">Spring (+'+(area==='WHISPERING_WOODS'&&(game.claimed||[]).includes('side:done:lost_patrol')?60:45)+'% health)</button><button id="c-cache">Take supplies'+(area==='STONEFANG_CAVES'&&(game.claimed||[]).includes('side:done:night_shift')?' (+2 potions)':'')+'</button>'+(game.route?'<p>Or choose an approach instead. Rescue: relief pay when the route is done. Scout: the fights ahead start guarded.</p><button id="c-rescue"'+(game.player.resource<12?' disabled':'')+'>Rescue workers · 12 resource</button><button id="c-scout">Scout ahead</button>':'')+'<button id="c-town">Return to camp</button>'
        :m==='OBJECTIVE'?`<h2>${esc(mo?.title||'The task')}</h2><p>${esc(mo?.help||'')}</p><p>The fight is won. Press the button below once to secure the site and the road opens.${mo?.escort?' (Supply integrity '+esc(mo.integrity)+'/100)':''}</p><button id="c-obj">${esc(mo?.action||'Finish the task')}</button><button id="c-town">Return to camp</button>`
        :m==='COMPLETE'?`<h2>${esc(route.name||'Expedition')} complete</h2><p>${esc(shortLine(route.ending||'A trail reclaimed.'))}${String(game.story?.action).startsWith('report')&&(game.routes||[]).some(r=>r.name===route.name&&r.index%3===2)?' Report to Captain Elin in Cindergard to finish the chapter.':''}</p><button id="c-town">${route.name==='Old Timberline'?'Return to Emberwick':'Return to town'}</button>`
        :`<h2>${game.player.health>0?'The convoy is lost':'Defeated'}</h2><p>${game.player.health>0?'Raiders broke the wagons. Next time, '+(TouchPad.supported()?'tap':'press E to')+' escort when integrity runs low.':'You fell. Tip: enemies wind up before big hits. '+(TouchPad.supported()?'Tap Dodge':'Dodge (Shift)')+' as the ring closes, and use techniques.'}</p><button id="c-recover">Recover in town</button>`;
      const on=(id,a,v='')=>{const el=$(id);if(el)el.onclick=()=>{p.querySelectorAll('button').forEach(x=>x.disabled=true);run(this,a,v);};};
      on('c-spring','spring');on('c-cache','cache');on('c-rescue','road_choice','rescue');on('c-scout','road_choice','scout');on('c-obj','objective');on('c-town','town');on('c-recover','recover');
      this.hero.setPosition(game.mode==='OBJECTIVE'?xs[room]+110:xs[room]-60,ROAD0*S+S*1.5+30);
      this.hshadow.setPosition(this.hero.x,this.hero.y+26);
      if(game.mode==='DEFEAT')this.hero.setAngle(90).setAlpha(.75);
      if(game.mode==='COMPLETE'){FX.sfx('victory');this.cameras.main.flash(500,255,230,160);FX.burst(this,this.hero.x,this.hero.y-20,0xffd24a,40,320);}
    }else{
      setupInteract(this,()=>{if(this.nearSign)this.returnPanel();},()=>hub(this));
      this.nearSign=false;this.refreshHint=()=>this.registry.set('hint',this.nearSign?'Return to town':'');this.refreshHint();
      if(live){this.walk.bounds.right=xs[room]+320;this.live=new LiveFight(this);}
    }
  }
  returnPanel(){
    this.openNow();$('panel').innerHTML='<h2>Back to camp?</h2><p>You keep everything you have earned. The expedition ends here.</p><button id="r-yes">Return to town</button><button id="r-no">Keep walking</button>';
    $('r-yes').onclick=()=>run(this,'town');$('r-no').onclick=()=>{this.game.events.emit('uiClose');};
  }
  update(time,dt){
    if(this.live){this.live.update(time,dt);return;}
    if(this.shrine||this.open||this.trig)return;
    const k=this.keys,sp=275*dt/1000;let dx=(k.RIGHT.isDown||k.D.isDown)-(k.LEFT.isDown||k.A.isDown),dy=(k.DOWN.isDown||k.S.isDown)-(k.UP.isDown||k.W.isDown);
    const stopX=this.walk.bounds.right;
    if(dx || dy || this.target){
      this.walk.advance(this, dx, dy, sp, true);
      this.puff+=dt;if(this.puff>170){this.puff=0;const d=this.add.circle(this.hero.x,this.hero.y+22,4,0xd9c79a,.6).setDepth(9);this.tweens.add({targets:d,scale:2.6,alpha:0,duration:480,onComplete:()=>d.destroy()});}
    }
    this.hshadow.setPosition(this.hero.x,this.hero.y+26);
    const near=Math.abs(this.hero.x-this.signX)<90;if(near!==this.nearSign){this.nearSign=near;this.refreshHint&&this.refreshHint();}
    if(this.hero.x>=stopX-4&&game.mode==='TRAIL'){this.trig=true;this.engage();}
  }
  engage(){
    const room=this.room;this.target=null;
    if(room===2){ // waystation: no fight, just arrive
      FX.sfx('level');this.cameras.main.flash(250,255,230,160);this.time.delayedCall(350,()=>run(this,'continue'));return;
    }
    FX.sfx('hurt');this.cameras.main.shake(260,.01);
    if(this.foe){this.tweens.add({targets:this.foe,x:this.hero.x+70,duration:260,ease:'Quad.easeIn'});this.foe.setTint(0xffb0b0);}
    this.tweens.add({targets:this.hero,x:this.hero.x-14,duration:120,yoyo:true});
    this.time.delayedCall(520,()=>{this.cameras.main.flash(220,255,255,255);this.time.delayedCall(220,()=>run(this,'continue'));});
  }
}
