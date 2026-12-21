// Painted ground (Parts 8 and 9): every region of the continent is drawn from the painted tile sheets instead of the
// flat code-drawn ground. Chunks of 16x16 tiles are painted into render textures when they come into view and thrown
// away when they leave, and a sheet is only loaded when a chunk first needs it, so nothing big is built up front.
// Sheets are 4x4 cells of 128 px: 0-3 are plain fills; in the March road sheet 4-15 are edges and corners
// (4-7 edge on top, bottom, left, right; 8-11 outer corners; 12-15 inner corners).
// Part of the 2D client: plain scripts loaded in order by index.html, sharing globals.
const PG={CH:16,PX:32,BLOCK:4,X0:360,X1:440,FADE:12,
  // ground per biome, in the order of KINGDOM_BIOMES (Cindergard) and EAST_BIOMES (March and Nine Peaks)
  CIND:['tiles-woods','tiles-neutral-hills','tiles-blend-cind-neutral','tiles-neutral-scrub','tiles-caves','tiles-shore','tiles-neutral-woodland'],
  EAST:['tiles-neutral-plain','tiles-cloudfoot','tiles-jade-river','tiles-blend-sect-ridge','tiles-cloudsea-ridge'],
  ROAD_CIND:'tiles-road-cind-dirt',ROAD_PEAKS:'tiles-road-peaks-gravel',ROAD_MARCH:'tiles-highway-dirt',WATER:'tiles-ford'};
PG.SHEETS=[...PG.CIND,...PG.EAST,PG.ROAD_CIND,PG.ROAD_PEAKS,PG.ROAD_MARCH,PG.WATER];
class PaintedGround{
  /** road(x,y): road tile. skip(x,y): keep the code ground (water, estates, town floors). biomeOf(x,y): the biome object. */
  constructor(scene,road,skip,S,biomeOf,water){
    this.s=scene;this.road=road;this.skip=skip;this.S=S;this.biomeOf=biomeOf;this.water=water||(()=>false);this.chunks=new Map();this.stamp={};this.pending=new Set();this.ok=true;
    scene.events.once('shutdown',()=>this.destroy());
  }
  hash(x,y){let h=(x*73856093)^(y*19349663);h=(h^(h>>>13))*1274126177|0;return h>>>0;}
  inZone(x){return x>=PG.X0&&x<PG.X1;}
  fillSheet(x,y){
    const b=this.biomeOf(x,y);let i=KINGDOM_BIOMES.indexOf(b);if(i>=0)return PG.CIND[i];
    i=EAST_BIOMES.indexOf(b);return PG.EAST[Math.max(0,i)];
  }
  roadSheet(x){return this.inZone(x)?PG.ROAD_MARCH:x<PG.X0?PG.ROAD_CIND:PG.ROAD_PEAKS;}
  /** The sheet and cell for one tile. Only the March road uses edge cells; other roads are fills with a flip. */
  cellFor(x,y){
    const h=this.hash(x,y)%4;
    if(this.water(x,y))return [PG.WATER,-1];
    if(!this.road(x,y))return [this.fillSheet(x,y),-1];
    if(!this.inZone(x))return [this.roadSheet(x),-1];
    const R=(dx,dy)=>this.road(x+dx,y+dy)||!this.inZone(x+dx),t=!R(0,-1),b=!R(0,1),l=!R(-1,0),r=!R(1,0);let f;
    if(t&&l)f=8;else if(t&&r)f=9;else if(b&&l)f=10;else if(b&&r)f=11;
    else if(t)f=4;else if(b)f=5;else if(l)f=6;else if(r)f=7;
    else if(!R(-1,-1))f=12;else if(!R(1,-1))f=13;else if(!R(-1,1))f=14;else if(!R(1,1))f=15;else f=-1;
    return [PG.ROAD_MARCH,f];
  }
  /** Make sure a sheet is loaded and cut into 16 cells. False means: not yet, ask again later. */
  have(name){
    const sc=this.s;
    if(!artReady(sc,name)){
      if(!this.pending.has(name)&&artOk(name)){this.pending.add(name);artLoad(sc,name,()=>this.pending.delete(name));}
      return false;
    }
    if(!this.stamp[name]){
      const t=sc.textures.get(artKey(name));
      if(!t.has('c15')){
        for(let i=0;i<16;i++)t.add('c'+i,0,(i%4)*128,Math.floor(i/4)*128,128,128);
        for(let v=0;v<4;v++)for(let sx=0;sx<4;sx++)for(let sy=0;sy<4;sy++)t.add('s'+v+'_'+sx+'_'+sy,0,(v%4)*128+sx*32,sy*32,32,32);
      }
      this.stamp[name]=sc.make.image({key:artKey(name),frame:'c0',add:false}).setOrigin(0).setScale(PG.PX/128);
    }
    return true;
  }
  /** One tile of a fill: the world is cut into 4x4-tile blocks, each showing one fill cell (random variant and flip), so the painting reads at a larger scale and does not repeat every tile. */
  fill(rt,name,x,y,px,py,alpha){
    const B=PG.BLOCK;
    // two staggered layers: the base cell (flipped at random, so its seams match) and a second variant, offset by half a block and faint, which hides the seams
    const lay=(ox,oy,variant,a)=>{
      const X=x+ox,Y=y+oy,bx=Math.floor(X/B),by=Math.floor(Y/B),h=this.hash(bx+ox*7,by+oy*7),fx=!!(h&4),fy=!!(h&8),sx=((X%B)+B)%B,sy=((Y%B)+B)%B,v=variant>=0?variant:1+h%3;
      const im=this.stamp[name].setFrame('s'+v+'_'+(fx?B-1-sx:sx)+'_'+(fy?B-1-sy:sy)).setScale(PG.PX/32).setAlpha(a).setFlip(fx,fy);
      rt.batchDraw(im,px,py);};
    lay(0,0,0,alpha);lay(2,2,-1,alpha*.3);
  }
  draw(rt,name,f,px,py,alpha,h){
    const im=this.stamp[name].setFrame('c'+f).setScale(PG.PX/128).setAlpha(alpha).setFlip(false,false);
    rt.batchDraw(im,px,py);
  }
  make(cx,cy){
    const n=PG.CH,tiles=[],need=new Set();
    for(let j=0;j<n;j++)for(let i=0;i<n;i++){
      const x=cx*n+i,y=cy*n+j;if(x<0||x>=WORLD_COLS||y<1||this.skip(x,y))continue;
      const [sheet,f]=this.cellFor(x,y);need.add(sheet);
      // the March blends into the kingdom beside it: that ground goes underneath and the March fades in over it
      let under=null,k=1;
      if(this.inZone(x)){const d=Math.min(x-PG.X0+1,PG.X1-x);k=Math.max(0,Math.min(1,d/PG.FADE));
        if(k<1&&sheet===PG.EAST[0]){under=this.fillSheet(x-PG.X0<PG.X1-x?PG.X0-1:PG.X1,y);need.add(under);}}
      // a tile beside a different biome gets a ragged mix of the neighbour's ground
      let mix=null;
      if(!this.road(x,y)&&!this.water(x,y)&&!this.inZone(x)){for(const [dx,dy] of [[1,0],[0,1],[-1,0],[0,-1]]){const o=this.fillSheet(x+dx,y+dy);if(o!==sheet&&(this.hash(x*3+dx,y*5+dy)&1)){mix=o;need.add(o);break;}}}
      tiles.push([i,j,x,y,sheet,f,under,k,mix]);}
    if(!tiles.length)return null;
    for(const name of need)if(!this.have(name))return undefined; // wait for the sheet
    const rt=this.s.add.renderTexture(cx*n*this.S,cy*n*this.S,n*PG.PX,n*PG.PX).setOrigin(0).setScale(this.S/PG.PX).setDepth(.05);
    rt.beginDraw(); // one framebuffer bind for the whole chunk, not one per tile (each bind stalls the GPU)
    for(const [i,j,x,y,sheet,f,under,k,mix] of tiles){
      const h=this.hash(x,y),px=i*PG.PX,py=j*PG.PX;
      if(under)this.fill(rt,under,x,y,px,py,Math.min(1,(Math.min(x-PG.X0+1,PG.X1-x))/4));
      if(f<0)this.fill(rt,sheet,x,y,px,py,k);else this.draw(rt,sheet,f,px,py,k,h);
      if(mix)this.fill(rt,mix,x,y,px,py,.5);
    }
    rt.endDraw();
    return rt;
  }
  update(){
    if(!this.ok)return;
    const cam=this.s.cameras.main,n=PG.CH*this.S,x0=Math.floor((cam.scrollX-n)/n),x1=Math.floor((cam.scrollX+cam.width+n)/n),y0=Math.floor((cam.scrollY-n)/n),y1=Math.floor((cam.scrollY+cam.height+n)/n),at=x0+','+y0+','+x1+','+y1;
    if(at===this.doneAt)return; // nothing new came into view and every chunk in view is painted
    const keep=new Set();let built=0,missing=false;
    for(let cy=y0;cy<=y1;cy++)for(let cx=x0;cx<=x1;cx++){
      const k=cx+','+cy;keep.add(k);
      if(!this.chunks.has(k)){if(built<2){const rt=this.make(cx,cy);if(rt!==undefined)this.chunks.set(k,rt);else missing=true;built++;}else missing=true;}}
    this.doneAt=missing?'':at;
    for(const [k,rt] of this.chunks)if(!keep.has(k)){rt&&rt.destroy();this.chunks.delete(k);}
  }
  destroy(){for(const rt of this.chunks.values())rt&&rt.destroy();this.chunks.clear();for(const n in this.stamp)this.stamp[n].destroy();this.stamp={};this.ok=false;}
}
