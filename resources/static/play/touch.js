// On-screen controls for phones and tablets: a move pad, Strike, Dodge and an action button.
// Only built on touch devices. The pad holds the same keys the keyboard does, so every walkable scene and fight reads it
// without changes; Strike and Dodge are game events that fights listen for. Part of the 2D client: plain scripts, shared globals.
class TouchPad{
  static supported(){return 'ontouchstart' in window||(navigator.maxTouchPoints||0)>0;}
  /** On wide screens the controls sit out by the thumbs, clear of the technique bar in the middle. */
  static shift(){return Math.max(0,OFFX-30);}
  /** True when a pointer lands on a pad button, so the scene underneath does not also strike. */
  static on(p){return !!window.__touchPad&&window.__touchPad.c.visible&&((p.x-OFFX+TouchPad.shift()<200&&p.y>H-200)||(p.x-OFFX-TouchPad.shift()>W-210&&p.y>H-240));}
  constructor(ui){window.__touchPad=this;
    this.ui=ui;this.dir={LEFT:0,RIGHT:0,UP:0,DOWN:0};this.held={};this.c=ui.add.container(OFFX,0).setDepth(1200).setVisible(false);
    ui.input.addPointer(3);
    const out=TouchPad.shift(),R=30,px=96-out,py=H-92,mk=(x,y,r,label,fill,fn,up)=>{
      const g=ui.add.circle(x,y,r,fill,.38).setStrokeStyle(2,0xffd98a,.8),t=ui.add.text(x,y,label,{fontFamily:UFONT,fontSize:Math.round(r*.7)+'px',fontStyle:'bold',color:'#fff',stroke:'#000',strokeThickness:3}).setOrigin(.5);
      g.setInteractive();g.on('pointerdown',()=>{g.setAlpha(.9);fn&&fn(true);});const rel=()=>{g.setAlpha(1);up&&up();fn&&fn(false);};g.on('pointerup',rel);g.on('pointerout',rel);g.on('pointerupoutside',rel);
      this.c.add([g,t]);g._t=t;return g;};
    this.vis=(b,on)=>{b.setVisible(on);b._t.setVisible(on);};
    const D=(k)=>on=>{this.dir[k]=on?1:0;};
    const hub=ui.add.circle(px,py,R*.55,0x000000,.3).setStrokeStyle(2,0xffd98a,.5);this.c.add(hub);
    const arrow=(x,y,dx,dy,k)=>{mk(x,y,R,'',0x000000,D(k));const a=R*.42,g=ui.add.graphics({x,y}),pt=(u,v)=>[u*dx-v*dy,u*dy+v*dx];
      const [p1,p2,p3]=[pt(a,0),pt(-a*.7,a*.85),pt(-a*.7,-a*.85)];g.fillStyle(0xffffff,.95).fillTriangle(p1[0],p1[1],p2[0],p2[1],p3[0],p3[1]);this.c.add(g);};
    const d=R*1.65;arrow(px-d,py,-1,0,'LEFT');arrow(px+d,py,1,0,'RIGHT');arrow(px,py-d,0,-1,'UP');arrow(px,py+d,0,1,'DOWN');
    const rx=W-90+out;
    this.strikeB=mk(rx,H-110,38,'⚔',0xb5532a,on=>{if(on)ui.game.events.emit('touchStrike');});
    this.dodgeB=mk(rx-92,H-70,30,'DODGE',0x2f6f8f,on=>{if(on)ui.game.events.emit('touchDodge');});
    this.chargeB=mk(rx-100,H-152,25,'CHARGE',0x8a5a1a,on=>{if(on)ui.game.events.emit('touchCharge');});
    this.actB=mk(rx-8,H-200,28,'A',0x3b7a4a,on=>{if(on)ui.game.events.emit('uiInteract');});
    ui.time.addEvent({delay:40,loop:true,callback:()=>this.tick()});
    ui.events.once('shutdown',()=>this.c.destroy());
  }
  tick(){
    const ui=this.ui,sc=ui.scene.manager.getScenes(true).find(x=>x.sys.settings.key!=='ui'&&x.keys);
    const pl=typeof game!=='undefined'&&game&&game.player,open=ui.entries&&ui.entries.length>0&&!ui.hud?.techOn;
    const fight=!!(sc&&ui.hud?.techOn),show=!!(sc&&pl&&!open&&!ui.pathLayer);
    this.c.setVisible(show&&!Handheld.on()&&!Handheld.overlay()); /* phones use the HTML deck, which still writes into dir */this.vis(this.strikeB,fight);this.vis(this.dodgeB,fight);this.vis(this.chargeB,fight&&sc.live instanceof LiveFight);this.vis(this.actB,!fight);
    if(!sc)return;
    for(const k of ['LEFT','RIGHT','UP','DOWN']){const key=sc.keys[k];if(!key)continue;
      if(this.dir[k]&&show){key.isDown=true;this.held[k]=true;}else if(this.held[k]){key.isDown=false;this.held[k]=false;}
      const w=sc.keys[{LEFT:'A',RIGHT:'D',UP:'W',DOWN:'S'}[k]];if(w&&this.dir[k]&&show)w.isDown=true;else if(w&&this.held[k+'w']){w.isDown=false;}
      this.held[k+'w']=!!(w&&this.dir[k]&&show);}
  }
}
