// The Academy's menu screen. The rules are the server's (src/Academy.java).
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
  }
  return {html:h+BTN('s-back','‹ Back'),binds};
};
