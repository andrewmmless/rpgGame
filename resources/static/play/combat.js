// Fight backdrops and the combat scene.
// Part of the 2D client: plain scripts loaded in order by index.html, sharing globals. boot.js starts the game.

const enemyKind=n=>/Heart Demon/i.test(n)?'mirror':/Rootbound Warden/i.test(n)?'warden':/Ashwing|Victoria|Wyvern/i.test(n)?'dragon':/Rat/i.test(n)?'rat':/Boar/i.test(n)?'boar':/Spider/i.test(n)?'spider':/Wolf/i.test(n)?'wolf':/Skeleton/i.test(n)?'skeleton':/Knight|Cedric Ashford/i.test(n)?'knight':/Cultist/i.test(n)?'cultist':/Lich|Wraith/i.test(n)?'caster':/Golem|Guardian|Warden/i.test(n)?'golem':/Elemental/i.test(n)?'elemental':/Harpy|Gargoyle/i.test(n)?'winged':/Goblin|Orc|Troll/i.test(n)?'orc':'bandit';
// Layered fight backdrop: sky, distant silhouettes, mid-ground scenery, a tiled floor and a little light so the arena is a place, not a flat colour.
function fightBackdrop(sc,arena){
  const HZ=352,S=48,X0=-Math.ceil(OFFX/S)*S-S,X1=W+Math.ceil(OFFX/S)*S+S,rnd=new Phaser.Math.RandomDataGenerator(['arena'+arena]);
  const T={woodland:{sky:[0x6fa8d8,0xcfe6c4],far:0x2f5a3a,floor:0xffffff,fl:[0,1,2],shade:0x000000},cavern:{sky:[0x1f1a30,0x4a3e62],far:0x2c2540,floor:0xb4a8c8,fl:[25],shade:0x0a0612},
    ruins:{sky:[0x1b2a3c,0x56607a],far:0x252c3c,floor:0x9aa09a,fl:[25],shade:0x0a0e18},spire:{sky:[0x3a0f14,0xc2562a],far:0x2a0c10,floor:0x8a5a52,fl:[25],shade:0x200608}}[arena];
  const hex=(c,a)=>'rgba('+(c>>16&255)+','+(c>>8&255)+','+(c&255)+','+a+')';
  // gradients are painted once into canvas textures (Graphics gradients are re-drawn every frame and lag in Safari)
  const vgrad=(name,y,h,c0,a0,c1,a1,depth)=>{const key='fb-'+name+'-'+(X1-X0)+'-'+h;if(!sc.textures.exists(key)){const c=sc.textures.createCanvas(key,X1-X0,h),x=c.getContext(),g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,hex(c0,a0));g.addColorStop(1,hex(c1,a1));x.fillStyle=g;x.fillRect(0,0,X1-X0,h);c.refresh();}return sc.add.image(X0,y,key).setOrigin(0).setDepth(depth);};
  const g=sc.add.graphics().setDepth(-5);
  vgrad('sky'+arena,0,HZ+10,T.sky[0],1,T.sky[1],1,-5);
  // sun, moon or ember glow
  if(arena==='woodland'){sc.add.circle(150,100,50,0xfff6c8,.9).setDepth(-4);sc.add.circle(150,100,90,0xfff6c8,.18).setDepth(-4);}
  else if(arena==='ruins'){sc.add.circle(740,90,40,0xe8eefc,.85).setDepth(-4);sc.add.circle(740,90,80,0xcfe0ff,.15).setDepth(-4);}
  else if(arena==='spire'){const eg=sc.add.circle(450,HZ+30,260,0xff6a2a,.22).setDepth(-4);sc.tweens.add({targets:eg,alpha:.4,yoyo:true,repeat:-1,duration:1800});}
  // clouds / smoke drifting
  if(arena!=='cavern')for(let i=0;i<5;i++){const c=sc.add.ellipse(rnd.between(X0,X1),rnd.between(40,200),rnd.between(140,260),rnd.between(26,44),arena==='spire'?0x4a1a18:0xffffff,arena==='woodland'?.5:.12).setDepth(-3);sc.tweens.add({targets:c,x:c.x+rnd.between(60,140),yoyo:true,repeat:-1,duration:rnd.between(9000,16000),ease:'Sine.easeInOut'});}
  // far silhouettes along the horizon
  const far=(x,f,sheet,sc2,dy)=>sc.add.image(x,HZ+dy,sheet,f).setOrigin(.5,1).setScale(sc2).setTint(T.far).setAlpha(.9).setDepth(-2);
  for(let x=X0;x<X1;x+=rnd.between(46,90)){
    if(arena==='woodland'){far(x,rnd.between(3,4),'kt',4,6);far(x,15,'kt',4,52);}
    else if(arena==='cavern'){far(x,43,'kt',rnd.between(3,5),20);if(rnd.frac()<.5)far(x+10,43,'kt',rnd.between(5,7),24);}
    else if(arena==='ruins'){far(x,rnd.frac()<.5?64:65,'kd',rnd.between(4,6),20);}
    else{far(x,43,'kt',rnd.between(5,8),24);}
  }
  g.fillStyle(T.far,1).fillRect(X0,HZ+14,X1-X0,18);
  // floor: tiles with a darker, hazy far edge that fades toward the viewer
  for(let y=HZ+14,r=0;y<H;y+=S,r++)for(let x=X0;x<X1;x+=S){
    const f=T.fl[rnd.between(0,T.fl.length-1)],im=sc.add.image(x,y,arena==='ruins'||arena==='spire'?'kd':'kt',arena==='ruins'||arena==='spire'?49:f).setOrigin(0).setScale(3).setDepth(-1);
    im.setTint(T.floor);if(r===0)im.setAlpha(.9);}
  vgrad('haze'+arena,HZ+14,120,T.shade,.55,T.shade,0,0);
  // mid-ground scenery (in front of the horizon, behind the fighters)
  for(let i=0;i<9;i++){const x=rnd.between(X0+20,X1-20);if(x>130&&x<760&&Math.abs(x-450)<330&&rnd.frac()<.6)continue;
    const y=HZ+rnd.between(60,120);
    if(arena==='woodland'){sc.add.image(x,y-48,'kt',rnd.frac()<.5?3:4).setScale(3).setDepth(0).setAlpha(.95);sc.add.image(x,y,'kt',rnd.frac()<.5?15:16).setScale(3).setDepth(0).setAlpha(.95);}
    else if(arena==='ruins')sc.add.image(x,y,'kd',rnd.frac()<.5?64:65).setScale(3).setTint(0xb0b8b0).setDepth(0);
    else sc.add.image(x,y,'kt',43).setScale(3).setTint(arena==='spire'?0xa86a5a:0x8a8098).setDepth(0);}
  // grass tufts and mushrooms in the foreground
  if(arena==='woodland')for(let i=0;i<10;i++)sc.add.image(rnd.between(X0,X1),rnd.between(HZ+130,H-20),'kt',[27,28,29][rnd.between(0,2)]).setScale(3).setDepth(1).setAlpha(.9);
  // light: warm shafts in the woods, torches in caves, drifting embers handled by FX.enter ambience
  if(arena==='woodland')for(let i=0;i<4;i++){const s=sc.add.rectangle(120+i*210,160,46,520,0xfff2b0,.09).setAngle(18).setDepth(2);sc.tweens.add({targets:s,alpha:.03,yoyo:true,repeat:-1,duration:2600+i*500});}
  if(arena==='cavern'||arena==='ruins')[110,450,790].forEach((x,i)=>{const gl=sc.add.circle(x,HZ-70,46,arena==='cavern'?0xff9a3c:0x7ab8ff,.12).setDepth(1),fl=sc.add.circle(x,HZ-70,8,arena==='cavern'?0xffd24a:0xbfe0ff).setDepth(2);sc.add.rectangle(x,HZ-48,6,34,0x5a3b22).setDepth(1);sc.tweens.add({targets:[gl,fl],alpha:{from:.5,to:1},scale:{from:.9,to:1.15},yoyo:true,repeat:-1,duration:300+i*80});});
  // dark edges keep focus on the fight
  vgrad('edge',H-90,90,0x000000,0,0x000000,.5,3);
}
const arenaOf=k=>['rat','wolf','boar','bandit'].includes(k)?'woodland':['orc','spider','skeleton'].includes(k)?'cavern':['dragon','elemental','winged'].includes(k)?'spire':'ruins';

class CombatScene extends Phaser.Scene{
  constructor(){super('combat');}
  preload(){
    this.kind=enemyKind(game.enemy.name);
    if(this.kind==='dragon'&&!this.textures.exists('enemy-dragon'))this.load.svg('enemy-dragon','/play/art/enemy-dragon.svg',{width:600,height:340});
    if(!this.textures.exists('land'))this.load.svg('land','/landscape.svg',{width:1200,height:640});
    kload(this);
    artNeed(this,[...fxNames(),backdropName(),...enemyArtAll(game.enemy.name,this.kind),'fx-counter',...(game.enemy.elite?['enemy-elite-glow']:[])]);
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
  // the painted place behind the fight, darkened at the edges so the fighters read first
  paintedBackdrop(){
    const n=backdropName(),bg=artCover(this,n,-OFFX,0,W+OFFX,H,{depth:-6});if(!bg)return false;
    const key='cb-shade-'+CW;if(!this.textures.exists(key)){const c=this.textures.createCanvas(key,CW,H),x=c.getContext(),g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'rgba(0,0,0,.25)');g.addColorStop(.45,'rgba(0,0,0,0)');g.addColorStop(.8,'rgba(0,0,0,.12)');g.addColorStop(1,'rgba(0,0,0,.55)');x.fillStyle=g;x.fillRect(0,0,CW,H);c.refresh();}
    this.add.image(-OFFX,0,key).setOrigin(0).setDepth(-5);
    return true;
  }
  create(){
    const e=game.enemy,p=game.player,kind=this.kind,arena=arenaOf(kind);
    FX.enter(this,'combat',{woodland:'leaves',cavern:'dust',spire:'embers',ruins:'dust'}[arena]);
    let prev=this.registry.get('prevCombat');this.registry.remove('prevCombat');if(prev&&prev.name!==e.name)prev=null;
    if(!prev)beastNote(e,false);
    if(!this.paintedBackdrop())fightBackdrop(this,arena);
    this.add.ellipse(660,440,260,40,0x000000,.35);this.add.ellipse(220,520,170,30,0x000000,.35);
    // enemy
    const big=kind==='dragon';
    const enemy=this.enemySprite=enemyImg(this,660,big?330:300,kind,big?270:230,e.name);if(enemy.artName)enemy.setFlipX(true); // painted enemies face the hero
    if(e.elite)eliteGlow(this,enemy);
    this.tweens.add({targets:enemy,y:enemy.y-8,yoyo:true,repeat:-1,duration:1400,ease:'Sine.easeInOut'});
    // hero
    const hero=this.heroSprite=heroImg(this,220,420,150);hero.noWalk=true;hero.stance='side';hero.rest&&hero.rest();
    this.tweens.add({targets:hero,y:hero.y-6,yoyo:true,repeat:-1,duration:600,ease:'Sine.easeInOut'});
    // HUD
    this.add.text(W-30,22,(e.boss?'☠ ':e.elite?'★ Elite ':'')+e.name+(e.level?' · Lv '+e.level:''),{fontFamily:'Georgia',fontSize:'26px',color:e.elite?'#ffd24a':'#fff',stroke:'#000',strokeThickness:6}).setOrigin(1,0);
    this.bar(W-330,88,300,'ENEMY',e.health,e.maxHealth,0xc0392b,prev?.eh);
    {const wk=(e.weak||[]).length?'Weak: '+e.weak.join(', '):'',rs=(e.resists||[]).length?'Resists: '+e.resists.join(', '):'';
     if(wk)this.add.text(W-30,108,wk,{fontFamily:UFONT,fontSize:'15px',fontStyle:'bold',color:'#ffd24a',stroke:'#000',strokeThickness:4}).setOrigin(1,0);
     if(rs)this.add.text(W-30,wk?128:108,rs,{fontFamily:UFONT,fontSize:'14px',color:'#9ab6d6',stroke:'#000',strokeThickness:4}).setOrigin(1,0);}
    {const chips=[e.airborne?'In the air':'',e.pack?'Pack: '+e.pack:'',e.boneShield?'Bone shield: '+e.boneShield:''].filter(Boolean).join('  ·  ');
     if(chips)this.add.text(W-30,150,chips,{fontFamily:UFONT,fontSize:'16px',fontStyle:'bold',color:'#ffb070',stroke:'#000',strokeThickness:4}).setOrigin(1,0);}
    if(e.airborne)this.tweens.add({targets:enemy,y:enemy.y-60,duration:500,ease:'Sine.easeOut'});
    this.bar(30,H-118,300,(p.type||'HERO')+' · Lv '+p.level,p.health,p.maxHealth,0x4f8f4a,prev?.ph);
    this.bar(30,H-70,300,'RESOURCE',p.resource,p.maxResource,0x3b82f6,prev?.pr);
    // route hazard: the place itself, not an enemy warning
    if(game.hazard&&game.hazard.active){const hz=game.hazard,bx=this.add.rectangle(30,22,330,58,0x14100e,.8).setOrigin(0).setStrokeStyle(2,0x8a6a3a);
      this.add.text(42,28,'⚑ '+hz.title,{fontFamily:UFONT,fontSize:'17px',fontStyle:'bold',color:'#ffd24a'});
      this.add.text(42,52,hz.status||'',{fontFamily:UFONT,fontSize:'15px',color:'#f3e6d3',wordWrap:{width:306}});
      bx.setInteractive({useHandCursor:true}).on('pointerdown',()=>flash(hz.rule));
      tipOnce(this,'hazard-'+hz.title,hz.title+': '+hz.rule,{x:W/2,y:250,fixed:false});}
    // no enemy telegraph: you read the fight from its pattern and the combat log, not from a warning bar
    // animate what just happened
    if(prev){
      const dmg=prev.eh-e.health,hurt=prev.ph-p.health,isSpell=prev.act.startsWith('ability:');
      if(isSpell){const col=FX.spellColor(prev.act);FX.sfx('spell');FX.burst(this,enemy.x,enemy.y,col,36,340);if(/heal|prayer|light|renew|holy/i.test(prev.act))FX.burst(this,hero.x,hero.y-20,col,28,220);}
      if(dmg>0){FX.sfx(dmg>=Math.max(15,e.maxHealth*.25)?'crit':'hit');FX.burst(this,enemy.x,enemy.y,0xffe08a,14,240);}
      if(hurt>0){FX.sfx('hurt');this.cameras.main.shake(180,hurt>=p.maxHealth*.2?.014:.006);}
      else if(hurt<0)FX.sfx('heal');
      if(dmg>0&&hero.play){hero.play('attack');enemy.pose&&enemy.pose(3);this.time.delayedCall(450,()=>enemy.active&&enemy.pose&&enemy.pose(0));if(prev.act&&/^ability|counter/i.test(prev.act)===false)artPuff(this,'fx-counter',enemy.x,enemy.y-20,dmg>=Math.max(15,e.maxHealth*.25)?160:90,25,50,{add:true});}
      if(hurt>0&&hero.play){this.time.delayedCall(dmg>0?360:0,()=>{enemy.pose&&enemy.pose(2);hero.play('hurt');this.time.delayedCall(300,()=>enemy.active&&enemy.pose&&enemy.pose(0));});}
      if(dmg>0){this.tweens.add({targets:enemy,x:enemy.x+14,yoyo:true,duration:90,repeat:2});enemy.setTint(0xff9999);this.time.delayedCall(350,()=>enemy.clearTint());this.float(enemy.x,enemy.y-110,'-'+dmg,'#ffd24a');}
      if(hurt>0){this.tweens.add({targets:hero,x:hero.x-14,yoyo:true,duration:90,repeat:2});hero.setTint(0xff6666);this.time.delayedCall(350,()=>hero.clearTint());this.float(hero.x,hero.y-100,'-'+hurt,'#ff6b6b');}
      else if(hurt<0)this.float(hero.x,hero.y-100,'+'+(-hurt),'#7bff9a');
      if(dmg<=0&&hurt<=0&&prev.pr===p.resource)this.float(W/2,260,'Turn resolved','#fff');
    }
    // one-time teaching tips
    {const pos={x:W/2,y:250,fixed:false},p0=p;
     if(game.tutorial){const log=(game.log||[]).slice(-4),at=re=>log.map(x=>re.test(x)).lastIndexOf(true),gi=at(/gathers strength/),bi=at(/brace/),tip=gi>bi?'The wolf is gathering strength. Its next bite is heavy: press 2 to Defend.':bi>=0?'Defend halved the blow. Now try an ability (5 and up): it costs resource but hits harder.':p0.health<p0.maxHealth*.5&&p0.potions>0?'You are hurt. Press 3 to drink a potion.':'Press 1 to Attack the wolf. Watch the log for its wind-up.';
       const tb=this.add.rectangle(W/2,236,720,52,0x14100e,.9).setStrokeStyle(2,0xffd24a).setDepth(30),tt=this.add.text(W/2,236,'Elin: '+tip,{fontFamily:UFONT,fontSize:'18px',color:'#ffe08a',wordWrap:{width:690},align:'center'}).setOrigin(.5).setDepth(31);
       this.tweens.add({targets:tb,alpha:.75,yoyo:true,repeat:-1,duration:800});}
     else tipOnce(this,'fight1','Press 1 to Attack, 2 to Defend. Learn how each enemy fights: big hits follow a wind-up turn.',pos);
     if(e.lesson)tipOnce(this,'boss-'+e.name,e.lesson,pos);
     if((e.weak||[]).length)tipOnce(this,'weak','Gold Weak shows what hurts it most. Use matching abilities for big damage.',pos);
     if(p0.health<p0.maxHealth*.4&&p0.potions>0)tipOnce(this,'lowhp','Low health. Use a Potion (press 3) before it is too late.',pos);}
    // buttons
    const pan=$('panel'),ab=(game.abilities||[]).filter(a=>a.unlockLevel<=p.level);
    const mo=game.missionObjective;
    const btn=(id,label,dis,prim,desc)=>`<button id="${id}" ${dis?'disabled':''} ${prim?'':'style="background:#4a3a2e"'} ${desc?'data-desc="'+esc(desc)+'"':''}>${label}</button> `;
    pan.innerHTML=`<div style="display:flex;flex-wrap:wrap;gap:4px;align-items:center">`+
      btn('a-atk','⚔ Attack',false,true,'A plain strike. Cheap, but abilities hit harder.')+btn('a-def','◇ Defend',false,false,'Halves the next hit and restores some resource. Good right after an enemy gathers its strength.')+btn('a-pot','♜ Potion ('+p.potions+')',p.potions===0||p.health===p.maxHealth||!!game.ascension?.inTrial,false,game.ascension?.inTrial?'No potions against your '+game.ascension.trial+'.':undefined)+btn('a-run','↗ Run',false,false,'Escape this fight and go back to town. You keep what you have, but the expedition ends.')+(mo&&mo.action?btn('a-obj','⚑ '+esc(mo.action),false,false,mo.help):'')+
      ``+`</div><div style="display:flex;flex-wrap:wrap;gap:4px;margin-top:4px">`+
      ab.map(a=>`<button data-ab="${esc(a.id)}" ${a.cooldown>0||a.cost>p.resource?'disabled':''} style="background:#2f4a6b" title="${a.cost} resource · ${a.baseCooldown} turn cooldown">${esc(a.name)} <small>${a.cooldown?a.cooldown+'t':a.cost+'r'}</small></button>`).join('')+`</div>`;
    const lock=()=>pan.querySelectorAll('button').forEach(x=>x.disabled=true);
    const on=(id,a,v)=>{const el=$(id);if(el)el.onclick=()=>{lock();run(this,a,v);};};
    on('a-atk','combat','ATTACK');on('a-def','combat','DEFEND');on('a-obj','combat','OBJECTIVE');on('a-pot','combat','POTION');on('a-run','combat','FLEE');
    pan.querySelectorAll('[data-ab]').forEach(b=>b.onclick=()=>{lock();run(this,'combat','ability:'+b.dataset.ab);});
    this.input.keyboard.on('keydown-A',()=>{if(!$('a-atk').disabled){lock();run(this,'combat','ATTACK');}});
  }
}

