const cog=document.getElementById('cog'),menu=document.getElementById('settings'),sw=document.getElementById('s-sound-sw');
const syncSound=()=>{sw.classList.toggle('on',!FX.muted);document.getElementById('s-sound').setAttribute('aria-checked',String(!FX.muted));};
const setMenu=o=>{menu.hidden=!o;cog.setAttribute('aria-expanded',String(o));};
cog.onclick=e=>{e.stopPropagation();setMenu(menu.hidden);};
document.addEventListener('click',e=>{if(!menu.contains(e.target))setMenu(false);});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden){setMenu(false);e.stopPropagation();}},true);
// Power aura: the glow under a strong hero on the map. Same switch as the V key (world.js), saved in the browser.
const auraSw=document.getElementById('s-aura-sw'),auraOn=()=>{try{return localStorage.getItem('wf-aura')!=='off';}catch(e){return true;}};
const syncAura=()=>{auraSw.classList.toggle('on',auraOn());document.getElementById('s-aura').setAttribute('aria-checked',String(auraOn()));};
document.getElementById('s-aura').onclick=e=>{e.stopPropagation();const on=!auraOn();try{localStorage.setItem('wf-aura',on?'on':'off');}catch(err){}
  const m=window.__wf&&window.__wf.scene.getScene('map');if(m)m.auraOff=!on;syncAura();};
window.addEventListener('wf-aura',syncAura);
document.getElementById('s-sound').onclick=e=>{e.stopPropagation();FX.toggleMute();syncSound();};
document.getElementById('s-full').onclick=()=>{setMenu(false);const d=document,el=d.documentElement;try{if(d.fullscreenElement||d.webkitFullscreenElement)(d.exitFullscreen||d.webkitExitFullscreen).call(d);else(el.requestFullscreen||el.webkitRequestFullscreen).call(el);}catch(err){}};
document.getElementById('s-help').onclick=()=>{setMenu(false);window.dispatchEvent(new KeyboardEvent('keydown',{key:'h',bubbles:true}));};
document.getElementById('s-heroes').onclick=async()=>{setMenu(false);
  try{const v=await (await fetch('/api/characters',{credentials:'same-origin'})).json();
    let o=document.getElementById('heroes');if(o)o.remove();o=document.createElement('div');o.id='heroes';
    o.style.cssText='position:fixed;inset:0;z-index:50;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center';
    o.innerHTML='<div style="background:#1d1613;border:1px solid #6b4f3a;border-radius:12px;padding:18px;min-width:300px;color:#f3e6d3"><h3 style="margin:0 0 10px">Your heroes</h3>'+v.slots.map(s=>'<button data-s="'+s.slot+'" '+(s.active?'disabled':'')+' style="display:block;width:100%;margin:6px 0;padding:10px;border-radius:8px;border:1px solid #6b4f3a;background:#2b211b;color:#f3e6d3;cursor:pointer;text-align:left">'+(s.empty?'New hero · slot '+(s.slot+1):String(s.name).replace(/</g,'')+' · '+String(s.type).toLowerCase()+' Lv '+s.level+(s.active?' (playing)':''))+'</button>').join('')+'<button id="heroes-x" style="margin-top:8px;padding:8px 12px;border-radius:8px;border:0;background:#4a3320;color:#f3e6d3;cursor:pointer">Close</button></div>';
    document.body.appendChild(o);o.querySelector('#heroes-x').onclick=()=>o.remove();
    o.querySelectorAll('button[data-s]').forEach(b=>b.onclick=async()=>{try{const c=await (await fetch('/api/csrf')).json();const r=await fetch('/api/characters/select',{method:'POST',credentials:'same-origin',headers:{[c.headerName]:c.token,'Content-Type':'application/json'},body:JSON.stringify({slot:+b.dataset.s,generation:v.generation})});if(!r.ok){const e=await r.json().catch(()=>({}));alert(e.error||'Could not switch hero.');return;}location.reload();}catch(err){alert('Could not switch hero.');}});
  }catch(err){alert('Could not load your heroes.');}
};
document.getElementById('s-out').onclick=async()=>{try{const c=await (await fetch('/api/csrf')).json();await fetch('/api/logout',{method:'POST',headers:{[c.headerName]:c.token}});}catch(err){}location.href='/play/index.html';};
syncSound();syncAura();
