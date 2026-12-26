// The Academy's menu screen. The rules are the server's (src/Academy.java).
/** Where things stand in the Academy's hall: place across the room, screen, sign, prompt. */
const ACADEMY_HALL=[[.14,'academy','Teachers’ Court','Speak to the visiting masters'],[.38,'partyboard','Party Board','Read the Party Board'],[.62,'library','Great Library','Open the records'],[.86,'rival','Training yard','Go out to the yard']];
/** Walk into the hall, once its gates are open to you; until then the screen says why not. */
function enterAcademy(scene){
  if(!(game.academy||{}).open||game.mode!=='TOWN'||scene.sys.settings.key!=='map'){showScreen(scene,'academy');return;}
  scene.game.events.emit('uiClose');
  scene.registry.set('door',{id:'academy',academy:true,int:game.kingdom==='ninepeaks'?'int-peaks-library':'int-cind-library',name:'the great hall',town:'The Academy',from:{k:'map',x:scene.hero.x,y:scene.hero.y}});
  scene.cameras.main.fadeOut(180,0,0,0);scene.time.delayedCall(190,()=>scene.scene.start('interior'));
}
/** The Great Library: every record the game keeps, in one place. */
SCREENS.library=function(scene){
  const st=(game.deeds||[]),marks=st.reduce((n,d)=>n+d.mark,0),to=(id,label,desc,screen)=>{binds.push([id,()=>showScreen(scene,screen)]);return BTN(id,label,{desc});},binds=[];
  return {html:'<h2>The Great Library</h2><p>What is known, and what has been done. You have '+marks+' marks in the Deeds book.</p>'+
    to('li-beast','Creature journal','Every foe you have met, and what it does.','bestiary')+to('li-deeds','Deeds book','Your own marks.','deeds')+to('li-board','Adventurers','Everyone’s best, from every kingdom.','board')+BTN('s-back','‹ Back'),binds};
};
SCREENS.academy=function(scene){
  const a=game.academy||{},town=game.mode==='TOWN',binds=[];
  let h='<h2>The Academy · Teachers’ Court</h2>';
  if(!a.open)h+='<p>The neutral city between the kingdoms. Its gates open once your home region is cleared.</p>';
  else{
    h+='<p>'+esc(a.master)+' will teach you one technique from another homeland. Choose with care: it is one only.</p>';
    if(game.player.level<a.level)h+='<p>Teachers take students from level '+a.level+'.</p>';
    (a.techniques||[]).forEach(t=>{const id='ac-'+t.id,known=a.chosen===t.id;
      h+=BTN(id,known?'✓ '+t.name+' · learned':t.name+' · '+a.price+' coins',
        {dis:!town||!!a.chosen||game.player.level<a.level||game.player.coins<a.price,desc:known?'Set it in Build, Loadout.':'Costs '+t.cost+' resource to use.'});
      binds.push([id,()=>sact(scene,'academy_learn',t.id,()=>(game.log||[]).slice(-1)[0]||'Learned.')]);});
    h+=BTN('ac-board','Party Board',{desc:'Find a partner from any kingdom.'});binds.push(['ac-board',()=>showScreen(scene,'partyboard')]);
  }
  return {html:h+BTN('s-back','‹ Back'),binds};
};

/** The Party Board: waiting parties from any kingdom, and hosting one that others can see. */
SCREENS.partyboard=function(scene){
  const binds=[],rows=scene.partyRows;
  let h='<h2>Party Board</h2><p>'+(rows?rows.length?'Join a waiting party.':'Nobody is waiting. Pin a party of your own.':'Reading the board…')+'</p>';
  const load=async()=>{try{scene.partyRows=(await api('/api/academy/board')).parties;}catch(e){scene.partyRows=[];flash(e.message);}
    if($('ac-refresh'))showScreen(scene,'partyboard');};
  if(!rows)setTimeout(load,0);
  const enter=async work=>{$('panel').querySelectorAll('button').forEach(b=>b.disabled=true);
    try{await work();game=await api('/api/game');scene.partyRows=null;scene.scene.start('dungeon');}
    catch(e){flash(e.message);scene.partyRows=null;try{game=await api('/api/game');}catch{}showScreen(scene,'partyboard');}};
  (rows||[]).forEach((r,i)=>{h+=BTN('pb'+i,'Join '+r.name+' · Lv '+r.level,{desc:classLabel(r.type,r.home)+' · '+r.mission});
    binds.push(['pb'+i,()=>enter(async()=>{party=await api('/api/coop/join',{code:r.code});})]);});
  (game.dungeonContracts||[]).forEach((c,i)=>{h+=BTN('ph'+i,'Pin a party: '+c.name,{dis:!c.unlocked||game.coopActive,desc:c.unlocked?'Anyone at the Academy can join it for half an hour.':c.requirement});
    binds.push(['ph'+i,()=>enter(async()=>{party=await api('/api/coop/create',{dungeon:c.id});await api('/api/academy/board',{});})]);});
  binds.push(['ac-refresh',()=>{scene.partyRows=null;showScreen(scene,'partyboard');}],['s-back',()=>{scene.partyRows=null;showScreen(scene,'academy');}]);
  return {html:h+BTN('ac-refresh','Read the board again')+BTN('s-back','‹ Back'),binds};
};
