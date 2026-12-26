// Dock UI scene, shared interaction helpers.
// Part of the 2D client: plain scripts loaded in order by index.html, sharing globals. boot.js starts the game.
class UIScene extends Phaser.Scene{
  constructor(){super('ui');}
  create(){
    worldIcons(this);
    this.entries=[];this.cursor=0;this.sig='';this.typing=false;this.body='';this.hint='';this.hud=new Hud(this);if(TouchPad.supported())this.pad=new TouchPad(this);
    this.layer=this.add.container(OFFX,0).setDepth(1000);
    this.mo=new MutationObserver(()=>{clearTimeout(this.q);this.q=setTimeout(()=>this.rebuild(),0);});
    this.mo.observe($('panel'),{childList:true,subtree:true,attributes:true,attributeFilter:['disabled'],characterData:true});
    this.registry.events.on('changedata',(p,k)=>{if(k==='menuOK')this.mb.setVisible(!!this.registry.get('menuOK'));if(k==='hint'||k==='closable'||k==='noNav'){this.sig='';this.rebuild();}});
    const mb=this.add.container(OFFX+W-98,H-42).setDepth(1001),mg=this.add.graphics();mg.fillStyle(0x1f3327,1).fillRoundedRect(0,0,88,34,8).fillStyle(0xf1f5ee,1).fillRoundedRect(3,3,82,28,6);
    mb.add([mg,this.add.text(44,17,'☰ Menu',{fontFamily:UFONT,fontSize:'16px',fontStyle:'bold',color:'#1f3327'}).setOrigin(.5)]);
    mb.setSize(88,34).setInteractive(new Phaser.Geom.Rectangle(0,0,88,34),Phaser.Geom.Rectangle.Contains).on('pointerdown',()=>{FX.sfx('click');this.game.events.emit('uiMenu');}).on('pointerover',()=>mb.setScale(1.05)).on('pointerout',()=>mb.setScale(1));
    mb.setVisible(false);this.mb=mb;
    const small=(x,label,fn)=>{const c=this.add.container(x,H-42).setDepth(1001),g=this.add.graphics();g.fillStyle(0x1f3327,1).fillRoundedRect(0,0,38,34,8).fillStyle(0xf1f5ee,1).fillRoundedRect(3,3,32,28,6);
      c.add([g,this.add.text(19,17,label,{fontFamily:UFONT,fontSize:'18px',fontStyle:'bold',color:'#1f3327'}).setOrigin(.5)]);
      c.setSize(38,34).setInteractive(new Phaser.Geom.Rectangle(0,0,38,34),Phaser.Geom.Rectangle.Contains).on('pointerdown',()=>{FX.sfx('click');fn();}).on('pointerover',()=>c.setScale(1.08)).on('pointerout',()=>c.setScale(1));return c;};
    this.corner=[mb,small(OFFX+W-142,'⛶',()=>this.toggleFull()),small(OFFX+W-186,'?',()=>this.showHelp())];
    if(window.__wfKeyH)window.removeEventListener('keydown',window.__wfKeyH);
    window.__wfKeyH=e=>{if(e.target&&/^(INPUT|TEXTAREA)$/.test(e.target.tagName))return;this.onKey(e);};window.addEventListener('keydown',window.__wfKeyH);
    this._paste=e=>{const f=this.entries[this.cursor];if(!f||f.type!=='field')return;const s=((e.clipboardData&&e.clipboardData.getData('text'))||'').replace(/[^\x20-\x7e]/g,'').slice(0,+f.el.maxLength>0?+f.el.maxLength:40);if(s){f.el.value=(f.el.value+s).slice(0,+f.el.maxLength>0?+f.el.maxLength:40);this.draw();}e.preventDefault();};
    window.addEventListener('paste',this._paste);this.events.once('shutdown',()=>window.removeEventListener('paste',this._paste));
    this.time.addEvent({delay:500,loop:true,callback:()=>{const f=this.entries[this.cursor];if(f&&f.type==='field')this.draw();}});
    this.input.keyboard.addCapture('SPACE,UP,DOWN,LEFT,RIGHT');
    this.time.addEvent({delay:1000,loop:true,callback:()=>{if(!this.entries.length&&!this.body)this.rebuild(true);}});
    this.rebuild();
  }
  read(){
    const p=$('panel'),clone=p.cloneNode(true),entries=[];
    p.querySelectorAll('button,input').forEach(el=>{
      if(el.tagName==='BUTTON')entries.push({type:'btn',el,label:el.textContent.replace(/\s+/g,' ').trim(),disabled:el.disabled,desc:el.getAttribute('data-desc')||''});
      else entries.push({type:'field',el,label:el.getAttribute('data-label')||'Code'});});
    clone.querySelectorAll('button,input').forEach(e=>e.remove());
    const h=clone.querySelector('h2,h3');let title='';if(h){title=h.textContent.replace(/\s+/g,' ').trim();h.remove();}
    clone.querySelectorAll('br,p,div,li').forEach(e=>e.insertAdjacentText('beforebegin','\n'));
    const body=clone.textContent.split('\n').map(s=>s.replace(/\s+/g,' ').trim()).filter(Boolean).join('\n');
    const nm=game&&game.player?game.player.name:'you';
    return {title,body:(!title&&!body&&entries.length)?'What will '+nm+' do?':body,entries};
  }
  async quickPotion(){
    if(this.drinking)return;this.drinking=true;
    try{if(!game.player.potions){flash('No potions. Nell sells them in town.');return;}if(game.player.health>=game.player.maxHealth){flash('You are already at full health.');return;}
      game=await api('/api/command',{version:game.version,action:'drink',value:''});FX.sfx('heal');flash('You drink a potion. HP '+game.player.health+'/'+game.player.maxHealth);}
    catch(e){flash(e.message);}finally{this.drinking=false;}
  }
  rebuild(force){
    const m=this.read();
    if(this.registry.get('closable')&&(m.entries.length||m.title||m.body))m.entries.push({type:'close',label:'Close',disabled:false});
    const sig=m.title+'|'+m.body+'|'+m.entries.map(e=>e.label+e.disabled).join(',')+'|'+(this.registry.get('hint')||'')+'|'+(this.typing?'T':'');
    if(!force&&sig===this.sig)return;this.sig=sig;
    const sameMenu=m.title===this.title && m.entries[0]?.el?.id===this.entries[0]?.el?.id;
    if(!sameMenu)this.cursor=0;
    this.entries=m.entries;this.title=m.title;
    this.body=m.body;
    this.cursor=Math.min(this.cursor,Math.max(0,this.entries.length-1));
    this.draw();
  }
  draw(){
    this.layer.removeAll(true);
    if(Handheld.on()||Handheld.covering()){(this.corner||[]).forEach(c=>c.setVisible(false));this.wasDeck=true;return;} // the deck under the canvas shows menus and hints
    if(this.wasDeck){this.wasDeck=false;this.corner.forEach((c,i)=>c.setVisible(i?true:!!this.registry.get('menuOK')));}
    const y0=H+6,h=DOCK-12,L=this.layer,add=o=>{L.add(o);return o;};
    // keep the corner buttons above an open menu instead of on top of its buttons
    {const open=this.entries.length>0&&!this.hud?.techOn,cmp=this.scene.isActive('combat')||this.registry.get('noNav'),cy=open?H-(cmp?43:103)-40:H-42;(this.corner||[]).forEach((c,i)=>{c.y=cy;if(i)c.setVisible(!this.hud?.techOn);});} // hidden in fights: they sat on the last technique slots
    const GOLD=0x9fc7a8,GOLDS='#d9e8cf',CREAM='#eef2ea',MUTED='#98a89c';
    const g=add(this.add.graphics());
    const text=(x,y,s,size,color,bold,o={})=>add(this.add.text(x,y,s,{fontFamily:UFONT,fontSize:size+'px',fontStyle:bold?'bold':'normal',color,...o}));
    g.fillGradientStyle(0x090d0b,0x090d0b,0x121a15,0x121a15,1).fillRect(-OFFX,H,CW,DOCK);
    const panel=(x,y,w,hh)=>{
      g.fillStyle(0x000000,.35).fillRoundedRect(x+2,y+4,w,hh,14);
      g.fillStyle(0x151d19,.98).fillRoundedRect(x,y,w,hh,14);
      g.lineStyle(3,GOLD,1).strokeRoundedRect(x,y,w,hh,14);
      g.lineStyle(1,0x4a6b57,1).strokeRoundedRect(x+5,y+5,w-10,hh-10,10);
      [[x+10,y+10],[x+w-10,y+10],[x+10,y+hh-10],[x+w-10,y+hh-10]].forEach(([a,b])=>g.fillStyle(GOLD,1).fillCircle(a,b,2.5));
    };
    const chip=(x,y,s,label)=>{const w=s.length*8+16;g.fillStyle(0x24342a,1).fillRoundedRect(x,y,w,20,5);g.lineStyle(1,0x6f8f7a,1).strokeRoundedRect(x,y,w,20,5);
      text(x+w/2,y+10,s,12,CREAM,true).setOrigin(.5);const t=text(x+w+5,y+3,label,12,MUTED,false);return x+w+t.width+18;};
    const hint=this.registry.get('hint')||'';
    if(!this.entries.length&&!this.body){
      const pl=game&&game.player;
      if(this.hud?.on)panel(10,y0+66,W-20,h-66);else panel(10,y0,W-20,h);
      if(pl&&!this.hud?.on){
        const hp=heroPortrait(),asc=game.ascension;let nx=34;
        if(artReady(this,hp)){add(this.add.image(30,y0+10,artKey(hp)).setOrigin(0).setDisplaySize(36,36));g.lineStyle(2,GOLD,1).strokeRect(30,y0+10,36,36);nx=76;
          const ti=asc?(asc.tiers||[]).indexOf(asc.tier):-1;
          if(ti>=0&&artReady(this,'realm-badges'))add(this.add.image(62,y0+44,artKey('realm-badges'),ti).setDisplaySize(20,20));}
        else if(!this.porWait&&artOk(hp)){this.porWait=true;artLoad(this,[hp,...(game.ascension&&game.ascension.tier?['realm-badges']:[])],()=>{this.porWait=false;this.draw();});}
        text(nx,y0+16,pl.name+'  ·  '+classLabel(pl.type)+'  ·  '+(asc?asc.title+(asc.atWall?' · '+(asc.resource||'Insight')+' '+asc.insight+'/'+asc.need:''):'Lv '+pl.level),20,GOLDS,true);
        add(this.add.image(W-262,y0+28,'atlas-coin').setScale(2.3));
        text(W-248,y0+17,pl.coins+' coins',17,CREAM,false);
        add(this.add.image(W-138,y0+28,'atlas-potion').setScale(2.3));
        text(W-124,y0+17,pl.potions+' potions',17,CREAM,false);
        const bar=(x,yy,w,v,mx,c1,c2,lab)=>{g.fillStyle(0x0d0a10,1).fillRoundedRect(x,yy,w,20,6);
          const fw=Math.max(0,(w-4)*Math.min(1,v/Math.max(1,mx)));if(fw>0)g.fillGradientStyle(c1,c1,c2,c2,1).fillRect(x+2,yy+2,fw,16);
          g.lineStyle(2,0x4a6b57,1).strokeRoundedRect(x,yy,w,20,6);text(x+w/2,yy+10,lab,12,'#ffffff',true,{stroke:'#000',strokeThickness:3}).setOrigin(.5);};
        bar(34,y0+52,300,pl.health,pl.maxHealth,0x6fd06a,0x2f8a3a,'HP '+pl.health+' / '+pl.maxHealth);
        bar(350,y0+52,230,pl.resource,pl.maxResource,0x6aa6ff,0x2f55b0,'Resource '+pl.resource+' / '+pl.maxResource);
      }
      if(hint){
        g.fillStyle(0x244031,1).fillRoundedRect(30,y0+84,W-60,28,8);g.lineStyle(2,GOLD,1).strokeRoundedRect(30,y0+84,W-60,28,8);
        text(44,y0+88,'▶  '+(TouchPad.supported()?'Tap A':'Enter')+'  ·  '+hint,16,GOLDS,true);
      }else text(34,y0+88,'Nothing nearby. Walk up to a building, a person or a ✦ glint.',15,MUTED,false);
      let kx=34;(TouchPad.supported()?[['Pad','move'],['A','use'],['Minimap','map'],['Tracker','quests'],['Menu','menu'],['?','help']]:[['WASD','move'],['Enter','use'],['M','map'],['J','quests'],['Esc','menu'],['H','help']]).forEach(([k,l])=>{kx=chip(kx,y0+122,k,l);});
      if(hint){const z=add(this.add.zone(0,H,W,DOCK).setOrigin(0).setInteractive({useHandCursor:true}));z.on('pointerdown',()=>this.game.events.emit('uiInteract'));}
      return;
    }
    const hasMenu=this.entries.length>0&&!this.hud?.techOn;
    const compact=this.scene.isActive('combat')||this.registry.get('noNav');
    const menuY=this.hud?.techOn?H+4:H-(compact?43:103),menuH=H+DOCK-menuY-8;
    const layout=this.layout(),{cols,x0,paged,rows,pageSize}=layout;
    const page=Math.floor(this.cursor/pageSize),pages=Math.ceil(this.entries.length/pageSize);
    let tw=hasMenu?x0-66:W-88;
    panel(10,menuY,W-20,menuH);
    // A small portrait sits beside the speaker's name; the text below keeps the full width of the column.
    const por=portraitFor(this.title,this.body),porS=compact?48:66;let px0=37,porBottom=0;
    if(por&&artReady(this,por)&&menuH>110){add(this.add.image(24,menuY+15,artKey(por)).setOrigin(0).setDisplaySize(porS,porS));g.lineStyle(2,GOLD,1).strokeRect(24,menuY+15,porS,porS);px0=24+porS+12;porBottom=menuY+15+porS;}
    else if(por&&!this.porWait){this.porWait=true;artLoad(this,por,()=>{this.porWait=false;this.draw();});}
    const title=this.title?text(px0,menuY+20,this.title,25,GOLDS,true,{wordWrap:{width:tw-(px0-37)}}):null;
    const bodyY=Math.max(menuY+(title?title.height+32:26),porBottom+10);px0=37;
    const selected=this.entries[this.cursor];
    const hintText=selected?.desc||(selected?.type==='field'?'Type or paste here. Press Tab to move on.':'');
    const body=text(px0,bodyY,this.body,17,CREAM,false,{
      wordWrap:{width:tw},lineSpacing:4,maxLines:hintText?(compact?2:4):compact?5:8
    });
    if(hintText)text(px0,bodyY+body.height+12,hintText,15,'#b9d3bd',false,{
      wordWrap:{width:tw},maxLines:compact?3:4,lineSpacing:3
    });
    if(!hasMenu)return;

    {const need=this.entries.map(e=>e.type==='field'?null:iconFor(e.label)?.split('#')[0]).filter(n=>n&&!artReady(this,n));if(need.length&&!artReady(this,'ui-hotbar-slot'))need.push('ui-hotbar-slot');
     if(need.length&&!this.iconWait){this.iconWait=true;artLoad(this,need,()=>{this.iconWait=false;this.draw();});}}
    const cw=Math.floor((W-x0-28)/cols),ch=Math.floor((menuH-32)/4);
    const panelX=x0-10;
    g.fillStyle(0x101612,1).fillRoundedRect(panelX,menuY+13,W-panelX-19,menuH-26,11);
    for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){
      const idx=page*pageSize+r*cols+c,e=this.entries[idx];
      if(!e)continue;
      const x=x0+c*cw,yy=menuY+17+r*ch,sel=idx===this.cursor,bw=cw-8,bh=ch-7;
      g.fillStyle(e.disabled?0x182019:sel?0x3f6b4f:0x243128,1).fillRoundedRect(x,yy,bw,bh,9);
      g.lineStyle(sel?2:1,sel?GOLD:0x3d5446,1).strokeRoundedRect(x,yy,bw,bh,9);
      const keyed=this.registry.get('coHotbar');
      const visibleIndex=idx-page*pageSize+1;
      const shortcut=keyed?e.el?.dataset.coKey:visibleIndex<=9?String(visibleIndex):null;
      if(shortcut){
        g.fillStyle(sel?GOLD:0x3a5243,1).fillCircle(x+18,yy+bh/2,10);
        text(x+18,yy+bh/2,shortcut,13,sel?'#0f1f16':'#dfe9e0',true).setOrigin(.5);
      }
      let label=e.label;
      if(e.type==='field'){
        const value=e.el.type==='password'?'•'.repeat(e.el.value.length):e.el.value;
        label=e.label+(value?' · '+value:'')+(sel&&Math.floor(Date.now()/500)%2===0?' |':'');
      }
      const [icon,iconFr]=(e.type==='field'?'':iconFor(e.label)||'').split('#');let iconW=0;
      if(icon&&artReady(this,icon)){iconW=Math.min(bh-6,40);const ix=x+bw-6-iconW/2;
        if(artReady(this,'ui-hotbar-slot'))add(this.add.image(ix,yy+bh/2,artKey('ui-hotbar-slot'),sel?1:0).setDisplaySize(iconW+6,iconW+6).setAlpha(e.disabled?.5:1));
        add(this.add.image(ix,yy+bh/2,artKey(icon),iconFr!==undefined?+iconFr:undefined).setDisplaySize(iconW-8,iconW-8).setAlpha(e.disabled?.4:1));iconW+=6;}
      const padding=shortcut?35:13;
      text(x+padding,yy+bh/2,label,cols===3?16:17,e.disabled?'#84958a':sel?GOLDS:CREAM,sel,
        {wordWrap:{width:bw-padding-10-iconW, useAdvanced:true},maxLines:2,lineSpacing:2}).setOrigin(0,.5);
      const z=add(this.add.zone(x,yy,bw,bh).setOrigin(0).setInteractive({useHandCursor:true}));
      z.on('pointerover',()=>{if(this.cursor!==idx){this.cursor=idx;this.draw();}});
      z.on('pointerdown',()=>this.choose(idx));
    }
    if(paged){
      const yy=menuY+17+3*ch;
      const nav=(x,label,delta)=>{
        const enabled=page+delta>=0&&page+delta<pages;
        g.fillStyle(enabled?0x2d4235:0x1a241e,1).fillRoundedRect(x,yy,116,ch-7,8);
        text(x+58,yy+(ch-7)/2,label,16,enabled?GOLDS:MUTED,true).setOrigin(.5);
        if(enabled){
          const button=add(this.add.zone(x,yy,116,ch-7).setOrigin(0).setInteractive({useHandCursor:true}));
          button.on('pointerdown',()=>this.turnPage(delta));
        }
      };
      nav(x0,'‹ Previous',-1);
      nav(W-146,'Next ›',1);
      text((x0+W-30)/2,yy+(ch-7)/2,'Page '+(page+1)+' / '+pages,15,CREAM,false).setOrigin(.5);
    }
  }
  turnPage(delta){
    const {paged,pageSize}=this.layout();
    if(!paged)return;
    const page=Math.floor(this.cursor/pageSize)+delta;
    if(page<0||page*pageSize>=this.entries.length)return;
    this.cursor=page*pageSize;
    this.draw();
  }
  layout(){
    const short=this.entries.every(entry=>entry.type!=='field'&&entry.label.length<=24);
    const cols=short&&this.entries.length>8?3:2;
    const paged=this.entries.length>cols*4,rows=paged?3:4;
    return {cols,x0:312,paged,rows,pageSize:cols*rows};
  }
  choose(i){
    const e=this.entries[i];if(!e)return;
    if(e.disabled){FX.sfx('deny');return;}
    if(e.type==='close'){FX.sfx('click');this.game.events.emit('uiClose');return;}
    if(e.type==='field'){this.cursor=i;this.draw();return;}
    FX.sfx('click');e.el.click();
  }
  toggleFull(){try{const d=document,el=d.documentElement,on=d.fullscreenElement||d.webkitFullscreenElement;
    // whole page goes fullscreen (works in Safari too); the header hides and the game refits to the real area
    if(on)(d.exitFullscreen||d.webkitExitFullscreen).call(d);else(el.requestFullscreen||el.webkitRequestFullscreen).call(el);}catch(e){flash('Full screen is not available in this browser.');}}
  showHelp(){
    if(this.help){this.help.destroy();this.help=null;return;}
    if(onPhone()&&!this.hud?.techOn){const sc=this.scene.manager.getScenes(true).find(x=>x.sys.settings.key!=='ui'&&x.openNow);if(sc){sc.openNow();showScreen(sc,'help');return;}}
    const c=this.help=this.add.container(OFFX,0).setDepth(2000),g=this.add.graphics();
    g.fillStyle(0x000000,.72).fillRect(-OFFX,0,CW,H+DOCK).fillStyle(0x1f3327,1).fillRoundedRect(70,40,W-140,H+DOCK-80,14).fillStyle(0xf1f5ee,1).fillRoundedRect(76,46,W-152,H+DOCK-92,11);
    const rows=[['HOW TO PLAY',''],['Move','Arrow keys or WASD, or click on the ground to walk there'],['World map','Press M or click the minimap. Set a waypoint and walk there, or fast travel to places you have already visited'],['Talk / use','Press Enter (or E) when the prompt at the bottom shows something nearby, or click the prompt'],['Menu','Esc or M, or click the ☰ Menu button. Pack, journal, build, forge, guild and more'],['Inside a menu','Arrows or WASD move the ▶ cursor. Enter or Z picks. Esc or X goes back. Number keys 1-9 pick quickly'],['Typing','On a text box press Enter, type, then Enter again'],['Fullscreen','F key, or the ⛶ button'],['This help','H key, or the ? button'],['In dungeons','Arrow keys walk and jump (Up). Number keys choose actions. Red ▼ shows who the boss targets'],['Goal','Explore the kingdom, glint spots (✦) hold secrets. Region monsters chase you. Gather, craft, clear regions, face Ashwing'],['','Press any key or click to close']];
    let y=72;rows.forEach(([a,b],i)=>{
      c.add(this.add.text(110,y,a,{fontFamily:UFONT,fontSize:i===0?'26px':'17px',fontStyle:'bold',color:i===0?'#2f5a40':'#2f5a40'}));
      if(b)c.add(this.add.text(290,y+1,b,{fontFamily:UFONT,fontSize:'15px',color:'#1f3327',wordWrap:{width:W-370},lineSpacing:3}));
      y+=i===0?52:(b.length>70?62:46);});
    c.add(g);g.setDepth(-1);c.sendToBack(g);
    const z=this.add.zone(-OFFX,0,CW,H+DOCK).setOrigin(0).setInteractive();z.on('pointerdown',()=>this.showHelp());c.add(z);
  }
  onKey(ev){
    const k=ev.key;
    if(this.help){this.showHelp();return;}
    const fe=this.entries[this.cursor];
    // a held key must not keep firing actions (it made fights auto-swing); only text fields and menu navigation may repeat
    if(ev.repeat&&!(fe&&fe.type==='field')&&!/^(Arrow|[wasdWASD]$)/.test(k))return;
    if(k==='PageUp'||k==='PageDown'){ev.preventDefault();this.turnPage(k==='PageUp'?-1:1);return;}
    if(fe&&fe.type==='field'){
      const n=this.entries.length;
      if(k==='Enter'){const nx=this.entries[this.cursor+1];this.cursor=Math.min(n-1,this.cursor+1);this.draw();if(nx&&nx.type!=='field')this.choose(this.cursor);return;}
      if(k==='Tab'){ev.preventDefault&&ev.preventDefault();this.cursor=ev.shiftKey?Math.max(0,this.cursor-1):Math.min(n-1,this.cursor+1);this.draw();return;}
      if(k==='ArrowDown'){this.cursor=Math.min(n-1,this.cursor+1);this.draw();return;}
      if(k==='ArrowUp'){this.cursor=Math.max(0,this.cursor-1);this.draw();return;}
      if(k==='Escape'){const ci=this.entries.findIndex(e=>e.type==='close');if(ci>=0)this.choose(ci);return;}
      if(k==='Backspace'){fe.el.value=fe.el.value.slice(0,-1);FX.sfx('click');this.draw();return;}
      if(k.length===1&&!ev.ctrlKey&&!ev.metaKey&&/^[\x20-\x7e]$/.test(k)&&fe.el.value.length<(+fe.el.maxLength>0?+fe.el.maxLength:40)){fe.el.value+=(fe.el.id==='t-code'?k.toLowerCase():k);this.draw();}
      return;
    }
    if((k==='j'||k==='J')&&!ev.ctrlKey&&!ev.metaKey){
      questsVisible=!questsVisible;
      try{localStorage.setItem('wf-quest-tracker',questsVisible?'on':'off');}catch(e){}
      this.game.events.emit('questTracker',questsVisible);
      return;
    }
    if(k==='f'||k==='F'){this.toggleFull();return;}
    if(k==='h'||k==='H'||k==='?'){this.showHelp();return;}
    if(/^[1-9]$/.test(k) && this.registry.get('coHotbar')){
      const button=$('panel').querySelector('[data-co-key="'+k+'"]');
      if(button && !button.disabled){FX.sfx('click');button.click();}
      return;
    }
    const noNav=this.registry.get('noNav'),has=this.entries.length>0;
    if(has){
      const cols=this.layout().cols,n=this.entries.length;
      if(!noNav){
        if(k==='ArrowDown'||k==='s'||k==='S'){this.cursor=Math.min(n-1,this.cursor+cols);this.draw();return;}
        if(k==='ArrowUp'||k==='w'||k==='W'){this.cursor=Math.max(0,this.cursor-cols);this.draw();return;}
        if(k==='ArrowRight'||k==='d'||k==='D'){this.cursor=Math.min(n-1,this.cursor+1);this.draw();return;}
        if(k==='ArrowLeft'||k==='a'||k==='A'){this.cursor=Math.max(0,this.cursor-1);this.draw();return;}
      }
      if(k==='Enter'||(k===' '&&!noNav)||k==='z'||k==='Z'){this.choose(this.cursor);return;}
      if(/^[1-9]$/.test(k)){
        const size=this.layout().pageSize,offset=+k-1;
        const i=Math.floor(this.cursor/size)*size+offset;
        if(offset<size&&i<n){this.cursor=i;this.choose(i);}
        return;
      }
      if(k==='Escape'||k==='x'||k==='X'){const ci=this.entries.findIndex(e=>e.type==='close');if(ci>=0)this.choose(ci);return;}
    }else{
      if(k==='Enter'||k==='z'||k==='Z'||k==='e'||k==='E')this.game.events.emit('uiInteract');
      if(k==='Escape')this.game.events.emit('uiMenu');
      else if(k==='m'||k==='M')this.game.events.emit('uiMap');
      else if(k==='q'||k==='Q')this.quickPotion();
    }
  }
}

// Shared by the walkable scenes: a panel opens only when the player presses Enter near something, and freezes walking.
function setupInteract(scene,onOpen,onMenu){
  $('panel').innerHTML='';scene.open=false;scene.registry.set('menuOK',true);scene.registry.set('noNav',false);scene.registry.set('closable',false);scene.registry.set('hint','');
  const ev=scene.game.events;
  const interact=()=>{if(scene.open||!scene.scene.isActive())return;onOpen();};
  const menu=()=>{if(scene.open||!scene.scene.isActive())return;scene.open=true;scene.registry.set('closable',true);onMenu();};
  const close=()=>{if(!scene.scene.isActive())return;scene.open=false;scene.registry.set('closable',false);$('panel').innerHTML='';scene.refreshHint&&scene.refreshHint();};
  ev.on('uiInteract',interact);ev.on('uiMenu',menu);ev.on('uiClose',close);
  const journal=()=>{if(scene.scene.isActive()&&!scene.open){scene.openNow();showScreen(scene,'journal');}};
  ev.on('uiJournal',journal);
  scene.events.once('shutdown',()=>ev.off('uiJournal',journal));
  scene.events.once('shutdown',()=>{ev.off('uiInteract',interact);ev.off('uiMenu',menu);ev.off('uiClose',close);scene.registry.set('hint','');scene.registry.set('closable',false);scene.registry.set('noNav',false);scene.registry.set('menuOK',false);$('panel').innerHTML='';});
  scene.openNow=()=>{scene.open=true;scene.registry.set('closable',true);};
}


async function rawPost(path,obj,form){
  const c=await (await fetch('/api/csrf',{credentials:'same-origin'})).json();
  const res=await fetch(path,{method:'POST',credentials:'same-origin',headers:{[c.headerName]:c.token,'Content-Type':form?'application/x-www-form-urlencoded':'application/json'},body:form?new URLSearchParams(obj):JSON.stringify(obj)});
  const text=await res.text();let data=null;try{data=JSON.parse(text);}catch{}
  if(!res.ok)throw new Error((data&&data.error)||'That did not work. Check your name and password.');
  return data;
}
// Title screen: sign in or create an account, right inside the game.
