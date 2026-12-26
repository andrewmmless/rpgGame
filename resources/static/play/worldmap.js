// The World map: the whole continent as a hand-drawn style atlas with a natural coastline, hills, mountains, a river,
// kingdom borders and names. Painted once into a small canvas at first open (no image to download), then cached.
// The coast is a noisy squircle that always contains the game's rectangular world, so every place sits on land.
// Part of the 2D client: plain scripts, shared globals.
const WM={W:1200,H:520,mx:.66,my:.58}; // the game world fills u in [-mx,mx], v in [-my,my] of the canvas
/** Anchors (game column fraction to picture x): capital .234, Cindergard border .474, Nine Peaks border .579, Skyrest .967. */
/** Where a world-pixel position lands on the atlas canvas. */
WM.IMG={W:1664,H:936,key:'map-continent'}; // the painted continent (Part 8); markers are fitted to the picture, not to world collision
/** Where a world-pixel position lands on the atlas base: the painted map when loaded, else the generated canvas. */
WM.at=(wx,wy)=>{const fx=wx/(WORLD_COLS*48),fy=(wy/48-SPREAD.north)/(WORLD_ROWS-SPREAD.north);
  if(WM.useImg){const cl=(v,a,b)=>Math.max(a,Math.min(b,v));const X=[0,.234,.474,.579,.967,1],U=[.03,.21,.40,.58,.90,.97];let i=0;while(i<X.length-2&&fx>X[i+1])i++;
    const u=U[i]+(U[i+1]-U[i])*Math.max(0,Math.min(1,(fx-X[i])/(X[i+1]-X[i])));
    return {x:WM.IMG.W*cl(u,.03,.97),y:WM.IMG.H*cl(1.56*fy-.406,.05,.94)};}
  return {x:WM.W*(.5+WM.mx/2*(fx*2-1)),y:WM.H*(.5+WM.my/2*(fy*2-1))};};
function wmHash(x,y){let h=(x*374761393+y*668265263)|0;h=(h^(h>>>13))*1274126177|0;return((h^(h>>>16))>>>0)/4294967295;}
function wmNoise(x,y){const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf);
  const a=wmHash(xi,yi),b=wmHash(xi+1,yi),c=wmHash(xi,yi+1),d=wmHash(xi+1,yi+1);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v;}
function wmFbm(x,y,o=4){let s=0,a=.5,f=1;for(let i=0;i<o;i++){s+=a*wmNoise(x*f,y*f);f*=2;a*=.5;}return s/.9375;}
function wmBuild(){
  const {W,H}=WM,cv=document.createElement('canvas');cv.width=W;cv.height=H;const cx=cv.getContext('2d'),img=cx.createImageData(W,H),D=img.data;
  const land=new Uint8Array(W*H),hgt=new Float32Array(W*H),dist=new Float32Array(W*H);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    const u=(x/W-.5)*2,v=(y/H-.5)*2,sq=Math.pow(Math.abs(u)/.98,2.6)+Math.pow(Math.abs(v)/.96,2.6),n=wmFbm(x/80+40,y/80,5)-.5,big=wmFbm(x/260+7,y/260,2)-.5;
    const d=sq+n*.6+big*.5,i=y*W+x;dist[i]=d;land[i]=d<1?1:0;
    const t=(u+WM.mx)/(2*WM.mx),peaks=Math.max(0,Math.min(1,(t-.55)/.15));
    const ridge=1-Math.abs(wmFbm(x/38+9,y/38,4)*2-1); // ridged noise: long mountain chains
    hgt[i]=wmFbm(x/90+3,y/90,4)*.5+peaks*ridge*.9+Math.max(0,1-d)*.15;}
  const zone=(t)=>t<.474?0:t<.579?1:2,COL=[[150,176,98],[201,176,120],[116,160,142]],COLH=[[196,186,104],[222,200,140],[132,150,132]];
  for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){
    const i=y*W+x,p=i*4;
    if(!land[i]){const k=Math.min(1,Math.max(0,(dist[i]-1)/.28));D[p]=28+(1-k)*22|0;D[p+1]=66+(1-k)*52|0;D[p+2]=84+(1-k)*44|0;D[p+3]=255;continue;}
    const u=(x/W-.5)*2,t=(u+WM.mx)/(2*WM.mx)+(wmNoise(x/30,y/30)-.5)*.035,z=zone(t),zb=zone(t+.012),m=wmNoise(x/12,y/12)*.12;
    const hi=Math.max(0,Math.min(1,hgt[i]-.35)),sh=(hgt[i-W-1]-hgt[i+W+1])*2.2;
    let r=COL[z][0]*(1-hi)+COLH[z][0]*hi,g=COL[z][1]*(1-hi)+COLH[z][1]*hi,b=COL[z][2]*(1-hi)+COLH[z][2]*hi;
    if(z===2&&hgt[i]>1.12){const s=Math.min(1,(hgt[i]-1.12)*5);r+=(236-r)*s;g+=(236-g)*s;b+=(240-b)*s;} // snow on the high peaks
    const k=1+sh+m-.06;r*=k;g*=k;b*=k;
    const edge=!land[i-1]||!land[i+1]||!land[i-W]||!land[i+W];if(edge){r*=.55;g*=.55;b*=.5;}
    else if(dist[i]>.93){r=r*.88+60*.12;g=g*.9+70*.1;b=b*.9+60*.1;} // beach strip
    D[p]=Math.max(0,Math.min(255,r));D[p+1]=Math.max(0,Math.min(255,g));D[p+2]=Math.max(0,Math.min(255,b));D[p+3]=255;}
  cx.putImageData(img,0,0);
  const X=t=>W*(.5+WM.mx*(t*2-1)/2*1),Y=f=>H*(.5+WM.my*(f*2-1)/2);
  // forests in Cindergard
  cx.fillStyle='rgba(40,84,40,.75)';
  for(let i=0;i<1400;i++){const x=wmHash(i,1)*W*.47,y=H*.1+wmHash(i,2)*H*.8,ix=x|0,iy=y|0;if(!land[iy*W+ix]||wmFbm(x/50+20,y/50,3)<.6)continue;cx.beginPath();cx.moveTo(x,y-5);cx.lineTo(x-3,y+2);cx.lineTo(x+3,y+2);cx.fill();}
  // the Jade River: from the Sect Peaks down to the southern sea
  cx.strokeStyle='rgba(120,190,215,.95)';cx.lineWidth=3;cx.lineCap='round';cx.beginPath();
  let rx=X(.74),ry=Y(.18);cx.moveTo(rx,ry);for(let s=0;s<60&&land[(ry|0)*W+(rx|0)];s++){rx+=Math.sin(s/5)*5+1.2;ry+=H*.008;cx.lineTo(rx,ry);}cx.stroke();
  // borders between kingdoms: dashed wavy lines
  cx.strokeStyle='rgba(90,40,30,.7)';cx.lineWidth=1.6;cx.setLineDash([7,5]);
  for(const t of [.474,.579]){cx.beginPath();let first=true;for(let y=0;y<H;y+=4){const x=X(t)+Math.sin(y/23+t*9)*6;if(!land[y*W+(x|0)]){first=true;continue;}if(first){cx.moveTo(x,y);first=false;}else cx.lineTo(x,y);}cx.stroke();}
  cx.setLineDash([]);
  // names
  cx.textAlign='center';cx.lineJoin='round';
  const name=(s,x,y,size,col)=>{cx.font=`bold ${size}px Georgia,serif`;cx.strokeStyle='rgba(20,12,6,.75)';cx.lineWidth=size/5;cx.fillStyle=col;if(cx.letterSpacing!==undefined)cx.letterSpacing=(size/6)+'px';cx.strokeText(s,x,y);cx.fillText(s,x,y);if(cx.letterSpacing!==undefined)cx.letterSpacing='0px';};
  name('CINDERGARD',X(.24),Y(.12),30,'#fff2c8');name("WAYFARERS' MARCH",X(.527),Y(.96),15,'#f3e6c0');name('THE NINE PEAKS',X(.79),Y(.1),30,'#e4fff4');
  [['Cloudfoot Valley',440+50],['Jade River Gorges',540+40],['Sect Peaks',620+40],["Heaven's Ridge",700+30]].forEach(([s,t],i)=>name(s,X(t/760),Y(i%2?.9:.8),14,'#dff5ec'));
  cx.fillStyle='rgba(190,215,225,.55)';cx.font='italic 13px Georgia,serif';cx.fillText('uncharted waters',W*.5,22);cx.fillText('uncharted waters',W*.5,H-8);
  // compass rose
  const px=W-70,py=H-80;cx.strokeStyle='rgba(255,236,190,.9)';cx.fillStyle='rgba(255,236,190,.9)';cx.lineWidth=1.5;cx.beginPath();cx.arc(px,py,26,0,7);cx.stroke();
  cx.beginPath();cx.moveTo(px,py-34);cx.lineTo(px+7,py);cx.lineTo(px,py+34);cx.lineTo(px-7,py);cx.closePath();cx.fill();cx.font='bold 13px Georgia,serif';cx.fillText('N',px,py-38);
  // soft vignette
  const gr=cx.createRadialGradient(W/2,H/2,H*.45,W/2,H/2,W*.62);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(0,0,0,.45)');cx.fillStyle=gr;cx.fillRect(0,0,W,H);
  return cv;
}
function openAtlas(ui){
  if(ui.atlas){closeAtlas(ui);return;}
  // prefer the painted continent: load it once, then open; the generated map is the fallback if it cannot load
  if(!WM.tried&&typeof artOk==='function'&&artOk(WM.IMG.key)){WM.tried=true;artLoad(ui,[WM.IMG.key,'map-continent-fog','ui-landmark-icons'],()=>{WM.useImg=artReady(ui,WM.IMG.key);openAtlas(ui);});return;}
  if(WM.useImg&&typeof Handheld!=='undefined'&&(Handheld.portrait()||Handheld.sideways()))return phoneAtlas(ui);
  const base=WM.useImg?{W:WM.IMG.W,H:WM.IMG.H}:{W:WM.W,H:WM.H},baseKey=WM.useImg?artKey(WM.IMG.key):'worldmap-art';
  if(!WM.useImg&&!ui.textures.exists('worldmap-art'))ui.textures.addCanvas('worldmap-art',wmBuild());
  ui.registry.set('hideHud',true);const L=ui.atlas=ui.add.container(OFFX,0).setDepth(1500),ws=ui.scene.manager.getScenes(true).find(x=>x.hero&&x.WW);
  const sc=Math.min((W-60)/base.W,(H+DOCK-120)/base.H),mw=base.W*sc,mh=base.H*sc,ox=(W-mw)/2,oy=70;
  const veil=ui.add.rectangle(0,0,W,H+DOCK,0x0b0710,.94).setOrigin(0).setInteractive();L.add(veil);
  const g=ui.add.graphics();L.add(g);g.lineStyle(3,0xd9a441,1).strokeRect(ox-6,oy-6,mw+12,mh+12);
  L.add(ui.add.image(ox,oy,baseKey).setOrigin(0).setScale(sc));
  const IC=artReady(ui,'ui-landmark-icons')?ART_FILES['ui-landmark-icons']:null;
  if(IC&&!ui.textures.get(artKey('ui-landmark-icons')).has('i7')){const t=ui.textures.get(artKey('ui-landmark-icons')),cw=Math.floor(IC.w/8);for(let i=0;i<8;i++)t.add('i'+i,0,i*cw,0,cw,IC.h);}
  const icon=(i,x,y,h)=>{if(!IC)return false;const cw=Math.floor(IC.w/8),im=ui.add.image(x,y,artKey('ui-landmark-icons'),'i'+i).setDisplaySize(h*cw/IC.h,h);L.add(im);return true;};
  const ICON_FOR=id=>/gate/.test(id)?4:/bridge|ferry/.test(id)?5:/shrine|pagoda|stupa/.test(id)?3:/camp|caravan/.test(id)?7:/waystation|boathouse/.test(id)?2:/cave|ruin/.test(id)?6:/hermit/.test(id)?1:-1;
  const T=(x,y,s,sz,col,o={})=>{const t=ui.add.text(x,y,s,{fontFamily:UFONT,fontSize:sz+'px',fontStyle:'bold',color:col,stroke:'#000',strokeThickness:o.st??3}).setOrigin(o.ox??.5,o.oy??.5);L.add(t);return t;};
  T(W/2,26,'The World',24,'#ffd98a');T(W/2,52,'Every kingdom and region. Gold marks where you stand.',13,'#cdbfa3',{st:2});
  // places: hubs and villages from the area data, dimmed until you have walked there
  const vis=ws&&ws.visited;
  const list=ws&&ws.wn?ws.wn:(typeof nodes!=='undefined'?nodes:[]).map(n=>({...n,x:nodeX(n),y:nodeY(n)}));
  for(const n of list){if(!n.label||n.x==null)continue;const p=WM.at(n.x,n.y),x=ox+p.x*sc,y=oy+p.y*sc,hub=n.kind==='capital',seen=!vis||vis.has(n.id)||hub;
    const ic=icon(hub?0:1,x,y,hub?30:22);if(!ic){g.fillStyle(0x1a1018,.95).fillCircle(x,y,hub?8:6).lineStyle(1.5,0xffffff,.9).strokeCircle(x,y,hub?8:6);g.fillStyle(seen?0xffe08a:0x9a8a7a,1).fillCircle(x,y,hub?5:3.5);}if(n.kind!=='gather')T(x,y+(ic?(hub?20:15):(hub?14:12)),n.label,hub?14:11,seen?'#fff':'#d8cdb8',{st:3});}
  for(const l of (typeof EAST_LANDMARKS!=='undefined'?EAST_LANDMARKS:[])){if(l[1]==null)continue;const col=mapCol(l[1]),row=mapRow(l[2]);const ii=ICON_FOR(l[0]);const p=WM.at(col*48,row*48),x=ox+p.x*sc,y=oy+p.y*sc;if(ii>=0&&icon(ii,x,y,16))continue;g.fillStyle(0xfff0c0,.9).fillCircle(x,y,2);}
  // fog of war: unvisited parts of the painted map sit under a parchment fog; places you have been and the hubs stay clear
  if(WM.useImg&&artReady(ui,'map-continent-fog')&&ws){
    const fg=ui.add.tileSprite(ox,oy,mw,mh,artKey('map-continent-fog')).setOrigin(0).setAlpha(.34).setTileScale(sc*.6);L.add(fg);
    const hole=ui.make.graphics({x:0,y:0,add:false});hole.fillStyle(0xffffff,1);
    const rad=Math.max(80,mw*.085);
    for(const n of list){if(n.x==null)continue;if(n.kind==='capital'||!vis||vis.has(n.id)){const p=WM.at(n.x,n.y);hole.fillCircle(L.x+ox+p.x*sc,oy+p.y*sc,rad);}}
    {const p=WM.at(ws.hero.x,ws.hero.y);hole.fillCircle(L.x+ox+p.x*sc,oy+p.y*sc,rad*1.3);}
    const mk=hole.createGeometryMask();mk.setInvertAlpha(true);fg.setMask(mk);ui._fogHole=hole;
  }
  // you are here
  let hx,hy;if(ws){const p=WM.at(ws.hero.x,ws.hero.y);hx=ox+p.x*sc;hy=oy+p.y*sc;}else{const p=WM.at((Kingdoms_home()||.2)*WORLD_COLS*48,WORLD_ROWS*24);hx=ox+p.x*sc;hy=oy+p.y*sc;}
  const ring=ui.add.circle(hx,hy,8,0xffffff,0).setStrokeStyle(2,0xffd98a);L.add(ring);ui.tweens.add({targets:ring,scale:2.4,alpha:0,duration:1100,repeat:-1});
  g.fillStyle(0xffd98a,1).fillCircle(hx,hy,6);g.lineStyle(2,0x000000,1).strokeCircle(hx,hy,6);T(hx,hy-17,'You',13,'#fff');
  const close=T(W/2,H+DOCK-30,'Close  (Esc)',16,'#ffd98a');close.setInteractive({useHandCursor:true}).on('pointerdown',()=>closeAtlas(ui));
  ui._atlasKey=e=>{if(e.key==='Escape'||e.key==='w'&&false)closeAtlas(ui);};window.addEventListener('keydown',ui._atlasKey);
}
/** An upright phone gets the painted map at full height, dragged sideways, with names you can read. */
function phoneAtlas(ui){
  const ws=ui.scene.manager.getScenes(true).find(x=>x.hero&&x.WW),vis=ws&&ws.visited;
  const list=ws&&ws.wn?ws.wn:(typeof nodes!=='undefined'?nodes:[]).map(n=>({...n,x:nodeX(n),y:nodeY(n)}));
  const pin=(wx,wy,text,cls)=>{const p=WM.at(wx,wy);return '<span class="'+cls+'" style="left:'+(100*p.x/WM.IMG.W)+'%;top:'+(100*p.y/WM.IMG.H)+'%">'+esc(text)+'</span>';};
  let marks=list.filter(n=>n.label&&n.x!=null).map(n=>pin(n.x,n.y,n.label,!vis||vis.has(n.id)||n.kind==='capital'?'':'far')).join('');
  if(ws&&game.kingdom!==undefined)marks+=pin(ws.hero.x,ws.hero.y,'You','you');
  const el=document.createElement('div');el.id='phone-atlas';
  el.innerHTML='<h2>The World</h2><p>Drag to look around. Faded names are places you have not reached.</p><div class="scroll"><div class="sheet"><img alt="Map of the world" src="'+ART_FILES[WM.IMG.key].src+'">'+marks+'</div></div><button>Close</button>';
  document.body.appendChild(el);ui.registry.set('hideHud',true);
  ui.atlas={destroy:()=>el.remove()};el.querySelector('button').onclick=()=>closeAtlas(ui);
  const you=el.querySelector('.you'),sc=el.querySelector('.scroll'),img=el.querySelector('img'),centre=()=>{ // keep every name inside the picture and off its neighbours
    const sheet=el.querySelector('.sheet').getBoundingClientRect(),done=[];
    for(const m of [...el.querySelectorAll('.sheet span')].sort((a,b)=>a.offsetTop-b.offsetTop)){
      let r=m.getBoundingClientRect(),dx=Math.max(0,sheet.left+4-r.left)-Math.max(0,r.right-sheet.right+4),dy=Math.max(0,sheet.top+4-r.top);
      const hits=()=>done.find(o=>r.left+dx<o.right+2&&r.right+dx>o.left-2&&r.top+dy<o.bottom+2&&r.bottom+dy>o.top-2);
      for(let h=hits(),n=0;h&&n<20;h=hits(),n++)dy=h.bottom+3-r.top;
      m.style.marginLeft=dx+'px';m.style.marginTop=dy+'px';done.push({left:r.left+dx,right:r.right+dx,top:r.top+dy,bottom:r.bottom+dy});}
    if(you)sc.scrollLeft=you.offsetLeft-sc.clientWidth/2;};
  img.onload=()=>{for(const m of el.querySelectorAll('.sheet span'))m.style.margin='';centre();};if(img.complete&&img.naturalWidth)img.onload();
  ui._atlasKey=e=>{if(e.key==='Escape')closeAtlas(ui);};window.addEventListener('keydown',ui._atlasKey);
}
/** Column fraction of the player's home when no area scene is open. */
function Kingdoms_home(){return (game&&(game.origin==='ninepeaks'||game.kingdom==='ninepeaks'))?.68:.2;}
function closeAtlas(ui){if(!ui.atlas)return;if(ui._fogHole){ui._fogHole.destroy();ui._fogHole=null;}ui.atlas.destroy(true);ui.atlas=null;ui.registry.set('hideHud',false);window.removeEventListener('keydown',ui._atlasKey);}
