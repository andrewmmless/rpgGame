// Road races on the open map: posts outside the towns, the countdown, the clock and the stops. Server rules and times: src/Races.java.
// Part of the 2D client: plain scripts loaded in order by index.html, sharing globals.
const RACE_MEDAL=['','bronze','silver','gold'],RACE_REACH=330;
function raceClock(ms){return Math.floor(ms/60000)+':'+(ms%60000/1000).toFixed(1).padStart(4,'0');}
/** One post by the road outside each start. */
function placeRacePosts(scene,cells,S,inTown){
  const taken=[];scene.racePosts=[];
  for(const r of game.races||[]){
    const n=scene.wn.find(q=>q.id===r.stops[0]);if(!n||!r.stops.every(id=>scene.wn.some(q=>q.id===id)))continue;
    const near=o=>Math.hypot(o.x-n.x,o.y-n.y-100);
    const spot=cells.filter(c=>{const i=c.indexOf(','),d=Math.hypot(c.slice(0,i)*S-n.x,c.slice(i+1)*S-n.y-100);return d>380&&d<2800;}) // near ones first: the rest is slow to ask of every road in the world
      .map(c=>{const [x,y]=c.split(',').map(Number);return {x:x*S,y:y*S,c:x,r:y};}).sort((a,b)=>near(a)-near(b))
      .find(o=>!inTown(o.c,o.r)&&!scene.walk.blocked(o.x,o.y)&&!scene.walk.blocked(o.x,o.y+34)&&!taken.some(t=>Math.hypot(t.x-o.x,t.y-o.y)<260)&&!(scene.doors||[]).some(d=>Math.hypot(d.x-o.x,d.y-o.y)<170)&&!scene.pois.some(d=>Math.hypot(d.x-o.x,d.y-o.y)<150));
    if(!spot)continue;taken.push(spot);
    scene.add.ellipse(spot.x,spot.y+8,84,16,0x000000,.28).setDepth(4);
    const board=n.x<mapCol(440)*S?'prop-cind-noticeboard':'prop-peaks-noticeboard';
    artLoad(scene,[board],()=>{artFit(scene.add.image(spot.x,spot.y+12,artKey(board)).setOrigin(.5,1),board,92,100).setDepth(5);});
    scene.racePosts.push({id:'race-'+r.id,kind:'racepost',race:r.id,x:spot.x,y:spot.y-30,label:r.name});
  }
}
function racePanel(scene,id){
  const r=(game.races||[]).find(q=>q.id===id),names=r.stops.map(s=>scene.wn.find(n=>n.id===s).label),horse=(game.claimed||[]).includes('mount:horse'),town=game.mode==='TOWN';
  scene.registry.set('closable',true);
  $('panel').innerHTML='<h2>'+esc(r.name)+'</h2><p>'+esc(r.text)+'\n\n'+esc(names.join(' → '))+'\n'+['Bronze','Silver','Gold'].map((m,i)=>m+' '+raceClock(r.marks[i])).join(' · ')+
    (r.best?'\nYour best: '+raceClock(r.best)+(r.medal?', '+RACE_MEDAL[r.medal]:''):'')+(town?horse?'':'\nYou have no horse. You can run it, but gold is out of reach.':'\nFinish your expedition first.')+'</p>'+BTN('race-go','Race',{dis:!town});
  $('race-go').onclick=()=>raceStart(scene,r);
}
async function raceStart(scene,r){
  const close=()=>{scene.open=false;scene.registry.set('closable',false);$('panel').innerHTML='';};close();
  const race=scene.race={id:r.id,r,next:1,on:false};scene.target=null;
  const {x,y}=scene.hero;
  race.t=scene.add.text(scene.cameras.main.width/2,92,'',{fontFamily:'Georgia,serif',fontSize:'26px',color:'#ffe9b0',stroke:'#000',strokeThickness:5}).setOrigin(.5,0).setScrollFactor(0).setDepth(61);
  for(const n of ['3','2','1']){race.t.setText(n);FX.sfx('click');await new Promise(f=>setTimeout(f,700));if(scene.race!==race||!scene.scene.isActive())return;}
  if(Math.hypot(scene.hero.x-x,scene.hero.y-y)>220){raceStop(scene,'Too early. Back to the post.');return;}
  try{game=await api('/api/command',{version:game.version,action:'race_start',value:r.id});}catch(e){if(e.status===409)game=await api('/api/game');raceStop(scene,e.message);return;}
  if(scene.race!==race||!scene.scene.isActive())return;
  race.on=true;race.t0=performance.now();FX.sfx('level');flash('Go!');raceAim(scene);
}
function raceAim(scene){const q=scene.race,n=scene.wn.find(o=>o.id===q.r.stops[q.next]);q.goal=n;scene.waypoint={x:n.x,y:n.y+50,label:n.label};}
/** Every frame of a race: the clock, and whether the next town is reached. */
function raceTick(scene){
  const q=scene.race;if(!q||!q.on)return;
  const ms=performance.now()-q.t0;q.t.setText(raceClock(ms)+'  ·  '+q.next+'/'+(q.r.stops.length-1));
  if(ms>q.r.marks[0]*2){raceStop(scene,'The others have gone home. Try again from the post.');return;}
  if(Math.hypot(scene.hero.x-q.goal.x,scene.hero.y-q.goal.y-50)>RACE_REACH)return;
  if(++q.next<q.r.stops.length){FX.sfx('coin');flash(q.goal.label+'! On to the next.');raceAim(scene);return;}
  q.on=false;raceDone(scene,q);
}
async function raceDone(scene,q){
  try{game=await api('/api/command',{version:game.version,action:'race_finish',value:q.id});FX.sfx('level');raceStop(scene,(game.log||[]).slice(-1)[0]);if(scene.refreshHud)scene.refreshHud();}
  catch(e){if(e.status===409)game=await api('/api/game');raceStop(scene,e.message);}
}
function raceStop(scene,say){const q=scene.race;if(!q)return;scene.race=null;scene.waypoint=null;q.t?.destroy();if(say)flash(say);}
