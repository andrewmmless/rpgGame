// Painted ground (Parts 8 and 9): every region of the continent is drawn from the painted tile sheets instead of the
// flat code-drawn ground. Chunks of 16x16 tiles are painted into render textures when they come into view and thrown
// away when they leave, and a sheet is only loaded when a chunk first needs it, so nothing big is built up front.
// Sheets are 4x4 cells of 128 px: 0-3 are plain fills; in the March road sheet 4-15 are edges and corners
// (4-7 edge on top, bottom, left, right; 8-11 outer corners; 12-15 inner corners).
// Part of the 2D client: plain scripts loaded in order by index.html, sharing globals.
// Cells of each ground-v2 sheet, calmest first (lowest contrast), measured from the pictures. Regenerate if a sheet is replaced.
const GROUND_QUIET={"ground-v2-barrens":[11,3,7,10,14,15,13,12,8,2,9,6,0,1,4,5],"ground-v2-cloudfoot":[13,14,12,10,3,11,15,7,2,9,6,8,5,1,4,0],"ground-v2-coast":[11,4,10,2,1,5,15,9,6,13,7,0,14,3,8,12],"ground-v2-crown-grass":[10,13,1,2,11,9,5,4,12,6,8,7,14,0,3,15],"ground-v2-fens":[10,6,9,1,14,13,5,2,11,7,8,12,3,15,4,0],"ground-v2-heath":[2,13,9,8,12,3,1,6,14,5,10,7,4,15,0,11],"ground-v2-highland-rock":[15,4,11,5,14,1,7,0,8,2,6,10,9,12,3,13],"ground-v2-jade-gorge":[4,1,5,15,14,10,8,2,11,9,0,6,3,7,12,13],"ground-v2-march":[11,15,7,2,3,10,1,14,6,9,8,13,0,5,12,4],"ground-v2-ridge":[7,11,2,6,1,3,15,14,8,10,9,0,4,5,13,12],"ground-v2-sect-stone":[0,15,4,14,5,1,11,13,12,7,8,6,2,9,10,3],"ground-v2-water":[15,1,0,14,11,7,10,6,8,4,9,2,5,3,12,13],"ground-v2-woods":[5,9,2,8,6,1,4,10,15,3,13,7,14,11,12,0]};
/* Part 11 calm ground (ground-v3) first, then Part 10 (ground-v2), then the oldest sheet. */
function v2(n,old){return artOk('ground-v3-'+n)?'ground-v3-'+n:artOk('ground-v2-'+n)?'ground-v2-'+n:old;}
/* Part 12 roads are one seamless painting each, so every road (the March too) is brushed on as a soft path. */
function v3road(n,old){return artOk('ground-v3-road-'+n)?'ground-v3-road-'+n:old;}
const GROUND_RE=/^ground-v[23]-(?!objects-|border-|shore|road-|town-)/;
const PG={AROUND:[[1,0],[0,1],[-1,0],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]],CH:16,PX:32,BLOCK:4,GB:2,WASH:.1,SHORE:'ground-v3-shore',X0:mapCol(360),X1:mapCol(440),FADE:12,
  // ground per biome, in the order of KINGDOM_BIOMES (Cindergard) and EAST_BIOMES (March and Nine Peaks)
  // Part 10 ground-v2 sheets (16 seamless variants each) replace the old fills where they exist; the old sheet is the fallback
  CIND:[v2('woods','tiles-woods'),v2('highland-rock','tiles-neutral-hills'),v2('crown-grass','tiles-blend-cind-neutral'),v2('heath','tiles-neutral-scrub'),v2('barrens','tiles-caves'),v2('coast','tiles-shore'),v2('fens','tiles-neutral-woodland')],
  EAST:[v2('march','tiles-neutral-plain'),v2('cloudfoot','tiles-cloudfoot'),v2('jade-gorge','tiles-jade-river'),v2('sect-stone','tiles-blend-sect-ridge'),v2('ridge','tiles-cloudsea-ridge')],
  ROAD_CIND:v3road('cind-dirt','tiles-road-cind-dirt'),ROAD_PEAKS:v3road('peaks-gravel','tiles-road-peaks-gravel'),ROAD_MARCH:v3road('march','tiles-highway-dirt'),WATER:v2('water','tiles-ford')};
PG.WILD=[PG.EAST[0],PG.CIND[0],PG.EAST[4],PG.CIND[6]]; // borrowed until the Wilds has its own ground
PG.SHEETS=[...PG.CIND,...PG.EAST,PG.ROAD_CIND,PG.ROAD_PEAKS,PG.ROAD_MARCH,PG.WATER];
class PaintedGround{
  /** road(x,y): road tile. skip(x,y): keep the code ground (water, estates, town floors). biomeOf(x,y): the biome object. */
  constructor(scene,road,skip,S,biomeOf,water){
    this.s=scene;this.road=road;this.skip=skip;this.S=S;this.biomeOf=biomeOf;this.water=water||(()=>false);this.chunks=new Map();this.stamp={};this.pending=new Set();this.ok=true;
    scene.events.once('shutdown',()=>this.destroy());
  }
  hash(x,y){let h=(x*73856093)^(y*19349663);h=(h^(h>>>13))*1274126177|0;return h>>>0;}
  inZone(x,y){return x>=PG.X0&&x<PG.X1&&y>=SPREAD.north;} // the March stops where the Wilds begin
  fillSheet(x,y){
    const b=this.biomeOf(x,y);let i=KINGDOM_BIOMES.indexOf(b);if(i>=0)return PG.CIND[i];
    i=EAST_BIOMES.indexOf(b);return i<0?PG.WILD[Math.max(0,WILD_BIOMES.indexOf(b))]:PG.EAST[i];
  }
  roadSheet(x,y){return this.inZone(x,y)?PG.ROAD_MARCH:x<PG.X0||y<SPREAD.north?PG.ROAD_CIND:PG.ROAD_PEAKS;}
  /** The sheet and cell for one tile. Only the March road uses edge cells; other roads are fills with a flip. */
  cellFor(x,y){
    const h=this.hash(x,y)%4;
    if(this.water(x,y))return [PG.WATER,-1];
    if(!this.road(x,y)){const sh=this.shoreCell(x,y);return sh>=0?[PG.SHORE,sh]:[this.fillSheet(x,y),-1];}
    if(!this.inZone(x,y))return [this.roadSheet(x,y),-1];
    const R=(dx,dy)=>this.road(x+dx,y+dy)||!this.inZone(x+dx,y),t=!R(0,-1),b=!R(0,1),l=!R(-1,0),r=!R(1,0);let f;
    if(t&&l)f=8;else if(t&&r)f=9;else if(b&&l)f=10;else if(b&&r)f=11;
    else if(t)f=4;else if(b)f=5;else if(l)f=6;else if(r)f=7;
    else if(!R(-1,-1))f=12;else if(!R(1,-1))f=13;else if(!R(-1,1))f=14;else if(!R(1,1))f=15;else f=-1;
    return [PG.ROAD_MARCH,f];
  }
  /** Which ground-v3-shore cell a land tile beside water takes, or -1. */
  shoreCell(x,y){
    if(!artOk(PG.SHORE))return -1;const w=(dx,dy)=>this.water(x+dx,y+dy),t=w(0,-1),r=w(1,0),b=w(0,1),l=w(-1,0);
    if(t&&l)return 8;if(t&&r)return 9;if(b&&r)return 10;if(b&&l)return 11;
    if(t)return 4;if(r)return 5;if(b)return 6;if(l)return 7;
    if(w(-1,-1))return 12;if(w(1,-1))return 13;if(w(1,1))return 14;if(w(-1,1))return 15;return -1;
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
        if(GROUND_RE.test(name))for(let k=0;k<16;k++)for(let sx=0;sx<2;sx++)for(let sy=0;sy<2;sy++)t.add('h'+k+'_'+sx+'_'+sy,0,(k%4)*128+sx*64,Math.floor(k/4)*128+sy*64,64,64);
        if(/^ground-v3-objects-/.test(name))for(let k=0;k<8;k++)t.add('o'+k,0,k*64,0,64,64);
      }
      this.stamp[name]=sc.make.image({key:artKey(name),frame:'c0',add:false}).setOrigin(0).setScale(PG.PX/128);
    }
    return true;
  }
  /** One tile of a fill: the world is cut into 4x4-tile blocks, each showing one fill cell (random variant and flip), so the painting reads at a larger scale and does not repeat every tile. */
  fill(rt,name,x,y,px,py,alpha){
    const B=PG.BLOCK;
    if(/^ground-v3-/.test(name)){ // Part 11 calm ground is one seamless painting: tile it continuously (8x8 tiles of 64 px), never cut and flipped, so no blocks show
      const c=((x%8)+8)%8,r=((y%8)+8)%8;
      const im=this.stamp[name].setFrame('h'+((r>>1)*4+(c>>1))+'_'+(c&1)+'_'+(r&1)).setScale(PG.PX/64).setAlpha(alpha).setFlip(false,false);
      rt.batchDraw(im,px,py);return;
    }
    if(GROUND_RE.test(name)){ // 16 seamless variants: any cell may sit beside any other, so one random cell (mirrored at random) per 4x4 block is enough. Turning cells would tip the upright plants and the waves sideways.
      // Against the visible lattice: each row of blocks is shifted sideways by its own amount (so blocks never line up in columns),
      // and seven blocks in ten use one of the sheet's five calmest cells, so the big motifs (boulders, shrubs) appear scattered instead of in rows.
      // One painted cell covers 2x2 tiles (it used to cover 4x4, which drew boulders and bushes bigger than the houses),
      // and nine blocks in ten use one of the sheet's four calmest cells, so the ground stays quiet behind towns and roads.
      const G=PG.GB,by=Math.floor(y/G),ox=this.hash(by,977)%G,X=x+ox,bx=Math.floor(X/G),h=this.hash(bx,by),flip=!!(h&16),sx=((X%G)+G)%G,sy=((y%G)+G)%G;
      const q=GROUND_QUIET[name],cell=q?((h%20)<19?q[(h>>>4)%3]:q[3+(h>>>4)%13]):h%16;
      const im=this.stamp[name].setFrame('h'+cell+'_'+(flip?G-1-sx:sx)+'_'+sy).setScale(PG.PX/64).setAlpha(alpha).setFlip(flip,false);
      rt.batchDraw(im,px,py);return;
    }
    // two staggered layers: the base cell (flipped at random, so its seams match) and a second variant, offset by half a block and faint, which hides the seams
    const lay=(ox,oy,variant,a)=>{
      const X=x+ox,Y=y+oy,bx=Math.floor(X/B),by=Math.floor(Y/B),h=this.hash(bx+ox*7,by+oy*7),fx=!!(h&4),fy=!!(h&8),sx=((X%B)+B)%B,sy=((Y%B)+B)%B,v=variant>=0?variant:1+h%3;
      const im=this.stamp[name].setFrame('s'+v+'_'+(fx?B-1-sx:sx)+'_'+(fy?B-1-sy:sy)).setScale(PG.PX/32).setAlpha(a).setFlip(fx,fy);
      rt.batchDraw(im,px,py);};
    lay(0,0,0,alpha);lay(2,2,-1,alpha*.3);
  }
  /** Scatter decals (tufts, pebbles, leaves) for a ground: about one tile in nine carries one, never on roads, water or town floors. */
  decalSheets(need){const m={};for(const n of need)if(GROUND_RE.test(n)&&!/water/.test(n)){const d=this.decalName(n);if(d&&this.have(d))m[n]=d;}return m;}
  /** Part 11 scatter objects (8 cells of 64 px) for a v3 ground, else the Part 10 decal sheet. */
  decalName(n){const o='ground-v3-objects-'+n.slice(10),d='decals-'+n.slice(10);return /^ground-v3-/.test(n)&&artOk(o)?o:artOk(d)?d:null;}
  scatter(rt,decals,x,y,px,py,h){
    const sheet=this.fillSheet(x,y),d=decals[sheet];if(!d||(h%(/^ground-v3-objects-/.test(d)?14:24))!==0)return;
    const obj=/^ground-v3-objects-/.test(d),k=obj?(h>>>5)%8:(h>>>5)%16,jx=((h>>>9)%24)-4,jy=((h>>>14)%24)-4;
    const im=this.stamp[d].setFrame((obj?'o':'c')+k).setScale(obj?.55:.3).setAlpha(.95).setFlip(!!(h&1024),false);
    rt.batchDraw(im,px+jx-16,py+jy-16);
  }
  draw(rt,name,f,px,py,alpha,h){
    const im=this.stamp[name].setFrame('c'+f).setScale(PG.PX/128).setAlpha(alpha).setFlip(false,false);
    rt.batchDraw(im,px,py);
  }
  /** Soft round road brushes cut from a road sheet (cached as canvas textures). Roads are painted with them, overlapping, so a road reads as a worn path instead of a staircase of square tiles. */
  brushes(name){
    if(this.brush&&this.brush[name])return this.brush[name];
    const sc=this.s,src=sc.textures.get(artKey(name)).getSourceImage(),out=[];
    for(let v=0;v<4;v++){const key='pg-brush:'+name+':'+v;
      if(!sc.textures.exists(key)){const c=document.createElement('canvas');c.width=c.height=96;const g=c.getContext('2d');
        g.drawImage(src,(v%2)*256+40,Math.floor(v/2)*256+40,96,96,0,0,96,96);
        g.globalCompositeOperation='destination-in';const rg=g.createRadialGradient(48,48,0,48,48,48);
        rg.addColorStop(0,'rgba(0,0,0,1)');rg.addColorStop(.5,'rgba(0,0,0,.95)');rg.addColorStop(.8,'rgba(0,0,0,.45)');rg.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=rg;g.fillRect(0,0,96,96);
        sc.textures.addCanvas(key,c);}
      out.push(sc.make.image({key,add:false}).setOrigin(.5));}
    (this.brush||(this.brush={}))[name]=out;return out;
  }
  softRoad(x,y){return (!this.inZone(x,y)||/^ground-v3-road-/.test(PG.ROAD_MARCH))&&this.road(x,y)&&!this.water(x,y);}
  make(cx,cy){
    const n=PG.CH,tiles=[],need=new Set();
    for(let j=0;j<n;j++)for(let i=0;i<n;i++){
      const x=cx*n+i,y=cy*n+j;if(x<0||x>=WORLD_COLS||y<1||this.skip(x,y))continue;
      const soft=this.softRoad(x,y),[sheet,f]=soft?[this.fillSheet(x,y),-1]:this.cellFor(x,y);need.add(sheet);if(soft)need.add(this.roadSheet(x,y)); // soft roads: ground underneath, brushed road on top
      // the March blends into the kingdom beside it: that ground goes underneath and the March fades in over it
      let under=null,k=1;
      if(this.inZone(x,y)){const d=Math.min(x-PG.X0+1,PG.X1-x);k=Math.max(0,Math.min(1,d/PG.FADE));
        if(k<1&&sheet===PG.EAST[0]){under=this.fillSheet(x-PG.X0<PG.X1-x?PG.X0-1:PG.X1,y);need.add(under);}}
      // a tile beside a different biome gets a ragged mix of the neighbour's ground
      // Near a biome border the neighbour's ground fades in over two tiles (strong next to the border, faint one tile further), so borders read as a soft band, not hard squares.
      let mix=null,ma=0;
      if(!this.road(x,y)&&!this.water(x,y)&&!this.inZone(x,y)){
        search:for(const d of [1,2,3])for(const [dx,dy] of PG.AROUND){const o=this.fillSheet(x+dx*d,y+dy*d);if(o!==sheet){mix=o;ma=(d===1?.48:d===2?.26:.1)*(.8+.4*((this.hash(x*3+dx,y*5+dy)&7)/7));need.add(o);break search;}}}
      tiles.push([i,j,x,y,sheet,f,under,k,mix,ma,soft]);}
    if(!tiles.length)return null;
    for(const n of [...need])if(GROUND_RE.test(n)&&!/water/.test(n)){const d=this.decalName(n);if(d)need.add(d);}
    {let wait=false;for(const name of need)if(!this.have(name))wait=true;if(wait)return undefined;} // ask for every missing sheet at once, then wait
    const rt=this.s.add.renderTexture(cx*n*this.S,cy*n*this.S,n*PG.PX,n*PG.PX).setOrigin(0).setScale(this.S/PG.PX).setDepth(.05);
    const decals=this.decalSheets(need);
    rt.beginDraw(); // one framebuffer bind for the whole chunk, not one per tile (each bind stalls the GPU)
    for(const [i,j,x,y,sheet,f,under,k,mix,ma,soft] of tiles){
      const h=this.hash(x,y),px=i*PG.PX,py=j*PG.PX;
      if(under)this.fill(rt,under,x,y,px,py,Math.min(1,(Math.min(x-PG.X0+1,PG.X1-x))/4));
      if(f<0)this.fill(rt,sheet,x,y,px,py,k);else this.draw(rt,sheet,f,px,py,k,h);
      if(mix)this.fill(rt,mix,x,y,px,py,ma);
      else if(f<0&&k>=.99&&decals&&!soft)this.scatter(rt,decals,x,y,px,py,h);
    }
    // roads last, with a one-tile margin so a brush from the next chunk's road spills in here too
    for(let j=-1;j<=n;j++)for(let i=-1;i<=n;i++){const x=cx*n+i,y=cy*n+j;if(x<0||x>=WORLD_COLS||y<1||!this.softRoad(x,y))continue;
      const rs=this.roadSheet(x,y);if(!this.have(rs))continue;const h=this.hash(x*7,y*13),b=this.brushes(rs)[h&3];
      rt.batchDraw(b.setScale(PG.PX*1.9/96).setFlip(!!(h&4),!!(h&8)),i*PG.PX+PG.PX/2+((h>>4)%9)-4,j*PG.PX+PG.PX/2+((h>>8)%9)-4);}
    rt.endDraw();
    // a soft neutral wash takes the edge off the painted detail, so towns, people and paths stand out from the ground
    if(PG.WASH>0){if(!this.wash)this.wash=new Phaser.GameObjects.Rectangle(this.s,0,0,n*PG.PX,n*PG.PX,0x9c9678,PG.WASH).setOrigin(0);rt.draw(this.wash,0,0);}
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
  destroy(){if(this.brush){for(const k in this.brush)this.brush[k].forEach(b=>b.destroy());this.brush=null;}if(this.wash){this.wash.destroy();this.wash=null;}for(const rt of this.chunks.values())rt&&rt.destroy();this.chunks.clear();for(const n in this.stamp)this.stamp[n].destroy();this.stamp={};this.ok=false;}
}

/** The world's base ground, painted in square pieces around the camera instead of one picture for the whole map (which
 *  grows too big for a phone as the continent grows). A small whole-world picture lies underneath and serves the area map. */
class GroundPieces {
  static SIZE=32; // tiles to a piece
  constructor(scene,cols,rows,tile,paintCell,overview,paintOver){
    Object.assign(this,{s:scene,cols,rows,tile,paintCell,paintOver,pieces:new Map()});
    // one pixel a tile, written straight into the picture: half a million separate squares took a third of a second
    const all=scene.textures.createCanvas('world-ground',cols,rows),ctx=all.getContext();
    ctx.putImageData(overview(ctx.createImageData(cols,rows)),0,0);all.refresh();
    scene.add.image(0,0,'world-ground').setOrigin(0).setScale(tile).setDepth(-.2);
  }
  make(cx,cy){
    const n=GroundPieces.SIZE,px=WORLD_TILE_PIXELS,key='ground-piece:'+cx+','+cy;
    const w=Math.min(n,this.cols-cx*n),h=Math.min(n,this.rows-cy*n);
    if(this.s.textures.exists(key))this.s.textures.remove(key);
    const canvas=this.s.textures.createCanvas(key,w*px,h*px),ctx=canvas.getContext();
    ctx.imageSmoothingEnabled=false;ctx.scale(px/16,px/16);ctx.translate(-cx*n*16,-cy*n*16);
    // two tiles past each edge, so a sign or stone that starts next door is not cut off
    for(let y=Math.max(0,cy*n-2);y<Math.min(this.rows,cy*n+h+2);y++)
      for(let x=Math.max(0,cx*n-2);x<Math.min(this.cols,cx*n+w+2);x++)this.paintCell(ctx,x,y);
    this.paintOver(ctx);
    canvas.refresh();canvas.setFilter(Phaser.Textures.FilterMode.NEAREST);
    return this.s.add.image(cx*n*this.tile,cy*n*this.tile,key).setOrigin(0).setScale(this.tile/px).setDepth(-.1);
  }
  update(){
    const cam=this.s.cameras.main,size=GroundPieces.SIZE*this.tile,hw=cam.width/2/cam.zoom,hh=cam.height/2/cam.zoom,mx=cam.scrollX+cam.width/2,my=cam.scrollY+cam.height/2;
    const clamp=(v,max)=>Math.max(0,Math.min(max,v));
    const x0=clamp(Math.floor((mx-hw)/size),Math.ceil(this.cols/GroundPieces.SIZE)-1),x1=clamp(Math.floor((mx+hw)/size),Math.ceil(this.cols/GroundPieces.SIZE)-1);
    const y0=clamp(Math.floor((my-hh)/size),Math.ceil(this.rows/GroundPieces.SIZE)-1),y1=clamp(Math.floor((my+hh)/size),Math.ceil(this.rows/GroundPieces.SIZE)-1);
    // everything in view is painted at once; one piece past the edge is painted a piece per frame, ahead of the hero
    let ahead=1;
    for(let cy=Math.max(0,y0-1);cy<=Math.min(Math.ceil(this.rows/GroundPieces.SIZE)-1,y1+1);cy++)
      for(let cx=Math.max(0,x0-1);cx<=Math.min(Math.ceil(this.cols/GroundPieces.SIZE)-1,x1+1);cx++){
        const k=cx+','+cy;if(this.pieces.has(k))continue;
        if(cx>=x0&&cx<=x1&&cy>=y0&&cy<=y1||ahead-->0)this.pieces.set(k,this.make(cx,cy));
      }
    for(const [k,image] of this.pieces){const [cx,cy]=k.split(',').map(Number);
      if(cx<x0-2||cx>x1+2||cy<y0-2||cy>y1+2){const key=image.texture.key;image.destroy();this.s.textures.remove(key);this.pieces.delete(k);}}
  }
  destroy(){for(const image of this.pieces.values()){const key=image.texture?.key;image.destroy();if(key)this.s.textures.remove(key);}this.pieces.clear();this.s.textures.remove('world-ground');}
}
