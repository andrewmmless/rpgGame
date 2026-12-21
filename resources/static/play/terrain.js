// Painted ground (Part 8): the neutral Wayfarers' March is drawn from painted tiles instead of the 8 px code ground.
// Chunks of 16x16 tiles are painted into render textures when they come into view and thrown away when they leave,
// so nothing big is built up front. The edges fade into the code-drawn ground of the neighbouring kingdoms.
// Sheets are 4x4 cells of 128 px: 0-3 fills, 4-7 edges (B on top, bottom, left, right), 8-11 outer corners (TL, TR, BL, BR),
// 12-15 inner corners (TL, TR, BL, BR). Plain grass uses tiles-neutral-plain; roads use tiles-highway-dirt with grass at the verge.
// Part of the 2D client: plain scripts loaded in order by index.html, sharing globals.
const PG={CH:16,PX:32,SHEETS:['tiles-neutral-plain','tiles-highway-dirt','tiles-blend-cind-neutral','tiles-blend-peaks-neutral'],FADE:12,X0:360,X1:440};
class PaintedGround{
  /** skip(x,y) is true where the code ground must stay (water, estates, town floors); road(x,y) is true on road tiles. */
  constructor(scene,road,skip,S){
    this.s=scene;this.road=road;this.skip=skip;this.S=S;this.chunks=new Map();this.ok=false;
    if(!PG.SHEETS.every(n=>artReady(scene,n)))return;
    for(const n of PG.SHEETS){const t=scene.textures.get(artKey(n));if(t.has('c15'))continue;for(let i=0;i<16;i++)t.add('c'+i,0,(i%4)*128,Math.floor(i/4)*128,128,128);}
    this.stamp={};for(const n of PG.SHEETS)this.stamp[n]=scene.make.image({key:artKey(n),frame:'c0',add:false}).setOrigin(0).setScale(PG.PX/128);
    this.ok=true;scene.events.once('shutdown',()=>this.destroy());
  }
  hash(x,y){let h=(x*73856093)^(y*19349663);h=(h^(h>>>13))*1274126177|0;return(h>>>0)%4;}
  inZone(x){return x>=PG.X0&&x<PG.X1;}
  /** The frame for a tile: fills for open ground; the road sheet with grass edges where the road ends. */
  frameFor(x,y){
    if(!this.road(x,y))return ['tiles-neutral-plain',this.hash(x,y)];
    const R=(dx,dy)=>this.road(x+dx,y+dy)||!this.inZone(x+dx),t=!R(0,-1),b=!R(0,1),l=!R(-1,0),r=!R(1,0);let f;
    if(t&&l)f=8;else if(t&&r)f=9;else if(b&&l)f=10;else if(b&&r)f=11;
    else if(t)f=4;else if(b)f=5;else if(l)f=6;else if(r)f=7;
    else if(!R(-1,-1))f=12;else if(!R(1,-1))f=13;else if(!R(-1,1))f=14;else if(!R(1,1))f=15;else f=this.hash(x,y);
    return ['tiles-highway-dirt',f];
  }
  make(cx,cy){
    const s=this.s,n=PG.CH,rt=s.add.renderTexture(cx*n*this.S,cy*n*this.S,n*PG.PX,n*PG.PX).setOrigin(0).setScale(this.S/PG.PX).setDepth(.05);
    rt.setFilter&&rt.setFilter(Phaser.Textures.FilterMode.LINEAR);
    let any=false;
    for(let j=0;j<n;j++)for(let i=0;i<n;i++){
      const x=cx*n+i,y=cy*n+j;if(!this.inZone(x)||y<1||this.skip(x,y))continue;
      const [sheet,f]=this.frameFor(x,y),im=this.stamp[sheet].setFrame('c'+f);
      // near a kingdom border the neighbour's ground (row 0 of the blend sheet) goes underneath and the March fades in over it
      const d=Math.min(x-PG.X0+1,PG.X1-x),k=Math.max(0,Math.min(1,d/PG.FADE));
      if(k<1){const under=this.stamp[x-PG.X0<PG.X1-x?'tiles-blend-cind-neutral':'tiles-blend-peaks-neutral'].setFrame('c'+this.hash(x,y)).setAlpha(Math.min(1,d/4));rt.draw(under,i*PG.PX,j*PG.PX);}
      im.setAlpha(k);
      rt.draw(im,i*PG.PX,j*PG.PX);any=true;}
    if(!any){rt.destroy();return null;}
    return rt;
  }
  update(){
    if(!this.ok)return;
    const cam=this.s.cameras.main,n=PG.CH*this.S,x0=Math.floor((cam.scrollX-n)/n),x1=Math.floor((cam.scrollX+cam.width+n)/n),y0=Math.floor((cam.scrollY-n)/n),y1=Math.floor((cam.scrollY+cam.height+n)/n),keep=new Set();
    let built=0;
    for(let cy=y0;cy<=y1;cy++)for(let cx=x0;cx<=x1;cx++){
      if(cx*PG.CH+PG.CH<=PG.X0||cx*PG.CH>=PG.X1)continue;const k=cx+','+cy;keep.add(k);
      if(!this.chunks.has(k)&&built<2){this.chunks.set(k,this.make(cx,cy));built++;}}
    for(const [k,rt] of this.chunks)if(!keep.has(k)){rt&&rt.destroy();this.chunks.delete(k);}
  }
  destroy(){for(const rt of this.chunks.values())rt&&rt.destroy();this.chunks.clear();for(const n in this.stamp)this.stamp[n].destroy();this.ok=false;}
}
