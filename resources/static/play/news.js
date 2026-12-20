// "What's new" notes: shown once after an update, and any time from Settings > What's new.
(function(){
const ID='2026-12-fury-bounties';
const ITEMS=[
  ['🔥 Fury moves','A Fury bar fills as you trade blows. When it is full, press U (or the gold button) to unleash your class finisher: Cinderbreaker, Starfall, Dawn\'s Mercy or Hundred Cuts. Fury carries between fights on an expedition and empties when you return to town.'],
  ['📜 Daily bounty board','Three new hunting contracts every day. Hunt on any open road, then claim coins and XP from the menu or the Noticeboard in town.'],
  ['★ Feats & titles','Twenty milestones that pay coins. Many unlock a title you can wear; other players see it above your name, with your level.'],
  ['🌧 Living weather','Rain, fog and thunderstorms roll across the kingdom, and everyone online shares the same sky. Birds cross clear skies.'],
  ['🎵 New music','Every area has its own melody now, with a tense theme for fights and a heavier one for bosses. Music has its own on/off switch in Settings.']
];
function show(){
  let o=document.getElementById('wf-news');if(o)o.remove();
  o=document.createElement('div');o.id='wf-news';o.setAttribute('role','dialog');o.setAttribute('aria-label',"What's new");
  o.style.cssText='position:fixed;inset:0;z-index:60;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;padding:16px';
  o.innerHTML='<div style="background:#1d1613;border:1px solid #c8963e;border-radius:12px;padding:20px 22px;max-width:560px;max-height:85vh;overflow:auto;color:#f3e6d3;box-shadow:0 12px 40px rgba(0,0,0,.7)">'+
    '<h2 style="margin:0 0 4px;color:#ffd878">What\'s new in Wayfarer</h2><p style="margin:0 0 12px;color:#a8947a;font-size:14px">The kingdom grows. Here is what changed.</p>'+
    ITEMS.map(([t,d])=>'<div style="margin:10px 0"><b style="color:#ffd878">'+t+'</b><div style="font-size:15px;line-height:1.4">'+d+'</div></div>').join('')+
    '<button id="wf-news-x" style="margin-top:10px;padding:9px 18px;border-radius:8px;border:0;background:linear-gradient(#c8622f,#9a4220);color:#fff;font:inherit;cursor:pointer">To the road</button></div>';
  document.body.appendChild(o);
  const close=()=>{o.remove();try{localStorage.setItem('wf-news-seen',ID);}catch(e){}};
  o.querySelector('#wf-news-x').onclick=close;o.addEventListener('click',e=>{if(e.target===o)close();});
  o.addEventListener('keydown',e=>{if(e.key==='Escape'||e.key==='Enter'){e.stopPropagation();close();}});
  o.querySelector('#wf-news-x').focus();
}
window.wfNews=show;
// Auto-show once for signed-in players (the top bar shows the account name once signed in).
setTimeout(()=>{try{if(localStorage.getItem('wf-news-seen')===ID)return;}catch(e){return;}const who=document.getElementById('who');if(who&&who.textContent.trim())show();},3500);
})();
