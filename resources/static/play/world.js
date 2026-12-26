// The kingdom map scene.
// Part of the 2D client: plain scripts loaded in order by index.html, sharing globals. boot.js starts the game.
// The world notices your strength: villagers add a line once your realm or rank is high. Few lines, plain words.
function respectLines(){
  const A=game.ascension,R=game.ranks,t=A?A.tierIndex||0:R?R.index||0:0;
  if(t<1)return [];
  const peaks=['','Another cultivator passes. Walk lightly near the fields.','Your breath is deep. You walk like someone who has broken through.','Even the dogs go quiet around you, honoured one.','We tell children about people like you.','The mountain itself leans when you walk by, senior.'];
  const cind=['','Knights of the Order are always welcome here.','A Knight! Take the good bench.','Paladin, the whole street is safer with you in it.','A Champion walks our road. Tell the baker, quick.','A Saint of Cindergard. Please, bless this house.'];
  return [(A?peaks:cind)[Math.min(5,t)]];
}
const AURA_COLOURS=[0xffffff,0x9ad7ff,0xbfa0ff,0xffd98a,0xff9a6a,0xff6aa0],NO_FAST_TRAVEL=new Set(['door','folk','stone','road','vfolk','cave','ferry']);
const PROP_CELL=640; // backdrop props are culled in cells this many world pixels wide
/** Buildings only Cindergard's capital uses. A Nine Peaks hero starts far away, so these can arrive after the world does. */
const CIND_CAPITAL_ONLY=['bldg-cind-royal-stable','bldg-cind-lodge','bldg-cind-guild-estate','prop-cind-waystone','prop-cind-coach','prop-cind-noticeboard','bldg-keep','bldg-cathedral'];
const MINIMAP_SPAN=1600; // how much of the world, in pixels, the minimap's width covers
/** What the map must have before it can be drawn. The opening scene fetches it too, so a new player does not wait twice. */
const mapArt=()=>[...Object.values(SCENERY),'natal-blade','natal-staff','natal-mace','natal-daggers','ui-mount-badge','prop-horse-trough','bldg-gate','scenery-crown-estates',...(inPeaks()?[]:CIND_CAPITAL_ONLY),...Object.values(SITE_ART),...(game.player?['gallop4','idle4'].map(s=>'hero-'+heroArtName(null,false).slice(5)+'-ride-'+s):[]),...(inPeaks()?['bldg-peaks-noodle-shop','bldg-peaks-cottage-a','bldg-peaks-terrace-a','bldg-peaks-bathhouse','bldg-peaks-cottage-b','bldg-peaks-warehouse']:['bldg-cind-cottage-a','bldg-cind-bakery','bldg-cind-terrace-a','bldg-cind-apothecary','bldg-cind-cottage-b','bldg-cind-library']),'bldg-cind-market-hall','bldg-cind-forge','bldg-house','bldg-house-2','bldg-house-3','bldg-teahouse','bldg-herb-shop','bldg-sect-hall','bldg-pilgrim-inn','prop-peaks-statue','prop-peaks-lantern','prop-peaks-bench','prop-peaks-noticeboard','prop-peaks-cart','villager-farmer','villager-merchant','villager-old-woman','villager-guard','villager-baker','villager-child','villager-blacksmith','villager-priestess','town-icon-village','town-icon-harbour','bldg-house-a','bldg-house-b','bldg-house-c','bldg-inn','bldg-shop','bldg-smithy','bldg-chapel','prop-cind-fountain','prop-cind-lamppost','prop-cind-bench','prop-barrels','prop-crates','prop-flowerpots','prop-cind-signpost','prop-cind-cart'];
class MapScene extends Phaser.Scene{
  constructor(){super('map');}
  preload(){kload(this);artNeed(this,mapArt());this.load.svg('cloud','/play/art/cloud.svg',{width:320,height:120});}
  create(){
    FX.enter(this,'map','fireflies');
    const S=48,COLS=WORLD_COLS,ROWS=WORLD_ROWS,WW=COLS*S,WH=ROWS*S,wn=this.wn=nodes.map(n=>({...n,x:nodeX(n),y:nodeY(n)}));
    this.walk = new WalkSpace(20, 40, WW-20, WH-20);
    this.nearGhost = null;
    const rnd=new Phaser.Math.RandomDataGenerator(['kingdom']);
    this.add.rectangle(WW/2,WH/2,WW,WH,0x6aa05a).setDepth(-.3);
    const cap=wn[0],cx=Math.round(cap.x/S),cy=Math.round(cap.y/S);
    // Keep a clear royal avenue, with branches that turn toward their destinations.
    const road=new Set();
    const segment=([ax,ay],[bx,by])=>{
      const length=Math.max(1,Math.abs(bx-ax),Math.abs(by-ay));
      for(let i=0;i<=length;i++){
        const t=i/length;
        const bend=Math.min(7,length/8)*Math.sin(Math.PI*t)*Math.sin(ax+by);
        const x=Math.round(ax+(bx-ax)*t-(by-ay)/length*bend);
        const y=Math.round(ay+(by-ay)*t+(bx-ax)/length*bend);
        for(const dx of [0,1])for(const dy of [0,1])road.add((x+dx)+','+(y+dy));
      }
    };
    wn.slice(1).forEach(n=>{
      const nx=Math.round(n.x/S),ny=Math.round(n.y/S);
      const dx=nx-cx,dy=ny-cy;
      const junction=[cx+Math.round(dx*.47),cy+(dy<0?-1:3)];
      const bend=[cx+Math.round(dx*.82),cy+Math.round(dy*.55)];
      const route=[[cx,cy+2],junction,bend,[nx,ny+1]];
      for(let i=1;i<route.length;i++)segment(route[i-1],route[i]);
    });
    this.camps=SPREAD.north?WILD_CAMPS.map(c=>{const col=mapCol(c.at[0]),row=mapRow(c.at[1]);return {...c,id:'V_'+c.vid,kind:'camp',art:'village',open:true,col,row,x:(col+.5)*S,y:row*S};}):[];
    for(const c of this.camps){const from=this.camps.find(o=>o.vid===c.from)||wn.find(n=>n.vid===c.from),a=[Math.round(from.x/S),Math.round(from.y/S)+2],b=[c.col,c.row+2],mid=[Math.round((a[0]+b[0])/2),Math.round((a[1]+b[1])/2)+(c.col%2?9:-9)];segment(a,mid);segment(mid,b);}
    const mainRoadSet=new Set(road);
    const mainRoad=[...mainRoadSet];
    const roadTiles=mainRoad.map(cell=>cell.split(',').map(Number));
    const trailheads=[];
    const sites=SURVEY_SITES.map(([id,fx,fy,title,style,story])=>{
      const tx=mapCol(fx*360),ty=mapRow(fy*285);
      let nearest=null,distance=Infinity;
      for(const pt of roadTiles){
        const d=(pt[0]-tx)**2+(pt[1]-ty-1)**2;
        if(d<distance){nearest=pt;distance=d;}
      }
      segment(nearest,[tx,ty+1]);
      trailheads.push(nearest);
      return {id:'survey-'+id,kind:'poi',x:(tx+.5)*S,y:ty*S,title,style,text:story,tx,ty};
    });
    const estates=wn.filter(n=>n.kind==='capital'||n.kind==='village'),baseOf=n=>Math.floor(n.y/S)*S;
    const walled=(x,y)=>estates.some(n=>inTownPlan(n,baseOf(n),(x+.5)*S,(y+.5)*S)); // inside a planned town the streets replace the roads
    for(const n of estates)if(townPlan(n))planRing(n,baseOf(n),S,(x,y)=>road.add(x+','+y));
    const inCamp=(x,y)=>this.camps.some(c=>Math.abs(x-c.col)<8&&y>c.row-7&&y<c.row+4);
    const inEstate=(x,y)=>estates.some(n=>{
      if(townPlan(n))return inTownPlan(n,baseOf(n),(x+.5)*S,(y+.5)*S,150);
      const width=(n.kind==='capital'?680:367)*VILLAGE_SCALE,depth=(n.kind==='capital'?980:475)*VILLAGE_SCALE;
      const base=Math.floor(n.y/S)*S;
      return Math.abs(n.x-x*S)<width&&y*S>base-depth&&y*S<base+75;
    });
    // villages are big districts now: keep trees, pools and wild events out of their whole footprint (pixel coordinates)
    const townZone=(px,py)=>wn.some(n=>n.kind==='village'&&Math.abs(px-n.x)<700*VILLAGE_SCALE&&py>n.y-800*VILLAGE_SCALE&&py<n.y+140*VILLAGE_SCALE);
    const inSite=(x,y)=>sites.some(site=>Math.abs(x-site.tx)<=3&&y>=site.ty-4&&y<=site.ty+2);
    const pools=[[.12,.12,9,5],[.22,.30,13,7],[.30,.64,18,9],[.12,.82,21,9],
      [.57,.19,17,8],[.68,.35,11,7],[.80,.21,14,8],[.81,.68,20,9],
      [.55,.82,18,10],[.88,.87,15,8],[.16,.57,12,7],[.38,.26,15,9]]
      .map(([x,y,rx,ry])=>[mapCol(x*360),mapRow(y*285),Math.round(rx*1.35),Math.round(ry*1.2)]);
    const water=this.water=new Set();
    for(const [mx,my,rx,ry] of pools){
      for(let y=my-ry;y<=my+ry;y++)for(let x=mx-rx;x<=mx+rx;x++){
        const u=(x-mx)/rx,v=(y-my)/ry;
        const shoreline=1+.16*Math.sin(u*8+my)+.10*Math.cos(v*6+mx);
        if(u*u+v*v>shoreline||inSite(x,y)||inEstate(x,y)||inCamp(x,y))continue;
        if(wn.some(n=>Math.hypot(n.x-x*S,n.y-y*S)<180)||townZone(x*S,y*S))continue;
        if([-1,0,1].some(d=>road.has((x+d)+','+y)||road.has(x+','+(y+d))))continue;
        water.add(x+','+y);
        this.walk.add(x*S,y*S,S,S);
      }
    }
    const sheet=this.textures.get('kt').getSourceImage();
    // PaintedGround draws over almost every tile, so those only get a flat colour here (it shows while their sheets load);
    // the detailed code ground is painted where it stays visible: town grounds, and the faded edges of the March.
    const unpainted=(x,y)=>inEstate(x,y)&&!estates.some(n=>townPlan(n)&&inTownPlan(n,baseOf(n),(x+.5)*S,(y+.5)*S,200));
    const faded=(x,y)=>y>=SPREAD.north&&x>=PG.X0&&x<PG.X1&&Math.min(x-PG.X0+1,PG.X1-x)<PG.FADE;
    const plaza=(x,y)=>Math.abs(cx-x)<=6&&y>=cy-2&&y<=cy+8;
    // Every cell's random draw is taken once, in map order, so a piece looks the same whenever it is painted
    // (and the scenery seeded after this does not move).
    const luck=new Float32Array(COLS*ROWS),roadStamp=new Uint8Array(COLS*ROWS);
    const cells=set=>[...set].map(key=>key.split(',').map(Number)).filter(([x,y])=>x>=0&&y>=0&&x<COLS&&y<ROWS);
    for(let i=0;i<luck.length;i++)luck[i]=rnd.frac();
    for(const [x,y] of cells(road))if(!plaza(x,y)&&!water.has(x+','+y))roadStamp[y*COLS+x]=rnd.frac()<.2?39+rnd.between(0,3):25;
    // the small whole-world picture: country first, then roads, water and the capital's plaza on top
    const overview=img=>{
      const px=new Uint32Array(img.data.buffer),seen=new Map(),abgr=hex=>{let v=seen.get(hex);
        if(v===undefined){const n=parseInt(hex.slice(1),16);seen.set(hex,v=(0xff000000|(n&255)<<16|n&0xff00|n>>16)>>>0);}return v;};
      for(let y=0;y<ROWS;y++)for(let x=0;x<COLS;x++)px[y*COLS+x]=abgr(kingdomBiome(x,y).ground[1]);
      for(const [x,y] of cells(road))px[y*COLS+x]=abgr('#a98a5e');
      for(const [x,y] of cells(water))px[y*COLS+x]=abgr('#306971');
      for(let y=cy-2;y<=cy+8;y++)for(let x=cx-6;x<=cx+6;x++)px[y*COLS+x]=abgr('#b4aa99');
      return img;
    };
    const paintCell=(ctx,x,y)=>{
      const covered=y>=1&&!faded(x,y)&&!unpainted(x,y),i=y*COLS+x;
      const paint=f=>ctx.drawImage(sheet,f%12*16,Math.floor(f/12)*16,16,16,x*16,y*16,16,16);
      const flat=colour=>{ctx.fillStyle=colour;ctx.fillRect(x*16,y*16,16,16);};
      if(plaza(x,y)){
        ctx.fillStyle='#78767c';ctx.fillRect(x*16,y*16,16,16);
        for(let row=0;row<4;row++){
          ctx.fillStyle=(x+y+row)%2?'#b4aa99':'#c9c0ad';
          ctx.fillRect(x*16,y*16+row*4,7,3);
          ctx.fillRect(x*16+8,y*16+row*4,7,3);
        }
      }else if(water.has(x+','+y)){
        if(covered){flat('#306971');return;}
        const u=x*16,v=y*16;
        ctx.fillStyle='#306971';ctx.fillRect(u,v,16,16);
        ctx.fillStyle='#58a099';ctx.fillRect(u+2,v+4,8,1);ctx.fillRect(u+8,v+11,6,1);
        ctx.fillStyle='#97c3a9';
        if(!water.has(x+','+(y-1)))ctx.fillRect(u,v,16,2);
        if(!water.has(x+','+(y+1)))ctx.fillRect(u,v+14,16,2);
        if(!water.has((x-1)+','+y))ctx.fillRect(u,v,2,16);
        if(!water.has((x+1)+','+y))ctx.fillRect(u+14,v,2,16);
      }else if(road.has(x+','+y)){
        if(covered){flat('#a98a5e');return;}
        paint(roadStamp[i]);
        if(mainRoadSet.has(x+','+y)&&kingdomBiome(x,y,COLS,ROWS)===KINGDOM_BIOMES[2])
          paintCrownRoad(ctx,x,y);
      }else {
        const biome=kingdomBiome(x,y,COLS,ROWS);
        if(covered){flat(biome.ground[1]);return;}
        paintKingdomGround(ctx,x,y,luck[i],biome);
        const roadside=[-1,1].some(d=>road.has((x+d)+','+y)||road.has(x+','+(y+d)));
        if(roadside && (x*11+y*7)%63===0 && !wn.some(n=>Math.hypot(n.x-x*S,n.y-y*S)<155)){
          roadFurniture(ctx,x,y,(x+y)%2?'marker':'sign');
        }
      }
    };
    this.ground=new GroundPieces(this,COLS,ROWS,S,paintCell,overview,(ctx)=>{for(const [x,y] of trailheads)roadFurniture(ctx,x,y,'sign');});
    this.events.once('shutdown',()=>this.ground.destroy());
    this.paintedGround=new PaintedGround(this,(x,y)=>road.has(x+','+y)&&!walled(x,y),unpainted,S,(x,y)=>kingdomBiome(x,y,COLS,ROWS),(x,y)=>water.has(x+','+y));
    // Cluster backdrops near wooded ridges and keep the royal roads open. There are thousands, so they sit in a coarse grid and only the cells near the camera are drawn (cullProps).
    this.propCells=new Map();this.propShown=new Set();this.propAt='';
    for(let y=1;y<ROWS-1;y+=2)for(let x=1;x<COLS-1;x+=2){
      const col=x+rnd.between(0,1),row=y+rnd.between(0,1);
      const biome=kingdomBiome(col,row,COLS,ROWS);
      const grove=Math.sin(col/8+Math.sin(row/9))+Math.cos(row/7);
      if(rnd.frac()>biome.density*(grove>.4?2.7:.45))continue;
      const onRoad=[-1,0,1].some(d=>road.has((col+d)+','+row));
      if(onRoad||water.has(col+','+row)||inSite(col,row)||inEstate(col,row)||inCamp(col,row))continue;
      if(wn.some(n=>Math.hypot(n.x-(col+.5)*S,n.y-row*S)<180)||townZone((col+.5)*S,row*S))continue;
      const px=(col+.5)*S,py=(row+.85)*S;
      {const k=Math.floor(px/PROP_CELL)+','+Math.floor(py/PROP_CELL);(this.propCells.get(k)||this.propCells.set(k,[]).get(k)).push({px,py,biome,col,row});}
      if(biome.prop!=='reed')this.walk.add(px-12,py-17,24,16);
    }
    // landmarks
    this.doors=[];this.vfolk=[];this.tallArt=[];this.walkers=[];
    wn.forEach(n=>{
      const base=Math.floor(n.y/S)*S;
      // every town, the capital too, is drawn at walk-in house size
      this._townG=null;
      if(townPlan(n)){const gate=drawTownPlan(this,n,base);if(n.kind==='capital')this.capitalGate=gate;}
      else scaledDraw(this,n.x,base,VILLAGE_SCALE,()=>drawKingdomEntrance(this,n,base));
      n._g=this._townG;
      if(n.id==='V_saltreach')artStand(this,n.x,base-30,'town-icon-harbour',130)?.setDepth(4); // the harbour keeps its painted card; other villages show their painted houses instead
      this.add.text(n.x,base+8,n.label+(n.open?'':' 🔒'),{
        fontFamily:'Georgia',fontSize:'15px',color:'#fff',stroke:'#000',strokeThickness:4
      }).setOrigin(.5,0).setDepth(6);
    });
    // outskirts: lanes of homes, gardens and yards spread out from every town core, so a town sits on the land like a real settlement
    artLoad(this,[...Object.values(PAVE),...CAPITAL_DISTRICT,...CAPITAL_STREET,...OUTSKIRT_HOMES.cind,...OUTSKIRT_HOMES.peaks,...OUTSKIRT_YARD.cind,...OUTSKIRT_YARD.peaks],()=>{ // after the first frame, so the map never waits on them
      wn.filter(n=>n._g).forEach(n=>paveTown(this,n,Math.floor(n.y/S)*S,n._g));
      wn.filter(n=>n.kind==='capital'||n.kind==='village').forEach(n=>townOutskirts(this,n,Math.floor(n.y/S)*S,{S,road,water,inEstate}));for(const l of this.propCells.values())for(const im of l)im.setVisible?.(false);this.propShown.clear();this.propAt='';});
    // drifting clouds
    for(let i=0;i<7;i++){const c=this.add.image(Phaser.Math.Between(0,WW),120+i*190,'cloud').setDisplaySize(170,64).setDepth(28).setAlpha(.5);
      this.tweens.add({targets:c,x:WW+140,duration:90000+i*12000,repeat:-1,onRepeat:()=>{c.x=-140;}});}
    // hero
    this.hshadow=this.add.ellipse(cap.x,cap.y-66,36,12,0x000000,.38).setDepth(9);this.hero=heroImg(this,cap.x,cap.y-90,52).setDepth(10);{const rs=this.game.registry.get('resume');if(rs&&rs.k==='map'){this.hero.setPosition(rs.x,rs.y);this.game.registry.remove('resume');}else if(kd().village){const home=this.wn.find(n=>n.vid===kd().village);if(home)this.hero.setPosition(home.x,home.y+170);}}this.at=null;this.near=undefined;this.target=null;this.armed=new Set();this.leaving=false;
    this.walk.place(this.hero);
    petFollower(this,this.hero);
    this.horse=this.add.graphics().setDepth(9.5).setVisible(false);
    this.horse.fillStyle(0x302632).fillRect(-25,1,49,18).fillRect(12,-16,14,25);
    this.horse.fillStyle(0x99623c).fillRect(-22,2,42,14).fillRect(14,-12,12,21).fillRect(22,-9,12,10);
    this.horse.fillStyle(0x623e31).fillRect(-20,15,7,13).fillRect(12,15,7,13).fillRect(-30,6,9,8);
    this.horse.fillStyle(0xeac578).fillRect(19,-7,3,3);

    const destination=this.registry.get('roadDestination');
    this.registry.remove('roadDestination');
    this.race=null;this.waypoint=null;this.aura=null;this.rideImg=null;this.natalArt=null;this.natalBl=null;this.mountBadge=null; // the last visit's pictures are destroyed; reusing them froze the map after a fight
    const stop=wn.concat(this.camps).find(node=>node.id===destination);
    if(stop){
      this.waypoint={x:stop.x,y:stop.y+50,label:stop.label};
    }

    if(!this.hero.artIdle)this.tweens.add({targets:this.hero,scaleY:this.hero.scaleY*1.06,yoyo:true,repeat:-1,duration:450});
    this.auraOff=localStorage.getItem('wf-aura')==='off';
    this.input.keyboard.on('keydown-V',()=>{this.auraOff=!this.auraOff;localStorage.setItem('wf-aura',this.auraOff?'off':'on');window.dispatchEvent(new Event('wf-aura'));flash('Power aura '+(this.auraOff?'off':'on')+' (V)');});
    this.keys=this.input.keyboard.addKeys({up:'UP',down:'DOWN',left:'LEFT',right:'RIGHT',w:'W',a:'A',s:'S',d:'D',ride:'SHIFT'});
    this.input.on('pointerdown',p=>{if(this.open||p.y>H||(p.x>CW-150&&p.y<110))return;
      if(questsVisible&&this.trackT?.getBounds().contains(p.x,p.y)){this.game.events.emit('uiJournal');return;}
      this.target={x:Phaser.Math.Clamp(p.worldX,20,WW-20),y:Phaser.Math.Clamp(p.worldY,40,WH-20)};if(!this.race)this.waypoint=null;
      this.clickVillage=(this.wn.find(n=>n.kind==='village'&&Math.hypot(p.worldX-n.x,p.worldY-(n.y+30))<70)||{}).id;});
    this.cameras.main.setBackgroundColor('#14100e');this.cameras.main.setSize(CW,H);this.cameras.main.setBounds(0,0,WW,WH);this.cameras.main.startFollow(this.hero,true,.1,.1);this.cameras.main.setRoundPixels(true);
    this.explore(WW,WH,S,mainRoad,sites,inSite,inEstate);
    this.near=cap.id;
    setupInteract(this,()=>{if(!this.nearNode)return;if(this.nearNode.kind==='door'){this.enterDoor(this.nearNode);return;}if(this.nearNode.kind==='racepost'){this.openNow();racePanel(this,this.nearNode.race);return;}if(this.nearNode.kind==='wayside'){workWayside(this,this.nearNode);return;}this.openNow();if(this.nearNode.kind==='folk'){TownScene.prototype.talk.call(this,this.nearNode);return;}if(this.nearNode.kind==='stone'){this.mapStone(this.nearNode);return;}if(this.nearNode.kind==='road'){this.peaksRoads(this.nearNode);return;}if(this.nearNode.kind==='vfolk'){this.vfolkTalk(this.nearNode);return;}if(this.nearNode.kind==='cave'){this.caveMenu(this.nearNode.cave);return;}if(this.nearNode.kind==='ferry'){this.ferryMenu(this.nearNode);return;}this.showPanel(this.nearNode);},()=>hub(this));
    this.nearNode=cap;this.refreshHint=()=>this.registry.set('hint',this.nearNode?this.nearNode.kind==='door'?homeDoorLabel(this.nearNode):this.nearNode.label:'');this.refreshHint();installPresence(this,'map');this.firstRun();
  }
  explore(WW,WH,S,road,sites,inSite,inEstate){
    const key=n=>'wf-'+n+'-'+(game.player.name||'x'),ls=(k,d)=>{try{return JSON.parse(localStorage.getItem(key(k)))||d;}catch(e){return d;}};
    const rnd=new Phaser.Math.RandomDataGenerator(['wander']);
    this.WW=WW;this.WH=WH;
    // fog of war
    const brush='kingdom-fog-brush';
    if(!this.textures.exists(brush)){
      const canvas=this.textures.createCanvas(brush,FOG_RADIUS*2,FOG_RADIUS*2);
      const ctx=canvas.getContext();
      const fade=ctx.createRadialGradient(FOG_RADIUS,FOG_RADIUS,2,FOG_RADIUS,FOG_RADIUS,FOG_RADIUS);
      fade.addColorStop(0,'rgba(255,255,255,1)');
      fade.addColorStop(.35,'rgba(255,255,255,.95)');
      fade.addColorStop(.7,'rgba(255,255,255,.45)');
      fade.addColorStop(1,'rgba(255,255,255,0)');
      ctx.fillStyle=fade;
      ctx.fillRect(0,0,FOG_RADIUS*2,FOG_RADIUS*2);
      canvas.refresh();
    }
    this.fog=this.add.renderTexture(0,0,WW/FOG_SCALE,WH/FOG_SCALE)
      .setOrigin(0).setScale(FOG_SCALE).setDepth(30);
    this.fog.fill(0x0a0912,.4);
    // towns start clear: under fog a new hero saw their own home town at half brightness
    {const clear=this.make.graphics({add:false});clear.fillStyle(0xffffff,1);
      for(const n of this.wn.filter(n=>n.kind==='capital'||n.kind==='village')){const plan=townPlan(n),base=Math.floor(n.y/S)*S,hw=plan?plan.hw:(n.kind==='capital'?680:367)*VILLAGE_SCALE,dep=plan?plan.dep-plan.oy:(n.kind==='capital'?980:475)*VILLAGE_SCALE,foot=plan?plan.oy:75;
        clear.fillRect((n.x-hw-240)/FOG_SCALE,(base-dep-360)/FOG_SCALE,(hw*2+480)/FOG_SCALE,(dep+foot+600)/FOG_SCALE);}
      this.fog.erase(clear);clear.destroy();}
    this.seen=new Set(ls('fog-v4',null)||ls('fog-v3',[]).flatMap(k=>{const [x,y]=k.split(',').map(Number),out=[]; // v3: the smaller world, so one old cell covers several
      for(let cx=Math.floor(x*SPREAD.x);cx<(x+1)*SPREAD.x;cx++)for(let cy=Math.floor(y*SPREAD.y);cy<(y+1)*SPREAD.y;cy++)out.push(cx+','+cy);return out;}));this.cell=null;
    this.eraseFog=(x,y)=>this.fog.erase(brush,x/FOG_SCALE-FOG_RADIUS,y/FOG_SCALE-FOG_RADIUS);
    const capital=this.wn[0];
    for(const [dx,dy] of [[0,0],[-125,15],[125,15],[0,125],[0,240]])this.eraseFog(capital.x+dx,capital.y+dy);
    this.seen.forEach(k=>{const [x,y]=this.seenAt(k);this.eraseFog(x,y);});
    // day and night
    this.dusk=this.add.rectangle(0,0,CW,H,0x14185a,.1).setOrigin(0).setScrollFactor(0).setDepth(35);
    // discoveries
    const LORE=[['A rusted guild banner','Half buried in the roots, a banner of the old Cindergard Watch. Someone sewed a name into the hem: Edda Vane, who never came home.'],['A sealed supply cache','Oilcloth, hard bread and a note: "Held the road as long as we could. Take what you need."'],['The traveller’s cairn','Every passing pilgrim adds a stone. You add one too, and the wind seems to approve.'],['A cracked ward-stone','Faint amber light still pulses inside. The ward guarded this road before Ashwing woke.'],['An abandoned campfire','Still warm. Whoever lit it left in a hurry, boots pressed deep into the mud.'],['Moonwell','Clear water that glows a little when you lean over it. The villagers say it remembers wishes.'],['A fallen knight’s helm','Dented, empty, and facing north. You leave it that way.'],['Wolf tracks, very large','Too big for any wolf of the King’s Forest. Something older walks these paths.'],['A hidden shrine','A tiny stone altar, swept clean by someone who visits often. Fresh flowers lie before it.'],['The lookout stump','From here you can see the Spire. A smudge of red smoke curls above it.'],['A lost merchant’s crate','Cheese, mostly, and a ledger of debts owed to the crown. You leave the cheese.'],['Old battlefield markers','Rows of small iron flags, rusted red. The grass grows greener here than anywhere else.']];
    LORE.push(
      ['Royal milepost','The king’s road is measured from this stone. Someone has scratched the distance to Emberwick into its base.'],
      ['Abandoned toll post','The tollkeeper’s log records three grain wagons leaving before dawn. The next page is blank.'],
      ['Roadside shelter','The roof holds against the rain. A dry bundle of kindling waits under the bench.'],
      ['Old watchtower','A lantern once warned Cindergard of trouble here. The door has swollen shut.'],
      ['Pilgrim’s rest','A row of cups sits beside the shrine. A little sign reads: water is free.'],
      ['Broken axle','Fresh wagon tracks veer into the ditch. Someone carried off the grain before the rain came.'],
      ['Northroad signal fire','A stack of dry pine waits under a canvas cover. Watchkeepers still use this hill.'],
      ['Flood marks','Every spring, the ford moves a little farther from the old road.'],
      ['The tin chapel bell','A ribbon tied to the clapper muffles it when the Ash winds blow.'],
      ['A wayfarer’s bench','Someone carved a map of the next two turns into the seat.'],
      ['Reed-cutter’s skiff','A bundle of reeds lies beneath the oars. The boat is tied to a half-drowned willow.'],
      ['A fallen boundary stone','The old border line wears a crown on one side and a miner’s hammer on the other.'],
      ['The orchard road','A few hardy apple trees stand where the royal road used to bend.'],
      ['Salt-road inn ruins','The chimney stands. So does the hook for the painted sign.'],
      ['Twin pines','Road wardens planted these to mark the safest night crossing.'],
      ['The mason’s cache','Filed stone blocks are still wrapped in oilcloth for the next bridge repair.'],
      ['A rain barrel','Someone left a cup on the lid beside a note asking travellers to cover it again.'],
      ['Ash-stained boot prints','The tracks leave the road and disappear into a patch of black grass.'],
      ['A fishing platform','A loose plank knocks against the posts whenever the wind picks up.'],
      ['Old pilgrim steps','Time has rounded every step except the last one.'],
      ['Surveyor’s stakes','Blue cloth marks the ground for a road that was never built.'],
      ['Shelter under the rock','The old fire ring is dry even after a storm.']
    );
    const found=new Set(ls('poi',[])),spots=[];let tries=0;
    const roads=[...road].filter(cell=>{const [x,y]=cell.split(',').map(Number);return x>3&&y>3&&x<WORLD_COLS-4&&y<WORLD_ROWS-4;});
    while(spots.length<LORE.length&&tries++<4000){
      const [rx,ry]=rnd.pick(roads).split(',').map(Number);
      const x=rx*S+rnd.between(-245,245),y=ry*S+rnd.between(-245,245);
      if(x<110||x>WW-110||y<110||y>WH-110)continue;
      if(inEstate(Math.floor(x/S),Math.floor(y/S))||inSite(Math.floor(x/S),Math.floor(y/S))||this.walk.blocked(x,y)||this.wn.some(n=>Math.hypot(n.x-x,n.y-y)<190||n.kind==='village'&&Math.abs(x-n.x)<700*VILLAGE_SCALE&&y>n.y-800*VILLAGE_SCALE&&y<n.y+140*VILLAGE_SCALE)||spots.some(s=>Math.hypot(s.x-x,s.y-y)<260))continue;spots.push({x,y});}
    // hidden places: the open ground nearest each anchor, clear of towns, water and other discoveries
    const hiddenAt={};for(const [hid,[sketchX,sketchY]] of Object.entries(HIDDEN_SPOTS)){
      const ax=Math.round(mapX(sketchX)),ay=Math.round(mapY(sketchY));
      const fits=(x,y)=>{if(x<200||x>WW-200||y<200||y>WH-200)return false;const cx=Math.floor(x/S),cy=Math.floor(y/S);
        for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++)if(this.water.has((cx+i)+','+(cy+j))||inEstate(cx+i,cy+j)||inSite(cx+i,cy+j))return false;
        for(let dx=-192;dx<=192;dx+=48)for(let dy=-192;dy<=192;dy+=48)if(this.walk.blocked(x+dx,y+dy))return false; // open all round: no walls or houses hiding it
        if(this.children.list.some(o=>o.type==='Image'&&o.displayWidth>=70&&o.displayWidth<700&&Math.abs(o.x-x)<220&&Math.abs(o.y-y)<260))return false;
        return !spots.some(s=>Math.hypot(s.x-x,s.y-y)<200)&&!this.wn.some(n=>Math.hypot(n.x-x,n.y-y)<(n.kind==='capital'?1500:600)||n.kind==='village'&&Math.abs(x-n.x)<1100*VILLAGE_SCALE&&y>n.y-1200*VILLAGE_SCALE&&y<n.y+500*VILLAGE_SCALE);};
      find:for(let r=0;r<2400;r+=96)for(let a=0;a<16;a++){const x=ax+Math.round(Math.cos(a*.3927)*r),y=ay+Math.round(Math.sin(a*.3927)*r);if(fits(x,y)){hiddenAt[hid]=[x,y];break find;}}}
    this.pois=spots.map((sp,i)=>{const o={id:'poi'+i,kind:'poi',x:sp.x,y:sp.y-30,title:LORE[i][0],text:LORE[i][1]};
      o.label=(found.has(o.id)?'Re-read: '+o.title:'Something glints…');
      const marker=this.add.graphics().setDepth(3);
      marker.fillStyle(0x2c2631,.3).fillEllipse(sp.x,sp.y+12,54,14);
      if([15,21,25,33].includes(i)){
        marker.fillStyle(0xb6a17b).fillRect(sp.x-38,sp.y-47,76,53);
        marker.fillStyle(0x65493b).fillTriangle(sp.x-49,sp.y-45,sp.x+49,sp.y-45,sp.x,sp.y-77);
        marker.fillStyle(0x453739).fillRect(sp.x-13,sp.y-27,26,34);
        this.walk.add(sp.x-38,sp.y-24,76,18);
      }else if(i===16||i===18){
        marker.fillStyle(0x9a948d).fillRect(sp.x-31,sp.y-78,62,75);
        marker.fillStyle(0x53526a).fillTriangle(sp.x-39,sp.y-74,sp.x+39,sp.y-74,sp.x,sp.y-119);
        marker.fillStyle(0x393342).fillRect(sp.x-7,sp.y-61,14,21);
        marker.fillStyle(0xefbb68).fillRect(sp.x-3,sp.y-57,6,11);
        this.walk.add(sp.x-31,sp.y-24,62,16);
      }else if(i%3===0)marker.fillStyle(0x8b8276).fillRoundedRect(sp.x-9,sp.y-31,18,42,4);
      else if(i%3===1)marker.fillStyle(0x87583b).fillRect(sp.x-19,sp.y-9,38,21);
      else marker.fillStyle(0x63565a).fillCircle(sp.x,sp.y+1,19).fillStyle(0xb36638).fillCircle(sp.x,sp.y-2,12);
      o.g=this.add.circle(sp.x,sp.y,18,0xffe08a,.35).setDepth(4);o.s=this.add.image(sp.x,sp.y,'atlas-secret').setScale(2).setDepth(5);
      o.tw=this.tweens.add({targets:[o.g,o.s],scale:{start:2,to:2.65},alpha:.6,yoyo:true,repeat:-1,duration:900+i*60});
      if(found.has(o.id))this.markFound(o);
      return o;});
    // where each marked place lies, for treasure maps (the Journal reads this)
    {const cap=this.wn.find(n=>n.id==='CAPITAL');window.wfPlaces={};this.pois.forEach(o=>{const dx=o.x-cap.x,dy=o.y-cap.y,far=Math.hypot(dx,dy)>2600?'far ':'';
      window.wfPlaces[o.id]=o.title+', '+far+(Math.abs(dy)>Math.abs(dx)*.5?(dy<0?'north':'south'):'')+(Math.abs(dx)>Math.abs(dy)*.5?(Math.abs(dy)>Math.abs(dx)*.5?'-':'')+(dx>0?'east':'west'):'')+' of Cindergard';});
      const mark=this.pois.find(o=>o.id===game.treasureMap);
      if(mark){mark.label='Dig here';this.digMark=this.add.graphics().setDepth(6).lineStyle(6,0xd8402c,1).lineBetween(mark.x-16,mark.y+16,mark.x+16,mark.y+46).lineBetween(mark.x+16,mark.y+16,mark.x-16,mark.y+46);}}
    this.__sites=sites;
    for(const site of sites){
      drawSurveySite(this,site);
      site.label=(found.has(site.id)?'Revisit: ':'Explore: ')+site.title;
      site.g=this.add.circle(site.x,site.y+4,17,0xffe08a,.32).setDepth(4);
      site.s=this.add.image(site.x,site.y+4,'atlas-secret').setScale(1.8).setDepth(5);
      if(found.has(site.id))this.markFound(site);
      this.pois.push(site);
    }
    // continent landmarks: borders, waystation, camps, shrines and the sights of each Nine Peaks region (painted art where it exists)
    const late=[]; // landmark pictures are far off: they load after the world is up, so entering the game is quicker
    for(const [lid,sketchCol,sketchRow,art,h,title,text] of landmarks()){
      const col0=mapCol(sketchCol),row0=mapRow(sketchRow);let col=col0,row=row0;
      if(this.walk.blocked(col*S,row*S)){ // a landmark on a blocked cell moves to the nearest open one instead of vanishing
        let hit=null;for(let r=1;r<=8&&!hit;r++)for(let dy=-r;dy<=r&&!hit;dy++)for(let dx=-r;dx<=r&&!hit;dx++)
          if(Math.max(Math.abs(dx),Math.abs(dy))===r&&!this.walk.blocked((col0+dx)*S,(row0+dy)*S)&&!inEstate(col0+dx,row0+dy))hit=[col0+dx,row0+dy];
        if(!hit)continue;[col,row]=hit;}
      const lx=col*S,ly=row*S,walkable=/^bridge-/.test(art||'');
      if(inEstate(col,row))continue;
      if(art&&artOk(art))late.push([art,()=>{const im=artStand(this,lx,ly+10,art,h);if(im){im.setDepth(3.2);this.add.ellipse(lx,ly+8,Math.min(120,im.displayWidth*.8),14,0x000000,.22).setDepth(3.1);}}]);
      if(art&&artOk(art)&&!walkable){const w=h*ART_FILES[art].w/ART_FILES[art].h;this.walk.add(lx-w*.3,ly-14,w*.6,22);} // solid from the start, picture or not
      const o={id:'east-'+lid,kind:'poi',x:lx,y:ly-30,title,text,label:found.has('east-'+lid)?'Re-read: '+title:'Look closer: '+title};
      o.g=this.add.circle(lx,ly+4,17,0xffe08a,.32).setDepth(4);o.s=this.add.image(lx,ly+4,'atlas-secret').setScale(1.8).setDepth(5);
      o.tw=this.tweens.add({targets:[o.g,o.s],scale:{start:1.8,to:2.4},alpha:.6,yoyo:true,repeat:-1,duration:1000});
      if(found.has(o.id))this.markFound(o);
      this.pois.push(o);
    }
    for(const c of this.camps)drawCamp(this,c,late);
    artLoad(this,late.map(l=>l[0]),()=>late.forEach(l=>l[1]()));
    for(const pl of game.places||[]){const spot=hiddenAt[pl.id];if(!spot)continue;
      const at={x:0,y:0,setPosition(x,y){this.x=x;this.y=y;return this;}};this.walk.place(at,spot[0],spot[1]);
      const o={id:'hid-'+pl.id,kind:'poi',place:pl.id,x:at.x,y:at.y-30,title:pl.name,text:pl.intro,label:found.has('hid-'+pl.id)?pl.name:'Something hidden…'};
      o.g=this.add.circle(at.x,at.y+4,20,0x9fd8ff,.34).setDepth(4);o.s=this.add.image(at.x,at.y+4,'atlas-secret').setScale(2).setDepth(5).setTint(0xbfe4ff);
      o.tw=this.tweens.add({targets:[o.g,o.s],scale:{start:2,to:2.7},alpha:.6,yoyo:true,repeat:-1,duration:1100});
      if(found.has(o.id))this.markFound(o);
      this.pois.push(o);}
    placeRacePosts(this,roads,S,(x,y)=>inEstate(x,y));
    placeWayside(this,roads,S,(x,y)=>inEstate(x,y)||inSite(x,y));
    // hidden caves: they only show once the route above them is cleared
    const CAVE_SPOTS=[[470,128],[600,138],[660,158],[722,92]];
    (game.caves||[]).forEach(cv=>{
      if(!cv.unlocked&&!cv.complete)return;
      const spot=CAVE_SPOTS[cv.id];if(!spot)return;let col=mapCol(spot[0]),row=mapRow(spot[1]);
      for(let r=0;r<12&&this.walk.blocked(col*S,row*S);r++){col+=(r%2?-1:1)*(1+(r>>1));row+=(r%3)-1;}
      const cx=col*S,cy=row*S;
      if(artReady(this,'bldg-cave-mouth')){const im=artStand(this,cx,cy+10,'bldg-cave-mouth',120);if(im){im.setDepth(3.2);this.walk.add(cx-im.displayWidth*.3,cy-14,im.displayWidth*.6,22);}}
      this.add.text(cx,cy-128,cv.name,{fontFamily:'Georgia',fontSize:'12px',color:'#ffe4a0',stroke:'#30232e',strokeThickness:4}).setOrigin(.5,1).setDepth(13);
      (this.doors||(this.doors=[])).push({id:'cave:'+cv.id,kind:'cave',cave:cv.id,x:cx,y:cy+22,label:(cv.complete?'Revisit: ':'Enter: ')+cv.name});
    });
    this.refreshVMarks();
    this.found=found;this.poiKey=key('poi');this.fogKey=key('fog-v4');
    this.counter=this.add.text(12,118,'',{fontFamily:'Georgia',fontSize:'16px',color:'#ffe08a',stroke:'#000',strokeThickness:4}).setScrollFactor(0).setDepth(60);
    // roaming monsters
    const KIND={WHISPERING_WOODS:'wolf',STONEFANG_CAVES:'spider',FORGOTTEN_RUINS:'skeleton',DRAGONS_SPIRE:'winged'};
    this.mobs=[];this.wn.filter(n=>n.kind==='region'&&n.open).forEach(n=>{for(let i=0;i<2;i++){const hx=n.x+rnd.between(-170,170),hy=n.y+rnd.between(60,170);
      const sp=enemyImg(this,hx,hy,KIND[n.id]||'rat',54).setDepth(8);this.walk.place(sp);this.mobs.push({sp,n,hx:sp.x,hy:sp.y,tx:sp.x,ty:sp.y,next:0});}});
    // The March is wild: bandits and wolves roam it, and fights there use the nearest open Cindergard region's encounters (real region content for the Nine Peaks side arrives later).
    {const fall=this.wn.find(n=>n.id==='WHISPERING_WOODS'&&n.open)||this.wn.find(n=>n.kind==='region'&&n.open);
      if(fall)[[385,150,'bandit'],[395,120,'wolf'],[410,150,'bandit'],[418,170,'wolf'],[400,100,'wolf'],[425,135,'bandit'],[392,185,'bandit'],[432,110,'wolf']].forEach(([c,r,k])=>{
        const hx=mapCol(c)*S+rnd.between(-60,60),hy=mapRow(r)*S+rnd.between(-40,40);if(this.walk.blocked(hx,hy))return;
        const sp=enemyImg(this,hx,hy,k,54).setDepth(8);this.walk.place(sp);this.mobs.push({sp,n:fall,hx:sp.x,hy:sp.y,tx:sp.x,ty:sp.y,next:0});});}
    this.lastEnc=0;this.puff=0;
    // minimap
    this.mm=this.add.graphics().setScrollFactor(0).setDepth(60);this.mmW=130;this.mmH=84;
    this.visited=new Set(ls('visited',['CAPITAL']));this.visited.add('CAPITAL');if(kd().village)this.visited.add('V_'+kd().village);this.visKey=key('visited');this.mapUI=null;
    this.mmZone=this.add.zone(CW-this.mmW-10,10,this.mmW,this.mmH).setOrigin(0).setScrollFactor(0).setDepth(61).setInteractive({useHandCursor:true});
    this.mmZone.on('pointerdown',()=>{FX.sfx('click');this.game.events.emit('uiMap');});
    this.mmNote=this.add.text(CW-this.mmW-10,14+this.mmH,'M · world map',{fontFamily:'Georgia',fontSize:'12px',color:'#f3e6d3',stroke:'#000',strokeThickness:3}).setScrollFactor(0).setDepth(60);
    this.evt=null;this.nextEvt=22000;this.tracker();
    this.wpG=this.add.graphics().setScrollFactor(0).setDepth(62);this.wpT=this.add.text(0,0,'',{fontFamily:'Georgia',fontSize:'14px',color:'#ffe08a',stroke:'#000',strokeThickness:4}).setScrollFactor(0).setDepth(62).setOrigin(.5);
    const evm=()=>{if(this.open||!this.scene.isActive())return;this.openWorldMap();},evc=()=>this.closeWorldMap();
    this.game.events.on('uiMap',evm);this.game.events.on('uiClose',evc);
    this.events.once('shutdown',()=>{this.saveExplore();this.game.events.off('uiMap',evm);this.game.events.off('uiClose',evc);});
    this.reveal(true);
  }
  tracker(){
    const quest=nextQuest();
    const txt=quest?.label||'The roads are open. Explore, hunt and uncover secrets.';
    const node=this.wn.concat(this.camps).find(n=>n.id===quest?.node);
    if(!window.wfRecap&&(game.player.level>1||game.kills>0)){window.wfRecap=true;if(game.festival?.on&&!game.festival.done)setTimeout(()=>flash(game.festival.name+' is on. Look under Menu, Pastimes.'),6500);setTimeout(()=>flash('Welcome back, '+game.player.name+' (Lv '+game.player.level+'). Next: '+txt),1800);}
    this.trackT=this.add.text(12,142,'◆ '+txt+'   ·   Click for Journal',{fontFamily:'Georgia',fontSize:'15px',color:'#ffd9a0',stroke:'#000',strokeThickness:4}).setScrollFactor(0).setDepth(60);
    this.trackT.setVisible(questsVisible);
    const toggle=visible=>this.trackT.setVisible(visible);
    this.game.events.on('questTracker',toggle);
    this.events.once('shutdown',()=>this.game.events.off('questTracker',toggle));
    if(node&&!this.waypoint&&Math.hypot(this.hero.x-node.x,this.hero.y-node.y)>260){
      this.waypoint={x:node.x,y:node.y+50,label:node.label,quest:true};
    }
  }
  firstRun(){
    const key='wf-start-guide-'+(game.player.name||'x');
    let seen=false;
    try{seen=!!localStorage.getItem(key);}catch(e){}
    if(seen||game.player.level>1||game.kills>0||game.story?.accepted){
      this.queueTips();
      return;
    }
    this.openNow();
    try{localStorage.setItem(key,'1');}catch(e){} // once shown it stays seen, also when it is just closed
    const home=kd();
    $('panel').innerHTML='<h2>Welcome to '+home.arrive+'</h2><p>Choose how you want to start. '+(TouchPad.supported()?'Tap your quest tracker for the Journal.':'Click your quest tracker for the Journal. Press J to hide or show it.')+'</p>'+
      BTN('start-story',home.welcome.label,{desc:home.welcome.desc})+
      BTN('start-join','Join your partner',{desc:'Enter the six-character code from your partner’s lobby.'})+
      BTN('start-host','Host a co-op dungeon',{desc:'Open the contract list. The Rootbound Gate is open to new heroes.'});
    $('start-join').onclick=()=>openCoopMenu(this,true);
    $('start-host').onclick=()=>openCoopMenu(this);
    $('start-story').onclick=()=>{
      if(home.welcome.go){flash(home.welcome.go);this.game.events.emit('uiClose');return;}
      this.registry.set('guideToCaptain',true);
      if(OPEN_CAPITAL){const keep=this.doors.find(d=>d.cap&&d.svc==='barracks');if(keep)this.waypoint={x:keep.x,y:keep.y+30,label:'The Ember Keep'};flash('Walk into the keep and speak to Captain Elin to begin.');}else this.enterCapital();
    };
  }
  queueTips(){
    this.time.delayedCall(1800,()=>tipOnce(this,'move',TouchPad.supported()?'Walk with the arrows. A talks to people and opens places.':'Walk with WASD or click the ground. Enter talks to people and opens places.',{x:CW/2,y:120,fixed:true}));
    this.time.delayedCall(50000,()=>tipOnce(this,'map','Press M for your world map, or Esc for the menu.',{x:CW/2,y:120,fixed:true}));
  }
  spawnEvent(time){
    const e=Phaser.Utils.Array.GetRandom(ROAD_EVENTS);
    for(let i=0;i<30;i++){
      const a=Math.random()*6.283,r=170+Math.random()*120,x=Phaser.Math.Clamp(this.hero.x+Math.cos(a)*r,100,this.WW-100),y=Phaser.Math.Clamp(this.hero.y+Math.sin(a)*r,100,this.WH-100);
      if(this.walk.blocked(x,y)||this.wn.some(n=>Math.hypot(n.x-x,n.y-y)<150))continue;
      const sp=this.add.image(x,y,'kd',e.npc).setDisplaySize(50,50).setDepth(9),glow=this.add.circle(x,y+12,34,0xffe08a,.28).setDepth(8),q=this.add.text(x,y-44,'?',{fontFamily:'Georgia',fontSize:'30px',fontStyle:'bold',color:'#ffe08a',stroke:'#000',strokeThickness:5}).setOrigin(.5).setDepth(9);
      this.tweens.add({targets:glow,scale:1.45,alpha:.08,yoyo:true,repeat:-1,duration:800});this.tweens.add({targets:q,y:q.y-8,yoyo:true,repeat:-1,duration:500});
      this.evt={id:'evt',kind:'event',x,y:y-30,def:e,label:'Talk: '+e.title,objs:[sp,glow,q]};
      if(!this.waypoint)this.waypoint={x,y:y+30,label:'Something on the road'};
      flash('Someone is on the road nearby…');FX.sfx('coin');return;
    }
    this.nextEvt=time+30000;
  }
  endEvent(){if(!this.evt)return;this.evt.objs.forEach(o=>o.destroy());this.evt=null;this.nextEvt=this.time.now+120000+Math.random()*120000;this.near=undefined;this.nearNode=null;this.refreshHint&&this.refreshHint();}
  /** The minimap is the country round the hero: the whole two-continent world squeezed into that box showed nothing. */
  drawMinimap(){
    const mw=this.mmW,mh=this.mmH,sc=mw/MINIMAP_SPAN,ox=CW-mw-10,g=this.mm,x0=this.hero.x-MINIMAP_SPAN/2,y0=this.hero.y-mh/sc/2;
    g.clear().fillStyle(0x10160f,.85).fillRect(ox,10,mw,mh);
    // the same reach the map's fog clears round each step, as squares so they can be trimmed to the box
    const reach=FOG_RADIUS*FOG_SCALE*.8;g.fillStyle(0x5d8a4e,1);this.seen.forEach(k=>{const [px,py]=this.seenAt(k),
      l=Math.max(0,(px-reach-x0)*sc),t=Math.max(0,(py-reach-y0)*sc),r=Math.min(mw,(px+reach-x0)*sc),d=Math.min(mh,(py+reach-y0)*sc);
      if(r>l&&d>t)g.fillRect(ox+l,10+t,r-l,d-t);});
    // towns and camps; the capital stays on the rim as a bearing home when it is off the edge
    this.wn.concat(this.camps).forEach(n=>{const cap=n.kind==='capital';if(!cap&&!this.hasSeen(n.x,n.y))return;
      const x=(n.x-x0)*sc,y=(n.y-y0)*sc;if(!cap&&(x<3||y<3||x>mw-3||y>mh-3))return;
      g.fillStyle(cap?0xffd24a:n.kind==='gather'?0x8fe0a0:0xe0705a,1).fillCircle(ox+Phaser.Math.Clamp(x,4,mw-4),10+Phaser.Math.Clamp(y,4,mh-4),3.5);});
    g.lineStyle(1,0,.8).fillStyle(0xffffff,1).fillCircle(ox+mw/2,10+mh/2,3).strokeCircle(ox+mw/2,10+mh/2,3);
    g.lineStyle(2,0xf3e6d3,.9).strokeRect(ox,10,mw,mh);
  }
  openWorldMap(){
    if(this.mapUI)return;this.openNow();FX.sfx('click');this.registry.set('hideHud',true);
    const hc=this.hero.x/48,north=this.hero.y/48<SPREAD.north,B=north?[0,WORLD_COLS,'The Wilds']:hc<WORLD_BASE_COLS?[0,WORLD_BASE_COLS,'Cindergard']:hc<mapCol(440)?[WORLD_BASE_COLS,mapCol(440),"Wayfarers' March"]:[mapCol(440),WORLD_COLS,'The Nine Peaks'],bx0=B[0]*48,bx1=B[1]*48,bw=bx1-bx0,
      by0=north?0:SPREAD.north*48,by1=north?(SPREAD.north+8)*48:this.WH,bh=by1-by0; // the Wilds lies above the old northern edge and has a map of its own
    const sc=Math.min((CW-80)/bw,(H-110)/bh),mw=bw*sc,mh=bh*sc,ox=(CW-mw)/2,oy=70,mxp=wx=>ox+(wx-bx0)*sc,myp=wy=>oy+(wy-by0)*sc,inB=(wx,wy)=>wx>=bx0-40&&wx<=bx1+40&&wy>=by0-40&&wy<=by1+40;
    const c=this.mapUI=this.add.container(0,0).setScrollFactor(0).setDepth(950);
    const backdrop=this.add.graphics(),g=this.add.graphics();
    backdrop.fillStyle(0x12101b,.96).fillRect(0,0,CW,H);
    backdrop.fillStyle(0x362738).fillRect(ox-7,oy-7,mw+14,mh+14);
    c.add(backdrop);
    {const gi=this.add.image(ox,oy,'world-ground').setOrigin(0).setScale(sc*48/WORLD_OVERVIEW_PIXELS).setAlpha(.76).setCrop(B[0]*WORLD_OVERVIEW_PIXELS,by0/48*WORLD_OVERVIEW_PIXELS,(B[1]-B[0])*WORLD_OVERVIEW_PIXELS,bh/48*WORLD_OVERVIEW_PIXELS);gi.setPosition(ox-B[0]*WORLD_OVERVIEW_PIXELS*gi.scaleX,oy-by0/48*WORLD_OVERVIEW_PIXELS*gi.scaleY);c.add(gi);}
    c.add(g);
    g.lineStyle(2,0xe6ba72,.95).strokeRect(ox-4,oy-4,mw+8,mh+8);
    const T=(x,y,s,o={})=>{const tx=this.add.text(x,y,s,{fontFamily:'Georgia',fontSize:'15px',color:'#f3e6d3',stroke:'#000',strokeThickness:4,...o}).setOrigin(.5);c.add(tx);return tx;};
    T(CW/2,30,'Area map · '+B[2],{fontSize:'26px',color:'#ffe08a',strokeThickness:6});
    T(CW/2,54,'Click a place to travel. Esc closes. The World map in Adventure tools shows every kingdom.',{fontSize:'14px',color:'#cdbfa3'});
    const shown=[];
    this.wn.concat(this.camps).forEach(n=>{
      const known=n.kind==='capital'||this.waypoint?.label===n.label||this.visited.has(n.id)||this.hasSeen(n.x,n.y);if(!known||!inB(n.x,n.y))return;
      shown.push(n);const vis=this.visited.has(n.id),x=mxp(n.x),y=myp(n.y);
      const icon=n.kind==='capital'?'castle':n.kind==='village'||n.kind==='camp'?'village':n.kind==='gather'?'gather':n.art==='caves'?'cave':n.art;
      g.fillStyle(0x2c2030,.94).fillCircle(x,y,14);
      g.lineStyle(1,vis?0xe9c477:0x807581,1).strokeCircle(x,y,14);
      c.add(this.add.image(x,y,'atlas-'+icon).setScale(2.35).setAlpha(vis?1:.72));
      T(x,y+22,n.label+(vis?'':' (not visited)'),{fontSize:'13px'});
      const z=this.add.circle(x,y,16,0xffffff,.001).setInteractive({useHandCursor:true});c.add(z);z.on('pointerdown',()=>this.mapPick(n));
    });
    this.pois.forEach(o=>{
      if(!this.found.has(o.id)||!inB(o.x,o.y))return;
      const x=mxp(o.x),y=myp(o.y+30);
      g.fillStyle(0xffe08a,1).fillCircle(x,y,o.style?6:3);
      if(!o.style)return;
      const pin=this.add.circle(x,y,9,0xffffff,.001).setInteractive({useHandCursor:true});
      c.add(pin);
      pin.on('pointerdown',()=>{
        $('panel').innerHTML=`<h2>${esc(o.title)}</h2><p>${esc(o.text)}</p><button id="survey-walk">Walk there</button>`;
        $('survey-walk').onclick=()=>{
          this.target={x:o.x,y:o.y+30};
          this.waypoint={...this.target,label:o.title};
          this.closeWorldMap(true);
        };
      });
    });
    if(this.ghosts)for(const gh of this.ghosts.values()){g.fillStyle(gh.friend?0xffe08a:0x7fd8ff,1).fillCircle(mxp(gh.sp.x),myp(gh.sp.y),5);g.lineStyle(1,0x000000,1).strokeCircle(mxp(gh.sp.x),myp(gh.sp.y),5);}
    if(this.waypoint){g.lineStyle(2,0xffe08a,.9).strokeCircle(mxp(this.waypoint.x),myp(this.waypoint.y),8);}
    const hx=mxp(this.hero.x),hy=myp(this.hero.y),ring=this.add.circle(hx,hy,7,0xffffff,0).setStrokeStyle(2,0xffffff);c.add(ring);this.tweens.add({targets:ring,scale:2.2,alpha:0,duration:1100,repeat:-1});
    g.fillStyle(0xffffff,1).fillCircle(hx,hy,5);g.lineStyle(2,0x000000,1).strokeCircle(hx,hy,5);T(hx,hy-16,'You',{fontSize:'13px',color:'#ffffff'});
    // on a phone the buttons cover the map and its pins are too small to tap: the places are listed instead, nearest first
    const far=n=>Math.hypot(this.hero.x-n.x,this.hero.y-n.y),list=onPhone()?shown.sort((p,q)=>far(p)-far(q)):[];
    $('panel').innerHTML='<h2>Area map · '+B[2]+'</h2><p>'+(list.length?'Choose a place, nearest first. ✓ marks where you can travel at once.':'Click a place on the map to walk or travel there.\n\nYou can fast travel only to places you have already walked to.')+'</p>'+
      list.map((n,i)=>'<button id="m-to'+i+'">'+(this.visited.has(n.id)?'✓ ':'')+esc(n.label)+'</button>').join('')+'<button id="m-world">World map</button>';
    list.forEach((n,i)=>{$('m-to'+i).onclick=()=>this.mapPick(n);});
    $('m-world').onclick=()=>{const ui=this.scene.get('ui');this.closeWorldMap(true);ui&&openAtlas(ui);};
  }
  closeWorldMap(full){
    if(!this.mapUI)return;this.mapUI.destroy(true);this.mapUI=null;this.registry.set('hideHud',false);
    if(full){this.open=false;this.registry.set('closable',false);$('panel').innerHTML='';this.refreshHint&&this.refreshHint();}
  }
  mapPick(n){
    const vis=this.visited.has(n.id),d=Math.round(Math.hypot(this.hero.x-n.x,this.hero.y-n.y)/10);
    $('panel').innerHTML=`<h2>${esc(n.label)}</h2><p>${d} paces away. ${vis?'You have been here before.':'You have not been here yet. Walk there first to unlock fast travel.'}</p>`+
      '<button id="m-walk" data-desc="Marks it on your compass and walks you there. Press any move key to take over.">Walk there</button>'+
      `<button id="m-fast" ${vis?'':'disabled'} data-desc="${vis?'Instantly appear at this place.':'Locked until you have walked there once.'}">Fast travel${vis?'':' (locked)'}</button>`+
      '<button id="m-back">Back to map</button>';
    $('m-walk').onclick=()=>{this.waypoint={x:n.x,y:n.y+50,label:n.label};this.target={x:n.x,y:n.y+50};this.closeWorldMap(true);flash('Waypoint set: '+n.label+'. Move keys take over.');};
    $('m-fast').onclick=()=>{if(!vis)return;if(this.race)raceStop(this,'You left the race.');this.walk.place(this.hero,n.x,n.y+50);this.target=null;this.waypoint=null;this.closeWorldMap(true);this.cameras.main.flash(300,255,255,255);FX.sfx('level');this.reveal(true);flash('You arrive at '+n.label+'.');};
    $('m-back').onclick=()=>{this.closeWorldMap();this.openWorldMap();};
  }
  drawWaypoint(time){
    const g=this.wpG;g.clear();if(!this.waypoint||(this.waypoint.quest&&!questsVisible)){this.wpT.setText('');return;}
    const w=this.waypoint,cam=this.cameras.main,d=Math.hypot(this.hero.x-w.x,this.hero.y-w.y);
    if(d<70){this.waypoint=null;this.wpT.setText('');flash('You arrived at '+w.label+'.');FX.sfx('coin');return;}
    const sx=w.x-cam.scrollX,sy=w.y-cam.scrollY,inside=sx>30&&sx<CW-30&&sy>60&&sy<H-30,bob=Math.sin(time/220)*5;
    g.fillStyle(0xffe08a,1).lineStyle(2,0x000000,1);
    if(inside){g.fillTriangle(sx-10,sy-40+bob,sx+10,sy-40+bob,sx,sy-24+bob);this.wpT.setPosition(sx,sy-54+bob).setText(w.label+' · '+Math.round(d/10)+' paces');}
    else{const cx=CW/2,cy=H/2,a=Math.atan2(sy-cy,sx-cx),ex=Phaser.Math.Clamp(cx+Math.cos(a)*2000,50,CW-50),ey=Phaser.Math.Clamp(cy+Math.sin(a)*2000,80,H-60),ca=Math.cos(a),sa=Math.sin(a);
      g.fillTriangle(ex+ca*18,ey+sa*18,ex-ca*8-sa*11,ey-sa*8+ca*11,ex-ca*8+sa*11,ey-sa*8-ca*11);this.wpT.setPosition(ex-ca*10,ey-sa*10+(sa>0?-26:26)).setText(w.label+' · '+Math.round(d/10)+' paces');}
  }
  /** Explored cells are 64 px squares, counted from the sketch's top edge. */
  seenKey(x,y){return Math.floor(x/64)+','+Math.floor((y-SPREAD.north*48)/64);}
  seenAt(k){const [a,b]=k.split(',').map(Number);return [a*64+32,b*64+32+SPREAD.north*48];}
  hasSeen(x,y){return this.seen.has(this.seenKey(x,y));}
  markFound(o){o.tw&&o.tw.stop();o.g.setVisible(false);o.s.setScale(1.3).setAlpha(.65).setTint(0xb0b5c6);}
  saveExplore(){try{localStorage.setItem(this.fogKey,JSON.stringify([...this.seen]));localStorage.setItem(this.poiKey,JSON.stringify([...this.found]));localStorage.setItem(this.visKey,JSON.stringify([...this.visited]));}catch(e){}}
  reveal(force){
    const k=this.seenKey(this.hero.x,this.hero.y);
    if(!force&&k===this.cell)return;this.cell=k;
    if(!this.seen.has(k)){this.seen.add(k);if(this.seen.size%12===0)this.saveExplore();}
    this.eraseFog(...this.seenAt(k));
    this.drawMinimap();
    const total=Math.ceil(this.WW/64)*Math.ceil(this.WH/64);
    const biome=kingdomBiome(this.hero.x/48,this.hero.y/48,WORLD_COLS,WORLD_ROWS);
    if(this.lastBiome&&this.lastBiome!==biome.name){flash(EAST_BIOME_NOTE[biome.name]||('Entering '+biome.name));}
    this.lastBiome=biome.name;
    this.counter.setText(biome.name+'   ·   ✦ Discoveries '+this.found.size+'/'+this.pois.length+'   ·   Explored '+Math.min(100,Math.round(this.seen.size/total*100*1.8))+'%');
  }
  makeProp({px,py,biome,col,row}){
    const pp=sceneryProp(this,biome,col,row);
    return (pp?this.add.image(px,py,pp[0],pp[1]).setOrigin(.5,1).setScale(1.45):this.add.image(px,py,kingdomProp(this,biome,(col+row)%2)).setOrigin(.5,1).setScale(2.4)).setDepth(2);
  }
  /** Show only the backdrop props in grid cells around the camera; runs when the camera enters a new cell. */
  cullProps(){
    const cam=this.cameras.main,x0=Math.floor(cam.scrollX/PROP_CELL)-1,y0=Math.floor(cam.scrollY/PROP_CELL)-1,x1=Math.floor((cam.scrollX+cam.width/cam.zoom)/PROP_CELL)+1,y1=Math.floor((cam.scrollY+cam.height/cam.zoom)/PROP_CELL)+1,at=x0+','+y0+','+x1+','+y1;
    if(at===this.propAt)return;this.propAt=at;
    const want=new Set();for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)want.add(x+','+y);
    for(const k of this.propShown)if(!want.has(k)){const l=this.propCells.get(k);if(l)for(const im of l)im.setVisible?.(false);}
    for(const k of want)if(!this.propShown.has(k)){const l=this.propCells.get(k);if(l)for(let i=0;i<l.length;i++){if(!l[i].setVisible)l[i]=this.makeProp(l[i]);l[i].setVisible(true);}}
    this.propShown=want;
  }
  update(time,dt){
    if(this.paintedGround){this.ground.update();this.paintedGround.update();}
    if(this.propCells)this.cullProps();
    updateTownLife(this,time,dt);
    if(this.dusk&&time>(this.duskT||0)){this.duskT=time+1500;const ph=((Date.now()/1000)%480)/480,s=Math.sin(ph*6.2832-1.2),k=Phaser.Math.Clamp((.45-s)/1.1,0,1),warm=Phaser.Math.Clamp(1-Math.abs(s-.1)*4,0,1);const c=Phaser.Display.Color.Interpolate.ColorWithColor(new Phaser.Display.Color(20,24,90),new Phaser.Display.Color(200,90,40),100,Math.round(warm*100));this.dusk.setFillStyle(Phaser.Display.Color.GetColor(c.r,c.g,c.b),Math.max(0,k*.17-.03+(warm*.05)));this.todName=k>.7?'Night':warm>.5?(s>0?'Evening':'Dawn'):'Day';}

    if(this.open)return;
    const k=this.keys,mounted=k.ride.isDown && game.claimed?.includes('mount:horse');
    const sp=(mounted?690:k.ride.isDown?410:275)*dt/1000;let dx=(k.right.isDown||k.d.isDown)-(k.left.isDown||k.a.isDown),dy=(k.down.isDown||k.s.isDown)-(k.up.isDown||k.w.isDown);
    if(dx || dy || this.target){
      this.walk.advance(this, dx, dy, sp, !k.ride.isDown);
      this.puff+=dt;if(this.puff>170){this.puff=0;const d=this.add.circle(this.hero.x,this.hero.y+22,4,0xd9c79a,.6).setDepth(9);this.tweens.add({targets:d,scale:2.6,alpha:0,duration:480,onComplete:()=>d.destroy()});}
      this.reveal();}
    const gate=this.capitalGate;
    if(game.mode==='TOWN' && Math.abs(this.hero.x-gate.x)<gate.halfWidth &&
        this.hero.y+24<=gate.y+6 && this.hero.y+24>=gate.y-48 && !OPEN_CAPITAL){
      this.enterCapital();
      return;
    }
    // Villages: walk onto one to go in. A village only "arms" once you have been away from it, so arriving back on the map never bounces you inside.
    for(const n of this.wn){if(n.kind!=='village'||OPEN_VILLAGES)continue;const d=Math.hypot(this.hero.x-n.x,this.hero.y-(n.y+30));
      if(d>80){this.armed.add(n.id);continue;}
      const clicked=this.clickVillage===n.id; // a click on the village walks as close as the path allows
      if((d<34||clicked&&(d<60||!this.target&&d<100))&&this.armed.has(n.id)){this.clickVillage=null;this.armed.delete(n.id);
        if(!n.open){flash(n.label+': reach this region first.');continue;}
        if(game.mode!=='TOWN'){flash('Finish your expedition first.');continue;}
        this.enterVillage(n);return;}}
    {// mount badge: a small painted tag while riding
      if(!this.mountBadge&&artReady(this,'ui-mount-badge')){this.mountBadge=artFit(this.add.image(86,this.scale.height-120,artKey('ui-mount-badge')),'ui-mount-badge',110).setScrollFactor(0).setDepth(60).setVisible(false);this.mountBadge.setCrop(0,0,this.mountBadge.width/2,this.mountBadge.height);} // the picture holds two badges: riding, and at rest
      if(this.mountBadge)this.mountBadge.setVisible(!!mounted&&!this.open);
    }
    {// a painted gallop: rider and horse drawn as one figure (falls back to the old horse shape without the art)
      const b=heroArtName(null,false).slice(5),G='hero-'+b+'-ride-gallop4',I='hero-'+b+'-ride-idle4',ok=!!mounted&&ART_FILES[G]&&artReady(this,G)&&artReady(this,I);
      if(!this.rideImg){this.rideImg=this.add.image(0,0,'__DEFAULT').setVisible(false).setDepth(10.2);}
      if(ok){
        const moving=dx||dy||this.target,n=moving?G:I,fr=Math.floor(time/(moving?85:230))%4;
        this.rideImg.setFlipX(!!this.hero.flipX);artPose(this.rideImg,n,fr,112,26);
        this.rideImg.setPosition(this.hero.x,this.hero.y+26).setVisible(true);
      }else this.rideImg.setVisible(false);
      this.hero.setAlpha(ok?0:1);
      this.horse.setVisible(!!mounted&&!ok).setPosition(this.hero.x,this.hero.y+12).setScale(this.hero.flipX?-1:1,1);
    }
    this.hshadow.setPosition(this.hero.x,this.hero.y+24);
    {// natal weapon: bonded blades float beside the hero while it is equipped; one more at each second realm or rank
      const nat=(game.inventory||[]).some(r=>r.equipped&&r.item.id==='natal'),A0=game.ascension,R0=game.ranks,tier=A0&&A0.tierIndex!=null?A0.tierIndex:R0&&R0.index!=null?R0.index:0,n=nat?Math.min(4,1+Math.floor(tier/2)):0;
      const nn={WARRIOR:'natal-blade',MAGE:'natal-staff',CLERIC:'natal-mace',ROGUE:'natal-daggers'}[game.player.type],painted=nn&&artReady(this,nn);
      if(painted){ // Part 10: one companion weapon that grows more elaborate with each second realm or rank (4 stages)
        if(!this.natalArt)this.natalArt=this.add.image(0,0,artKey(nn),0).setDepth(10.3).setOrigin(.5);
        const f=ART_FILES[nn],stage=Math.min(3,Math.floor(tier/2)),a=time/600;
        this.natalArt.setVisible(!!nat).setFrame(stage).setDisplaySize(f.fw*38/f.fh,38).setPosition(this.hero.x+(this.hero.flipX?26:-26),this.hero.y-18+Math.sin(a)*5).setAlpha(.95);
        if(this.natalBl)this.natalBl.forEach(im=>im.setVisible(false));
      }else{
      this.natalBl=this.natalBl||[];
      while(this.natalBl.length<n&&this.textures.exists('kd'))this.natalBl.push(this.add.image(0,0,'kd',104).setDisplaySize(22,22).setDepth(10.3).setAlpha(.9));
      this.natalBl.forEach((im,i)=>{im.setVisible(i<n);if(i<n){const a=time/500+i*(6.283/Math.max(1,n)),side=n===1?(this.hero.flipX?18:-18):Math.cos(a)*30;im.setPosition(this.hero.x+side,this.hero.y-8+(n===1?Math.sin(a)*4:Math.sin(a)*14)).setAngle(Math.sin(a)*12+45);}});
      }
    }
    {// visible power: a soft aura under the hero that grows and warms with realm (Nine Peaks) or rank (Cindergard)
      const A=game.ascension,R=game.ranks,lv=A&&A.tierIndex!=null?A.tierIndex+(A.stage>=10?.5:0):R&&R.index!=null?R.index:0;
      if(this.aura)this.aura.setVisible(!this.auraOff&&lv>0);
      if(lv>0&&!this.auraOff){
        if(!this.aura){this.aura=this.add.ellipse(0,0,60,22,0xffd98a,.18).setDepth(8.9).setBlendMode('ADD');}
        const col=AURA_COLOURS[Math.min(5,Math.floor(lv))];
        this.aura.setFillStyle(col,.16+.04*Math.sin(time/400)).setSize(50+lv*14,18+lv*5).setPosition(this.hero.x,this.hero.y+25);
      }
    }
    let best=null,bd=80;for(const n of this.wn){const dist=Math.hypot(this.hero.x-n.x,this.hero.y-(n.y+30));if(dist<bd){bd=dist;best=n;}}
    for(const o of this.pois){const dist=Math.hypot(this.hero.x-o.x,this.hero.y-o.y-30);if(dist<70&&dist<bd){bd=dist;best=o;}}
    for(const o of (this.racePosts||[])){const dist=Math.hypot(this.hero.x-o.x,this.hero.y-o.y-30);if(dist<74&&dist<bd){bd=dist;best=o;}}
    if(this.race){if(best&&/^(capital|village)$/.test(best.kind)&&!this.visited.has(best.id)){this.visited.add(best.id);this.saveExplore();}best=null;raceTick(this);}
    for(const o of (this.race?[]:this.wayside||[])){const dist=Math.hypot(this.hero.x-o.x,this.hero.y-o.y-30);if(dist<62&&dist<bd){bd=dist;best=o;}}
    for(const o of (this.race?[]:this.doors||[])){const dist=Math.hypot(this.hero.x-o.x,this.hero.y-(o.y+30));if(dist<58&&dist<bd){bd=dist;best=o;}}
    if(this.evt){const d=Math.hypot(this.hero.x-this.evt.x,this.hero.y-this.evt.y-30);if(d<85&&d<bd){bd=d;best=this.evt;}}
    if(this.nearGhost&&game.mode==='TOWN'&&this.nearGhost.d<bd){const g=this.nearGhost;bd=g.d;best={id:'pl'+g.id,kind:'player',x:g.x,y:g.y,gid:g.id,gname:g.name,label:'Meet '+g.name};}
    if(!this.race&&!this.evt&&!this.open&&time>this.nextEvt)this.spawnEvent(time);
    if(best&&best.kind!=='poi'&&best.kind!=='event'&&best.kind!=='wayside'&&best.kind!=='racepost'&&best.kind!=='player'&&!NO_FAST_TRAVEL.has(best.kind)&&!this.visited.has(best.id)){this.visited.add(best.id);this.saveExplore();flash('Fast travel unlocked: '+best.label);FX.sfx('level');}
    for(const c of this.camps)if(!this.visited.has(c.id)&&Math.hypot(this.hero.x-c.x,this.hero.y-c.y)<220){this.visited.add(c.id);this.saveExplore();flash('Fast travel unlocked: '+c.label);FX.sfx('level');}
    this.drawWaypoint(time);
    // Sticky target: keep what the player is already looking at while it is still near (wider leave distance), so prompts never flicker or swap just before Enter.
    {const cur=this.nearNode;if(cur&&(!best||cur.id!==best.id)){
      let d=1e9,lim=100;
      if(cur.kind==='player'){const g=this.ghosts&&this.ghosts.get(cur.gid);if(g&&game.mode==='TOWN'){d=Math.hypot(this.hero.x-g.sp.x,this.hero.y-g.sp.y);lim=150;}}
      else if(cur.kind==='poi'||cur.kind==='event'){d=Math.hypot(this.hero.x-cur.x,this.hero.y-cur.y-30);lim=105;}
      else if(this.wn.includes(cur)){d=Math.hypot(this.hero.x-cur.x,this.hero.y-(cur.y+30));lim=112;}
      if(d<lim&&(cur.kind!=='player'||this.ghosts.get(cur.gid)))best=cur.kind==='player'?{...cur,x:this.ghosts.get(cur.gid).sp.x,y:this.ghosts.get(cur.gid).sp.y}:cur;}}
    const id=best?best.id:null;if(id!==this.near){this.near=id;this.nearNode=best;this.refreshHint();}
    for(const m of this.mobs){
      const dh=Math.hypot(this.hero.x-m.sp.x,this.hero.y-m.sp.y);
      if(dh<210&&!this.race&&time>this.lastEnc+9000){const scale=Math.min(1,70*dt/1000/Math.max(1,dh));this.walk.move(m.sp,(this.hero.x-m.sp.x)*scale,(this.hero.y-m.sp.y)*scale);m.sp.setFlipX(this.hero.x<m.sp.x);m.sp.setTint(0xffb0b0);}
      else{m.sp.clearTint();if(time>m.next){m.next=time+2500+Math.random()*2500;m.tx=m.hx+Phaser.Math.Between(-120,120);m.ty=m.hy+Phaser.Math.Between(-90,90);}
        const vx=m.tx-m.sp.x,vy=m.ty-m.sp.y,d=Math.hypot(vx,vy);if(d>3){const scale=Math.min(1,30*dt/1000/d);this.walk.move(m.sp,vx*scale,vy*scale);m.sp.setFlipX(vx<0);}}
      if(dh<50&&!this.race&&this.walk.clear(m.sp,this.hero)&&time>this.lastEnc+9000){this.lastEnc=time;this.cameras.main.shake(220,.008);FX.sfx('hurt');this.nearNode=m.n;this.openNow();flash('A creature blocks your path!');this.showPanel(m.n);return;}
    }
  }
  enterCapital(){
    this.registry.set('enterKingsGate',true);
    this.fadeTo('town');
  }
  enterVillage(n){
    this.game.registry.set('village',n.vid);this.registry.set('enterVillageGate',true);
    this.fadeTo('village');
  }
  fadeTo(key){
    if(this.leaving)return;this.leaving=true;this.open=true;
    this.cameras.main.fadeOut(220,0,0,0);this.cameras.main.once('camerafadeoutcomplete',()=>this.scene.start(key));
  }
  // The Nine Peaks expeditions start from the gate of Cloud Gate (same routes the old village gate offered).
  async peaksRoadsAct(action,value,msg){
    const pan=$('panel');pan.querySelectorAll('button').forEach(b=>b.disabled=true);
    try{game=await api('/api/command',{version:game.version,action,value:value??''});flash(msg);FX.sfx('level');}
    catch(e){flash(e.message);FX.sfx('deny');if(e.status===409)game=await api('/api/game');}
    if(game.mode!=='TOWN'){go(this);return;}
    this.peaksRoads(this.roadGate);
  }
  peaksRoads(gate){
    gate=this.roadGate=gate||this.roadGate||{area:'CLOUDFOOT_VALLEY',title:'Cloudfoot Valley'};
    const p=$('panel'),town=game.mode==='TOWN';this.registry.set('closable',true);
    const routes=(game.routes||[]).filter(r=>gate.area?r.area===gate.area:r.kingdom==='wilds');
    let html=`<h2>The roads <small style="font-weight:normal;opacity:.7">· ${esc(gate.title)}</small></h2><p>${esc(gate.blurb||'Choose a road.')}</p>`;
    if(!routes.length)html+='<p><small>The roads from here open to heroes born to them.</small></p>';
    routes.forEach(r=>{html+=`<button id="mr${r.index}" ${!r.unlocked||!town?'disabled':''} ${r.complete?'style="background:#2c3d31"':''}>${r.complete?'Patrol: ':''}${esc(r.name)} · Lv ${r.minLevel}–${r.maxLevel}</button> `;});
    p.innerHTML=html;
    routes.forEach(r=>{const el=$('mr'+r.index);if(el&&r.unlocked)el.onclick=()=>this.peaksRoadsAct('adventure',r.area+':'+r.index,'You set out for '+r.name+'.');});
  }
  ferryMenu(n){
    const p=$('panel'),town=game.mode==='TOWN',FEE=30,name=n.to==='gullharbour'?'Gull Harbour':'Saltreach',coins=game.player.coins;
    this.registry.set('closable',true);
    p.innerHTML='<h2>The ferry</h2><p>A broad flat-bottomed boat, two oars and a patient ferryman. The crossing takes a morning and the gulls follow all the way.</p><p><small>To '+name+' · '+FEE+' coins · you have '+coins+'.</small></p><button id="fy-go" '+(town&&coins>=FEE?'':'disabled')+'>Cross to '+name+'</button>'+(coins<FEE?' <small>Not enough coins.</small>':'');
    const b=$('fy-go');
    if(b)b.onclick=async()=>{b.disabled=true;
      try{game=await api('/api/command',{version:game.version,action:'ferry',value:n.to});FX.sfx('coin');}
      catch(e){flash(e.message);FX.sfx('deny');if(e.status===409)game=await api('/api/game');return;}
      const dest=(typeof VILLAGE_NODES!=='undefined'?VILLAGE_NODES:[]).find(v=>v.vid===n.to);
      if(dest){this.cameras.main.fadeOut(350,10,20,30);this.time.delayedCall(380,()=>{this.hero.setPosition(dest.x,dest.y+170);this.cameras.main.fadeIn(450,10,20,30);flash('You step off the ferry at '+name+'.');});}
      p.innerHTML='';
      if(this.refreshHud)this.refreshHud();};
  }
  caveMenu(id){
    const cv=(game.caves||[]).find(c=>c.id===id);if(!cv)return;
    const p=$('panel'),town=game.mode==='TOWN';this.registry.set('closable',true);
    let html='<h2>'+esc(cv.name)+'</h2><p>'+esc(cv.opening)+'</p>';
    if(cv.complete)html+='<p><small>You have already taken its prize.</small></p>';
    else html+='<p><small>Guardian: '+esc(cv.guardian)+' · Lv '+cv.level+'. Prize: '+esc(cv.prize)+'. Health, resource and potions are restored after the fight; nothing is lost.</small></p><button id="cv-go" '+(town?'':'disabled')+'>Go in</button> ';
    p.innerHTML=html;const go1=$('cv-go');
    if(go1)go1.onclick=async()=>{go1.disabled=true;
      try{game=await api('/api/command',{version:game.version,action:'cave',value:String(id)});flash('You step into the dark.');FX.sfx('level');}
      catch(e){flash(e.message);FX.sfx('deny');if(e.status===409)game=await api('/api/game');go1.disabled=false;return;}
      go(this);};
  }
  // Named villagers give side stories (the same requests the old village screen offered).
  sideOf(f){return (game.sideStories||[]).find(q=>q.giver===f.nm&&q.village===f.vname);}
  refreshVMarks(){
    (this.vfolk||[]).forEach(f=>{const q=this.sideOf(f);f.mark&&f.mark.destroy();f.mark=null;if(!q||q.complete)return;
      const ready=q.accepted&&q.progress>=q.amount;if(q.accepted&&!ready)return;
      f.mark=this.add.text(f.sp.x,f.sp.y-f.sp.displayHeight-18,ready?'?':'!',{fontFamily:'Georgia',fontSize:'26px',fontStyle:'bold',color:ready?'#7bff9a':'#ffd24a',stroke:'#000',strokeThickness:6}).setOrigin(.5).setDepth(14);
      this.tweens.add({targets:f.mark,scale:1.15,yoyo:true,repeat:-1,duration:500});});
  }
  vfolkTalk(f){
    const q=this.sideOf(f),p=$('panel'),town=game.mode==='TOWN';this.registry.set('closable',true);
    if(q&&!(q.complete&&f.talk%2)){
      if(q.complete)f.talk++;
      const ready=q.accepted&&!q.complete&&q.progress>=q.amount;
      let html='<h2>'+esc(f.nm)+' <small style="font-weight:normal;opacity:.7">· '+esc(q.title)+'</small></h2><p>'+esc(q.complete?q.text:q.accepted&&!ready?q.text+'\n\nProgress: '+q.progress+'/'+q.amount+' · '+q.where+'.':q.text)+'</p>';
      if(!q.complete){if(!q.accepted)html+='<p><small>Reward: '+esc(q.reward)+'</small></p><button id="sq-ok" '+(town?'':'disabled')+'>I will help</button> ';else if(ready)html+='<button id="sq-ok" '+(town?'':'disabled')+'>Hand over</button> ';}
      p.innerHTML=html;const ok=$('sq-ok');
      if(ok)ok.onclick=async()=>{p.querySelectorAll('button').forEach(b=>b.disabled=true);
        try{game=await api('/api/command',{version:game.version,action:q.accepted?'side_turnin':'side_accept',value:q.id});flash(q.accepted?q.title+' complete!':'Request accepted: '+q.title);FX.sfx(q.accepted?'level':'coin');}
        catch(e){flash(e.message);FX.sfx('deny');if(e.status===409)game=await api('/api/game');}
        this.refreshVMarks();this.vfolkTalk(f);};
      return;}
    const all=[...respectLines(),...(typeof echoLines==='function'?echoLines(f.vid,f.nm):[]),...f.lines],line=all[f.talk++%all.length];FX.sfx('coin');
    p.innerHTML='<h2>'+esc(f.nm)+'</h2><p>“'+esc(line)+'”</p>';
  }
  // waystone on the open map: attune here, then travel free between attuned towns
  mapStone(n){
    const key='wf-waystones-'+game.player.name,id=n.sid;let un=new Set();
    try{un=new Set(JSON.parse(localStorage.getItem(key)||'[]'));}catch(e){}
    const p=$('panel'),scene=this;this.registry.set('closable',true);
    const dest=this.wn.concat(this.camps).filter(w=>(w.kind==='capital'||w.kind==='village'||w.kind==='camp')&&w.open&&(w.vid||'capital')!==id&&un.has(w.vid||'capital'));
    const linked=un.has(id);
    p.innerHTML='<h2>Waystone</h2><p>'+(linked?(dest.length?'Choose a town. Travel is free.':'Visit another town and attune its waystone to travel there.'):'Attune here to unlock free travel between linked towns.')+'</p>'+
      (linked?dest.map((w,i)=>`<button id="ws${i}">${esc(w.label)}</button>`).join(''):'<button id="ws-link">Attune waystone</button>');
    if(!linked){$('ws-link').onclick=()=>{un.add(id);try{localStorage.setItem(key,JSON.stringify([...un]));}catch(e){flash('Could not save the waystone.');return;}this.mapStone(n);};return;}
    dest.forEach((w,i)=>{$('ws'+i).onclick=()=>{this.game.events.emit('uiClose');this.cameras.main.flash(260,190,230,255);this.walk.place(this.hero,w.x,w.y+110);this.cameras.main.centerOn(this.hero.x,this.hero.y);};});
  }
  enterDoor(n){
    if(game.mode!=='TOWN'){flash('Finish your expedition first.');return;}
    FX.sfx('click');this.registry.set('door',{id:n.id,int:n.int,name:n.name.replace(/^the /,'').replace(/^./,c=>c.toUpperCase()),town:n.town,vid:n.vid,svc:n.svc,cap:n.cap,from:{k:'map',x:this.hero.x,y:this.hero.y}});
    this.cameras.main.fadeOut(180,0,0,0);this.time.delayedCall(190,()=>this.scene.start('interior'));
  }
  showPanel(n){
    const scene=this,p=$('panel');
    if(n.kind==='poi'&&n.id===game.treasureMap){api('/api/command',{version:game.version,action:'dig',value:n.id}).then(g=>{game=g;flash((game.log||[]).slice(-1)[0]||'You dig.');FX.sfx('level');this.digMark?.destroy();n.label=this.found.has(n.id)?'Re-read: '+n.title:'Something glints…';this.refreshHud&&this.refreshHud();}).catch(e=>{flash(e.message);FX.sfx('deny');});this.open=false;return;}
    if(n.place){if(!this.found.has(n.id)){this.found.add(n.id);this.markFound(n);n.label=n.title;FX.burst(this,n.x,n.y+30,0x9fd8ff,26,240);this.reveal(true);this.saveExplore();}this.open=false;openPlace(n.place);return;}
    if(n.kind==='poi'){const first=!this.found.has(n.id);if(first){this.found.add(n.id);this.markFound(n);n.label='Re-read: '+n.title;FX.sfx('level');FX.burst(this,n.x,n.y+30,0xffe08a,26,240);this.reveal(true);this.saveExplore();}p.innerHTML=`<h2>${esc(n.title)}</h2><p>${esc(n.text)}${first?'\n\n✦ New discovery ('+this.found.size+'/'+this.pois.length+')':''}</p>`;this.registry.set('closable',true);return;}    if(n.kind==='player'){
      this.registry.set('closable',true);const cs=(game.dungeonContracts||[]);
      p.innerHTML=`<h2>${esc(n.gname)}</h2><p>Choose a two-player dungeon. They will get an invitation and join your party when they accept.</p>`+cs.map((c,i)=>`<button id="iv${i}" ${c.unlocked?'':'disabled'}>${esc(c.name)} (Lv ${c.minLevel}–${c.maxLevel})${c.unlocked?'':' · locked'}</button>`).join('')+'<button id="iv-home">Look in at their home</button>';
      $('iv-home').onclick=()=>visitHome(scene,n.gid,n.gname);
      cs.forEach((c,i)=>{const el=$('iv'+i);if(el&&c.unlocked)el.onclick=async()=>{
        p.querySelectorAll('button').forEach(x=>x.disabled=true);
        try{party=await api('/api/coop/create',{dungeon:c.id});await api('/api/presence/invite',{to:n.gid,code:party.id,label:c.name});game=await api('/api/game');flash('Invitation sent to '+n.gname+'.');scene.scene.start('dungeon');}
        catch(e){flash(e.message);scene.game.events.emit('uiClose');}};});
      return;
    }
    if(n.kind==='event'){
      const e=n.def;this.registry.set('closable',true);
      p.innerHTML=`<h2>${esc(e.title)}</h2><p>${esc(e.text)}</p>`+e.choices.map(([c,l])=>`<button id="ev-${c}">${esc(l)}</button>`).join('');
      e.choices.forEach(([c])=>{$('ev-'+c).onclick=async()=>{
        p.querySelectorAll('button').forEach(x=>x.disabled=true);
        try{game=await api('/api/command',{version:game.version,action:'event',value:e.id+':'+c});const msg=game.log[game.log.length-1];scene.endEvent();FX.sfx('coin');
          p.innerHTML=`<h2>${esc(e.title)}</h2><p>${esc(msg)}</p><button id="ev-ok">Continue</button>`;$('ev-ok').onclick=()=>scene.game.events.emit('uiClose');}
        catch(err){flash(err.message);scene.endEvent();scene.game.events.emit('uiClose');}};});
      return;
    }
    const inTown=game.mode==='TOWN';
    if(n.kind==='capital'){
      const away=!inTown?`<p><strong>Expedition in progress${game.route?': '+esc(game.route.name):''}</strong>${game.mode==='COMBAT'?' · in combat':''}</p>`:'';
      p.innerHTML=`<h2>Cindergard</h2>${away}<p>The capital: walk up to the inn, forge, market, keep or guild house and press Enter to go in.</p><button id="go-town" ${inTown?'style="background:#2c3d31"':''}>${inTown?'Classic capital view':'Resume expedition →'}</button>`;
      $('go-town').onclick=()=>{if(inTown)scene.enterCapital();else go(scene);};
    }else if(n.kind==='village'){
      if(!n.open){p.innerHTML=`<h2>${esc(n.label)}</h2><p>Reach this region first.</p>`;}
      else{p.innerHTML=`<h2>${esc(n.label)}</h2><p>${esc(VILLAGES[n.vid].sub)}</p><p>Walk up to any building and press Enter to go in.</p>${TOWNS[n.vid]?`<button id="go-vil" ${inTown?'':'disabled'} style="background:#2c3d31">Classic village view</button>`:''}${inTown?'':'<p><small>Finish your expedition first.</small></p>'}`;if($('go-vil'))$('go-vil').onclick=()=>{scene.game.registry.set('village',n.vid);scene.scene.start('village');};}
    }else if(n.kind==='gather'){
      if(!n.open){p.innerHTML=`<h2>${esc(n.label)}</h2><p>Story locked.</p>`;}else showScreen(scene,'gather',n.g.id);
    }else{
      const r=n.region,routes=(game.routes||[]).filter(x=>x.area===r.id);
      if(this._bn!==n.id){this._bn=n.id;FX.banner(r.name,r.subtitle||'');}
      const cur=routes.find(x=>x.unlocked&&!x.complete)||routes.filter(x=>x.unlocked).at(-1);
      p.innerHTML=`<h2>${esc(r.name)}</h2><p>Recommended levels ${esc(r.minLevel)}–${esc(r.maxLevel)} · ${r.unlocked?'Route open':'Story locked'}</p>`+
        (cur?`<p><strong>${esc(cur.name)}</strong><br><small>${cur.complete?'Patrol route':esc(cur.mission)}</small></p><button id="setout" ${inTown?'':'disabled'}>${cur.complete?'Hunt':'Set out'} →</button>${inTown?'':'<p><small>Finish your current expedition first.</small></p>'}`:'<p>This passage is held by monsters.</p>');
      const b=$('setout');if(b)b.onclick=async()=>{b.disabled=true;
        try{game=await api('/api/command',{version:game.version,action:'adventure',value:cur.area+':'+cur.index});go(scene);}
        catch(e){flash(e.message);if(e.status===409)game=await api('/api/game');b.disabled=false;}};
    }
  }
}

