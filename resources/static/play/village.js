// Village scenes (Emberwick, Stonefang Camp, Lanternfall, Ashwatch, Saltreach).
// Part of the 2D client: plain scripts loaded in order by index.html, sharing globals. boot.js starts the game.
class VillageScene extends TownScene{
  constructor(){super('village');}
  create(){
    const home=inPeaks()?'cloudgate':'hearthglen',vid=this.game.registry.get('village')||home;const V=this.V=VILLAGES[vid]||VILLAGES[home];this.vid=VILLAGES[vid]?vid:home;
    super.create();this.refreshMarks();
  }
  sideFor(f){return (game.sideStories||[]).find(q=>q.giver===f?.nm&&q.village===this.V.name);}
  refreshMarks(){
    (this.folk||[]).forEach(f=>{const q=this.sideFor(f);f.mark?.destroy();f.mark=null;if(!q||q.complete)return;
      const ready=q.accepted&&q.progress>=q.amount;if(q.accepted&&!ready)return;
      f.mark=this.add.text(f.x,f.y-(f.texture.key.startsWith('art:')?f.displayHeight+6:50),ready?'?':'!',{fontFamily:'Georgia',fontSize:'28px',fontStyle:'bold',color:ready?'#7bff9a':'#ffd24a',stroke:'#000',strokeThickness:6}).setOrigin(.5).setDepth(12);
      this.tweens.add({targets:f.mark,scale:1.15,yoyo:true,repeat:-1,duration:500});});
  }
  async act(action,value,msg){await super.act(action,value,msg);if(action==='travel'&&game.mode==='TOWN'){this.registry.remove('village');homeScene(this);return;}if(this.sys.isActive())this.refreshMarks();}
  markVisited(){try{const k='wf-villages-'+(game.player.name||'x'),s=new Set(JSON.parse(localStorage.getItem(k)||'[]'));if(!s.has(this.vid)){s.add(this.vid);localStorage.setItem(k,JSON.stringify([...s]));}}catch(e){}}
  talk(f){const q=this.sideFor(f);if(q&&!(q.complete&&echoLines(this.vid,f.nm).length&&f.talk%2)){if(q.complete)f.talk++;this.sideTalk(f,q);return;}const all=[...echoLines(this.vid,f.nm),...f.lines],line=all[f.talk++%all.length];FX.sfx('coin');$('panel').innerHTML='<h2>'+esc(f.nm)+'</h2><p>“'+esc(line)+'”</p>';this.registry.set('closable',true);}
  sideTalk(f,q){
    const town=game.mode==='TOWN',ready=q.accepted&&!q.complete&&q.progress>=q.amount,p=$('panel');
    let html='<h2>'+esc(f.nm)+' <small style="font-weight:normal;opacity:.7">· '+esc(q.title)+'</small></h2><p>'+esc(q.complete?q.text:q.accepted&&!ready?q.text+'\n\nProgress: '+q.progress+'/'+q.amount+' · '+q.where+'.':q.text)+'</p>';
    if(!q.complete){
      if(!q.accepted)html+='<p><small>Reward: '+esc(q.reward)+'</small></p><button id="sq-ok" '+(town?'':'disabled')+'>I will help</button> ';
      else if(ready)html+='<button id="sq-ok" '+(town?'':'disabled')+'>Hand over</button> ';
    }
    p.innerHTML=html;this.registry.set('closable',true);
    const ok=$('sq-ok');if(ok)ok.onclick=()=>this.act(q.accepted?'side_turnin':'side_accept',q.id,q.accepted?q.title+' complete!':'Request accepted: '+q.title);
  }
  /** Cloud Gate: meditation at the teahouse, the Sect Hall, and the mountain roads at the gate. Returns true when handled. */
  peaksPanel(id,b,head,town){
    const p=$('panel'),V=this.V,A=game.ascension||{},C=game.cultivation||{},pl=game.player;let html='',binds=[];
    const w=ladderWords(),res=A.resource||'Insight';
    if(id==='vinn'){const full=pl.health===pl.maxHealth&&pl.resource===pl.maxResource;
      html=head(V.inn.label,V.inn.who,V.inn.line)+'<p><small>'+res+' '+A.insight+'/'+A.need+(A.meditated?' · '+w.sat:' · '+w.sit+' once after each trip: +3 '+res+' and a full recovery.')+'</small></p>'+
        b('t-med',w.sit+' · +3 '+res,A.meditated||!town)+b('t-rest','Rest · Free',full||!town,false)+b('t-cook','The kitchen · cook a meal',false,false)+mealLine();
      binds=[['t-med',()=>this.act('meditate','',w.msg+' +3 '+res+'.')],['t-rest',()=>this.act('rest','','You sleep soundly and wake fully rested.')],['t-cook',()=>showScreen(this,'kitchen')]];}
    else if(id==='velder'){
      html=head(V.elder.label,V.elder.who,A.ready?w.ready:A.atWall?A.wallText:V.elder.line);
      html+='<p><strong>'+esc(A.title||'')+'</strong> · '+res+' '+A.insight+'/'+A.need+(A.next?' · '+w.next+': '+esc(A.next):'')+'</p>';
      if(A.atWall)html+=b('t-bt','Face the '+esc(A.trial)+' →',!A.ready||!town);
      if(C.canJoin){html+='<p><small>Choose your sect. It is for life.</small></p>';C.sects.forEach((x,i)=>{html+=b('t-sect'+i,esc(x.name)+' · '+esc(x.technique),!town,false);binds.push(['t-sect'+i,()=>this.act('sect',x.id,'You join the '+x.name+'.')]);});}
      else if(C.sect)html+='<p><small>Sect: '+esc(C.sect.name)+' · technique: '+esc(C.sect.technique)+'</small></p>';
      else if(game.cultivation)html+='<p><small>The sects take disciples from stage '+C.sectLevel+'.</small></p>';
      (C.manuals||[]).forEach(m=>{html+='<p><small>'+esc(m.name)+' · '+'★'.repeat(m.stars)+'☆'.repeat(10-m.stars)+'</small></p>';});
      if(C.sect){const L=C.life||{},t=L.task;html+=b('t-tasks','Sect missions'+(t?' · '+esc(t.name)+' '+t.progress+'/'+t.wins:''),false,false)+b('t-tre','Sect treasury · '+(L.merit||0)+' merit',false,false);
        binds.push(['t-tasks',()=>this.showPanel('vtasks')],['t-tre',()=>this.showPanel('vtreasury')]);}
      binds.push(['t-bt',()=>this.act('breakthrough','','')]);}
    else if(id==='vtasks'){const L=C.life||{},t=L.task;
      html=head('Sect missions',V.elder.who,t?t.name+': '+t.progress+'/'+t.wins+' fights won.':'Pick one mission. Win the fights on its road, then report back.');
      if(t&&t.progress>=t.wins){html+=b('t-turn','Report: '+esc(t.name),!town);binds.push(['t-turn',()=>this.act('sect_turnin','','Mission reported.')]);}
      (L.tasks||[]).forEach((x,i)=>{html+=b('t-task'+i,esc(x.name)+' · '+x.merit+' merit, '+x.coins+' coins',!!t||!x.open||!town,false).replace('<button ','<button data-desc="'+esc(x.open?x.text:'Clear the road before it first.')+'" ');binds.push(['t-task'+i,()=>this.act('sect_task',x.id,'Mission accepted: '+x.name+'.')]);});
      html+=b('t-back','← Sect Hall',false,false);binds.push(['t-back',()=>this.showPanel('velder')]);}
    else if(id==='vtreasury'){const L=C.life||{};
      html=head('Sect treasury','Steward Oh','Merit, not coin. Merit: '+(L.merit||0)+'. '+(onPhone()?'Tap Details to read each.':'Highlight an item to read it.'));
      (L.wares||[]).forEach((x,i)=>{html+=b('t-w'+i,esc(x.name)+' · '+x.merit+(x.owned?' · ✓':''),x.owned||(L.merit||0)<x.merit||!town,false).replace('<button ','<button data-desc="'+esc(x.text)+'" ');binds.push(['t-w'+i,()=>this.act('treasury',x.id,x.name+'.')]);});
      html+=b('t-back','← Sect Hall',false,false);binds.push(['t-back',()=>this.showPanel('velder')]);}
    else if(id==='vyard'){const D=(C.life||{}).ladder||{};
      html=head('Training Yard','Old Master Lim',D.heavenOpen?'The yard is yours. Now climb: every rank of Heaven\'s Ladder is stronger than the last.':D.champion?'Champion of the yard. Exhibition bouts keep you honest. Heaven\'s Ladder opens at level 40.':'Five bouts, five sects. Win them in order. Nobody dies on my sand.');
      html+='<p><small>Rounds won: '+(D.won||0)+'/'+(D.rounds||5)+(D.heavenOpen?' · Heaven\'s Ladder rank '+(D.heaven||0):' · Next: '+esc(D.next||''))+'. Health and potions are given back after each bout.</small></p>';
      html+=b('t-lad',(D.heavenOpen?'Climb to rank '+((D.heaven||0)+1):D.champion?'Exhibition bout':'Step onto the sand')+' →',!D.open||!town);if(!D.open)html+='<p><small>The yard takes fighters from stage 5.</small></p>';
      binds.push(['t-lad',()=>this.act('ladder','','')]);}
    else if(id==='vgate'){
      const routes=(game.routes||[]).filter(r=>r.kingdom==='ninepeaks');
      html=head('The mountain roads','Cloudfoot Valley','Mist on the stair, wind in the bamboo, drums in the pass.');
      routes.forEach(r=>{html+=b('t-r'+r.index,(r.complete?'Patrol: ':'')+esc(r.name)+' · Lv '+r.minLevel+'–'+r.maxLevel,!r.unlocked||!town,!r.complete);
        if(r.unlocked)binds.push(['t-r'+r.index,()=>this.act('adventure',r.area+':'+r.index,'You set out for '+r.name+'.')]);});
      const away=(game.kingdoms||[]).filter(k=>!k.current);
      away.forEach((k,i)=>{if(k.unlocked){html+=b('t-k'+i,'Travel to '+esc(k.name)+' →',!town,false);binds.push(['t-k'+i,()=>this.act('travel',k.id,'You set out for '+k.name+'.')]);}
        else html+='<p><small>'+esc(k.name)+': '+esc(k.locked)+'</small></p>';});}
    else return false;
    p.innerHTML=html;this.registry.set('closable',true);binds.forEach(([bid,fn])=>{const el=$(bid);if(el)el.onclick=fn;});return true;
  }
  showPanel(id){
    if(typeof id!=='string'||!['vinn','vshop','velder','vgate','vtasks','vtreasury','vyard'].includes(id))return super.showPanel(id);
    const p=$('panel'),pl=game.player,town=game.mode==='TOWN',V=this.V;
    const b=(bid,label,dis,prim=true)=>`<button id="${bid}" ${dis?'disabled':''} ${prim?'':'style="background:#2c3d31"'}>${label}</button> `;
    const head=(t,who,line)=>`<h2>${esc(t)} <small style="font-weight:normal;opacity:.7">· ${esc(who)}</small></h2><p>${esc(line)}</p>`;
    let html='',binds=[];
    if((this.vid==='cloudgate'||this.vid==='elderlodge'&&(id==='vinn'||id==='velder'))&&this.peaksPanel(id,b,head,town))return;
    if(id==='vinn'){const full=pl.health===pl.maxHealth&&pl.resource===pl.maxResource;html=head(V.inn.label,V.inn.who,V.inn.line)+b('t-rest','Rest · Free',full||!town)+b('t-cook','The kitchen · cook a meal',false,false)+mealLine();binds=[['t-rest',()=>this.act('rest','','You sleep soundly and wake fully rested. Health and resource restored.')],['t-cook',()=>showScreen(this,'kitchen')]];}
    else if(id==='vshop'){const price=game.shopPrice,full=game.inventory.length>=bagRoom(),poor=pl.coins<price;html=head(V.shop.label,V.shop.who,V.shop.line)+b('t-p','Buy potion · '+(game.potionPrice||8)+' coins',pl.coins<(game.potionPrice||8)||pl.potions>=99||!town)+b('t-w','Weapon · '+price,poor||full||!town,false)+b('t-a','Armour · '+price,poor||full||!town,false)+b('t-pk','Equipment',false,false);
      binds=[['t-p',()=>this.act('buy_potion','','Potion bought.')],['t-w',()=>this.act('buy_gear','WEAPON','Weapon bought. Equip it in the pack.')],['t-a',()=>this.act('buy_gear','ARMOUR','Armour bought. Equip it in the pack.')],['t-pk',()=>this.openPack()]];}
    else if(id==='velder' && this.vid==='hearthglen' && timberline() && !timberlineRestored()){
      const route=timberline();
      html=head('Elder Marl','village green','The grain wagons are stranded on Old Timberline. Clear the road and bring them home.');
      if(route.unlocked){
        html+=b('t-timberline','Set out for Old Timberline',!town);
        binds.push(['t-timberline',()=>{
          $('t-timberline').disabled=true;
          run(this,'adventure',route.area+':'+route.index).finally(()=>{
            const button=$('t-timberline');
            if(button)button.disabled=false;
          });
        }]);
      }
    }
    else if(id==='velder'){const r=(game.routes||[]).find(x=>x.area===V.region&&x.unlocked&&!x.complete);const next=r?'Next here: '+r.name+'. '+shortLine(r.mission):'You have walked every road here. Hunt or explore.';html=head(V.elder.label,V.elder.who,this.vid==='hearthglen'&&timberlineRestored()?'The wagons made it. Odo has fresh flour, and the ovens have been going all morning.':V.elder.line)+'<p><small>'+esc(next)+'</small></p>';
      if(this.vid==='saltreach'){const away=(game.kingdoms||[]).filter(k=>!k.current);
        html+=away.length?'':'<p><small>Ships: none cross the sea yet. When one does, it leaves from this pier.</small></p>';
        away.forEach((k,i)=>{html+=k.unlocked?b('t-sail'+i,'Sail for '+esc(k.name)+' →',!town):'<p><small>Ships to '+esc(k.name)+': '+esc(k.locked)+'</small></p>';if(k.unlocked)binds.push(['t-sail'+i,()=>this.act('travel',k.id,'You sail for '+k.name+'.')]);});}}
    else if(id==='vgate'){html=head('The road','back to the kingdom map','The wild lies beyond the last lamp.')+b('t-g','Leave for the map →',false);binds=[['t-g',()=>this.leaveVillage()]];}
    p.innerHTML=html;this.registry.set('closable',true);binds.forEach(([bid,fn])=>{const el=$(bid);if(el)el.onclick=fn;});
  }
}

