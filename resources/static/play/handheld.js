// Handheld mode: on an upright phone the game sits on top and real buttons sit underneath, like a DS or Game Boy.
// The canvas is not redrawn: the deck covers its bottom dock, and menus, technique buttons and the move pad are plain
// HTML so they stay thumb sized. Part of the 2D client: plain scripts, shared globals.
const Handheld={
  SCENES:['map','town','village','route','combat','dungeon','interior','pack','guild-room'],
  SIGNUP:['title','create'], // before there is a hero: only the menu shows
  ZOOM:1.6, // the walking map is drawn closer, or people are a few pixels tall
  /** An open phone keyboard shrinks the window. That must not look like turning the phone, or the layout changes under
   *  your thumbs and the keyboard shuts. While a text box is focused at the same width, the last answer is kept. */
  typing(){const e=document.activeElement;return !!e&&(e.tagName==='TEXTAREA'||e.tagName==='INPUT'&&!['checkbox','radio','button'].includes(e.type));},
  shape(){ // "portrait" takes in upright tablets too: the desktop dock is tiny there and has no real text boxes
    if(!(this.typing()&&this.held&&this.held.w===innerWidth))this.held={w:innerWidth,
      portrait:innerWidth<=1100&&innerHeight>innerWidth,sideways:innerHeight<=500&&innerWidth>innerHeight};
    return this.held;
  },
  portrait(){return TouchPad.supported()&&this.shape().portrait;},
  /** A phone held sideways keeps the full-screen game; only its menus come up as a thumb-sized sheet. */
  sideways(){return TouchPad.supported()&&this.shape().sideways;},
  ui(){const g=window.__wf,u=g&&g.scene&&g.scene.getScene('ui');return u&&u.sys.isActive()&&u.hud?u:null;},
  world(){const u=this.ui();return u&&u.scene.manager.getScenes(true).find(s=>this.SCENES.includes(s.sys.settings.key));},
  signup(){const u=this.ui();return !!(u&&u.entries.length&&u.scene.manager.getScenes(true).some(s=>this.SIGNUP.includes(s.sys.settings.key)));},
  /** The opening or the ending, if one is playing: it hands its lines to the deck in readable type. */
  story(){const u=this.ui();return u&&u.scene.manager.getScenes(true).find(s=>s.deckStory&&s.say);},
  /** A phone held sideways, walking or fighting: the same buttons and status card float over a full-screen picture. */
  overlay(){return this.sideways()&&!!this.world()&&!this.world().open&&!this.story()&&!!(game&&game.player&&game.player.name);},
  /** True while the deck stands in for the writing drawn on the canvas. */
  covering(){return !!this.deck&&!this.deck.hidden&&(this.portrait()||['deck-wide','deck-side'].some(c=>document.documentElement.classList.contains(c)));},
  on(){return this.portrait()&&(this.signup()||!!this.story()||!!this.world()&&!!(game&&game.player&&game.player.name));},

  /** A zoomed camera would also blow up what is pinned to the screen (quest line, minimap, dusk tint) and push it off
   *  the edges. Those are shrunk back just for drawing, so the scene's own positions never change. */
  hook(game){
    this.hooked=true;const moved=[],unseen=[];
    game.events.on('prerender',()=>{
      // on an upright phone the writing pinned to the top of the canvas is a few pixels tall: the status card says it instead
      if(this.covering())for(const s of game.scene.getScenes(true)){if(!this.SCENES.includes(s.sys.settings.key))continue;
        for(const o of s.children.list)if(o.visible&&o.scrollFactorX===0&&(o.type==='Text'||o.type==='Rectangle')&&o.depth>=50&&o.depth<200&&(o.y<230||o.y>H-130)){o.visible=false;unseen.push(o);}}
      const map=game.scene.getScene('map');if(!map||!map.sys.isVisible())return;
      const c=map.cameras.main,z=c.zoom;if(z===1)return;const cx=c.width/2,cy=c.height/2;
      for(const o of map.children.list)if(o.scrollFactorX===0&&o.visible&&o.setScale){
        moved.push([o,o.x,o.y,o.scaleX,o.scaleY]);o.x=cx+(o.x-cx)/z;o.y=cy+(o.y-cy)/z;o.scaleX/=z;o.scaleY/=z;}
    });
    game.events.on('postrender',()=>{for(const o of unseen)o.visible=true;unseen.length=0;for(const [o,x,y,sx,sy] of moved){o.x=x;o.y=y;o.scaleX=sx;o.scaleY=sy;}moved.length=0;});
  },
  build(){
    const d=this.deck=document.createElement('div');d.id='deck';d.hidden=true;
    d.innerHTML='<div id="deck-menu"><button type="button" class="info" hidden aria-pressed="false">Details</button><h2></h2><p></p><div class="list"></div></div>'
      +'<div id="deck-play"><div class="stat"><div class="who"><b></b><span></span></div>'
      +['hp','rs','xp','foe'].map(k=>'<div class="bar '+k+'"><i></i><em></em></div>').join('')+'<div class="goal"></div></div><div class="hint"></div><div class="techs"></div>'
      +'<div class="pad"><div class="cross">'+[['UP','▲'],['LEFT','◀'],['RIGHT','▶'],['DOWN','▼']].map(([k,t])=>'<button data-dir="'+k+'" aria-label="'+k.toLowerCase()+'">'+t+'</button>').join('')+'</div>'
      +'<div class="keys"><button data-act="uiInteract" class="a">A</button><button data-act="touchStrike" class="strike">⚔</button><button data-act="touchDodge" class="dodge">Dodge</button><button data-act="touchCharge" class="charge">Charge</button></div></div>'
      +'<div class="foot"><button data-act="uiMenu">☰ Menu</button><button data-act="map" class="map">Map</button><button data-act="uiJournal">Journal</button><button data-act="help">?</button></div></div>';
    document.getElementById('wrap').appendChild(d);
    for(const b of d.querySelectorAll('[data-dir]')){const set=v=>{const p=window.__touchPad;if(p)p.dir[b.dataset.dir]=v;};
      b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);set(1);});
      for(const up of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(up,()=>set(0));}
    // a phone has no hover: this lays each button's description under it
    d.querySelector('#deck-menu .info').addEventListener('click',()=>{this.details=!this.details;this.tick();});
    for(const b of d.querySelectorAll('[data-act]'))b.addEventListener('pointerdown',e=>{e.preventDefault();const u=this.ui();if(!u)return;
      if(b.dataset.act==='help')u.showHelp();else if(b.dataset.act==='map')openAtlas(u);else u.game.events.emit(b.dataset.act);});
    d.addEventListener('contextmenu',e=>e.preventDefault());
  },
  /** Rebuild one list of buttons only when its content changes, so a press is never lost to a redraw. */
  fill(box,items){
    const sig=items.map(i=>i.label+'|'+i.off+(i.input?'|field':'')+(i.more||'')).join('~');
    if(box.dataset.sig===sig){ // same buttons: a redraw may still have replaced the game's own fields, so point at the new ones
      const boxes=box.querySelectorAll('input');items.filter(i=>i.input).forEach((i,n)=>{const f=boxes[n];if(f&&f.game!==i.input){f.game=i.input;i.input.value=f.value;}});return;}
    box.dataset.sig=sig;box.textContent='';
    for(const i of items){
      if(i.input){ // a real text box, so the phone keyboard and password managers work; it writes into the game's own field
        const f=document.createElement('input'),el=i.input;f.type=el.type;f.value=el.value;f.placeholder=i.label;f.setAttribute('aria-label',i.label);
        if(el.maxLength>0)f.maxLength=el.maxLength;f.autocapitalize='off';f.autocomplete=el.type==='password'?'current-password':el.id==='a-user'?'username':'off';
        f.game=el;f.addEventListener('input',()=>{f.game.value=f.value;});box.appendChild(f);continue;}
      const b=document.createElement('button');b.textContent=i.label;b.disabled=i.off;b.addEventListener('click',i.go);
      if(i.more){const s=document.createElement('small');s.textContent=i.more;b.appendChild(s);}box.appendChild(b);}
  },
  /** The hero, the foe and what to do next, in thumb-phone type. Writes only what changed. */
  status(box){
    const p=game.player,a=game.ascension,set=(q,t)=>{const e=box.querySelector(q);if(e.textContent!==t)e.textContent=t;};
    const bar=(k,now,max,label)=>{const e=box.querySelector('.bar.'+k);e.hidden=!(max>0);if(e.hidden)return;const w=Math.max(0,Math.min(100,100*now/max))+'%';
      if(e.firstChild.style.width!==w)e.firstChild.style.width=w;if(e.lastChild.textContent!==label)e.lastChild.textContent=label;};
    // in a two-player dungeon the numbers are the party's, not the hero who stayed at home
    const team=typeof party!=='undefined'&&party.joined&&this.world()?.sys.settings.key==='dungeon'?party.members||[]:[],me=team.find(m=>m.you);
    if(me){const mate=team.find(m=>!m.you),foe=party.enemy;
      set('.who b',me.name+' · Lv '+me.level);set('.who span',(me.art?me.art+' · ':'')+me.potions+' potion'+(me.potions===1?'':'s'));box.classList.add('fighting');
      bar('hp',me.health,me.maxHealth,'Health '+me.health+' / '+me.maxHealth);bar('rs',me.resource,me.maxResource,me.resource+' / '+me.maxResource);bar('xp',0,0,'');
      bar('foe',foe&&foe.health>0?foe.health:0,foe&&foe.health>0?foe.maxHealth:0,foe?foe.name+' · '+foe.health+' / '+foe.maxHealth:'');
      set('.goal',mate?mate.name+' · health '+mate.health+' / '+mate.maxHealth:'Waiting for your partner');return;}
    set('.who b',p.name+' · Lv '+p.level);set('.who span',p.coins+' coins · '+p.potions+' potion'+(p.potions===1?'':'s'));
    bar('hp',p.health,p.maxHealth,'Health '+p.health+' / '+p.maxHealth);bar('rs',p.resource,p.maxResource,p.resource+' / '+p.maxResource);
    box.classList.toggle('fighting',game.mode==='COMBAT');
    if(a&&a.atWall)bar('xp',a.insight,a.need,'Insight '+a.insight+' / '+a.need);else bar('xp',p.xp,p.nextXp,'XP '+p.xp+' / '+p.nextXp);
    const e=game.mode==='COMBAT'&&game.enemy;bar('foe',e?e.health:0,e?e.maxHealth:0,e?e.name+' · Lv '+e.level+' · '+e.health+' / '+e.maxHealth:'');
    let goal='';
    if(e){const hz=game.hazard,log=game.log||[];goal=hz&&hz.active&&hz.status?hz.status:log[log.length-1]||'';}
    else try{const q=nextQuest();goal=q&&q.label?'◆ '+q.label:'';}catch(x){}
    set('.goal',String(goal));
  },
  tick(){
    if(!this.hooked&&window.__wf)this.hook(window.__wf);
    const on=this.on(),d=this.deck,root=document.documentElement,was=root.classList.contains('handheld');
    // any full-screen overlay drawn by the game (help) needs the whole canvas
    const u=this.ui(),covered=!!(u&&(u.help||u.pathLayer||u.atlas));
    // the co-op lobby and its end screens have buttons of their own, which the floating walk controls cannot show
    const party=!!u&&!u.hud.techOn&&u.entries.length>0&&['dungeon','pack','guild-room'].includes(this.world()?.sys.settings.key);
    const sheet=!covered&&this.sideways()&&!!u&&(party||!!this.story()||!this.world()?._gp&&!u.hud.techOn&&u.entries.length>0&&(this.signup()||!!this.world()?.open||!!this.world()?.shrine)); // a road stop (waystation, task, end of the road) waits for a choice without a menu being open
    const wide=!covered&&!sheet&&!!u&&this.overlay();
    // choosing a hero and watching the opening: the picture matters, so the sheet stands beside it instead of over it
    const side=sheet&&(party||!!this.story()||u.scene.manager.getScenes(true).some(s=>s.sys.settings.key==='create'));
    if(side!==root.classList.contains('deck-side')){root.classList.toggle('deck-side',side);setTimeout(()=>{const s=window.__wf.scale;s.getParentBounds();s.refresh();},0);}
    d.hidden=(!on||covered)&&!sheet&&!wide;root.classList.toggle('deck-wide',wide);root.classList.toggle('handheld',this.portrait());root.classList.toggle('deck-on',!d.hidden&&!sheet&&!wide);root.classList.toggle('deck-sheet',sheet);
    const map=u&&u.scene.manager.getScenes(true).find(s=>s.sys.settings.key==='map');
    // sideways, the minimap would sit under the Menu and Map buttons, and the Map button does its job
    if(map&&map.mm){const show=!wide;for(const o of [map.mm,map.mmZone,map.mmNote])o&&o.visible!==show&&o.setVisible(show);if(map.mmZone?.input)map.mmZone.input.enabled=show;}
    if(map&&map.hero){const z=this.portrait()?this.ZOOM:1,c=map.cameras.main;if(c.zoom!==z)c.setZoom(z);}
    if(on!==this.was||was!==this.portrait()){this.was=on;if(u){u.sig='';u.rebuild(true);}}
    if(wide){const c=window.__wf.canvas.getBoundingClientRect(),view=window.__wf.scale.gameSize.height; // hide the desktop dock under a plain strip
      d.style.setProperty('--dock',Math.max(0,innerHeight-c.bottom+c.height*(view-H)/view)+'px');}
    if(!on&&!sheet&&!wide)return;
    const tale=this.story();
    if(tale){const t=tale.deckStory(),m=d.querySelector('#deck-menu');m.hidden=false;d.querySelector('#deck-play').hidden=true;
      const h=m.querySelector('h2'),p=m.querySelector('p');if(h.textContent!==t.who)h.textContent=t.who;if(p.textContent!==t.line)p.textContent=t.line;
      m.classList.add('tale');m.classList.remove('details');m.querySelector('.info').hidden=true;this.fill(m.querySelector('.list'),t.buttons.map(([label,go])=>({label,off:false,go})));return;}
    d.querySelector('#deck-menu').classList.remove('tale');
    // a menu opened mid-fight is a menu, not a row of techniques
    const fight=!!u.hud.techOn&&!this.world()?.open,menu=!wide&&!fight&&u.entries.length>0;
    const m=d.querySelector('#deck-menu'),play=d.querySelector('#deck-play');
    m.hidden=!menu;play.hidden=menu;
    if(menu){
      const h=m.querySelector('h2'),p=m.querySelector('p');
      if(h.textContent!==(u.title||''))h.textContent=u.title||'';
      if(p.textContent!==(u.body||''))p.textContent=u.body||'';
      const list=m.querySelector('.list'),info=m.querySelector('.info'),any=u.entries.some(e=>e.desc),more=any&&!!this.details;
      info.hidden=!any;info.setAttribute('aria-pressed',String(more));m.classList.toggle('details',more);
      const words=more?'Hide details':'Details';if(info.textContent!==words)info.textContent=words;
      this.fill(list,u.entries.map((e,i)=>e.type==='field'?{label:e.label,off:false,input:e.el}:{label:e.label,off:!!e.disabled,more:more?e.desc:'',go:()=>u.choose(i)}));
      return;
    }
    this.status(play.querySelector('.stat'));
    // a room's own job (disarm, sever) goes first: at the end of the row it would be off the screen
    this.fill(play.querySelector('.techs'),fight?u.hud.techs().sort((a,b)=>(b.e.el.id==='c-obj')-(a.e.el.id==='c-obj')).map(t=>({label:t.base+(t.cd?' '+Math.ceil(t.cd)+'s':''),off:!!t.e.disabled,go:()=>u.choose(t.i)})):[]);
    const hint=fight?'':u.registry.get('hint')||'',line=play.querySelector('.hint'),text=hint?'▶ '+hint:fight?this.world()?.live?.deckLine?.()||'':u.body||'';
    line.classList.toggle('now',fight);if(line.textContent!==text)line.textContent=text;
    const sc=this.world();
    play.querySelector('.map').hidden=sc.sys.settings.key!=='map';
    for(const [k,show] of [['.a',!fight],['.strike',fight],['.dodge',fight],['.charge',fight&&typeof LiveFight!=='undefined'&&sc.live instanceof LiveFight]])play.querySelector(k).hidden=!show;
  },
  start(){this.build();setInterval(()=>this.tick(),120);}
};
Handheld.start();
