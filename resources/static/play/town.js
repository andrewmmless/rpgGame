// Capital town scene.
// Part of the 2D client: plain scripts loaded in order by index.html, sharing globals. boot.js starts the game.
class TownScene extends Phaser.Scene{
  constructor(key){super(key||'town');}
  preload(){
    kload(this);artNeed(this,[...townArtNames(),...townTileNames(),'ui-minimap-frame','ui-quest-marker',...(inPeaks()?PEAKS_FOLK:CINDER_FOLK),...NAMED_FOLK.map(f=>f[1]),...(inPeaks()?['npc-peaks-villagers','sect-azure-crane-disciple','sect-iron-bell-monk','sect-crimson-lotus-cultist','sect-hundred-venoms-adept']:[])]);
  }
  create(){
    const id = this.vid || 'capital';
    worldIcons(this);
    this.city = buildTown(this, id, this.V, timberlineRestored());
    const {plan, homes, spawn} = this.city;
    const [cols,rows] = plan.size;
    const [cx,cy] = plan.square;
    FX.enter(this,this.vid?'village':'town',id==='ashwatch'?'embers':'leaves');
    this.dusk=this.add.rectangle(0,0,CW,H,0x14185a,.2).setOrigin(0).setScrollFactor(0).setDepth(35);
    this.folk=[];
    const residents=[...(this.V?.folk || ['Old Wick','Tilda','Brannoch','Mira','Pell','Sister Oona'].map(name=>[name])),...echoFolk(this.vid||'capital')];
    const positions=[[-5,0],[5,1],[-2,4],[7,2],[-7,3],[-3,1],[3,-2],[-8,1],[6,4],[1,3]];
    const count=plan.crowd ? Math.min(plan.crowd,homes.length+residents.length+40) : this.vid ? Math.min(38,homes.length+residents.length) : 120;
    for(let i=0;i<count;i++){
      const named=i<residents.length;
      const home=i-residents.length;
      const [x,y]=named ? [cx+positions[i][0],cy+positions[i][1]] :
        home<homes.length ? homes[home] : [plan.streets[home%plan.streets.length],plan.lanes[home%plan.lanes.length]];
      const s=folkImg(this,x*48,y*48,i,named?residents[i][0]:null)||(()=>{const fb=inPeaks()?PEAKS_FOLK[0]:CINDER_FOLK[0],im=this.add.image(x*48,y*48,artKey(fb));if(artReady(this,fb))artFit(im,fb,72);return im.setDepth(9);})();
      this.walk.place(s);
      s.home={x:s.x,y:s.y};
      s.sh=this.add.ellipse(s.x,s.y+20,30,10,0x000000,.25).setDepth(8);
      if(named){
        s.id='folk'+i;
        [s.nm,s.lines]=residents[i];
        s.talk=0;
        s.tag=this.add.text(s.x,s.y-28,s.nm,{fontFamily:'Georgia',fontSize:'14px',color:'#ffe4a0',stroke:'#30232e',strokeThickness:4}).setOrigin(.5,1).setDepth(13);
      }
      this.folk.push(s);
      this.wander(s);
    }
    this.townExtras();
    this.hero=heroImg(this,...spawn,54).setDepth(10);this.leaving=false;petFollower(this,this.hero,26);
    if(this.registry.get('waystoneArrival')===id){
      this.registry.remove('waystoneArrival');
      const stone=this.places.find(place=>place.id==='waystone');
      this.hero.setPosition(stone.x,stone.y+70);
    }
    if(id==='capital' && this.registry.get('enterKingsGate')){
      this.registry.remove('enterKingsGate');
      const gate=this.places.find(place=>place.id==='gate');
      this.hero.setPosition(gate.x,gate.y-105);
    }
    if(this.vid && this.registry.get('enterVillageGate')){ // walked in from the map: appear just inside the gate
      this.registry.remove('enterVillageGate');
      const gate=this.places.find(place=>place.id==='vgate');
      if(gate)this.hero.setPosition(gate.x,gate.y-105);
    }
    const resume=this.registry.get('resume');
    if(resume?.k===this.sys.settings.key){
      this.hero.setPosition(resume.x,resume.y);
      this.registry.remove('resume');
    }
    this.walk.place(this.hero);
    this.hshadow=this.add.ellipse(this.hero.x,this.hero.y+24,38,12,0x000000,.38).setDepth(9);
    if(!this.hero.artIdle)this.tweens.add({targets:this.hero,scaleY:this.hero.scaleY*1.06,yoyo:true,repeat:-1,duration:450}); // painted heroes animate themselves; a scale tween would fight their walk frames
    const camera=this.cameras.main;
    camera.setSize(CW,H).setBounds(0,0,cols*48,rows*48).centerOn(this.hero.x,this.hero.y);
    camera.startFollow(this.hero,true,.15,.15,0,70);
    this.target=null;
    this.near=undefined;
    this.act2=new Set();
    this.candOrder=[];
    this.keys=this.input.keyboard.addKeys({up:'UP',down:'DOWN',left:'LEFT',right:'RIGHT',w:'W',a:'A',s:'S',d:'D',sprint:'SHIFT'});
    this.input.on('pointerdown',p=>{
      if(this.open || p.y>H)return;
      if(questsVisible && this.questHud?.getBounds().contains(p.x,p.y)){
        this.game.events.emit('uiJournal');
        return;
      }
      if(p.x>CW-192 && p.y<151){this.directory();return;}
      const point=camera.getWorldPoint(p.x,p.y);
      const b=this.walk.bounds;
      this.target={x:Phaser.Math.Clamp(point.x,b.left,b.right),y:Phaser.Math.Clamp(point.y,b.top,b.bottom)};
    });
    const style={fontFamily:'Georgia',fontSize:'17px',color:'#fff',stroke:'#171221',strokeThickness:4};

    this.wardText=this.add.text(CW/2,12,'',{...style,fontSize:'20px',color:'#ffe4a1',backgroundColor:'#231e2adb',padding:{x:12,y:5}}).setOrigin(.5,0).setScrollFactor(0).setDepth(960);
    this.questHud=this.add.text(14,126,'',{...style,fontSize:'15px',color:'#ffe0a0',
      backgroundColor:'#251e2ce8',padding:{x:8,y:5},align:'left'}).setScrollFactor(0).setDepth(967);
    this.questMarker=(artReady(this,'ui-quest-marker')?this.add.image(0,0,artKey('ui-quest-marker'),0).setScale(.42):this.add.image(0,0,'atlas-secret').setScale(2.5)).setDepth(46).setVisible(false);
    const mapX=CW-100, mapY=71;
    if(artReady(this,'ui-minimap-frame'))this.add.nineslice(mapX,mapY,artKey('ui-minimap-frame'),undefined,212,160,44,44,44,44).setScrollFactor(0).setDepth(959);
    this.add.rectangle(mapX,mapY,178,126,0x1d1a24,.93).setStrokeStyle(2,0xe0be76).setScrollFactor(0).setDepth(960);
    this.mapScale=Math.min(170/cols,118/rows);
    this.add.image(mapX,mapY,'streets-'+id).setScale(this.mapScale/16).setScrollFactor(0).setDepth(961);
    for(const d of this.places){
      const x=mapX+(d.x/48-cols/2)*this.mapScale,y=mapY+((d.y+70)/48-rows/2)*this.mapScale;
      const icon={waystone:'waystone',stable:'horse',forge:'sword',market:'potion',vshop:'coin',barracks:'shield',keep:'castle'}[d.id];
      if(icon)this.add.image(x,y,'atlas-'+icon).setScale(.9).setScrollFactor(0).setDepth(962);
      else this.add.circle(x,y,2.5,0xffdc78).setScrollFactor(0).setDepth(962);
    }
    this.pin=this.add.circle(0,0,4,0xffffff).setStrokeStyle(2,0x12313f).setScrollFactor(0).setDepth(963);
    this.add.text(mapX,136,TouchPad.supported()?'':'M  Directions    Shift  Run',{...style,fontSize:'14px'}).setOrigin(.5,0).setScrollFactor(0).setDepth(964);
    const directions=()=>{if(!this.open)this.directory();};
    this.game.events.on('uiMap',directions);
    this.events.once('shutdown',()=>this.game.events.off('uiMap',directions));
    setupInteract(this,()=>{if(this.near==null)return;this.openNow();this.showPanel(this.near);},()=>hub(this));
    const labelOf=id=>{
      if(!id)return '';
      const d=this.places.find(d=>d.id===id) || this.tpois.find(o=>o.id===id);
      const f=this.folk.find(f=>f.id===id);
      return d?.label || (f?'Talk to '+f.nm:'');
    };
    this.pick=0;this.cands=[];
    this.refreshHint=()=>{
      let h=labelOf(this.near);
      if(h&&this.cands.length>1)h+='   ·   Tab: '+labelOf(this.cands[(this.pick+1)%this.cands.length].id);
      this.registry.set('hint',h);
    };
    this.refreshHint();
    installPresence(this,this.vid||'town');
    this.input.keyboard.addCapture('TAB');
    this.input.keyboard.on('keydown-TAB',()=>{
      if(this.open||this.cands.length<2)return;
      this.pick=(this.pick+1)%this.cands.length;
      this.near=this.cands[this.pick].id;
      FX.sfx('click');
      this.hintDirty=true;
    });
    if(!this.vid&&this.registry.get('guideToCaptain')){
      this.registry.remove('guideToCaptain');
      this.guideQuest({town:'capital',place:'barracks'});
    }
    if(this.vid)this.markVisited();
  }
  leaveCapital(){
    const capital=nodes.find(node=>node.kind==='capital');
    const x=capital.x*WORLD_SCALE;
    const y=Math.floor(capital.y*WORLD_SCALE/48)*48;
    this.registry.set('resume',{k:'map',x,y:y+94});
    this.scene.start('map');
  }
  leaveVillage(){
    if(this.leaving)return;this.leaving=true;this.open=true;
    const n=VILLAGE_NODES.find(x=>x.vid===this.vid);
    if(n)this.game.registry.set('resume',{k:'map',x:n.x*WORLD_SCALE,y:n.y*WORLD_SCALE+70});
    this.cameras.main.fadeOut(220,0,0,0);this.cameras.main.once('camerafadeoutcomplete',()=>this.scene.start('map'));
  }
  openPack(){
    this.registry.set('resume',{k:this.sys.settings.key,x:this.hero.x,y:this.hero.y});
    this.registry.set('packFrom',this.sys.settings.key);
    this.scene.start('pack');
  }
  waystone(){
    const id=this.vid||'capital';
    const key='wf-waystones-'+game.player.name;
    let unlocked=new Set();
    try{unlocked=new Set(JSON.parse(localStorage.getItem(key)||'[]'));}catch(e){}
    const linked=unlocked.has(id);
    const panel=$('panel');
    const destinations=nodes.filter(node=>node.open && (node.kind==='capital'||node.kind==='village'))
      .map(node=>[node.vid||'capital',node.label]).filter(([target])=>target!==id&&unlocked.has(target));
    panel.innerHTML='<h2>Waystone</h2><p>'+(
      linked?(destinations.length?'Choose a town. Travel is free.':'Visit another town and attune its waystone to travel there.'):
      'Attune here to unlock free travel between linked towns.')+'</p>'+
      (linked?destinations.map(([,label],i)=>BTN('stone-'+i,label)).join(''):BTN('stone-link','Attune waystone'));
    if(!linked)$('stone-link').onclick=()=>{
      unlocked.add(id);
      try{localStorage.setItem(key,JSON.stringify([...unlocked]));}
      catch(e){flash('Could not save the waystone on this browser.');return;}
      this.waystone();
    };
    if(!linked)return;
    destinations.forEach(([target],i)=>{
      $('stone-'+i).onclick=()=>{
        this.registry.set('waystoneArrival',target);
        if(target!=='capital')this.registry.set('village',target);
        this.scene.start(target==='capital'?'town':'village');
      };
    });
  }
  questStop(quest){
    if(!quest)return null;
    const local=(this.vid||'capital')===quest.town;
    return this.places.find(place=>place.id===(local?quest.place:this.vid?'vgate':'gate'));
  }
  guideQuest(quest){
    const stop=this.questStop(quest);
    if(!stop)return;
    if((this.vid||'capital')!==quest.town)this.registry.set('roadDestination',quest.node);
    this.target={x:stop.x,y:stop.y+(stop.id==='gate'?84:70)};
  }
  directory(districts=false,coach=false){
    this.openNow();
    this.target=null;
    const plan=this.city.plan;
    const stops=plan.wards.map(([label,x,y])=>({label,x:(x+2.5)*48,y:(y+2)*48}));
    const doors=this.places.filter(d=>!d.id.startsWith('coach')).map(d=>({...d,y:d.y+70}));
    const order=['inn','market','forge','board','barracks','lodge','guild-estate','stable','waystone','gate','keep','vinn','vshop','velder','vgate'];
    const priority=d=>order.includes(d.id)?order.indexOf(d.id):order.length;
    const goals=districts?stops:doors.sort((a,b)=>priority(a)-priority(b));
    const panel=$('panel');
    panel.innerHTML='<h2>'+esc(plan.name)+(coach?' · Coach stops':' · Walk to')+'</h2>'+
      goals.map((d,i)=>'<button id="walk-'+i+'">'+esc(d.label)+'</button>').join('')+
      (coach?'':'<button id="change-list">'+(districts?'Shops and gates':'Districts')+'</button>');
    if(!coach)$('change-list').onclick=()=>this.directory(!districts);
    goals.forEach((d,i)=>{
      $('walk-'+i).onclick=()=>{
        this.game.events.emit('uiClose');
        if(coach){
          this.walk.place(this.hero,d.x,d.y);
          this.cameras.main.centerOn(this.hero.x,this.hero.y);
          this.cameras.main.flash(230,255,239,194);
        }else this.target={x:d.x,y:d.y};
      };
    });
  }
  townExtras(){
    const key=n=>'wf-'+n+'-'+(game.player.name||'x');

    const LORE=[['A loose cobblestone','Under it, a child’s tin soldier and a note: "Property of Pell. Keep out." You put it back.'],['The wishing well’s rim','Coins from a hundred travellers glint below. One is stamped with a dragon you do not recognise.'],['Scratched into the wall','"Ashwing was here first." Below it, in another hand: "No. We were."'],['A barrel behind the inn','Full of apples. A cat watches you, deeply unimpressed.'],['The old gatepost','Notches mark the height of every hero who left for the Spire. Very few notches have a second mark beside them.']];
    const POS=this.city.plan.secrets.map(([x,y])=>[x*48,y*48]);
    this.tkey=key(this.vid?'vpoi-'+this.vid:'townpoi');
    const found=new Set((()=>{try{return JSON.parse(localStorage.getItem(this.tkey))||[];}catch(e){return [];}})());
    this.tfound=found;
    this.tpois=(this.V?.secrets||LORE).map((l,i)=>{const o={id:'tp'+i,x:POS[i][0],y:POS[i][1],title:l[0],text:l[1]};o.label=found.has(o.id)?'Re-read: '+l[0]:'Something glints…';
      o.g=this.add.circle(o.x,o.y,16,0xffe08a,.35).setDepth(4);o.s=this.add.text(o.x,o.y,'✦',{fontSize:'24px',color:'#ffe08a',stroke:'#7a4a00',strokeThickness:3}).setOrigin(.5).setDepth(5);
      o.tw=this.tweens.add({targets:[o.g,o.s],scale:1.3,alpha:.6,yoyo:true,repeat:-1,duration:900+i*70});
      if(found.has(o.id)){o.tw.stop();o.g.setVisible(false);o.s.setText('◇').setScale(1).setAlpha(.8).setColor('#9a8f7c');}
      return o;});
  }
  talk(f){
    const pl=game.player,cleared=(game.cleared||[]).length;
    const L={
      folk0:['Seventy winters I have watched this gate, and I have buried more heroes than I can name. Do me a kindness and be the exception.','Mara\u2019s soup beats guard rations by a mile. I would know, I have eaten both for sixty years.',cleared?'You cleared a region? Hm. Maybe you are the one who finally proves me wrong.':'Not past the King’s Forest yet? Everyone starts there. Few finish.'],
      folk1:['I sell nothing, but I hear everything, and what I hear from the Hollow Reach is silence. That worries me more than howling.','Have you spotted the glints? Little lights in town and out on the road. Travellers leave pieces of themselves behind.','Level '+pl.level+'? Well. Captain Elin will find a use for you, and she is not easy to impress.'],
      folk2:['Wolves are bolder every week. Whatever drives them, it is not hunger. They look afraid.','The forge keeps me in barrels and Iven in coin. Honest work, honest sweat, and I do not ask where the iron comes from.','Walk the roads at dusk and you will see the lanterns wake up. Pretty. Right up until the howling starts.'],
      folk3:['I swear the well is whispering. No, do not look! It stops when you look. It is shy, like my husband.','Someone carved a message on the east wall. I dare you to read it without getting a chill.'],
      folk4:['Shh! I am hiding from Mira, she is IT. I buried my tin soldier under a stone, west side. Do not tell.','You are a real hero? Do you have a sword? Can I touch it? Just the handle. Pleeease.'],
      folk5:['May the Lantern keep you, '+pl.name+'. The light is a promise that someone is waiting for you to come back. I wait for many.','Rest at the inn before the Spire. Even heroes need sleep, and it is far harder to win when your eyes are closing.']
    }[f.id]||f.lines||['Good day.'];
    const all=[...echoLines('capital',f.nm),...L],line=all[f.talk++%all.length];FX.sfx('coin');
    $('panel').innerHTML='<h2>'+esc(f.nm)+'</h2><p>“'+esc(line)+'”</p>';this.registry.set('closable',true);
  }
  findSecret(o){
    const first=!this.tfound.has(o.id);
    if(first){this.tfound.add(o.id);o.tw.stop();o.g.setVisible(false);o.s.setText('◇').setScale(1).setAlpha(.8).setColor('#9a8f7c');o.label='Re-read: '+o.title;FX.sfx('level');FX.burst(this,o.x,o.y,0xffe08a,26,240);try{localStorage.setItem(this.tkey,JSON.stringify([...this.tfound]));}catch(e){}}
    $('panel').innerHTML='<h2>'+esc(o.title)+'</h2><p>'+esc(o.text)+(first?'\n\n✦ Town secret '+this.tfound.size+'/'+this.tpois.length:'')+'</p>';this.registry.set('closable',true);
  }
  wander(s){
    this.time.delayedCall(Phaser.Math.Between(800,3500),()=>{
      if(!s.scene)return;
      if(!s.id && !this.cameras.main.worldView.contains(s.x,s.y)){
        this.wander(s);
        return;
      }
      let tx=s.x,ty=s.y;
      for(let i=0;i<8;i++){
        const ax=s.home.x+Phaser.Math.Between(-90,90);
        const ay=s.home.y+Phaser.Math.Between(-50,50);
        // villagers never stand in a doorway or on the gate
        if(!this.places.some(d=>Math.hypot(ax-d.x,ay-(d.y+70))<110)&&this.walk.clear(s,{x:ax,y:ay})){tx=ax;ty=ay;break;}}
      s.setFlipX(tx<s.x);this.tweens.add({targets:s,x:tx,y:ty,duration:Phaser.Math.Between(1500,3000),ease:'Sine.easeInOut',onComplete:()=>this.wander(s)});});
  }
  update(time,dt){
    const k=this.keys,sp=(k.sprint.isDown?465:275)*dt/1000;let dx=(k.right.isDown||k.d.isDown)-(k.left.isDown||k.a.isDown),dy=(k.down.isDown||k.s.isDown)-(k.up.isDown||k.w.isDown);
    if(!this.open && (dx || dy || this.target)){
      this.walk.advance(this, dx, dy, sp, !k.sprint.isDown);
      this.puff=(this.puff||0)+dt;if(this.puff>170){this.puff=0;const d=this.add.circle(this.hero.x,this.hero.y+22,4,0xd9c79a,.6).setDepth(9);this.tweens.add({targets:d,scale:2.6,alpha:0,duration:480,onComplete:()=>d.destroy()});}}
    if(!this.open && !this.vid){
      const gate=this.places.find(place=>place.id==='gate');
      if(Math.abs(this.hero.x-gate.x)<42 && this.hero.y>=gate.y+82){
        this.leaveCapital();
        return;
      }
    }
    if(!this.open && this.vid && this.vid!=='cloudgate'){ // villages: walk out through the gate (Cloud Gate's gate leads to the mountain roads instead)
      const gate=this.places.find(place=>place.id==='vgate');
      if(gate && Math.abs(this.hero.x-gate.x)<42 && this.hero.y>=gate.y+82){this.leaveVillage();return;}
    }
    ySort(this.hero,27);
    this.folk.forEach(f=>{
      ySort(f,22);
      f.sh.setPosition(f.x,f.y+20);
      const top=f.texture.key.startsWith('art:')?f.displayHeight-22:22;
      f.tag?.setPosition(f.x,f.y-top-6);
      f.mark?.setPosition(f.x,f.y-top-28);
    });
    this.hshadow.setPosition(this.hero.x,this.hero.y+24);
    const {plan}=this.city;
    const x=this.hero.x/48,y=this.hero.y/48;
    this.pin.setPosition(CW-100+(x-plan.size[0]/2)*this.mapScale,71+(y-plan.size[1]/2)*this.mapScale);
    const distance=ward=>Math.hypot(ward[1]-x,ward[2]-y);
    const ward=plan.wards.reduce((a,b)=>distance(a)<distance(b)?a:b);
    const caption=plan.name+'  ·  '+ward[0];
    if(this.wardText.text!==caption)this.wardText.setText(caption);
    const quest=nextQuest(),stop=this.questStop(quest);
    this.questHud.setVisible(questsVisible);
    this.questMarker.setVisible(questsVisible&&!!stop);
    let captionQuest=TouchPad.supported()?'Journal · tap to open':'Journal · J to hide tracker';
    if(stop){
      const distance=Math.hypot(this.hero.x-stop.x,this.hero.y-stop.y-70);
      captionQuest+='   ◆ '+quest.label+'\n'+stop.label+' · '+(distance<95?'nearby':Math.round(distance/10)+' paces');
      this.questMarker.setPosition(stop.x,stop.y-14+4*Math.sin(time/220));if(this.questMarker.texture.key==='art:ui-quest-marker')this.questMarker.setFrame(Math.floor(time/160)%4);
    }
    if(captionQuest!==this.questHud.text)this.questHud.setText(captionQuest);
    const night=.17+.17*Math.sin(time/19000);this.dusk.setAlpha(night);this.lamps.forEach(l=>{l.setAlpha(Math.max(0,(night-.18)*3.2)*(.8+.2*Math.sin(time/230+l.x)));});
    if(this.open)return;
    // Everything in reach. Doors come first (the usual goal), then people, then secrets; Tab switches.
    // The choice is sticky: ranges use a wider "leave" distance than "enter" distance, the shown target never changes by itself while it is still in reach,
    // and any other change waits a moment, so wandering villagers cannot make the prompt flicker or change just as you press Enter.
    const act=this.act2||(this.act2=new Set()),enter={p:95,f:55,o:60},leave={p:125,f:90,o:90},cands=[],rank={p:0,f:1,o:2};
    const consider=(o,kind,dx,dy)=>{const dist=Math.hypot(this.hero.x-dx,this.hero.y-dy),lim=(act.has(o.id)?leave:enter)[kind];if(dist<lim)cands.push({o,kind,dist});};
    this.places.forEach(d=>consider(d,'p',d.x,d.y+70));this.folk.forEach(f=>{if(f.id)consider(f,'f',f.x,f.y);});this.tpois.forEach(o=>consider(o,'o',o.x,o.y));
    const prev=this.candOrder||[];
    cands.sort((a,b)=>rank[a.kind]-rank[b.kind]||((prev.indexOf(a.o.id)<0?999:prev.indexOf(a.o.id))-(prev.indexOf(b.o.id)<0?999:prev.indexOf(b.o.id)))||a.dist-b.dist);
    const was=new Set(act);act.clear();cands.forEach(c=>act.add(c.o.id));this.candOrder=cands.map(c=>c.o.id);
    const list=cands.map(c=>c.o);this.cands=list;
    let id=this.near;
    if(!list.some(o=>o.id===id)){id=list.length?list[0].id:null;this.pick=0;} // current target left reach: take the first one
    else{const first=list[0];if(first&&this.places.includes(first)&&!this.places.some(d=>d.id===id)&&!was.has(first.id))id=first.id; // a door that has just come into reach beats a person
      this.pick=Math.max(0,list.findIndex(o=>o.id===id));}
    const now=this.time.now,changed=id!==this.near,countChanged=list.length!==this.hintCount;
    if(changed||(countChanged&&now-(this.hintAt||0)>450)||this.hintDirty){this.near=id;this.hintCount=list.length;this.hintAt=now;this.hintDirty=false;this.refreshHint();}
  }
  async act(action,value,msg){
    const chaptersBefore=(game.chapters||[]).filter(c=>c.complete).length;
    const pan=$('panel');pan.querySelectorAll('button').forEach(b=>b.disabled=true);
    try{game=await api('/api/command',{version:game.version,action,value:value??''});flash(msg);FX.sfx(/buy/.test(action)?'coin':action==='rest'?'heal':'level');if(action==='rest')FX.burst(this,this.hero.x,this.hero.y-20,0xfff0a0,22,200);}
    catch(e){flash(e.message);FX.sfx('deny');if(e.status===409)game=await api('/api/game');}
    if(game.mode!=='TOWN'){go(this);return;}
    // resting or a one-shot lesson ends the visit: close the panel and show the result instead of leaving a lone Close button
    if(['rest','train'].includes(action)){this.game.events.emit('uiClose');return;}
    if(action==='story'&&String(value).startsWith('report')&&(game.chapters||[]).filter(c=>c.complete).length>chaptersBefore){const done=(game.chapters||[]).filter(c=>c.complete).pop();if(done){FX.sfx('victory');if(done.number===4){this.scene.start('ending');return;}FX.banner&&FX.banner('Chapter '+done.number+' complete',done.title);showScreen(this,'chapter',done.number);return;}}
    this.showPanel(this.near);
  }
  showPanel(id){
    if(id==='waystone'){this.waystone();return;}
    if(id?.startsWith('coach')){this.directory(true,true);return;}
    if(id?.startsWith('exit-'))id='gate';
    if(id==='keep'){
      $('panel').innerHTML='<h2>The Ember Keep</h2><p>“The Crown keeps the names of every Wayfarer who returns. Bring your reports to Captain Elin in the Guild Quarter.”</p><button id="orders">Walk to Captain Elin</button>';
      $('orders').onclick=()=>{
        this.game.events.emit('uiClose');
        const captain=this.places.find(d=>d.id==='barracks');
        this.target={x:captain.x,y:captain.y+70};
      };
      return;
    }
    if(typeof id==='string'&&id.startsWith('folk')){this.talk(this.folk.find(f=>f.id===id));return;}
    if(typeof id==='string'&&id.startsWith('tp')){this.findSecret(this.tpois.find(o=>o.id===id));return;}
    const p=$('panel'),pl=game.player,town=game.mode==='TOWN';
    const b=(bid,label,dis,prim=true)=>`<button id="${bid}" ${dis?'disabled':''} ${prim?'':'style="background:#2c3d31"'}>${label}</button> `;
    const head=(t,who,line)=>`<h2>${t} <small style="font-weight:normal;opacity:.7">· ${who}</small></h2><p>${line}</p>`;
    let html='',binds=[];
    if(!id){
      hub(this);return;
    }else if(id==='inn'){
      const full=pl.health===pl.maxHealth&&pl.resource===pl.maxResource;
      html=head('The Lantern Inn','Mara, innkeeper','A warm meal, a clean bed, and a place to plan your next adventure.')+b('t-rest','Rest · Free',full||!town)+b('t-cook','The kitchen · cook a meal',false,false)+mealLine();
      binds=[['t-rest',()=>this.act('rest','','You sleep soundly and wake fully rested. Health and resource restored.')],['t-cook',()=>showScreen(this,'kitchen')]];
    }else if(id==='forge'){
      const price=game.shopPrice,full=game.inventory.length>=bagRoom(),poor=pl.coins<price;
      html=head('The Hearthforge','Iven, blacksmith','Our stock follows the routes you have opened.')+
        b('t-w','Buy weapon · '+price+' coins',poor||full||!town)+b('t-a','Buy armour · '+price+' coins',poor||full||!town,false)+b('t-pk','Equipment &amp; pack',false,false)+b('t-c','Craft at the forge',false,false)+(full?'<p>Backpack full.</p>':'');
      binds=[['t-w',()=>this.act('buy_gear','WEAPON','Weapon bought. Equip it in the pack.')],['t-a',()=>this.act('buy_gear','ARMOUR','Armour bought. Equip it in the pack.')],['t-pk',()=>this.openPack()],['t-c',()=>showScreen(this,'forge')]];
    }else if(id==='market'){
      html=head('Nell’s Apothecary','Nell, herbalist','A health potion restores 40% of your maximum health during a fight.')+b('t-p','Buy potion · '+(game.potionPrice||8)+' coins',pl.coins<(game.potionPrice||8)||pl.potions>=99||!town);
      binds=[['t-p',()=>this.act('buy_potion','','Potion bought.')]];
    }else if(id==='board'){
      const lesson=!(game.claimed||[]).includes('training');
      const pg=game.postGame||{};
      html=head('The Noticeboard','news from the road',pg.unlocked?'Bounties for the Dragonbane, and old foes who would like a second chance.':'Small local tasks and introductory training. Bounties are posted here once Ashwing falls.')+(lesson?b('t-t','Take the introductory lesson',!town):'')+(pg.unlocked?b('t-b','Bounties &amp; rematches · '+pg.left+' left today',!town):'')+b('t-j','Journal &amp; requests',false,false);
      binds=[['t-t',()=>this.act('train','','Lesson complete.')],['t-b',()=>showScreen(this,'bounties')],['t-j',()=>showScreen(this,'journal')]];
    }else if(id==='barracks'){
      const st=game.story,conv=st&&(['brief','accept'].includes(st.action)||String(st.action).startsWith('report')),dec=game.storyDecision;
      if(dec?.available){
        html=head('Captain Elin Ward','frontier company',esc(dec.text))+b('t-reveal','Reveal the order',!town)+b('t-protect','Keep it sealed',!town,false);
        binds=[['t-reveal',()=>this.act('story_choice','reveal','The order goes before a public inquiry.')],['t-protect',()=>this.act('story_choice','protect','The inquiry stays sealed while Cedric finds the witness.')]];
        if(conv){html+=b('t-s',esc(st.button||'Speak'),!town,false);binds.push(['t-s',()=>this.act('story',st.action,'You speak with the Captain.')]);}
      }else{
      html=head('Captain Elin Ward','frontier company',conv?esc(st.text):'Your orders are on the kingdom map. Go to the gate when you are ready.')+(conv?b('t-s',esc(st.button||'Speak'),!town):'');
      binds=[['t-s',()=>this.act('story',st.action,'You speak with the Captain.')]];
      if(town && timberline() && !timberlineRestored()){
        html+='<p>Emberwick is waiting on its grain wagons. Find Elder Marl at the village green.</p>'+b('t-hearthglen','Mark Emberwick on the map',false,false);
        binds.push(['t-hearthglen',()=>{
          this.registry.set('roadDestination','V_hearthglen');
          const gate=(this.places||[]).find(place=>place.id==='gate');
          this.game.events.emit('uiClose');
          if(gate){this.target={x:gate.x,y:gate.y+70};flash('Follow the avenue to King’s Gate.');}
          else flash('Emberwick is marked on your map. Take the road east from the capital.');
        }]);
      }
      }
    }else if(id==='guild-estate'){
      this._social=null;
      this.guildTab='buildings';
      showScreen(this,'guild');
      return;
    }else if(id==='lodge'){
      openCoopMenu(this);
      return;
    }else if(id==='stable'){
      const owns=game.claimed?.includes('mount:horse');
      html=head('Royal Stable','stablemaster','Hold Shift on the kingdom roads to travel faster. A riding horse lets you gallop.');
      if(owns)html+='<p>Your riding horse is ready whenever you leave the city.</p>';
      else {
        const price=game.ridingHorsePrice;
        html+=b('t-horse','Buy a riding horse · '+price+' coins',!town||!price||pl.coins<price);
        binds=[['t-horse',()=>this.act('buy_mount','horse','You bought a riding horse. Hold Shift on the kingdom roads.')]];
      }
    }else if(id==='gate'){
      html=head('The city gate','road to the kingdom','Out the gate: the King’s Forest, Stonefang Caves and beyond.')+b('t-g','Leave for the kingdom map →',false);
      binds=[['t-g',()=>this.leaveCapital()]];
    }
    p.innerHTML=html;binds.forEach(([bid,fn])=>{const el=$(bid);if(el)el.onclick=fn;});
  }
}

