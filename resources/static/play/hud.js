// Game-style HUD drawn over the world: hero frame (portrait, HP, resource, potions) and the enemy bar during fights.
// Part of the 2D client: plain scripts loaded in order by index.html, sharing globals. UIScene owns one Hud.
const HUD_SCENES=['map','town','village','route','combat','dungeon','interior'];
const HUD_ART=['ui-hud-player-frame','ui-bar-health','ui-bar-resource','ui-bar-enemy','ui-potion-slot','ui-technique-slot'];
class Hud{
  constructor(scene){
    this.s=scene;this.on=false;this.ready=false;this.built=false;this.shown={hp:1,rs:1,en:1};this.key='';
    this.c=scene.add.container(OFFX,0).setDepth(900).setVisible(false);
    scene.time.addEvent({delay:80,loop:true,callback:()=>this.tick()});
    scene.events.once('shutdown',()=>{this.c.destroy();});
  }
  // The frame, in source pixels (1006x235): portrait circle, the two bar slots, the potion socket.
  static F={w:1006,h:235,por:[150,128,76],hp:[268,112,564,36],rs:[268,168,564,38],pot:[882,124,64,64]};
  static E={w:970,h:284,norm:{crop:[0,0,970,134],slot:[132,50,782,38]},boss:{crop:[0,150,970,134],slot:[100,206,770,30]}};
  activeScene(){return this.s.scene.manager.getScenes(true).find(x=>HUD_SCENES.includes(x.sys.settings.key));}
  load(){
    if(this.loading)return;this.loading=true;
    const hp=heroPortrait();
    artLoad(this.s,HUD_ART.concat(artOk(hp)?[hp]:[]),()=>{this.loading=false;this.ready=true;this.build();});
  }
  build(){
    const s=this.s,c=this.c,F=Hud.F;if(this.built||!HUD_ART.every(n=>artReady(s,n)))return;this.built=true;
    const FW=380,k=FW/F.w,X=12,Y=10;this.k=k;this.X=X;this.Y=Y;
    const px=(v,o)=>o+v*k;
    this.fill=(n,slot,tint)=>{ // the glossy bar art, cropped to the slot interior and then to the current ratio
      const m=ART_FILES[n],cx=m.w*.032,cy=m.h*.1,cw=m.w*.936,ch=m.h*.36;
      const im=s.add.image(0,0,artKey(n)).setOrigin(0);im.setScale(slot[2]*k/cw,slot[3]*k/ch);
      im.setPosition(px(slot[0],X)-cx*im.scaleX,px(slot[1],Y)-cy*im.scaleY);im.setCrop(cx,cy,cw,ch);im._cx=cx;im._cy=cy;im._cw=cw;im._ch=ch;im._w=slot[2]*k;return im;};
    this.frame=s.add.image(X,Y,artKey('ui-hud-player-frame')).setOrigin(0).setDisplaySize(FW,F.h*k);
    this.hpBar=this.fill('ui-bar-health',F.hp);this.rsBar=this.fill('ui-bar-resource',F.rs);
    // portrait inside the round socket
    const [pcx,pcy,pr]=F.por,hp=heroPortrait();
    if(artReady(s,hp)){this.por=s.add.image(px(pcx,X),px(pcy,Y),artKey(hp)).setDisplaySize(pr*2*k,pr*2*k);
      const mg=s.make.graphics({x:0,y:0,add:false});mg.fillStyle(0xffffff).fillCircle(OFFX+px(pcx,X),px(pcy,Y),pr*k);this.por.setMask(mg.createGeometryMask());}
    const T=(x,y,t,sz,col)=>s.add.text(x,y,t,{fontFamily:UFONT,fontSize:sz+'px',fontStyle:'bold',color:col,stroke:'#000',strokeThickness:3}).setOrigin(.5);
    this.hpT=T(px(F.hp[0]+F.hp[2]/2,X),px(F.hp[1]+F.hp[3]/2,Y),'',11,'#fff');
    this.rsT=T(px(F.rs[0]+F.rs[2]/2,X),px(F.rs[1]+F.rs[3]/2,Y),'',11,'#dff');
    this.lvT=T(px(pcx,X),px(pcy+pr+4,Y),'',11,'#ffe08a');
    this.potI=s.add.image(px(F.pot[0]+F.pot[2]/2,X),px(F.pot[1]+F.pot[3]/2,Y),'atlas-potion').setScale(1.25);
    this.potT=T(px(F.pot[0]+F.pot[2]-4,X),px(F.pot[1]+F.pot[3]-2,Y),'',12,'#fff');
    this.coinI=s.add.image(X+12,Y+F.h*k+12,'atlas-coin').setScale(1.1);
    this.coinT=s.add.text(X+24,Y+F.h*k+4,'',{fontFamily:UFONT,fontSize:'13px',fontStyle:'bold',color:'#ffe9b0',stroke:'#000',strokeThickness:3});
    this.xpG=s.add.graphics();this.xpT=s.add.text(X+150,Y+F.h*k+4,'',{fontFamily:UFONT,fontSize:'11px',fontStyle:'bold',color:'#cfe',stroke:'#000',strokeThickness:3});
    c.add([this.frame,this.hpBar,this.rsBar,this.xpG,this.xpT].concat(this.por?[this.por]:[],[this.hpT,this.rsT,this.lvT,this.potI,this.potT,this.coinI,this.coinT]));
    // enemy bar, top centre
    const E=Hud.E;this.eg=s.add.graphics();
    this.eImg=s.add.image(0,0,artKey('ui-bar-enemy')).setOrigin(0);
    this.eName=s.add.text(0,0,'',{fontFamily:UFONT,fontSize:'15px',fontStyle:'bold',color:'#ffe9b0',stroke:'#000',strokeThickness:4}).setOrigin(.5,0);
    this.eNum=T(0,0,'',11,'#fff');
    this.eBox=s.add.container(0,0,[this.eImg,this.eg,this.eName,this.eNum]).setVisible(false);
    c.add(this.eBox);
    this.key='';
  }
  /** Fight actions (techniques, potion, flee, objective) as a slot bar along the bottom of the world, read from the hidden panel. */
  techs(){
    const ui=this.s;if(!ui.registry.get('coHotbar'))return [];
    return ui.entries.filter(e=>e.type==='btn').map((e,i)=>{const base=e.label.replace(/\s*·.*$/,'').replace(/\s*\([A-Z]\)$/,'').trim(),cd=/·\s*([\d.]+)s/.exec(e.label);
      return {e,i,base,key:e.el.dataset.coKey||(/\(E\)/.test(e.label)?'E':''),cd:cd?+cd[1]:0};});
  }
  drawTech(list){
    const s=this.s,sig=list.map(t=>t.base+t.e.disabled+t.key).join('|');
    {const miss=[...new Set(list.map(t=>(techIcon(t.base)||'').split('#')[0]).filter(n=>n&&artOk(n)&&!artReady(s,n)))]; // every missing icon in one request
     if(miss.length&&!this.iw){this.iw=true;artLoad(s,miss,()=>{this.iw=false;this.tsig='';});}}
    if(sig!==this.tsig){this.tsig=sig;this.tb&&this.tb.destroy(true);
      const n=list.length,gap=10,touch=TouchPad.supported(),room=touch?Math.min(W-260,2*(234+TouchPad.shift())):W-260,sw=Math.min(84,Math.floor(room/n)-gap),sh=50,tot=n*sw+(n-1)*gap,x0=W/2-tot/2,y0=H-sh-34;
      this.tb=s.add.container(0,0);this.cds=[];
      list.forEach((t,i)=>{const x=x0+i*(sw+gap),sel=false;
        const fr=s.add.image(x,y0,artKey('ui-technique-slot')).setOrigin(0).setCrop(0,0,216,165).setScale(sw/216,sh/165);fr.setPosition(x,y0);
        const icon=(techIcon(t.base)||'').split('#')[0],fi=(techIcon(t.base)||'').split('#')[1];
        const parts=[fr];
        if(icon&&artReady(s,icon))parts.push(s.add.image(x+sw/2,y0+sh/2,artKey(icon),fi!==undefined?+fi:undefined).setDisplaySize(30,30));
        else{
          parts.push(s.add.text(x+sw/2,y0+sh/2,t.base.replace(/[^A-Za-z ]/g,'').split(' ').filter(Boolean).map(w=>w[0]).join('').slice(0,2).toUpperCase(),{fontFamily:UFONT,fontSize:'18px',fontStyle:'bold',color:'#d9e8cf',stroke:'#000',strokeThickness:4}).setOrigin(.5)); // no icon yet: the initials, never an empty frame
        }
        const lab=s.add.text(x+sw/2,y0+sh+2,t.base+(()=>{const a=(game.abilities||[]).find(x=>x.name===t.base);return a&&a.flowCost?' '+'◆'.repeat(a.flowCost):'';})(),{fontFamily:UFONT,fontSize:'11px',fontStyle:'bold',color:'#eef2ea',stroke:'#000',strokeThickness:3,align:'center',wordWrap:{width:sw+gap-2,useAdvancedWrap:true},maxLines:2}).setOrigin(.5,0).setLineSpacing(-3);
        const badge=t.key?[s.add.circle(x+9,y0+9,8,0x1c120c).setStrokeStyle(1.5,0x9fc7a8),s.add.text(x+9,y0+9,t.key,{fontFamily:UFONT,fontSize:'11px',fontStyle:'bold',color:'#ffe9b0'}).setOrigin(.5)]:[];
        const dim=s.add.rectangle(x+sw/2,y0+sh/2,sw-8,sh-8,0x000000,.55).setVisible(false),cdT=s.add.text(x+sw/2,y0+sh/2,'',{fontFamily:UFONT,fontSize:'14px',fontStyle:'bold',color:'#fff',stroke:'#000',strokeThickness:4}).setOrigin(.5);
        const z=s.add.zone(x,y0,sw,sh+14).setOrigin(0).setInteractive({useHandCursor:true});z.on('pointerdown',()=>s.choose(t.i));
        this.tb.add(parts.concat([lab],badge,[dim,cdT,z]));this.cds.push({dim,cdT,t});});
      this.c.add(this.tb);}
    list.forEach((t,i)=>{const c=this.cds[i];if(!c)return;const off=t.e.disabled;if(c.wasOff&&!off){c.flash=performance.now()+260;c.dim.setFillStyle(0xffe08a,.6);}const fl=performance.now()<(c.flash||0);if(!fl&&c.dim.fillColor!==0)c.dim.setFillStyle(0x000000,.55);c.dim.setVisible(off||fl);c.wasOff=off;c.cdT.setText(t.cd>0?t.cd.toFixed(1):'');}); // a gold flash when it comes ready
  }
  setFill(im,ratio){const r=Math.max(0,Math.min(1,ratio));im.setCrop(im._cx,im._cy,im._cw*r,im._ch);im.setVisible(r>0.002);}
  tick(){
    const sc=this.activeScene(),pl=typeof game!=='undefined'&&game&&game.player;
    const want=!!(sc&&pl&&pl.maxHealth>1&&game.mode!==undefined&&!(this.s.registry.get('hideHud')));
    if(want!==this.on){this.on=want;this.c.setVisible(want);this.s.sig='';if(this.s.rebuild)this.s.rebuild(true);}
    if(!want)return;
    this.c.setVisible(!(typeof Handheld!=='undefined'&&Handheld.covering())); // the deck's status card replaces it
    if(!this.ready||!this.built){this.load();if(this.built===false&&this.ready)this.build();if(!this.built)return;}
    const k=0.35;this.shown.hp+=((pl.health/Math.max(1,pl.maxHealth))-this.shown.hp)*k;this.shown.rs+=((pl.maxResource?pl.resource/pl.maxResource:0)-this.shown.rs)*k;
    this.setFill(this.hpBar,this.shown.hp);this.setFill(this.rsBar,this.shown.rs);
    this.hpT.setText(pl.health+' / '+pl.maxHealth);this.rsT.setText(pl.maxResource?pl.resource+' / '+pl.maxResource:'');
    this.lvT.setText('Lv '+pl.level);this.potT.setText(String(pl.potions));this.potI.setAlpha(pl.potions?1:.35);this.coinT.setText(String(pl.coins));
    {const X=this.X,Y=this.Y,y=Y+Hud.F.h*this.k+6,w=140,r=pl.nextXp?Math.min(1,pl.xp/pl.nextXp):1,a=game.ascension;
      this.xpG.clear().fillStyle(0x080c0a,1).fillRoundedRect(X+84,y,w,8,4).fillStyle(a&&a.atWall?0xb08cff:0xe0b04a,1).fillRoundedRect(X+85,y+1,Math.max(0,(w-2)*(a&&a.atWall?Math.min(1,a.insight/Math.max(1,a.need)):r)),6,3);
      this.xpT.setText(a&&a.atWall?(a.resource||'Insight')+' '+a.insight+'/'+a.need:'XP '+pl.xp+'/'+pl.nextXp).setPosition(X+84+w+6,y-3);}
    const hp=heroPortrait(),want2=this.por&&this.por.texture.key!==artKey(hp);
    if(want2&&artOk(hp)&&!this.porWait){this.porWait=true;artLoad(this.s,hp,()=>{this.porWait=false;if(this.por)this.por.setTexture(artKey(hp)).setDisplaySize(Hud.F.por[2]*2*this.k,Hud.F.por[2]*2*this.k);});}
    const tl=this.techs(),was=!!this.techOn;this.techOn=tl.length>0;if(was!==this.techOn){this.s.sig='';this.s.rebuild(true);}if(tl.length)this.drawTech(tl);else if(this.tb){this.tb.destroy(true);this.tb=null;this.tsig='';}
    // enemy
    const e=game.enemy,fighting=game.mode==='COMBAT'&&e&&['route','combat'].includes(sc.sys.settings.key);
    this.eBox.setVisible(!!fighting);
    if(fighting){
      const E=Hud.E,v=e.boss?E.boss:E.norm,w=e.boss?480:430,ek=w/E.w,ch=v.crop;
      const nk=(e.boss?'b':'n')+w;
      if(this.key!==nk){this.key=nk;this.eImg.setScale(ek).setCrop(ch[0],ch[1],ch[2],ch[3]);this.eImg.setPosition(-ch[0]*ek,-ch[1]*ek);
        this.eBox.setPosition(W-14-ch[2]*ek,10);this.eName.setPosition(ch[2]*ek/2,ch[3]*ek+1);this.eNum.setPosition(ch[2]*ek/2,(v.slot[1]-ch[1]+v.slot[3]/2)*ek);}
      this.shown.en+=((e.health/Math.max(1,e.maxHealth))-this.shown.en)*.35;
      const sl=v.slot,r=Math.max(0,Math.min(1,this.shown.en));
      this.eg.clear();if(r>0.002){const x=(sl[0]-ch[0])*ek,y=(sl[1]-ch[1])*ek,fw=sl[2]*ek*r,fh=sl[3]*ek;
        this.eg.fillGradientStyle(e.boss?0xff5a3a:0xe23a3a,e.boss?0xff5a3a:0xe23a3a,0x7a1010,0x7a1010,1).fillRect(x,y,fw,fh);this.eg.fillStyle(0xffffff,.22).fillRect(x,y+1,fw,Math.max(1,fh*.22));}
      this.eName.setText((e.boss?'☠ ':e.elite?'★ ':'')+e.name+'  ·  Lv '+e.level+(typeof familyTag==='function'?familyTag(e.family):''));this.eNum.setText(Math.max(0,e.health)+' / '+e.maxHealth);
    }else this.shown.en=1;
  }
}
