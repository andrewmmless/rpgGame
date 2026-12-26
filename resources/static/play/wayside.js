// Wayside spots: fishing banks, herb patches and ore outcrops along the roads of the open map. Walk up and work one with the
// same timed play as the gathering menu; a worked spot rests until you come back to the map. Server rules: src/Gathering.java.
// Part of the 2D client: plain scripts loaded in order by index.html, sharing globals.
const WAYSIDE_SPOTS=90,WAYSIDE_GAP=560;
const WAYSIDE={FISHING:'Fish here',FORAGING:'Gather here',MINING:'Mine here'};
/** The best site this hero may work for a trade, or null. */
function waysideTier(id){const g=(game.gathering||[]).find(x=>x.id===id),open=((g&&g.sites)||[]).filter(s=>s.unlocked);return open.length?open[open.length-1].tier:null;}
/** Where they lie: the same places every visit. cells: road cells; blocked(x,y): solid ground; water: set of "col,row". */
function waysideSpots(rnd,cells,S,blocked,water,near){
  const spots=[],clear=(x,y)=>!blocked(x,y)&&!blocked(x-26,y)&&!blocked(x+26,y)&&!blocked(x,y+34);
  const free=(x,y)=>clear(x,y)&&!near(x,y)&&!spots.some(s=>Math.hypot(s.x-x,s.y-y)<WAYSIDE_GAP);
  // banks first: open ground with water beside it, a third of the spots at most
  const shore=[...water].filter((_,i)=>i%7===0);
  for(let t=0;t<shore.length*2&&spots.length<WAYSIDE_SPOTS/3;t++){
    const [c,r]=rnd.pick(shore).split(',').map(Number),[dx,dy]=rnd.pick([[1,0],[-1,0],[0,1],[0,-1]]);
    for(let k=1;k<9;k++){const cx=c+dx*k,cy=r+dy*k;if(water.has(cx+','+cy))continue;
      const x=(cx+.5+dx*.6)*S,y=(cy+.5+dy*.6)*S;if(free(x,y))spots.push({kind:'FISHING',x,y,wx:dx,wy:dy});break;}
  }
  for(let t=0;t<6000&&spots.length<WAYSIDE_SPOTS;t++){
    const [c,r]=rnd.pick(cells).split(',').map(Number),x=c*S+rnd.between(-300,300),y=r*S+rnd.between(-300,300);
    if(free(x,y))spots.push({kind:rnd.frac()<.55?'FORAGING':'MINING',x,y});
  }
  return spots;
}
function placeWayside(scene,cells,S,inTown){
  const rnd=new Phaser.Math.RandomDataGenerator(['wayside']);
  const near=(x,y)=>inTown(Math.floor(x/S),Math.floor(y/S))||scene.pois.some(o=>Math.hypot(o.x-x,o.y-y)<170)||(scene.doors||[]).some(d=>Math.hypot(d.x-x,d.y-y)<150)||
    scene.wn.concat(scene.camps||[]).some(n=>Math.hypot(n.x-x,n.y-y)<420);
  const icon={FORAGING:'icon-items-herb',MINING:'icon-items-ore'};
  scene.wayside=waysideSpots(rnd,cells,S,(x,y)=>scene.walk.blocked(x,y),scene.water,near).map((s,i)=>{
    const o={id:'way'+i,kind:'wayside',trade:s.kind,x:s.x,y:s.y-30,label:WAYSIDE[s.kind],parts:[]};
    if(s.kind==='FISHING'){ // rings spreading on the water beside the bank
      const wx=s.x-(s.wx||0)*S*1.4,wy=s.y-(s.wy||0)*S*1.4;
      for(let k=0;k<2;k++){const r=scene.add.ellipse(wx,wy,46,18).setStrokeStyle(3,0xe8f6ff,.8).setDepth(4);o.parts.push(r);
        o.parts.push(scene.tweens.add({targets:r,scale:{from:.3,to:1.5},alpha:{from:.9,to:0},duration:1900,delay:k*950,repeat:-1}));}
    }else{
      o.parts.push(scene.add.ellipse(s.x,s.y+10,40,12,0x000000,.28).setDepth(4));
      artLoad(scene,[icon[s.kind]],()=>{if(o.spent)return;o.parts.push(artFit(scene.add.image(s.x,s.y+12,artKey(icon[s.kind])).setOrigin(.5,1),icon[s.kind],38,44).setDepth(5));});
    }
    return o;});
}
/** Work the spot you stand at. */
async function workWayside(scene,o){
  const tier=waysideTier(o.trade);
  if(game.mode!=='TOWN'){flash('Finish your expedition first.');return;}
  if(tier==null){flash({FISHING:'You have not learned to fish yet. Clear more roads first.',MINING:'You have no use for ore yet. Clear more roads first.',FORAGING:'You cannot gather here yet.'}[o.trade]);FX.sfx('deny');return;}
  scene.openNow();scene.target=null; // stand still and be left alone while you work
  const worked=await gatherPlay(scene,o.trade,tier);if(scene.sys.isActive()&&!$('panel').innerHTML)scene.game.events.emit('uiClose');
  if(!worked||!scene.sys.isActive())return; // refused: too tired, or no more room for that material
  o.spent=true;o.parts.forEach(p=>p.destroy?p.destroy():p.stop&&p.stop());scene.wayside=scene.wayside.filter(q=>q!==o);
}
