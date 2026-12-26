// Co-op party state and the co-op dungeon scene.
// Part of the 2D client: plain scripts loaded in order by index.html, sharing globals. boot.js starts the game.
let party={joined:false};
async function loadParty(){party=await api('/api/coop');return party;}
const classTint={WARRIOR:0xe0a060,MAGE:0x9ab8ff,CLERIC:0xfff0a0,ROGUE:0xb0e0a0};

class DungeonScene extends Phaser.Scene{
  constructor(){super('dungeon');}
  preload(){
    kload(this);
    this.dk=party.enemy?enemyKind(party.enemy.name):'golem';
    if(party.members)artNeed(this,[AREA_BG[party.area],...party.members.flatMap(m=>heroArtAll(m.type,m.home)),...(party.enemy?enemyArtAll(party.enemy.name,this.dk):[]),...(party.supportEnemy?enemyArtAll(party.supportEnemy.name,'cultist'):[]),'fx-dodge-trail','fx-dust-step','ui-telegraph-ring','ui-damage-digits','enemy-elite-glow','ui-flow-pips']);
    if(this.dk==='dragon'&&!this.textures.exists('enemy-dragon'))this.load.svg('enemy-dragon','/play/art/enemy-dragon.svg',{width:600,height:340});
  }
  mv(action,value){
    if(this.sending)return;
    this.sending=true;
    const pan=$('panel');pan.querySelectorAll('button').forEach(b=>b.disabled=true);
    const up=action==='choose'&&this.sv&&this.sv.y<this.GY-20&&this.sv.vy===0,orig=value;
    const aims=action==='choose'&&(value==='ATTACK'||value.startsWith('ability:'));
    const atSupport=aims&&party.supportEnemy?.health>0&&(this.targetSlot==='support'||party.enemy.health===0);
    const foe=atSupport?this.supportFoe:this.foe;
    if(atSupport)value+='@support';
    if(up)value=(value||'')+'@high';
    const dd=party.dungeon,intent=(party.enemy&&party.enemy.intent)||'';
    if(action==='choose'&&party.state==='BATTLE'&&dd&&dd.room===4&&this.sv&&this.foe&&/Heavy|sweep/i.test(intent)&&!this.wave){
      this.dodgeGame(ok=>this.send(action,value+(ok?'@dodge':'')));return;}
    if(action==='choose'&&this.meSprite&&foe&&!up&&/ATTACK|ability|OBJECTIVE/.test(orig||'')){
      const s=this.meSprite,x0=s.x;FX.sfx('hit');
      this.tweens.add({targets:s,x:Math.min(foe.x-90,x0+420),duration:170,yoyo:true,hold:60,onYoyo:()=>{this.cameras.main.shake(90,.004);foe.setTint(0xff8a8a);this.time.delayedCall(120,()=>{if(foe.scene)foe.clearTint();});},onComplete:()=>this.send(action,value)});
    }else this.send(action,value);}
  async send(action,value){
    try{party=await api('/api/coop/move',{id:party.id,round:party.round,action,value:value??''});FX.sfx(action==='choose'?'hit':'click');}
    catch(e){flash(e.message);FX.sfx('deny');try{await loadParty();}catch(_){}}
    this.sending=false;
    if(this.scene.isActive())this.refresh();
  }
  refresh(){
    if(!party.joined){homeScene(this);return;}
    this.registry.set('dsig','');this.scene.restart();
  }
  create(){
    this.sending=false;this.live=null; // a restarted scene keeps old fields
    this.registry.set('coHotbar',false);
    this.events.once('shutdown',()=>this.registry.set('coHotbar',false));
    this.followers=[];this.wave=null;this.sv=null;this.meSprite=null;this.foe=null;this.supportFoe=null;
    const st=party.state,d=party.dungeon,me=(party.members||[]).find(m=>m.you);
    FX.enter(this,st==='BATTLE'?'combat':'pack',st==='HAZARD'?'embers':'dust');
    this.add.rectangle(W/2,H/2,CW,H,{HAZARD:0x2c1a14,CHOICE:0x1e2a2a,BATTLE:0x2a2630}[st]||0x1d1714);
    {/* the painted backdrop of the dungeon's region, like solo fights; dimmed so the room track and labels stay readable */
      const bn=AREA_BG[party.area];this.painted=!!(bn&&artReady(this,bn));if(this.painted){artCover(this,bn,-OFFX,0,W+OFFX,H,{depth:0});this.add.rectangle(W/2,H/2,CW,H,0x000000,st==='BATTLE'||st==='HAZARD'?.18:.45);}}
    const sideOn=['BATTLE','HAZARD','CHOICE','RESCUE'].includes(st);this.registry.set('noNav',sideOn);if(sideOn)this.sideWorld(st);
    // room track
    if(d){['Guard','Crossroads','Hazard','Boss'].forEach((n,i)=>{const x=480+i*125,/* right of the hero frame */cur=i+1===d.room,done=i+1<d.room;
      this.add.circle(x,38,cur?17:13,done?0x4f8f4a:cur?0xe8a35a:0x555555).setStrokeStyle(3,0xf3e6d3);
      this.add.text(x,62,n,{fontFamily:'Georgia',fontSize:'14px',color:'#fff',stroke:'#000',strokeThickness:4}).setOrigin(.5,0);
      if(i<3)this.add.rectangle(x+62,38,84,4,done?0x4f8f4a:0x555555);});}
    if(st==='LOBBY')return this.lobby();
    if((st==='BATTLE'||st==='HAZARD')&&party.live&&party.live.strikeIn!==undefined){ // real-time fight: see coop-live.js
      const sv=this.registry.get('side')||{x:150,y:this.GY,vy:0};this.sv=sv;this.live=new CoopLive(this);return;}
    if(st==='BATTLE'||st==='HAZARD'){
      const partner=party.members.find(member=>!member.you);
      const actionNames={RALLY:'Rally',ATTACK:'Attack',DEFEND:'Defend',PROTECT:'Protect',MEND:'Mend',POTION:'Potion',OBJECTIVE:st==='HAZARD'?'Disarm':'Objective'};
      const move=actionNames[partner?.action]||partner?.abilities.find(a=>'ability:'+a.id===partner.action)?.name;
      const targetName=move&&party.supportEnemy&&(partner.action==='ATTACK'||partner.action.startsWith('ability:'))?
        ' → '+(partner.supportTarget?party.supportEnemy.name:party.enemy.name):'';
      const cue=me.ready?'Move locked · waiting for partner':partner?.ready?
        partner.name+' locked '+(move||'a move')+targetName:'Choose your move';
      this.add.text(W/2,94,'Round '+party.round+' · '+cue,{
        fontFamily:UFONT,fontSize:'17px',color:partner?.ready?'#b8e1a2':'#f9d39a',
        backgroundColor:'#281e2be6',padding:{x:12,y:5}
      }).setOrigin(.5).setDepth(45);
    }
    if(['VICTORY','DEFEAT','ABANDONED'].includes(st))return this.finish();
    // party members stand on the ground (you can walk and jump with the arrow keys / WASD / space)
    const GY=this.GY,sv=this.registry.get('side')||{x:150,y:GY,vy:0};
    const px=Math.abs(sv.x-280)<80?100:280;
    (party.members||[]).forEach((m,i)=>{
      const x=m.you?sv.x:px,y=m.you?sv.y:GY,h=(heroArt(this,x,y,60,m.type,0,m.home)||this.add.image(x,y,'kd',heroFrame(m.type)).setOrigin(.5,1).setDisplaySize(96,96)).setDepth(10);
      if(m.you){this.meSprite=h;this.sv=sv;this.meFoot=0;}else if(!h.artIdle)this.tweens.add({targets:h,scaleY:h.scaleY*1.04,yoyo:true,repeat:-1,duration:600+i*150}); // painted heroes animate themselves
      const tag=this.add.text(0,0,m.name+(m.you?' ★':'')+'  '+m.health+'/'+m.maxHealth+(m.ready?' ✓':''),{fontFamily:'Georgia',fontSize:'13px',color:'#fff',stroke:'#000',strokeThickness:4}).setOrigin(.5,1).setDepth(11);
      const bar=this.add.rectangle(0,0,74,7,0x000000,.7).setStrokeStyle(1,0xf3e6d3).setDepth(11),fill=this.add.rectangle(0,0,72,5,m.health<m.maxHealth*.3?0xc0392b:0x4f8f4a).setOrigin(0,.5).setDepth(12);
      fill.scaleX=Math.max(0,m.health/m.maxHealth);
      const follow=()=>{tag.setPosition(h.x,h.y-104);bar.setPosition(h.x,h.y-96);fill.setPosition(h.x-36,h.y-96);};follow();this.followers.push(follow);
      if(m.health===0)h.setAlpha(.35).setAngle(80);
    });
    // telegraph: who is the enemy about to hit?
    {const it=(party.enemy&&party.enemy.intent)||'',names=(party.members||[]).map(m=>m.name);
      const sweep=/sweep|both of you|both players/i.test(it)&&!/against|Target:/.test(it)||(st==='HAZARD');
      const tgt=(party.members||[]).findIndex(m=>it.includes('against '+m.name)||it.includes('Target: '+m.name));
      if(st==='BATTLE'||st==='HAZARD'){
        if(sweep||/sweep|shockwave/i.test(it)){const bar=this.add.rectangle(W/2,GY+4,W,14,0xff3b2f,.35).setDepth(5);this.tweens.add({targets:bar,alpha:{from:.1,to:.55},yoyo:true,repeat:-1,duration:420});}
        if(tgt>=0&&st==='BATTLE'){const m=party.members[tgt],arrow=this.add.text(0,0,'▼',{fontFamily:'Georgia',fontSize:'26px',color:'#ff4a3d',stroke:'#000',strokeThickness:4}).setOrigin(.5,1).setDepth(30);
          const mk=()=>{const sp=m.you?this.meSprite:null;arrow.setPosition(m.you&&sp?sp.x:px,(m.you&&sp?sp.y:GY)-124);};mk();this.followers.push(mk);this.tweens.add({targets:arrow,scale:{from:.9,to:1.3},yoyo:true,repeat:-1,duration:380});}
      }}
    const e=party.enemy;
    if(st==='BATTLE'&&party.supportEnemy)this.drawEnemyPair(e,party.supportEnemy);
    else if(st==='BATTLE'){
      const big=this.dk==='dragon';const sp=enemyImg(this,700,this.GY-(big?120:105),this.dk,big?270:210).setDepth(9);if(sp.artName)sp.setFlipX(true);this.foe=sp;
      this.tweens.add({targets:sp,scaleY:sp.scaleY*1.04,yoyo:true,repeat:-1,duration:1100});
      this.add.text(W-30,76,(d&&d.room===4?'☠ ':'')+e.name,{fontFamily:'Georgia',fontSize:'24px',color:'#fff',stroke:'#000',strokeThickness:6}).setOrigin(1,0);
      this.add.rectangle(W-330,120,300,14,0x000000,.7).setOrigin(0,.5).setStrokeStyle(2,0xf3e6d3);
      this.add.rectangle(W-329,120,Math.max(0,298*e.health/Math.max(1,e.maxHealth)),10,0xc0392b).setOrigin(0,.5);
      if(d?.room===4 && e.name==='Rootbound Warden'){
        this.add.text(W-30,212,'Protect + Sever roots = 2 cuts',{
          fontFamily:UFONT,fontSize:'15px',color:'#f4cd86',stroke:'#231a2b',strokeThickness:3
        }).setOrigin(1,0).setDepth(30);
      }
      if(d?.room===4){
        this.add.text(W-30,140,d.task+' · '+d.progress+'/3',{
          fontFamily:UFONT,fontSize:'17px',color:'#ffe08d',stroke:'#231a2b',strokeThickness:4
        }).setOrigin(1,0).setDepth(30);
        for(let i=0;i<3;i++){
          this.add.rectangle(W-29-(2-i)*34,178,29,9,i<d.progress?0xe6ad58:0x4e3b4b)
            .setOrigin(1,.5).setStrokeStyle(1,0xcdab82).setDepth(30);
        }
        if(d.taskCycles>0)this.add.text(W-30,188,'Completed '+d.taskCycles+'×',{
          fontFamily:UFONT,fontSize:'13px',color:'#f2cc97'
        }).setOrigin(1,0).setDepth(30);
      }
    }
    if(st==='HAZARD'){
      for(let i=0;i<6;i++){const bx=420+i*70;const hc=/vent|molten/i.test(d.hazard)?[0xe8742a,0x7a2a10]:/ward|whisper/i.test(d.hazard)?[0xa78bfa,0x3a2a6a]:[0x5fae4f,0x214a1c];const blade=this.add.rectangle(bx,this.GY,14,150,hc[0]).setOrigin(.5,1).setStrokeStyle(2,hc[1]).setDepth(8);blade.scaleY=.2;this.tweens.add({targets:blade,scaleY:1,yoyo:true,repeat:-1,duration:700+i*110,ease:'Sine.easeInOut'});}
      this.add.text(W/2+60,170,d.hazard,{fontFamily:'Georgia',fontSize:'28px',color:'#ffd9a0',stroke:'#000',strokeThickness:6}).setOrigin(.5);
      this.add.rectangle(W/2+60,215,300,16,0x000000,.7).setStrokeStyle(2,0xf3e6d3);this.add.rectangle(W/2+60-148,215,296*d.progress/3,12,0x4f8f4a).setOrigin(0,.5);
      this.add.text(W/2+60,238,'Disarmed '+d.progress+'/3 · hits both for '+d.hazardDamage+' each turn',{fontFamily:'Georgia',fontSize:'15px',color:'#fff',stroke:'#000',strokeThickness:4}).setOrigin(.5);
    }
    if(st==='CHOICE'){
      [['vault',560,'Vault','+50% coins, +25% XP\nTrap: -12% health each',0xe8c24a],['shrine',760,'Shrine','Heal 35% health\n+15 resource',0x7fd6ff]].forEach(([k,x,n,txt,col])=>{
        const door=this.add.rectangle(x,this.GY,150,200,0x14100e).setOrigin(.5,1).setDepth(8).setStrokeStyle(4,col).setInteractive({useHandCursor:party.host});
        this.add.circle(x,this.GY-120,28,col,.8).setDepth(9);this.add.text(x,this.GY-60,n,{fontFamily:'Georgia',fontSize:'26px',color:'#fff',stroke:'#000',strokeThickness:5}).setOrigin(.5).setDepth(12);
        this.add.text(x,this.GY-250,txt,{fontFamily:'Georgia',fontSize:'15px',color:'#f3e6d3',align:'center',stroke:'#000',strokeThickness:3}).setOrigin(.5,0).setDepth(12);
        if(party.host)door.on('pointerdown',()=>this.mv('path',k));});
    }
    // intent / narration
    const events=party.lastRoundEvents||[];
    const lines=events.slice(-4);
    const teamwork=events.find(line=>/^(Covered cut:|Combo strike|Oathkeepers:|Dawnfire:|Hidden Mercy:|Shielded Inferno:|Flanking Guard:|Smoke and Cinders:)/.test(line));
    if(teamwork && !lines.includes(teamwork)){
      lines.unshift(teamwork);
      if(lines.length>4)lines.pop();
    }
    if(st==='BATTLE' && party.members[0]?.type!==party.members[1]?.type){
      const remaining=party.comboCooldown||0;
      this.add.text(W/2,119,remaining?'Class combo ready in '+remaining+' '+(remaining===1?'round':'rounds'):
        'Class combo ready · Pair a damaging ability with Protect or another ability',{
        fontFamily:UFONT,fontSize:'15px',color:remaining?'#cebba5':'#aee2a2',
        stroke:'#231a2b',strokeThickness:4
      }).setOrigin(.5).setDepth(45);
    }
    this.add.rectangle(W/2,H-96,W-40,82,0x14100e,.85).setStrokeStyle(2,0x6b4f3a).setDepth(20);
    this.add.text(W/2,H-96,(e&&e.intent&&st!=='CHOICE'?'▶ '+e.intent+'\n':'')+lines.join('\n'),{fontFamily:'Georgia',fontSize:'13px',color:'#f3e6d3',wordWrap:{width:W-70},align:'center'}).setOrigin(.5).setDepth(21);
    // panel
    const pan=$('panel'),waiting=me&&me.ready,B=(id,label,dis,prim)=>`<button id="${id}" ${dis?'disabled':''} ${prim?'':'style="background:#2c3d31"'}>${label}</button> `;
    let html='';
    if(st==='BATTLE'||st==='HAZARD'){
      const hz=st==='HAZARD';
      const task=hz?'Disarm':d?.room===4?d.task:
        party.objective&&(party.objective.escort||party.objective.progress<party.objective.target)?party.objective.action:null;
      const actionButton=(id,label,key,disabled,desc)=>'<button id="'+id+'"'+
        (key?' data-co-key="'+key+'"':'')+(waiting||disabled?' disabled':'')+
        ' data-desc="'+esc(desc)+'">'+esc(label)+'</button>';
      this.registry.set('coHotbar',true);
      if(!hz && party.supportEnemy && e.health>0 && party.supportEnemy.health>0){
        html+=actionButton('d-target','Switch target',null,false,'Switch between the fighter and the Mistbinder. Tab also switches targets.');
      }
      html+=actionButton('d-atk','Attack',1,hz,'Strike the enemy. Attack is unavailable in a trap room.');
      html+=actionButton('d-def','Defend',2,false,'Guard yourself and recover resource.');
      html+=actionButton('d-pro','Protect',3,false,'Shield your partner from incoming damage.');
      html+=actionButton('d-mend','Mend · 12 resource',4,me.resource<12,'Spend 12 resource to heal your partner.');
      html+=actionButton('d-pot','Potion ('+me.potions+')',5,!me.potions||me.health===me.maxHealth,'Drink a potion to heal yourself.');
      if(task)html+=actionButton('d-obj',task,6,false,party.objective?.help||d?.taskHelp||'Work together to disarm the trap.');
      if(!hz && party.duoUnlocked)html+=actionButton('d-rally','Rally',null,party.duoUsed,'Heal both partners and restore resource. Once per run.');
      if(!hz)for(const [i,a] of (me.abilities||[]).entries()){
        html+=actionButton('d-ability-'+i,a.name+(a.cooldown?' · '+a.cooldown+' turns':a.cost?' · '+a.cost+'r':''),
          i<3?7+i:null,a.cooldown>0||me.resource<a.cost,a.cooldown?'Available in '+a.cooldown+' turns.':'Costs '+a.cost+' resource.');
      }
      if(waiting){
        html+='<p>Move locked. If your partner disconnects, you can finish the round after the timer.</p>'+
          '<button id="d-cover" disabled>Finish round</button>';
      }else if(!hz && d?.room===4 && e.name==='Rootbound Warden'){
        const partner=party.members.find(member=>!member.you);
        if(partner?.action==='PROTECT')html+='<p>Your partner is covering you. Press 6 to cut a second root.</p>';
        if(partner?.action==='OBJECTIVE')html+='<p>Your partner is cutting roots. Press 3 to cover them.</p>';
      }
    }else if(st==='CHOICE')html=party.host?'<p>Choose a door: Vault (bonus, trap) or Shrine (heal).</p>'+B('d-vault','Open the vault',false,true)+B('d-shrine','Rest at the shrine',false):'<p>Waiting for the host to choose.</p>';
    else if(st==='RESCUE'){html=me.health>0?'<p>Your partner is down! Rescue them within the minute.</p>'+B('d-rescue','Rescue partner',false,true):'<p>You are down. Waiting for your partner to rescue you…</p>';
    if(st==='RESCUE')html+='<button id="d-expire" disabled>Finish rescue window</button>';}
    html+=B('d-leave','Leave party',false);
    pan.innerHTML='<div>'+html+'</div>';
    const on=(id,fn)=>{const el=$(id);if(el)el.onclick=fn;};
    on('d-obj',()=>this.mv('choose','OBJECTIVE'));on('d-atk',()=>this.mv('choose','ATTACK'));on('d-def',()=>this.mv('choose','DEFEND'));on('d-pro',()=>this.mv('choose','PROTECT'));on('d-mend',()=>this.mv('choose','MEND'));on('d-pot',()=>this.mv('choose','POTION'));
    on('d-vault',()=>this.mv('path','vault'));on('d-shrine',()=>this.mv('path','shrine'));on('d-rescue',()=>this.mv('rescue'));on('d-leave',()=>this.leave());
    on('d-rally',()=>this.mv('choose','RALLY'));
    on('d-target',()=>this.swapEnemyTarget());
    const timedAction=$('d-cover')||$('d-expire');
    if(timedAction){
      const cover=timedAction.id==='d-cover';
      const deadline=this.time.now+Math.max(0,party.deadline-party.serverTime);
      const update=()=>{
        const seconds=Math.max(0,Math.ceil((deadline-this.time.now)/1000));
        if(timedAction.disabled!==(this.sending||seconds>0))timedAction.disabled=this.sending||seconds>0;
        const label=cover?'Finish round':'Finish rescue window';
        const text=seconds?label+' · '+seconds+'s':label;
        if(timedAction.textContent!==text)timedAction.textContent=text;
      };
      update();
      this.time.addEvent({delay:250,loop:true,callback:update});
      timedAction.onclick=()=>this.mv(cover?'cover':'end_rescue','');
    }
    (me?.abilities||[]).forEach((ability,i)=>on('d-ability-'+i,()=>this.mv('choose','ability:'+ability.id)));
    this.poll();
  }
  drawEnemyPair(primary,support){
    const roundKey=party.id+':'+party.dungeon.room;
    if(this.targetRoom!==roundKey){
      this.targetRoom=roundKey;
      this.targetSlot='primary';
    }
    if(primary.health===0)this.targetSlot='support';
    if(support.health===0)this.targetSlot='primary';
    this.enemyLabels={};
    for(const [slot,enemy,x,kind,size] of [
      ['primary',primary,578,enemyKind(primary.name),155],['support',support,758,'cultist',125]
    ]){
      const name=this.add.text(x,194,enemy.name,{fontFamily:UFONT,fontSize:'17px',color:'#f4d9b5',
        stroke:'#231a2b',strokeThickness:3}).setOrigin(.5).setDepth(30);
      const frame=this.add.rectangle(x,223,152,15,0x35272c).setStrokeStyle(2,0x8a6a53).setDepth(26);
      this.add.rectangle(x-74,223,148*enemy.health/enemy.maxHealth,10,0xb74651).setOrigin(0,.5).setDepth(27);
      this.add.text(x,223,enemy.health>0?enemy.health+' / '+enemy.maxHealth:'Defeated',{
        fontFamily:UFONT,fontSize:'12px',color:'#fff1ce',stroke:'#201923',strokeThickness:3
      }).setOrigin(.5).setDepth(28);
      this.enemyLabels[slot]={name,frame,enemy};
      if(enemy.health<=0)continue;
      const foe=enemyImg(this,x,this.GY-size*.52,kind,size).setDepth(9);if(foe.artName)foe.setFlipX(true);
      if(slot==='primary')this.foe=foe;else this.supportFoe=foe;
      foe.setInteractive({useHandCursor:true}).on('pointerdown',()=>this.selectEnemyTarget(slot));
      if(slot==='support')this.add.text(x,253,support.intent,{fontFamily:UFONT,fontSize:'13px',color:'#edcf9e'}).setOrigin(.5).setDepth(30);
    }
    this.targetCaption=this.add.text(668,166,'',{fontFamily:UFONT,fontSize:'15px',color:'#ffd87c',
      stroke:'#231a2b',strokeThickness:3}).setOrigin(.5).setDepth(30);
    if(party.dungeon.room===4)this.add.text(578,250,party.dungeon.task+' · '+party.dungeon.progress+'/3',{
      fontFamily:UFONT,fontSize:'13px',color:'#ffe08d',stroke:'#231a2b',strokeThickness:3
    }).setOrigin(.5).setDepth(30);
    const toggle=event=>{event.preventDefault();this.swapEnemyTarget();};
    this.input.keyboard.on('keydown-TAB',toggle);
    this.events.once('shutdown',()=>this.input.keyboard.off('keydown-TAB',toggle));
    this.paintEnemyTarget();
  }
  swapEnemyTarget(){
    this.selectEnemyTarget(this.targetSlot==='support'?'primary':'support');
  }
  selectEnemyTarget(slot){
    if(this.sending || party.members.find(member=>member.you)?.ready || !this.enemyLabels?.[slot]?.enemy.health)return;
    this.targetSlot=slot;
    this.paintEnemyTarget();
  }
  paintEnemyTarget(){
    const selection=this.enemyLabels[this.targetSlot];
    this.targetCaption.setText('Target · '+selection.enemy.name);
    for(const [slot,label] of Object.entries(this.enemyLabels)){
      label.frame.setStrokeStyle(2,slot===this.targetSlot?0xffd778:0x8a6a53);
      label.name.setColor(slot===this.targetSlot?'#ffd778':'#f4d9b5');
    }
  }
  dodgeGame(done){
    const GY=this.GY,x0=this.foe.x-90,w=this.add.rectangle(x0,GY,46,260,0xff3b2f,.75).setOrigin(.5,1).setDepth(15).setStrokeStyle(3,0xffd0c0);
    const msg=this.add.text(W/2,200,'JUMP!',{fontFamily:'Georgia',fontSize:'54px',color:'#ffdd55',stroke:'#000',strokeThickness:8}).setOrigin(.5).setDepth(40);
    this.tweens.add({targets:msg,scale:{from:.8,to:1.25},yoyo:true,repeat:-1,duration:220});
    FX.sfx('deny');this.wave={w,ok:false,seen:false,done,msg};
  }
  tickWave(){
    const v=this.wave,s=this.sv,GY=this.GY,prev=v.w.x,now=performance.now(),h=Math.min(.25,(now-(v.last||now))/1000);v.last=now;v.w.x-=400*h;
    if(s.x>v.w.x-42&&s.x<prev+42){v.seen=true;if(s.y<GY-32)v.ok=true;}
    if(v.w.x<s.x-60||v.w.x<10){
      this.wave=null;v.w.destroy();v.msg.destroy();
      const r=this.add.text(s.x,s.y-130,v.ok?'DODGED!':'HIT!',{fontFamily:'Georgia',fontSize:'34px',color:v.ok?'#7dff9a':'#ff6a5a',stroke:'#000',strokeThickness:6}).setOrigin(.5).setDepth(40);
      this.tweens.add({targets:r,y:r.y-40,alpha:0,duration:900,onComplete:()=>r.destroy()});FX.sfx(v.ok?'click':'deny');
      this.time.delayedCall(260,()=>v.done(v.ok));
    }
  }
  sideWorld(st){
    const S=48,GY=this.GY=480,tile=(x,y,f,d=1)=>this.add.image(x,y,'kt',f).setOrigin(0).setScale(3).setDepth(d);
    // cave back wall with a faint brick pattern, deeper shade lower down
    const X0=-Math.ceil(OFFX/S)*S;
    const painted=this.painted; /* with the region's painting behind, skip the old tile cave, torches, ground and mushrooms */
    if(!painted)for(let y=0;y<GY;y+=S)for(let x=X0;x<W-X0;x+=S){this.add.image(x,y,'kd',49).setOrigin(0).setScale(3).setTint(0x2a2a3a).setDepth(0);}
    if(!painted)this.add.rectangle(W/2,GY/2,CW,GY,0x07050a,.45).setDepth(0);
    // wall torches that flicker
    if(!painted)[150,450,750].forEach((x,i)=>{const y=170;this.add.rectangle(x,y+12,6,22,0x5a3b22).setDepth(1);
      const glow=this.add.circle(x,y-6,70,0xff9a3c,.13).setDepth(1),fl=this.add.circle(x,y-6,9,0xffd24a).setDepth(2);
      this.tweens.add({targets:[glow,fl],alpha:{from:.5,to:1},scale:{from:.9,to:1.15},yoyo:true,repeat:-1,duration:260+i*70});});
    // ground: grass edge on top, dirt below
    if(!painted)for(let x=X0;x<W-X0;x+=S){[tile(x,GY,13,3),tile(x,GY+S,25,3),tile(x,GY+2*S,25,3)].forEach((o,j)=>o.setTint(j?0x9a7a66:0xd0c8b8));}
    // floating platforms (jump up!)
    this.plats=[{x:290,y:392,w:3},{x:470,y:308,w:3}];
    this.plats.forEach(p=>{this.add.text(p.x+p.w*24,p.y-18,'LEDGE',{fontFamily:'Georgia',fontSize:'12px',color:'#ffe9a8',stroke:'#000',strokeThickness:3}).setOrigin(.5).setDepth(6);if(painted){/* a quiet stone shelf over the painting (a painted ledge is in the Part 11 brief) */const g=this.add.graphics().setDepth(3);g.fillStyle(0x000000,.25).fillRoundedRect(p.x+4,p.y+10,p.w*S,16,7);g.fillStyle(0x4a4038,.92).fillRoundedRect(p.x,p.y,p.w*S,18,7);g.lineStyle(2,0xd9c7a0,.55).strokeRoundedRect(p.x,p.y,p.w*S,18,7);return;}for(let i=0;i<p.w;i++){tile(p.x+i*S,p.y,i===0?12:i===p.w-1?14:13,3).setTint(0xd0c8b8);tile(p.x+i*S,p.y+S,i===0?36:i===p.w-1?38:37,3).setTint(0x9a7a66);}});
    // a few mushrooms and bushes on the ground for life
    if(!painted)[[60,29],[400,5],[860,29]].forEach(([x,f])=>this.add.image(x,GY-24,'kt',f).setScale(3).setDepth(4));
    this.keys=this.input.keyboard.addKeys({left:'LEFT',right:'RIGHT',up:'UP',a:'A',d:'D',w:'W',space:'SPACE'});
    this.hint=this.add.text(W/2,150,'',{fontFamily:'Georgia',fontSize:'14px',color:'#ffe9a8',stroke:'#000',strokeThickness:4,align:'center'}).setOrigin(.5).setDepth(22);
  }
  update(_,dt){
    if(this.followers)this.followers.forEach(f=>f());
    if(!this.sv||!this.meSprite||!this.keys)return;
    const s=this.sv,k=this.keys,h=Math.min(dt,40)/1000,GY=this.GY;
    const dx=(k.right.isDown||k.d.isDown)-(k.left.isDown||k.a.isDown);
    s.x=Phaser.Math.Clamp(s.x+dx*260*h,40,W-40);if(dx)this.meSprite.setFlipX(dx<0);
    const ground=this.plats.find(p=>s.x>p.x-10&&s.x<p.x+p.w*48+10&&s.y<=p.y+2&&s.y+s.vy*h+0>=p.y-1&&s.vy>=0);
    const floor=ground?ground.y:GY,onFloor=s.y>=floor-1&&s.vy>=0;
    if(onFloor&&(k.up.isDown||k.w.isDown||k.space.isDown&&!this.noSpaceJump)){s.vy=-640;FX.sfx('click');}
    s.vy+=1900*h;s.y+=s.vy*h;
    const fl=this.plats.find(p=>s.x>p.x-10&&s.x<p.x+p.w*48+10&&s.vy>=0&&s.y>=p.y&&s.y-s.vy*h<=p.y+4);
    const top=fl?fl.y:GY;if(s.y>=top){s.y=top;s.vy=0;}
    this.meSprite.setPosition(s.x,s.y-(this.meFoot||0));this.registry.set('side',s);if(this.wave)this.tickWave();
    const up=s.y<GY-20&&s.vy===0,txt=up?'On the ledge: you dodge single hits (if your partner stays down),\nbut hit weaker and cannot disarm.':'Jump onto a ledge to dodge single hits — but your partner must stay on the ground.';
    if(this.hint){ // it makes way for the task: a phone shows both in its own text line, and a wide screen has them one below the other
      const busy=!!this.live?.task?.text,show=!Handheld.covering()&&(up||!busy);
      if(this.hint.text!==txt)this.hint.setText(txt);this.hint.setVisible(show).setY(busy?206:150);}
  }
  async leave(destination='town',rewardId){
    if(this.leaving)return;
    this.leaving=true;
    const buttons=[...$('panel').querySelectorAll('button:not(:disabled)')];
    buttons.forEach(button=>button.disabled=true);
    try{
      if(party.joined){
        try{
          party=await api('/api/coop/move',{id:party.id,round:party.round,action:'leave',value:''});
        }catch(e){
          // The server may have released the party even if the reply was lost.
          await loadParty();
          if(party.joined)throw e;
        }
      }
      game=await api('/api/game');
      if(rewardId){
        try{
          game=await api('/api/command',{version:game.version,action:'equip',value:rewardId});
          flash('Dungeon reward equipped.');
        }catch(e){
          flash(e.message+' Review the reward in your pack.');
          this.registry.set('packSel',rewardId);
          this.registry.set('packFrom','map');
          destination='pack';
        }
      }
      this.scene.start(destination);
      return true;
    }catch(e){
      flash(e.message);
      if(!party.joined || !['BATTLE','HAZARD','RESCUE','CHOICE'].includes(party.state)){
        buttons.forEach(button=>button.disabled=false);
      }else{
        this.refresh();
      }
      return false;
    }finally{
      this.leaving=false;
    }
  }
  async showRewardComparison(victory){
    try{
      const saved=await api('/api/game');
      if(!this.scene.isActive() || party!==victory || this.leaving)return;
      const lootIds=new Set(victory.rewards.filter(reward=>!reward.convertedCoins).map(reward=>reward.item?.id));
      const row=saved.inventory.find(entry=>lootIds.has(entry.item.id));
      if(!row)return;
      const item=row.item;
      const worn=saved.inventory.find(entry=>entry.equipped && entry.item.slot===item.slot)?.item;
      const stat=item.slot==='WEAPON'?'attack':'armour';
      const delta=item.power-(worn?.power||0);
      const comparison=row.equipped?'Already equipped':
        (delta>0?'+':'')+delta+' '+stat+' '+(worn?'vs '+worn.name:'if equipped');
      this.add.text(W/2,476,comparison+(row.attributeDescription?'\n'+row.attributeDescription:''),{
        fontFamily:UFONT,fontSize:'17px',color:delta>0?'#b5e69a':delta<0?'#ffa68b':'#f0dbb6',
        wordWrap:{width:W-90},align:'center'
      }).setOrigin(.5,0);
      if(row.equipped)return;
      $('panel').insertAdjacentHTML('afterbegin',BTN('d-equip','Equip reward & return',{desc:comparison}));
      $('d-equip').onclick=()=>this.leave('town',item.id);
    }catch(e){}
  }
  async offerGuildTrophy(id,label){
    const victory=party;
    try{
      let guild=await api('/api/social');
      if(!this.scene.isActive() || party!==victory || !$('d-leave') || !guild.owned?.includes(id))return;
      $('panel').insertAdjacentHTML('beforeend',BTN('d-trophy',guild.placed?.wall===id?
        'Visit your trophy':'Display '+label,{desc:'Hang '+label+' on the shared house wall and visit it.'}));
      $('d-trophy').onclick=async()=>{
        const button=$('d-trophy');
        const buttons=[...$('panel').querySelectorAll('button:not(:disabled)')];
        buttons.forEach(control=>control.disabled=true);
        try{
          if(guild.placed?.wall!==id){
            guild=await api('/api/social',{version:guild.version,action:'place',value:id});
          }
          this.registry.set('guildRoom',{guild,from:'town'});
          await this.leave('guild-room');
        }catch(e){
          flash(e.message);
          try{guild=await api('/api/social');}catch{}
        }finally{
          if(this.scene.isActive()&&button.isConnected){
            buttons.forEach(control=>control.disabled=false);
          }
        }
      };
    }catch(e){}
  }
  lobby(){
    this.add.text(W/2,150,'Dungeon party',{fontFamily:'Georgia',fontSize:'34px',color:'#fff',stroke:'#000',strokeThickness:6}).setOrigin(.5);
    this.add.text(W/2,210,'Party code',{fontFamily:'Georgia',fontSize:'18px',color:'#a99a85'}).setOrigin(.5);
    this.add.text(W/2,252,String(party.id).toUpperCase(),{fontFamily:'monospace',fontSize:'54px',color:'#ffd24a',stroke:'#000',strokeThickness:6}).setOrigin(.5);
    this.add.text(W/2,310,party.missionName||'',{fontFamily:'Georgia',fontSize:'22px',color:'#f3e6d3'}).setOrigin(.5);
    (party.members||[]).forEach((m,i)=>{heroImg(this,W/2-70+i*140,430,100,m.type,m.home);this.add.text(W/2-70+i*140,490,m.name+' · Lv '+m.level,{fontFamily:'Georgia',fontSize:'15px',color:'#fff',stroke:'#000',strokeThickness:4}).setOrigin(.5);});
    if((party.members||[]).length<2)this.add.text(W/2+70,430,'Waiting for\nyour partner…',{fontFamily:'Georgia',fontSize:'18px',color:'#a99a85',align:'center'}).setOrigin(.5);
    const pan=$('panel'),ready=(party.members||[]).length===2;
    pan.innerHTML='<div><p>Fight together in real time. Try having one of you attack while the other protects or heals.</p>'+(party.host?`<button id="d-start" ${ready?'':'disabled'}>Start the dungeon →</button> `:'<p>Waiting for the host to start.</p>')+'<button id="d-copy">Copy party code</button><button id="d-leave" style="background:#2c3d31">Leave party</button></div>';
    $('d-copy').onclick=async()=>{
      const code=String(party.id).toUpperCase();
      try{await navigator.clipboard.writeText(code);flash('Party code copied.');}
      catch(e){flash('Party code: '+code);}
    };
    const s=$('d-start');if(s)s.onclick=()=>{s.disabled=true;this.send('start','');};
    $('d-leave').onclick=()=>this.leave();
    this.poll();
  }
  finish(){
    const win=party.state==='VICTORY';
    this.add.text(W/2,150,win?'Victory!':party.state==='ABANDONED'?'The party disbanded':'Defeated',{fontFamily:'Georgia',fontSize:'48px',color:win?'#ffd24a':'#ff8a7a',stroke:'#000',strokeThickness:8}).setOrigin(.5);
    if(win){FX.sfx('victory');FX.burst(this,W/2,170,0xffd24a,50,420);
      (party.rewards||[]).forEach((r,i)=>this.add.text(W/2,250+i*70,`${r.name}: +${r.xp} XP, +${r.coins} coins${r.convertedCoins?'\nBag full · sold loot for '+r.convertedCoins+' coins':r.item?'\nFound '+r.item.name:''}`,{fontFamily:'Georgia',fontSize:'20px',color:'#f3e6d3',align:'center',stroke:'#000',strokeThickness:4}).setOrigin(.5,0));
      if(party.dungeon&&party.dungeon.vault)this.add.text(W/2,420,'Vault bonus applied',{fontFamily:'Georgia',fontSize:'18px',color:'#e8c24a'}).setOrigin(.5);
    }else{FX.sfx('defeat');this.add.text(W/2,250,'No clear rewards. Rest and try again.',{fontFamily:'Georgia',fontSize:'20px',color:'#f3e6d3'}).setOrigin(.5);}
    const got=r=>r.name+': +'+r.xp+' XP, +'+r.coins+' coins'+(r.convertedCoins?', and '+r.convertedCoins+' for loot that did not fit':r.item?', '+r.item.name:'');
    $('panel').innerHTML='<div><h2>'+(win?'Victory!':party.state==='ABANDONED'?'The party disbanded':'Defeated')+'</h2>'+(win?(party.rewards||[]).map(r=>'<p>'+esc(got(r))+'</p>').join(''):'<p>No clear rewards. Rest and try again.</p>')+'<button id="d-leave">Return to town →</button></div>';$('d-leave').onclick=()=>this.leave();
    if(win){
      this.showRewardComparison(party);
      if(party.enemy?.name==='Rootbound Warden')this.offerGuildTrophy('warden_trophy','Warden antlers');
      if(party.enemy?.name==='Bridgewatch Captain')this.offerGuildTrophy('bridgewatch_banner','Banner of Bridgewatch');
    }
  }
  poll(){
    // Refresh while waiting on the other player; restart the scene only when something changed.
    const sig=()=>[party.state,party.round,(party.members||[]).map(m=>m.ready+':'+m.health).join(','),(party.members||[]).length].join('|');
    const start=sig();
    let pending=false;
    const timer=this.pollTimer=this.time.addEvent({delay:2000,loop:true,callback:async()=>{
      if(pending||this.sending||this.leaving)return;
      if(this.live&&!this.live.over)return; /* the live fight ticks the server itself; a poll here would discard its answers and stall the strike clock */
      pending=true;
      const previous=party;
      const current=()=>this.pollTimer===timer&&this.scene.isActive()&&!this.sending&&!this.leaving&&party===previous;
      try{
        const p=await api('/api/coop');
        if(!current())return;
        if(!p.joined){
          const saved=await api('/api/game');
          if(!current())return;
          party=p;game=saved;homeScene(this);return;
        }
        party=p;if(sig()!==start)this.scene.restart();
      }catch(e){/* Retry at the next poll. */}finally{pending=false;}
    }});
    this.events.once('shutdown',()=>{if(this.pollTimer===timer)this.pollTimer=null;});
  }
}

// Finished parties keep a membership until their rewards screen is dismissed.
