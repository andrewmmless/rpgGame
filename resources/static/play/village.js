// Village scenes (Hearthglen, Stonefang Camp, Lanternfall, Ashwatch, Saltreach).
// Part of the 2D client: plain scripts loaded in order by index.html, sharing globals. boot.js starts the game.
class VillageScene extends TownScene{
  constructor(){super('village');}
  create(){
    const V=this.V=VILLAGES[this.game.registry.get('village')]||VILLAGES.hearthglen;this.vid=this.game.registry.get('village')||'hearthglen';
    super.create();this.refreshMarks();
  }
  sideFor(f){return (game.sideStories||[]).find(q=>q.giver===f?.nm&&q.village===this.V.name);}
  refreshMarks(){
    (this.folk||[]).forEach(f=>{const q=this.sideFor(f);f.mark?.destroy();f.mark=null;if(!q||q.complete)return;
      const ready=q.accepted&&q.progress>=q.amount;if(q.accepted&&!ready)return;
      f.mark=this.add.text(f.x,f.y-50,ready?'?':'!',{fontFamily:'Georgia',fontSize:'28px',fontStyle:'bold',color:ready?'#7bff9a':'#ffd24a',stroke:'#000',strokeThickness:6}).setOrigin(.5).setDepth(12);
      this.tweens.add({targets:f.mark,scale:1.15,yoyo:true,repeat:-1,duration:500});});
  }
  async act(action,value,msg){await super.act(action,value,msg);if(this.sys.isActive())this.refreshMarks();}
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
  showPanel(id){
    if(typeof id!=='string'||!['vinn','vshop','velder','vgate'].includes(id))return super.showPanel(id);
    const p=$('panel'),pl=game.player,town=game.mode==='TOWN',V=this.V;
    const b=(bid,label,dis,prim=true)=>`<button id="${bid}" ${dis?'disabled':''} ${prim?'':'style="background:#4a3320"'}>${label}</button> `;
    const head=(t,who,line)=>`<h2>${esc(t)} <small style="font-weight:normal;opacity:.7">· ${esc(who)}</small></h2><p>${esc(line)}</p>`;
    let html='',binds=[];
    if(id==='vinn'){const full=pl.health===pl.maxHealth&&pl.resource===pl.maxResource;html=head(V.inn.label,V.inn.who,V.inn.line)+b('t-rest','Rest · Free',full||!town);binds=[['t-rest',()=>this.act('rest','','You sleep soundly and wake fully rested. Health and resource restored.')]];}
    else if(id==='vshop'){const price=game.shopPrice,full=game.inventory.length>=30,poor=pl.coins<price;html=head(V.shop.label,V.shop.who,V.shop.line)+b('t-p','Buy potion · 8 coins',pl.coins<8||pl.potions>=99||!town)+b('t-w','Weapon · '+price,poor||full||!town,false)+b('t-a','Armour · '+price,poor||full||!town,false)+b('t-pk','Equipment',false,false);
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
    else if(id==='vgate'){html=head('The road','back to the kingdom map','The wild lies beyond the last lamp.')+b('t-g','Leave for the map →',false);binds=[['t-g',()=>{const n=VILLAGE_NODES.find(x=>x.vid===this.vid);if(n)this.game.registry.set('resume',{k:'map',x:n.x*WORLD_SCALE,y:n.y*WORLD_SCALE+70});this.scene.start('map');}]];}
    p.innerHTML=html;this.registry.set('closable',true);binds.forEach(([bid,fn])=>{const el=$(bid);if(el)el.onclick=fn;});
  }
}

