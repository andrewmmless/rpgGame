// Handheld mode: on an upright phone the game sits on top and real buttons sit underneath, like a DS or Game Boy.
// The canvas is not redrawn: the deck covers its bottom dock, and menus, technique buttons and the move pad are plain
// HTML so they stay thumb sized. Part of the 2D client: plain scripts, shared globals.
const Handheld={
  SCENES:['map','town','village','route','combat','dungeon','interior'],
  SIGNUP:['title','create'], // before there is a hero: only the menu shows
  ZOOM:1.6, // the walking map is drawn closer, or people are a few pixels tall
  /** An open phone keyboard shrinks the window. That must not look like turning the phone, or the layout changes under
   *  your thumbs and the keyboard shuts. While a text box is focused at the same width, the last answer is kept. */
  typing(){const e=document.activeElement;return !!e&&(e.tagName==='TEXTAREA'||e.tagName==='INPUT'&&!['checkbox','radio','button'].includes(e.type));},
  shape(){
    if(!(this.typing()&&this.held&&this.held.w===innerWidth))this.held={w:innerWidth,
      portrait:innerWidth<=700&&innerHeight>innerWidth,sideways:innerHeight<=500&&innerWidth>innerHeight};
    return this.held;
  },
  portrait(){return TouchPad.supported()&&this.shape().portrait;},
  /** A phone held sideways keeps the full-screen game; only its menus come up as a thumb-sized sheet. */
  sideways(){return TouchPad.supported()&&this.shape().sideways;},
  ui(){const g=window.__wf,u=g&&g.scene&&g.scene.getScene('ui');return u&&u.sys.isActive()&&u.hud?u:null;},
  world(){const u=this.ui();return u&&u.scene.manager.getScenes(true).find(s=>this.SCENES.includes(s.sys.settings.key));},
  signup(){const u=this.ui();return !!(u&&u.entries.length&&u.scene.manager.getScenes(true).some(s=>this.SIGNUP.includes(s.sys.settings.key)));},
  on(){return this.portrait()&&(this.signup()||!!this.world()&&!!(game&&game.player&&game.player.name));},

  /** A zoomed camera would also blow up what is pinned to the screen (quest line, minimap, dusk tint) and push it off
   *  the edges. Those are shrunk back just for drawing, so the scene's own positions never change. */
  hook(game){
    this.hooked=true;const moved=[];
    game.events.on('prerender',()=>{
      const map=game.scene.getScene('map');if(!map||!map.sys.isVisible())return;
      const c=map.cameras.main,z=c.zoom;if(z===1)return;const cx=c.width/2,cy=c.height/2;
      for(const o of map.children.list)if(o.scrollFactorX===0&&o.visible&&o.setScale){
        moved.push([o,o.x,o.y,o.scaleX,o.scaleY]);o.x=cx+(o.x-cx)/z;o.y=cy+(o.y-cy)/z;o.scaleX/=z;o.scaleY/=z;}
    });
    game.events.on('postrender',()=>{for(const [o,x,y,sx,sy] of moved){o.x=x;o.y=y;o.scaleX=sx;o.scaleY=sy;}moved.length=0;});
  },
  build(){
    const d=this.deck=document.createElement('div');d.id='deck';d.hidden=true;
    d.innerHTML='<div id="deck-menu"><h2></h2><p></p><div class="list"></div></div>'
      +'<div id="deck-play"><div class="hint"></div><div class="techs"></div>'
      +'<div class="pad"><div class="cross">'+[['UP','▲'],['LEFT','◀'],['RIGHT','▶'],['DOWN','▼']].map(([k,t])=>'<button data-dir="'+k+'" aria-label="'+k.toLowerCase()+'">'+t+'</button>').join('')+'</div>'
      +'<div class="keys"><button data-act="uiInteract" class="a">A</button><button data-act="touchStrike" class="strike">⚔</button><button data-act="touchDodge" class="dodge">Dodge</button><button data-act="touchCharge" class="charge">Charge</button></div></div>'
      +'<div class="foot"><button data-act="uiMenu">☰ Menu</button><button data-act="map" class="map">Map</button><button data-act="uiJournal">Journal</button><button data-act="help">?</button></div></div>';
    document.getElementById('wrap').appendChild(d);
    for(const b of d.querySelectorAll('[data-dir]')){const set=v=>{const p=window.__touchPad;if(p)p.dir[b.dataset.dir]=v;};
      b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);set(1);});
      for(const up of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(up,()=>set(0));}
    for(const b of d.querySelectorAll('[data-act]'))b.addEventListener('pointerdown',e=>{e.preventDefault();const u=this.ui();if(!u)return;
      if(b.dataset.act==='help')u.showHelp();else if(b.dataset.act==='map')openAtlas(u);else u.game.events.emit(b.dataset.act);});
    d.addEventListener('contextmenu',e=>e.preventDefault());
  },
  /** Rebuild one list of buttons only when its content changes, so a press is never lost to a redraw. */
  fill(box,items){
    const sig=items.map(i=>i.label+'|'+i.off+(i.input?'|field':'')).join('~');
    if(box.dataset.sig===sig){ // same buttons: a redraw may still have replaced the game's own fields, so point at the new ones
      const boxes=box.querySelectorAll('input');items.filter(i=>i.input).forEach((i,n)=>{const f=boxes[n];if(f&&f.game!==i.input){f.game=i.input;i.input.value=f.value;}});return;}
    box.dataset.sig=sig;box.textContent='';
    for(const i of items){
      if(i.input){ // a real text box, so the phone keyboard and password managers work; it writes into the game's own field
        const f=document.createElement('input'),el=i.input;f.type=el.type;f.value=el.value;f.placeholder=i.label;f.setAttribute('aria-label',i.label);
        if(el.maxLength>0)f.maxLength=el.maxLength;f.autocapitalize='off';f.autocomplete=el.type==='password'?'current-password':el.id==='a-user'?'username':'off';
        f.game=el;f.addEventListener('input',()=>{f.game.value=f.value;});box.appendChild(f);continue;}
      const b=document.createElement('button');b.textContent=i.label;b.disabled=i.off;b.addEventListener('click',i.go);box.appendChild(b);}
  },
  tick(){
    if(!this.hooked&&window.__wf)this.hook(window.__wf);
    const on=this.on(),d=this.deck,root=document.documentElement,was=root.classList.contains('handheld');
    // any full-screen overlay drawn by the game (help) needs the whole canvas
    const u=this.ui(),covered=!!(u&&(u.help||u.pathLayer||u.atlas));
    const sheet=!covered&&this.sideways()&&!!u&&!this.world()?._gp&&!u.hud.techOn&&u.entries.length>0&&(this.signup()||!!this.world()?.open);
    d.hidden=(!on||covered)&&!sheet;root.classList.toggle('handheld',this.portrait());root.classList.toggle('deck-on',!d.hidden&&!sheet);root.classList.toggle('deck-sheet',sheet);
    const map=u&&u.scene.manager.getScenes(true).find(s=>s.sys.settings.key==='map');
    if(map&&map.hero){const z=this.portrait()?this.ZOOM:1,c=map.cameras.main;if(c.zoom!==z)c.setZoom(z);}
    if(on!==this.was||was!==this.portrait()){this.was=on;if(u){u.sig='';u.rebuild(true);}}
    if(!on&&!sheet)return;
    const fight=!!u.hud.techOn,menu=!fight&&u.entries.length>0;
    const m=d.querySelector('#deck-menu'),play=d.querySelector('#deck-play');
    m.hidden=!menu;play.hidden=menu;
    if(menu){
      const h=m.querySelector('h2'),p=m.querySelector('p');
      if(h.textContent!==(u.title||''))h.textContent=u.title||'';
      if(p.textContent!==(u.body||''))p.textContent=u.body||'';
      const list=m.querySelector('.list');
      this.fill(list,u.entries.map((e,i)=>e.type==='field'?{label:e.label,off:false,input:e.el}:{label:e.label,off:!!e.disabled,go:()=>u.choose(i)}));
      return;
    }
    this.fill(play.querySelector('.techs'),fight?u.hud.techs().map(t=>({label:t.base+(t.cd?' '+Math.ceil(t.cd)+'s':''),off:!!t.e.disabled,go:()=>u.choose(t.i)})):[]);
    const hint=fight?'':u.registry.get('hint')||'',line=play.querySelector('.hint'),text=hint?'▶ '+hint:(!fight&&u.body)||'';
    if(line.textContent!==text)line.textContent=text;
    const sc=this.world();
    play.querySelector('.map').hidden=sc.sys.settings.key!=='map';
    for(const [k,show] of [['.a',!fight],['.strike',fight],['.dodge',fight],['.charge',fight&&typeof LiveFight!=='undefined'&&sc.live instanceof LiveFight]])play.querySelector(k).hidden=!show;
  },
  start(){this.build();setInterval(()=>this.tick(),120);}
};
Handheld.start();
