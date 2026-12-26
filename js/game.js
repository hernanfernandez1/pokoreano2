/* Calabozos y Lenguajes — motor del juego */
{
const $ = id => document.getElementById(id);
const cv = $('c'), X2 = cv.getContext('2d'); let X = X2; cv.after(GFX.el); X.imageSmoothingEnabled = false;
let KK=2; const H2=v=>Math.round(v*KK)/KK; let CFX=0, CFY=0; // el lienzo tiene el doble de puntos: así caminar avanza de a medio píxel y no tiembla
const VW = 240; let VH = 160, VHV = 160;
const pick = a => a[Math.floor(Math.random()*a.length)];
const shuffle = a => a.map(v=>[Math.random(),v]).sort((x,y)=>x[0]-y[0]).map(v=>v[1]);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ZN = z => ({village:'pueblo', forest:'bosque', lake:'lago', cave:'cueva', beach:'playa', market:'mercado', snow:'pueblo nevado', desert:'desierto', volcano:'volcán', shroom:'país de los hongos', camp:'campamento', haunt:'bosque embrujado', cherry:'valle de los cerezos', orcs:'mundo de los orcos', cloud:'reino de las nubes'}[z]);
const nameOf = o => o[LG] + (o.es && o.es !== o[LG] ? ' · ' + o.es : '');
const short = s => s.split(' (')[0].split(':')[0];
function keepVisible(box, el){ if(!box||!el) return; const r=el.getBoundingClientRect(), t=r.top-box.getBoundingClientRect().top-box.clientTop+box.scrollTop, b=t+r.height; if(t<box.scrollTop) box.scrollTop=t; else if(b>box.scrollTop+box.clientHeight) box.scrollTop=b-box.clientHeight; }

// ---------- imágenes ----------
const IMG = {}, SRC = {floor:'tiles/floor.png', nature:'tiles/nature.png', house:'tiles/house.png', water:'tiles/water.png', ripples:'tiles/ripples.png',
  karolBase:'char/karol_spritesheet.png', karolFaceBase:'char/karol_faceset.png', pageIc:'ui/cf/i_page.png', dots:'ui/dots.png', excl:'ui/excl.png', heart:'ui/heart.png',
  b_racoon:'boss/racoon.png', b_tengu:'boss/tengu.png', b_frog:'boss/frog.png', b_spirit:'boss/spirit.png', b_orcchief:'boss/orcchief.png', b_echo:'boss/echo.png', ifloor:'tiles/ifloor.png'};
['oldwoman','boy','monk','woman','hunter','villager','eskimo','master','cat','chicken','cow','pig','horse'].forEach(n => SRC[n]='char/'+n+'.png');
['cat','chick','frog','hamster'].forEach(n => SRC['pet_'+n]='pet/'+n+'.png');
['boat','watermill','chest','leaf','leafpink','flag','flagb','scare','mail','hay','wash'].forEach(n => SRC[n]='deco/'+n+'.png');
[...FISH.map(f=>f.id),...CROPS.map(c=>c.id),...CROPS.map(c=>'seed_'+c.id),'rod'].forEach(n => SRC['i_'+n]='item/'+n+'.png');
MON.forEach(m => SRC['m_'+m.id]='mon/'+m.id+'.png');
WEAPONS.forEach(w => SRC['w_'+w.id]='weap/'+w.id+'.png');
FOES.forEach(f => SRC['foe_'+f.id]=(f.m?'mon/':'foe/')+f.id+'.png');
Object.values(ZONES).forEach(z => z.npcs.forEach(n => { if(n.mon&&!SRC[n.sheet]) SRC[n.sheet]='mon/'+n.mon+'.png'; })); // vecinos que son criaturas
['slash','cutx','claw','spark','orb'].forEach(n => SRC['fx_'+n]='fx/'+n+'.png'); SRC.arrow='weap/arrow.png'; SRC.bigchest='deco/bigchest.png';
FURN.forEach(f => SRC['f_'+f.id]='furn/'+f.id+'.png');
// ---------- Karol con piezas de Cute Fantasy (capas: cuerpo, zapatos, pantalón, remera, pelo + anteojos) ----------
const KHAIR=['brown','black','blonde','ginger','grey','pink','mint'], KSHIRT=['white','pink','blue','orange','green','purple','black'], KPANTS=['blue','black','brown','pink','green'];
const KOUT={sakura:{s:'pink'}, school:{s:'black',l:'black'}, sailor:{s:'blue',l:'blue'}, hanbok:{s:'orange',l:'red'}, black:{h:'black'}, pink:{h:'pink'}, mint:{h:'mint'}};
const KP_=['base','shoes',...[1,2,3,4,5,6].flatMap(n=>['brown','black','blonde','ginger','grey'].map(c=>'h'+n+'_'+c)),...['white','pink','blue','orange','green','purple','black','red'].map(c=>'s_'+c),...['blue','black','brown','pink','green','red'].map(c=>'l_'+c)];
KP_.forEach(n=>SRC['kp_'+n]='cf/p/'+n+'.png');
function hueCanvas(src,dh,sat=1.2){ const c=document.createElement('canvas'); c.width=src.width; c.height=src.height; const q=c.getContext('2d'); q.drawImage(src,0,0); const d=q.getImageData(0,0,c.width,c.height), p=d.data;
  for(let i=0;i<p.length;i+=4){ if(!p[i+3]) continue; let r=p[i]/255,g=p[i+1]/255,b=p[i+2]/255; const mx=Math.max(r,g,b), mn=Math.min(r,g,b); let h=0,s=0,l=(mx+mn)/2;
    if(mx!==mn){ const dd=mx-mn; s=l>.5?dd/(2-mx-mn):dd/(mx+mn); h=mx===r?(g-b)/dd+(g<b?6:0):mx===g?(b-r)/dd+2:(r-g)/dd+4; h*=60; }
    h=(h+dh+360)%360; s=Math.min(1,s*sat); const q2=l<.5?l*(1+s):l+s-l*s, pp=2*l-q2, f=t=>{ t=(t+1)%1; return t<1/6?pp+(q2-pp)*6*t:t<.5?q2:t<2/3?pp+(q2-pp)*(2/3-t)*6:pp; };
    p[i]=f(h/360+1/3)*255; p[i+1]=f(h/360)*255; p[i+2]=f(h/360-1/3)*255; } q.putImageData(d,0,0); return c; }
function composeKarol(){ if(!IMG.kp_base) return null; const L=S.look||{}, o=KOUT[S.outfit]||{};
  const hc=o.h||KHAIR[L.hair||0], st=(L.style??4)+1, sc=o.s||KSHIRT[L.shirt||0], pc=o.l||KPANTS[L.pants||0];
  const c=document.createElement('canvas'); c.width=384; c.height=384; const q=c.getContext('2d');
  // piel
  q.drawImage(IMG.kp_base,0,0); const sk=(LOOK.skin[L.skin||0]||{}).m||{};
  if(sk.skin){ const d=q.getImageData(0,0,384,384), p=d.data, A=[246,202,159], B=[210,159,112], a=[parseInt(sk.skin.slice(0,2),16),parseInt(sk.skin.slice(2,4),16),parseInt(sk.skin.slice(4,6),16)], b=[parseInt(sk.skinS.slice(0,2),16),parseInt(sk.skinS.slice(2,4),16),parseInt(sk.skinS.slice(4,6),16)];
    for(let i=0;i<p.length;i+=4){ if(p[i]===A[0]&&p[i+1]===A[1]&&p[i+2]===A[2]){ p[i]=a[0];p[i+1]=a[1];p[i+2]=a[2]; } else if(p[i]===B[0]&&p[i+1]===B[1]&&p[i+2]===B[2]){ p[i]=b[0];p[i+1]=b[1];p[i+2]=b[2]; } } q.putImageData(d,0,0); }
  q.drawImage(IMG.kp_shoes,0,0); q.drawImage(IMG['kp_l_'+pc]||IMG.kp_l_blue,0,0); q.drawImage(IMG['kp_s_'+sc]||IMG.kp_s_white,0,0);
  let hair=IMG['kp_h'+st+'_'+hc]; if(!hair){ const bl=IMG['kp_h'+st+'_blonde']; hair=hc==='pink'?hueCanvas(bl,-75,1.1):hc==='mint'?hueCanvas(bl,110,.9):IMG['kp_h'+st+'_brown']; } q.drawImage(hair,0,0);
  if(!LOOK.acc[L.acc||0]?.g) return c;
  // anteojos (opcionales, accesorio del creador): se buscan los ojos en el cuerpo base de cada cuadro
  const bc=document.createElement('canvas'); bc.width=bc.height=384; const bq=bc.getContext('2d'); bq.drawImage(IMG.kp_base,0,0); const bd=bq.getImageData(0,0,384,384).data, at=(x,y)=>{ const i=(y*384+x)*4; return [bd[i],bd[i+1],bd[i+2],bd[i+3]]; }, dark=p=>p[3]&&p[0]===14&&p[1]===7&&p[2]===27;
  for(let r=0;r<6;r++) for(let f=0;f<6;f++){ const ox=f*64, oy=r*64, eyes=[];
    for(let y=18;y<34;y++) for(let x=22;x<42;x++){ const p=at(ox+x,oy+y), l=at(ox+x-1,oy+y), rr=at(ox+x+1,oy+y); if(dark(p)&&l[3]&&!dark(l)&&rr[3]&&!dark(rr)) eyes.push([x,y]); }
    if(!eyes.length) continue; const ys=Math.min(...eyes.map(e=>e[1])), xs=[...new Set(eyes.map(e=>e[0]))];
    q.fillStyle='#3a2a4a'; for(const x of xs){ q.fillRect(ox+x-1,oy+ys-1,3,1); q.fillRect(ox+x-1,oy+ys+2,3,1); q.fillRect(ox+x-1,oy+ys-1,1,4); q.fillRect(ox+x+1,oy+ys-1,1,4); q.fillStyle='rgba(190,230,255,.85)'; q.fillRect(ox+x+1-1,oy+ys,0,0); q.fillStyle='#3a2a4a'; }
    if(xs.length===2) q.fillRect(ox+xs[0]+2,oy+ys,xs[1]-xs[0]-3,1); else q.fillRect(ox+xs[0]+2,oy+ys,2,1);
    q.fillStyle='#d8f0ff'; for(const x of xs) q.fillRect(ox+x+1,oy+ys,1,1); }
  return c; }
function karolFaceCF(){ const k=IMG.karolcf; if(!k) return null; const c=document.createElement('canvas'); c.width=c.height=20; const q=c.getContext('2d'); q.fillStyle='#2c2a3e'; q.fillRect(0,0,20,20); q.drawImage(k,22,16,20,20,0,1,20,20); return c.toDataURL(); }

['h_school','n_mayor','n_luna','t_gr_cherry','t_gr_orcs','t_gr_cloud','t_wa_cloud','t_wa_cherry','t_base_cloud','x_board','t_gr_haunt','n_witch','n_boy0','n_boy1','g_t1','g_t2','g_gate1','g_gate2','g_door1','g_door2','g_plate1','g_plate2','g_pil1','g_pil2','g_obj','g_gold','g_chest','v_walls','v_floor','v_deco','v_sup','v_rock','l_butter','l_bee','l_fish','l_smoke','l_capy','l_capy2','l_mill','l_sail','l_bat','l_lil1','l_lil2','l_lil3','a_swan','a_frog','t_atlas','t_gr_desert','t_wa_desert','t_gr_volcano','t_wa_volcano','t_base_volcano','t_gr_shroom','t_grw_shroom','t_wf_shroom','t_tl_shroom','t_wa_beach','t_bubble','n_desert1','n_desert2','n_desert3','n_pharaoh','n_sword','n_archer','n_templar','a_camel','a_snail','i_temple','i_floor','i_wall','i_walls','i_bookshelves','i_carpets','i_chairs','i_clocks','i_fireplaces','i_furniture_other','i_house_plants','i_indoor_decor','i_kitchen_furniture','i_tables','i_windows','x_grass','x_decor','x_ginger','x_snowman','x_chimney','x_santa','x_reindeer','x_elf','d_boat','d_picnic','d_stalls','d_fountain','n_bruno','n_katy','n_chloe','n_bob','n_buba','n_fin','n_jack','n_mike','a_chicken','a_duck','a_cow','a_pig','a_sheep','d_scare','d_bench','d_hay','d_trough','d_barrel','d_well','d_lamp','d_sign','d_flower','d_decor','d_wfence','d_hive','h_home','h_lime','h_shop','h_fish','h_church','h_green','grass','gm1','gm2','gm3','gm4','path','pathdeco','water','wateranim','cobble','farm','fence','oak','oakbig','spruce','birch','fruit','tuft1','tuft2','tuft3','fl1','fl2','fl3','fl4','fl5','fl6','fl7','fl8'].forEach(n => SRC['cf_'+n]='cf/'+n.replace(/^t_/,'t/')+'.png');
const CFACE={};
const face = n => { if(n&&n.startsWith('m_')) return 'assets/mon/'+n.slice(2)+'_face.png'; if(n&&(n.startsWith('cf_n_')||n.startsWith('cf_x_')||n==='cf_t_atlas')){ if(CFACE[n]) return CFACE[n]; const im=IMG[n]; if(!im) return 'assets/char/villager_face.png'; const c=document.createElement('canvas'); c.width=c.height=20; const q=c.getContext('2d'); q.fillStyle='#e9c48a'; q.fillRect(0,0,20,20); if(n==='cf_t_atlas'){ const s=SPR.bigs; q.drawImage(im,s[0],s[1],s[2],s[3],0,0,20,20); } else if(n.startsWith('cf_x_')||/desert|pharaoh/.test(n)) q.drawImage(im,6,2,20,20,0,1,20,20); else if(/sword|archer|templar/.test(n)) q.drawImage(im,14,10,20,20,0,1,20,20); else q.drawImage(im,22,14,20,20,0,2,20,20); return CFACE[n]=c.toDataURL(); } return 'assets/char/'+n+'_face.png'; };
let KAROL = 'assets/char/karol_faceset.png';

// ---------- estado guardado ----------
const S = {lang:null, zone:'village', x:15, y:12, dir:'d', caught:[], seen:[], coins:0, xp:0, medals:[], items:{potion:1, cookie:0, dict:2},
  pets:[], pet:null, q:0, mute:0, voice:1, started:0, talked:{}, rod:0, inv:{}, fishdex:{}, chests:{}, plots:{}, req:{},
  wordsBy:{ko:[], en:[]}, wrongBy:{ko:[], en:[]}, cards:{}, outfits:['classic'], outfit:'classic', lesson:{}, incense:0, best:0, furn:['bed_y'], bed:'bed_y', side:{}, sideSeen:{}, ach:{}, att:{}, lessons:0, harvests:0, shinies:0, weapons:['stick'], weapon:'stick', partner:null, glv:{}, dgs:{}, hangul:{}, daily:null, weekly:null, dstreak:0};
S.fl={}; S.keys={}; S.q2=0; S.tier=1; S.pages={}; S.tut={}; S.seals=S.seals||{};
const save = () => { S.zone=Z.id; S.x=P.tx; S.y=P.ty; S.dir=P.dir; checkAch(); try{ localStorage.setItem('pokoreano2', JSON.stringify(S)); }catch(e){} };
let saveT=0; const saveSoon = () => { clearTimeout(saveT); saveT=setTimeout(save,500); }; addEventListener('pagehide',()=>{ if(saveT){ clearTimeout(saveT); saveT=0; if(mode!=='boot') save(); } });
const achQ=[]; let achT=0;
function checkAch(){ if(!S.ach) return; for(const a of ACH) if(!S.ach[a.id]&&a.t(S)){ S.ach[a.id]=1; S.coins+=a.coins; achQ.push(`🏆 Logro: ${a.es} · +${a.coins} 💰`); } }
const words = () => S.wordsBy[LG] || (S.wordsBy[LG]=[]);
const wrong = () => S.wrongBy[LG] || (S.wrongBy[LG]=[]);

// ---------- audio y voz ----------
// un solo reproductor para toda la música: el iPhone solo deja sonar solos a los que ya arrancaron con un toque
const LOFI = new Set(['village','forest','lake','shop','cave']), MU = new Audio(), MPOS = {}; let music = null, muSrc = '', muOK = false;
MU.loop=true; MU.preload='auto';
MU.addEventListener('loadedmetadata',()=>{ const t=MPOS[muSrc]; if(t>0&&t<MU.duration-1) try{ MU.currentTime=t; }catch(e){} });
function muPlay(){ if(S.mute||!music) return; MU.play().then(()=>{ muOK=true; }).catch(()=>{}); }
function playMusic(n){ if(music===n){ if(MU.paused) muPlay(); return; } if(LOFI.has(muSrc)&&MU.currentTime>0) MPOS[muSrc]=MU.currentTime; /* la lofi sigue donde quedó al volver de una pelea */
  music=n; if(muSrc!==n){ muSrc=n; MU.src='assets/sfx/'+(LOFI.has(n)?'lofi_':'')+n+'.mp3'; MU.volume=LOFI.has(n)?.32:.42; } else if(!LOFI.has(n)) MU.currentTime=0; muPlay(); }
function stopMusic(){ MU.pause(); music=null; }
// con cada toque: si la música tendría que estar sonando y no suena, arranca; y el primer toque habilita el reproductor
const SIL='data:audio/wav;base64,UklGRiwAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQgAAACAgICAgICAgA==';
function muKick(){ if(S.mute) return; if(music){ if(MU.paused||!muOK) muPlay(); } else if(!muOK&&!muSrc){ MU.src=SIL; MU.play().then(()=>{ muOK=true; if(!music) MU.pause(); }).catch(()=>{}); } }
for(const e of ['touchend','pointerup','keydown']) addEventListener(e,muKick,{passive:true,capture:true});
// efectos: se decodifican una sola vez y suenan desde memoria (crear un Audio por golpe trababa el iPhone)
const SFXN=['accept','bite','cancel','capture','coin','hit','levelup','lose','medal','move','pop','slash','splash'], SBUF={}; let AC=null, acGain=null;
function audioInit(){ try{ if(!AC){ const C=window.AudioContext||window.webkitAudioContext; if(!C) return; AC=new C(); acGain=AC.createGain(); acGain.gain.value=.7; acGain.connect(AC.destination);
      for(const n of SFXN) fetch('assets/sfx/'+n+'.mp3').then(r=>r.arrayBuffer()).then(b=>new Promise((ok,no)=>AC.decodeAudioData(b,ok,no))).then(b=>{ SBUF[n]=b; }).catch(()=>{}); }
    if(AC.state!=='running') AC.resume().catch(()=>{}); }catch(e){} }
// sin zoom: ni doble toque ni pellizco
for(const e of ['gesturestart','gesturechange','gestureend','dblclick']) document.addEventListener(e,ev=>ev.preventDefault(),{passive:false});
addEventListener('touchmove',e=>{ if(e.scale!==undefined&&e.scale!==1&&e.cancelable) e.preventDefault(); },{passive:false});
for(const e of ['touchend','pointerup','keydown']) addEventListener(e,()=>{ if(!AC||AC.state!=='running') audioInit(); },{passive:true,capture:true});
function sfx(n){ if(S.mute) return; if(AC&&AC.state==='running'&&SBUF[n]){ const s=AC.createBufferSource(); s.buffer=SBUF[n]; s.connect(acGain); s.start(); return; }
  const a=new Audio('assets/sfx/'+n+'.mp3'); a.volume=.7; a.play().catch(()=>{}); }
const TTS = 'speechSynthesis' in window;
let ttsOK = TTS, ttsFails = 0, ttsWorked = false, ttsUnlocked = false;
let VC={}; // voz elegida por idioma (pedir la lista cada vez es lento)
if(TTS) try{ speechSynthesis.addEventListener('voiceschanged',()=>{ VC={}; }); }catch(e){}
const voiceFor = () => VC[LG]||(VC[LG]=findVoice());
const findVoice = () => { try{ const vs=speechSynthesis.getVoices(), l=LANGS[LG].tts.slice(0,2); return vs.find(v=>v.lang&&v.lang.replace('_','-').toLowerCase().startsWith(l)); }catch(e){ return null; } };
function unlockTTS(){ if(ttsUnlocked||!TTS) return; ttsUnlocked=true; try{ const u=new SpeechSynthesisUtterance(' '); u.volume=0; if(LANGS[LG]){ u.lang=LANGS[LG].tts; const v=voiceFor(); if(v) u.voice=v; } speechSynthesis.speak(u); speechSynthesis.getVoices(); }catch(e){} }
// voces grabadas: un paquete de palabras y otro de frases por idioma, que suenan al instante desde memoria
const VV='08eb6ab9', VP={}, VBUF=new Map(); let vSrc=null, vTok=0, vPlay=0;
// el paquete queda guardado en el teléfono: solo se vuelve a bajar si cambian las voces (VV la pone rel.sh)
async function voiceFile(u){ let c=null; try{ c=await caches.open('voces-'+VV); const h=await c.match(u); if(h) return await h.arrayBuffer(); }catch(e){ c=null; }
  const r=await fetch(u); if(!r.ok) throw 0; if(c) try{ const k=r.clone(); c.put(u,k).then(()=>caches.keys()).then(a=>a.forEach(n=>{ if(n.startsWith('voces-')&&n!=='voces-'+VV) caches.delete(n); })).catch(()=>{}); }catch(e){}
  return r.arrayBuffer(); }
function voiceLoad(l,k){ const id=l+'_'+k; if(VP[id]) return VP[id].p; const v=VP[id]={}; return v.p=voiceFile('assets/voice/'+id+'.bin?'+VV).then(b=>{ const n=new DataView(b).getUint32(0,true); v.ix=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n))); v.b=b; v.o=4+n; }).catch(()=>{ delete VP[id]; }); }
const voicePack = l => Promise.all([voiceLoad(l,'w'),voiceLoad(l,'l')]);
const voiceBusy = () => ['w','l'].some(k=>{ const v=VP[LG+'_'+k]; return v&&!v.b; });
function clipOf(t){ for(const k of ['w','l']){ const v=VP[LG+'_'+k], e=v?.ix?.[t]; if(e) return v.b.slice(v.o+e[0],v.o+e[0]+e[1]); } return null; }
function vStop(){ vTok++; clearTimeout(ttsT); if(vSrc){ try{ vSrc.stop(); }catch(e){} vSrc=null; } vPlay=0; }
function vStart(b){ const s=AC.createBufferSource(), g=AC.createGain(); g.gain.value=1; s.buffer=b; s.connect(g); g.connect(AC.destination); s.onended=()=>{ if(vSrc===s){ vSrc=null; vPlay=0; } }; vSrc=s; vPlay=performance.now()+b.duration*1000; s.start(); ttsWorked=true; ttsOK=true; }
const talking = () => vPlay>performance.now()||(TTS&&(speechSynthesis.speaking||speechSynthesis.pending));
// en combate: la palabra se dice un ratito después del golpe y sin cortar la anterior
let sayT=0, ttsT=0, ttsLast='', ttsAt=0; function saySoon(t){ clearTimeout(sayT); sayT=setTimeout(()=>{ if(!talking()) say(t); },260); }
// siempre suena una sola: la nueva corta a la anterior y nunca se arma una fila
function say(t,w8){ if(S.mute||!S.voice||!t) return; const at=performance.now(), late=()=>performance.now()-at>900, key=LG+t, hit=VBUF.get(key), raw=hit?null:clipOf(t);
  if((hit||raw)&&AC){ vStop(); if(TTS&&(speechSynthesis.speaking||speechSynthesis.pending)) speechSynthesis.cancel(); const tok=vTok;
    const go=()=>{ if(tok!==vTok||late()) return; /* mejor callada que tarde */ if(hit){ vStart(hit); return; }
      AC.decodeAudioData(raw,b=>{ VBUF.set(key,b); if(VBUF.size>80) VBUF.delete(VBUF.keys().next().value); if(tok===vTok&&!late()) vStart(b); },()=>{ if(tok===vTok) sayTTS(t); }); };
    if(AC.state==='running') go(); else AC.resume().then(go).catch(()=>{}); return; }
  // si las voces todavía están bajando, espera un instante; si no llegan, usa la del teléfono
  if(!hit&&!raw&&!w8&&voiceBusy()){ vStop(); const tok=vTok, l=LG; let n=0; const chk=()=>{ if(tok!==vTok||l!==LG) return; if(clipOf(t)||!voiceBusy()||++n>7) say(t,1); else ttsT=setTimeout(chk,80); }; ttsT=setTimeout(chk,80); return; }
  sayTTS(t); }
// respaldo: la voz del teléfono, para lo que no está grabado
function sayTTS(t){ if(!TTS) return; const now=performance.now(); if(t===ttsLast&&now-ttsAt<1500) return; ttsLast=t; ttsAt=now; vStop();
  try{ speechSynthesis.cancel();
    const u=new SpeechSynthesisUtterance(t); u.lang=LANGS[LG].tts; u.rate=LG==='ko'?.85:.9; const v=voiceFor(); if(v) u.voice=v;
    let started=false; const t0=now; u.onstart=()=>{ started=true; if(performance.now()-t0>1500){ speechSynthesis.cancel(); ttsWorked=true; return; } ttsWorked=true; ttsFails=0; ttsOK=true; };
    ttsT=setTimeout(()=>{ speechSynthesis.speak(u);
      setTimeout(()=>{ if(!started&&!ttsWorked&&ttsLast===t){ ttsFails++; if(ttsFails>=2&&ttsOK){ ttsOK=false; toast('No se pudo usar la voz: mirá Ajustes en el menú'); } } },1800); },60);
  }catch(e){ ttsOK=false; } }

// ---------- mundo ----------
let Z = ZONES.village, mode = 'boot', anim = 0, toastT = 0, fadeA = 0, flash = 0;
const P = {tx:15, ty:12, px:15*T, py:12*T, dir:'d', mv:0, sheet:'karol'};
let PET = null;
const D = {u:[0,-1], d:[0,1], l:[-1,0], r:[1,0]};
const chars = () => [P, ...Z.npcs, ...Z.animals, ...(Z.foes||[])];
function free(x, y, self){
  if(x<0||y<0||x>=MW||y>=MH||Z.SOLID[y][x]) return false;
  if(Z.WATER[y][x] && !Z.DOCK[y][x]) return false;
  if(Z.gates&&gateAt(x,y)) return false; if(Z.blocks&&blockAt(x,y)) return false;
  return !chars().some(c => c!==self && ((c.tx===x&&c.ty===y) || (c.nx===x&&c.ny===y)));
}
function step(c, dir){ c.dir=dir; const [dx,dy]=D[dir], nx=c.tx+dx, ny=c.ty+dy; if(!free(nx,ny,c)) return false; c.nx=nx; c.ny=ny; c.mv=1; c.prog=0; return true; }
function advance(c, dt, sp){ if(!c.mv) return false; c.prog+=dt*sp; const t=Math.min(1,c.prog);
  c.px=(c.tx+(c.nx-c.tx)*t)*T; c.py=(c.ty+(c.ny-c.ty)*t)*T;
  if(t>=1){ c.over=c.prog-1; c.tx=c.nx; c.ty=c.ny; c.nx=c.ny=undefined; c.mv=0; return true; } return false; }

// ---------- ropa de Karol (cambio de colores) ----------
function recolor(img, map){ const c=document.createElement('canvas'); c.width=img.width; c.height=img.height; const g=c.getContext('2d'); g.drawImage(img,0,0);
  const d=g.getImageData(0,0,c.width,c.height), p=d.data, M={};
  for(const k in map){ const f=KP[k], t=map[k]; M[parseInt(f,16)]=[parseInt(t.slice(0,2),16),parseInt(t.slice(2,4),16),parseInt(t.slice(4,6),16)]; }
  for(let i=0;i<p.length;i+=4){ if(!p[i+3]) continue; const k=(p[i]<<16)|(p[i+1]<<8)|p[i+2]; const t=M[k]; if(t){ p[i]=t[0]; p[i+1]=t[1]; p[i+2]=t[2]; } }
  g.putImageData(d,0,0); return c; }
function applyOutfit(){ const o=OUTFITS.find(o=>o.id===S.outfit)||OUTFITS[0], m={...lookMap(),...o.map}; IMG.karol=recolor(IMG.karolBase,m); KAROL=recolor(IMG.karolFaceBase,m).toDataURL(); const kc=composeKarol(); if(kc){ IMG.karolcf=kc; P.cf=1; P.sheet='karolcf'; KAROL=karolFaceCF()||KAROL; } }

// ---------- suelo (se dibuja una vez por zona) ----------
function dockDir(z,x,y){ z._dk=z._dk||{}; const k=x+','+y; if(k in z._dk) return z._dk[k];
  const seen=new Set([k]), q=[[x,y]]; let x0=x,x1=x,y0=y,y1=y; while(q.length){ const [a,b]=q.pop(); x0=Math.min(x0,a); x1=Math.max(x1,a); y0=Math.min(y0,b); y1=Math.max(y1,b);
    for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){ const c=a+dx, d=b+dy, kk=c+','+d; if(!seen.has(kk)&&z.DOCK[d]?.[c]){ seen.add(kk); q.push([c,d]); } } }
  const h=(x1-x0)>=(y1-y0); for(const kk of seen) z._dk[kk]=h; return h; }
function drawPlank(g,z,x,y){ const X0=x*T, Y0=y*T, D_=z.DOCK, W_=z.WATER, h=dockDir(z,x,y);
  const U=!!D_[y-1]?.[x], Dn=!!D_[y+1]?.[x], L=!!D_[y][x-1], R=!!D_[y][x+1], cols=['#c07a3e','#b06d34','#c9864a','#a9652e'];
  for(let i=0;i<4;i++){ g.fillStyle=cols[(i+x*3+y*5)%4]; if(h) g.fillRect(X0+i*4,Y0,4,T); else g.fillRect(X0,Y0+i*4,T,4); }
  g.fillStyle='#6b3a18'; for(let i=0;i<4;i++){ if(h) g.fillRect(X0+i*4+3,Y0,1,T); else g.fillRect(X0,Y0+i*4+3,T,1); }
  g.fillStyle='rgba(255,230,180,.35)'; for(let i=0;i<4;i++){ if(h) g.fillRect(X0+i*4,Y0,1,T); else g.fillRect(X0,Y0+i*4,T,1); }
  g.fillStyle='#4a2810'; for(let i=0;i<4;i++){ if(h){ g.fillRect(X0+i*4+1,Y0+3,1,1); g.fillRect(X0+i*4+1,Y0+12,1,1); } else { g.fillRect(X0+3,Y0+i*4+1,1,1); g.fillRect(X0+12,Y0+i*4+1,1,1); } }
  const rail=(side)=>{ g.fillStyle='#4a2810'; if(side==='u') g.fillRect(X0,Y0,T,3); if(side==='d') g.fillRect(X0,Y0+T-3,T,3); if(side==='l') g.fillRect(X0,Y0,3,T); if(side==='r') g.fillRect(X0+T-3,Y0,3,T);
    g.fillStyle='#e0a868'; if(side==='u') g.fillRect(X0,Y0+1,T,1); if(side==='d') g.fillRect(X0,Y0+T-2,T,1); if(side==='l') g.fillRect(X0+1,Y0,1,T); if(side==='r') g.fillRect(X0+T-2,Y0,1,T);
    g.fillStyle='#7a4520'; for(const o of [1,9]){ if(side==='u') g.fillRect(X0+o,Y0-1,4,4); if(side==='d') g.fillRect(X0+o,Y0+T-3,4,4); if(side==='l') g.fillRect(X0-1,Y0+o,4,4); if(side==='r') g.fillRect(X0+T-3,Y0+o,4,4); }
    g.fillStyle='#a0602c'; for(const o of [1,9]){ if(side==='u') g.fillRect(X0+o+1,Y0-1,2,1); if(side==='d') g.fillRect(X0+o+1,Y0+T-3,2,1); if(side==='l') g.fillRect(X0,Y0+o,2,1); if(side==='r') g.fillRect(X0+T-2,Y0+o,2,1); } };
  if(h){ if(!U) rail('u'); if(!Dn) rail('d'); } else { if(!L) rail('l'); if(!R) rail('r'); }
  // sombra sobre el agua
  if(W_[y+1]?.[x]&&!D_[y+1]?.[x]){ g.fillStyle='rgba(10,30,60,.28)'; g.fillRect(X0,Y0+T,T,3); }
  if(W_[y]?.[x+1]&&!D_[y]?.[x+1]&&!h){ g.fillStyle='rgba(10,30,60,.22)'; g.fillRect(X0+T,Y0+2,2,T); } }
const groundCache = {};
const TALLV=[null,{h:0,s:1,l:1},{h:-38,s:1.15,l:1.12},{h:-72,s:1.2,l:1.05},{h:205,s:.75,l:1.18},{h:48,s:.9,l:.92},{h:250,s:.6,l:1.1},{h:-105,s:1.4,l:1.2}];
let TALLC=[];
function hueTile(src,sx,sy,v){ const c=document.createElement('canvas'); c.width=c.height=T; const g=c.getContext('2d'); g.drawImage(src,sx,sy,T,T,0,0,T,T); if(!v||!v.h&&v.s===1&&v.l===1) return c;
  const d=g.getImageData(0,0,T,T), p=d.data;
  for(let i=0;i<p.length;i+=4){ if(!p[i+3]) continue; let r=p[i]/255,gg=p[i+1]/255,b=p[i+2]/255; const mx=Math.max(r,gg,b), mn=Math.min(r,gg,b); let h=0,s=0,l=(mx+mn)/2;
    if(mx!==mn){ const dd=mx-mn; s=l>.5?dd/(2-mx-mn):dd/(mx+mn); h=mx===r?(gg-b)/dd+(gg<b?6:0):mx===gg?(b-r)/dd+2:(r-gg)/dd+4; h*=60; }
    if(s<.12) continue; h=(h+v.h+360)%360; s=Math.min(1,s*v.s); l=Math.min(.95,l*v.l);
    const q=l<.5?l*(1+s):l+s-l*s, pp=2*l-q, f=t=>{ t=(t+1)%1; return t<1/6?pp+(q-pp)*6*t:t<.5?q:t<2/3?pp+(q-pp)*(2/3-t)*6:pp; };
    p[i]=f(h/360+1/3)*255; p[i+1]=f(h/360)*255; p[i+2]=f(h/360-1/3)*255; }
  g.putImageData(d,0,0); return c; }
function autotile(g, x, y){ const p=(i,j)=>i<0||j<0||i>=MW||j>=MH||g[j][i]; const u=p(x,y-1), d=p(x,y+1), l=p(x-1,y), r=p(x+1,y);
  const col=l&&r?1:l?2:r?0:-1, row=u&&d?1:u?2:d?0:-1;
  if(col<0&&row<0) return [3,3]; if(col<0) return [3,row]; if(row<0) return [col,3]; return [col,row]; }
function buildIndoor(z){ const c=document.createElement('canvas'); c.width=z.cw*T; c.height=z.ch*T; const g=c.getContext('2d');
  if(IMG.cf_i_floor){ for(let y=2;y<z.ch;y+=2) for(let x=0;x<z.cw;x+=2) g.drawImage(IMG.cf_i_floor,z.fl?z.fl[0]:0,z.fl?z.fl[1]:0,32,32,x*T,y*T,32,32);
    for(let x=0;x<z.cw;x+=2) g.drawImage(IMG.cf_i_wall,0,0,32,32,x*T,0,32,32);
    if(z.look==='sand'){ for(let y=2;y<z.ch;y++) for(let x=0;x<z.cw;x++){ g.drawImage(IMG.cf_path,x*T,y*T); if((x*5+y*3)%7===0) g.drawImage(IMG.cf_pathdeco,((x+y)%3)*T,0,T,T,x*T,y*T,T,T); } for(let x=0;x<z.cw;x+=3) g.drawImage(IMG.cf_i_temple,0,32,48,32,x*T,0,48,32); }
    if(z.look==='ginger'){ for(let y=2;y<z.ch;y++) for(let x=0;x<z.cw;x+=2) g.drawImage(IMG.cf_i_floor,64,96,32,16,x*T,y*T,32,16);
      const W=z.cw*T; g.fillStyle='#a5562f'; g.fillRect(0,0,W,32); for(let i=0;i<150;i++){ g.fillStyle=i%2?'#8e4626':'#bb6a3c'; g.fillRect((i*53)%W,8+(i*29)%19,1,1); }
      for(let x=0;x<W;x+=12){ const d=3+((x/12)*7)%4; g.fillStyle='#d9c8d0'; g.fillRect(x+1,0,10,5+d); g.fillRect(x+3,5+d,6,2); g.fillStyle='#fff8f4'; g.fillRect(x,0,12,4); g.fillRect(x+1,4,10,d); g.fillRect(x+3,4+d,6,2); }
      for(let x=0;x<W;x++) for(let y=0;y<5;y++){ g.fillStyle=((x+y)%8)<4?'#e23b46':'#fff4ee'; g.fillRect(x,25+y,1,1); } g.fillStyle='#5a2418'; g.fillRect(0,24,W,1); g.fillRect(0,30,W,1); }
    if(z.look==='rock'){ for(let y=0;y<z.ch;y++) for(let x=0;x<z.cw;x++) g.drawImage(IMG.cf_t_gr_volcano,32,48,16,16,x*T,y*T,16,16); g.fillStyle='rgba(20,8,16,.5)'; g.fillRect(0,0,z.cw*T,2*T); }
    if(z.look==='tent'){ for(let y=2;y<z.ch;y++) for(let x=0;x<z.cw;x++) g.drawImage(IMG.cf_path,x*T,y*T); for(let x=0;x<z.cw*T;x+=16){ g.fillStyle=(x/16)%2?'#3f6e8a':'#4d83a3'; g.fillRect(x,0,16,2*T); } } g.fillStyle='#4a2810'; g.fillRect(0,2*T-3,z.cw*T,3); g.fillStyle='rgba(0,0,0,.18)'; g.fillRect(0,2*T,z.cw*T,3);
    g.fillStyle='#2a1a10'; g.fillRect(5*T,z.ch*T-4,2*T,4); z.ripples=[]; return c; }
  for(let y=2;y<z.ch;y++) for(let x=0;x<z.cw;x++){ g.fillStyle=(y%2)?'#c98f5a':'#d29a64'; g.fillRect(x*T,y*T,T,T); g.fillStyle='#b37a48'; g.fillRect(x*T,y*T+15,T,1); g.fillRect(x*T+((y*7+x*5)%3===0?8:0),y*T,1,15); if((x+y)%4===0){ g.fillStyle='#dcaa74'; g.fillRect(x*T+3,y*T+5,4,1); } }
  g.fillStyle='#f3e2c4'; g.fillRect(0,0,z.cw*T,2*T-6); g.fillStyle='#e8d2ad'; for(let x=0;x<z.cw*T;x+=8) g.fillRect(x,0,1,2*T-6);
  g.fillStyle='#8a5a3c'; g.fillRect(0,2*T-6,z.cw*T,6); g.fillStyle='#6a3e22'; g.fillRect(0,2*T-1,z.cw*T,1);
  g.fillStyle='#9fd8ff'; g.fillRect(1.6*T,6,26,14); g.fillRect(9.2*T,6,26,14); g.fillStyle='#fff'; g.fillRect(1.6*T+3,9,6,2); g.fillRect(9.2*T+3,9,6,2); g.strokeStyle='#8a5a3c'; g.lineWidth=2; g.strokeRect(1.6*T,6,26,14); g.strokeRect(9.2*T,6,26,14);
  g.fillStyle='#b8455a'; g.fillRect(5*T+2,8*T+3,2*T-4,T-5); g.fillStyle='#e5395b'; g.fillRect(5*T+4,8*T+5,2*T-8,T-9);
  g.fillStyle='#e8b04a'; g.fillRect(4*T+2,4*T+6,4*T-4,3*T-8); g.fillStyle='#f6d27a'; g.fillRect(4*T+5,4*T+9,4*T-10,3*T-14); g.fillStyle='#e8b04a'; for(let i=0;i<5;i++) g.fillRect(4*T+10+i*10,4*T+14,4,4);
  z.ripples=[]; return c; }
// pared = sólido que no es jefe, cofre ni objeto
const wallFn = z => (x,y) => { if(x<0||y<0||x>=MW||y>=MH) return true; if(!z.SOLID[y][x]||z.PS?.[y]?.[x]) return false; const b=z.BOSS; if(b&&y===b.y&&(x===b.x||x===b.x+1)) return false; for(const c of [z.bigChest,z.smallChest]) if(c&&x===c.tx&&y===c.ty) return false; return true; };
// 1 = cara de abajo, 2 = cara de arriba, 0 = techo de roca, -1 = piso
const faceFn = z => { const w=wallFn(z); return (x,y)=>!w(x,y)?-1:!w(x,y+1)?1:(!w(x,y+2)&&w(x,y-1))?2:0; };
function quadTile(g,img,ox,oy,is,x,y){ for(const qx of [0,1]) for(const qy of [0,1]){ const dx=qx?1:-1, dy=qy?1:-1, h=!is(x+dx,y), v=!is(x,y+dy), d=!is(x+dx,y+dy); if(!h&&!v&&!d) continue;
    const c=h&&v?[qx,3+qy]:h?[qx?0:2,1]:v?[1,qy?0:2]:[qx?0:2,qy?0:2]; g.drawImage(img,ox+c[0]*T+qx*8,oy+c[1]*T+qy*8,8,8,x*T+qx*8,y*T+qy*8,8,8); } }
const GLOWM=[['mns','#ffb347'],['mbs','#5bb6ff'],['mps','#ff9cc8'],['mbt','#9fe36b']];
function buildCave(z){ const c=document.createElement('canvas'); c.width=MW*T; c.height=MH*T; const g=c.getContext('2d'), F=faceFn(z), roof=(x,y)=>F(x,y)===0;
  z.glows=[]; z.ripples=[];
  for(let y=0;y<MH;y++) for(let x=0;x<MW;x++){ const X0=x*T, Y0=y*T, f=F(x,y), h=(x*31+y*17)%23; g.drawImage(IMG.cf_v_floor,16,48,16,16,X0,Y0,16,16); g.fillStyle='#8a4836'; g.fillRect(X0,Y0,T,T);
    if(f===-1&&h<5) g.drawImage(IMG.cf_v_floor,(h%2)*16,(h>>1&1)*16,16,16,X0,Y0,16,16); else if(f===-1&&h<9) g.drawImage(IMG.cf_v_deco,(h%3)*16,0,16,16,X0,Y0,16,16);
    if(f>0) g.drawImage(IMG.cf_v_walls,64+(x%2)*16,f===1?112:96,16,16,X0,Y0,16,16);
    if(f===-1&&F(x,y-1)===1){ g.fillStyle='rgba(30,8,12,.3)'; g.fillRect(X0,Y0,T,4); } }
  for(let y=0;y<MH;y++) for(let x=0;x<MW;x++) if(roof(x,y)){ g.fillStyle='#391f21'; g.fillRect(x*T,y*T,T,T); quadTile(g,IMG.cf_v_walls,64,0,roof,x,y); }
  // vigas de madera con farol donde la pared es ancha
  for(let y=1;y<MH;y++) for(let x=1;x<MW-5;x++){ let ok=true; for(let i=0;i<5;i++) if(F(x+i,y)!==1||F(x+i,y-1)!==2) ok=false; if(ok){ g.drawImage(IMG.cf_v_sup,x*T,(y-1)*T); z.glows.push([x+3,y,'#ffb347',44]); x+=7; } }
  for(let y=0;y<MH;y++) for(let x=0;x<MW;x++){ const d=z.DECO[y][x]; if(!d) continue; const k=GLOWM[[0,16,32,48].indexOf(d.c[0])]||GLOWM[0], s=SPR[k[0]]; g.drawImage(IMG.cf_t_atlas,s[0],s[1],s[2],s[3],x*T+8-(s[2]>>1),y*T+16-s[3]+4,s[2],s[3]); z.glows.push([x,y,k[1]]); }
  return c; }
const useCF = z => !!IMG.cf_grass&&!z.indoor&&!z.dun&&!z.dark&&z.ground!=='cave'&&z.ground!=='dungeon';
let TALLCF=[];
function cfTall(v){ if(TALLCF[v]) return TALLCF[v]; const c=document.createElement('canvas'); c.width=c.height=T; const q=c.getContext('2d');
  q.drawImage(IMG.cf_tuft2,0,0,16,16,-3,1,16,16); q.drawImage(IMG.cf_tuft1,0,0,16,16,4,-2,16,16); q.drawImage(IMG.cf_tuft3,0,0,16,16,1,5,16,16); q.drawImage(IMG.cf_tuft1,0,0,16,16,-4,7,16,16); q.drawImage(IMG.cf_tuft2,0,0,16,16,6,6,16,16);
  return TALLCF[v]=(TALLV[v]&&(TALLV[v].h||TALLV[v].s!==1||TALLV[v].l!==1))?hueTile(c,0,0,TALLV[v]):c; }
function buildGroundCF(z){ z._fl=[]; const c=document.createElement('canvas'); c.width=MW*T; c.height=MH*T; const g=c.getContext('2d');
  const inB=(x,y)=>x>=0&&y>=0&&x<MW&&y<MH, sand=z.ground==='sand', th=z.theme, shr=th==='shroom', vol=th==='volcano', shore=sand||shr, TG=IMG['cf_t_gr_'+th], WA=IMG['cf_t_wa_'+(sand&&!th?'beach':th)]||IMG.cf_water;
  const wet=(x,y)=>!inB(x,y)||z.WATER[y][x]||z.DOCK[y][x], stone=(x,y)=>!inB(x,y)?false:!!z.STONE?.[y]?.[x];
  const grassy=(x,y)=>!inB(x,y)||(!z.PATH[y][x]&&!stone(x,y)&&!z.PLOT[y][x]&&!z.ICE?.[y]?.[x]&&!(shore&&z.WATER[y][x])&&(!sand||z.TALL[y][x])) ;
  const T2=(img,cx,cy,x,y)=>g.drawImage(img,cx*T,cy*T,T,T,x*T,y*T,T,T);
  const auto=(img,ok,x,y)=>{ const n=ok(x,y-1), s=ok(x,y+1), w=ok(x-1,y), e=ok(x+1,y);
    if(!n&&!w) return T2(img,0,0,x,y); if(!n&&!e) return T2(img,2,0,x,y); if(!s&&!w) return T2(img,0,2,x,y); if(!s&&!e) return T2(img,2,2,x,y);
    if(!n) return T2(img,1,0,x,y); if(!s) return T2(img,1,2,x,y); if(!w) return T2(img,0,1,x,y); if(!e) return T2(img,2,1,x,y);
    if(!ok(x+1,y+1)) return T2(img,0,3,x,y); if(!ok(x-1,y+1)) return T2(img,1,3,x,y); if(!ok(x+1,y-1)) return T2(img,0,4,x,y); if(!ok(x-1,y-1)) return T2(img,1,4,x,y);
    T2(img,1,1,x,y); };
  for(let y=0;y<MH;y++) for(let x=0;x<MW;x++){ g.drawImage(IMG['cf_t_base_'+th]||IMG.cf_path,x*T,y*T); if(((x*7+y*13)%11)===0&&!grassy(x,y)&&!vol&&th!=='cloud') g.drawImage(IMG.cf_pathdeco,((x+y)%3)*T,0,T,T,x*T,y*T,T,T); }
  const G=(x,y)=>grassy(x,y)||(!shore&&wet(x,y));
  const nearW=(x,y)=>{ for(let j=-1;j<2;j++) for(let i=-1;i<2;i++) if(inB(x+i,y+j)&&z.WATER[y+j][x+i]) return true; return false; };
  for(let y=0;y<MH;y++) for(let x=0;x<MW;x++){ if(!grassy(x,y)||z.WATER[y][x]) continue;
    const nw=shr&&nearW(x,y), GS=z.snow?IMG.cf_x_grass:nw?IMG.cf_t_grw_shroom:TG||IMG.cf_grass; if(nw) g.drawImage(IMG.cf_t_wf_shroom,x*T,y*T);
    const n=G(x,y-1), s=G(x,y+1), w=G(x-1,y), e=G(x+1,y);
    if((!n&&!s)||(!w&&!e)) continue;
    if(!n&&!w) T2(GS,0,3,x,y); else if(!n&&!e) T2(GS,1,3,x,y); else if(!s&&!w) T2(GS,0,4,x,y); else if(!s&&!e) T2(GS,1,4,x,y);
    else if(!n) T2(GS,1,2,x,y); else if(!s) T2(GS,1,0,x,y); else if(!w) T2(GS,2,1,x,y); else if(!e) T2(GS,0,1,x,y);
    else if(!G(x+1,y+1)) T2(GS,0,0,x,y); else if(!G(x-1,y+1)) T2(GS,2,0,x,y); else if(!G(x+1,y-1)) T2(GS,0,2,x,y); else if(!G(x-1,y-1)) T2(GS,2,2,x,y);
    else if(z.snow) g.drawImage(IMG.cf_x_grass,80,64,16,16,x*T,y*T,16,16); else if(TG) T2(TG,2,3,x,y); else g.drawImage(IMG.cf_gm1,x*T,y*T); }
  for(let y=0;y<MH;y++) for(let x=0;x<MW;x++){ if(z.WATER[y][x]){ if(shr) g.drawImage(IMG.cf_t_wf_shroom,x*T,y*T); else auto(WA,wet,x,y); } else if(stone(x,y)) auto(IMG.cf_cobble,stone,x,y);
    if(z.DOCK[y][x]) drawPlank(g,z,x,y);
    if(z.PLOT[y][x]){ const X0=x*T, Y0=y*T, P_=z.PLOT; g.fillStyle='#9a6338'; g.fillRect(X0,Y0,T,T); for(let r=1;r<T;r+=5){ g.fillStyle='#6e4022'; g.fillRect(X0,Y0+r+2,T,2); g.fillStyle='#b8804a'; g.fillRect(X0,Y0+r+1,T,1); }
      g.fillStyle='#4e2c14'; if(!P_[y-1]?.[x]) g.fillRect(X0,Y0,T,1); if(!P_[y+1]?.[x]) g.fillRect(X0,Y0+T-1,T,1); if(!P_[y][x-1]) g.fillRect(X0,Y0,1,T); if(!P_[y][x+1]) g.fillRect(X0+T-1,Y0,1,T); }
    if(z.DECO[y][x]&&grassy(x,y)&&!z.TALL[y][x]){ const h=(x*13+y*7)%10; (z._fl=z._fl||[]).push([x,y,'cf_'+(h<6?'fl'+(1+h%8):'tuft'+(1+h%3))]); }
    if(z.ICE?.[y]?.[x]){ const X0=x*T, Y0=y*T, I_=z.ICE; g.fillStyle='#bfe9f5'; g.fillRect(X0,Y0,T,T); g.fillStyle='#e6f8ff'; if((x+y)%3===0) g.fillRect(X0+3,Y0+4,6,1); if((x*3+y)%4===0) g.fillRect(X0+8,Y0+10,5,1); g.fillStyle='#8fcfe6';
      if(!I_[y-1]?.[x]) g.fillRect(X0,Y0,T,2); if(!I_[y+1]?.[x]) g.fillRect(X0,Y0+T-2,T,2); if(!I_[y][x-1]) g.fillRect(X0,Y0,2,T); if(!I_[y][x+1]) g.fillRect(X0+T-2,Y0,2,T); }
    if(z.TALL[y][x]&&shr){ const K=(a,b)=>inB(a,b)&&!!z.TALL[b][a], S_=IMG.cf_t_tl_shroom, n=K(x,y-1), s=K(x,y+1), w=K(x-1,y), e=K(x+1,y); if((!n&&!s)||(!w&&!e)) g.drawImage(IMG.cf_t_atlas,...SPR.mps.slice(0,4),x*T-3,y*T-8,23,28);
      else if(!n&&!w) T2(S_,0,3,x,y); else if(!n&&!e) T2(S_,1,3,x,y); else if(!s&&!w) T2(S_,0,4,x,y); else if(!s&&!e) T2(S_,1,4,x,y); else if(!n) T2(S_,1,2,x,y); else if(!s) T2(S_,1,0,x,y); else if(!w) T2(S_,2,1,x,y); else if(!e) T2(S_,0,1,x,y); else T2(S_,2,3,x,y); }
 }
  if(z.autumn){ for(let y=0;y<MH;y++) for(let x=0;x<MW;x++){ if(stone(x,y)||z.WATER[y][x]||!grassy(x,y)) continue; g.fillStyle='rgba(225,115,10,.30)'; g.fillRect(x*T,y*T,T,T);
      for(let i=0;i<2;i++){ const h=(x*73+y*37+i*19)%97; g.fillStyle=['#e8892a','#c9502a','#f2b23a','#a0402a'][h%4]; g.fillRect(x*T+(h%14),y*T+((h*7)%14),2,1); } } }
  for(const [x,y] of z.shells||[]){ const X0=x*T+5, Y0=y*T+6; g.fillStyle='#ffd6e0'; g.fillRect(X0,Y0,6,4); g.fillStyle='#ff9cb8'; g.fillRect(X0+1,Y0+1,1,3); g.fillRect(X0+3,Y0+1,1,3); g.fillStyle='#fff'; g.fillRect(X0+2,Y0,2,1); }
  z.ripples=[]; return c; }
let _sht=null; const SHTALL=()=>{ if(!_sht){ _sht=document.createElement('canvas'); _sht.width=_sht.height=T; _sht.getContext('2d').drawImage(IMG.cf_t_tl_shroom,32,48,16,16,0,0,16,16); } return _sht; };
function lavaFx(cx,cy){ if(Z.theme!=='volcano') return; for(let y=0;y<MH;y++) for(let x=0;x<MW;x++){ if(!Z.WATER[y][x]||Z.DOCK[y][x]) continue; const k=(x*31+y*17)%7; if(k>1) continue; const f=Math.floor(anim*7+x*5+y*3)%26; if(f<11) X.drawImage(IMG.cf_t_bubble,f*16,0,16,16,x*T-cx,y*T-cy,16,16); } }
function cfWater(cx,cy){ if(Z.theme){ lavaFx(cx,cy); if(Z.theme!=='camp') return; } if(!IMG.cf_wateranim||!useCF(Z)) return; const bch=Z.ground==='sand', WI=bch?IMG.cf_t_wa_beach:IMG.cf_wateranim, f=Math.floor(anim*(bch?3:5))%(bch?6:8), x0=Math.max(0,Math.floor(cx/T)), y0=Math.max(0,Math.floor(cy/T)), x1=Math.min(MW-1,Math.ceil((cx+VW)/T)), y1=Math.min(MH-1,Math.ceil((cy+VH)/T));
  const wet=(x,y)=>x<0||y<0||x>=MW||y>=MH||Z.WATER[y][x]||Z.DOCK[y][x];
  for(let y=y0;y<=y1;y++) for(let x=x0;x<=x1;x++){ if(!Z.WATER[y][x]||Z.DOCK[y][x]) continue; const n=wet(x,y-1), s=wet(x,y+1), w=wet(x-1,y), e=wet(x+1,y); let a=1,b=1;
    if(!n&&!w){a=0;b=0} else if(!n&&!e){a=2;b=0} else if(!s&&!w){a=0;b=2} else if(!s&&!e){a=2;b=2} else if(!n){a=1;b=0} else if(!s){a=1;b=2} else if(!w){a=0;b=1} else if(!e){a=2;b=1}
    else if(!wet(x+1,y+1)){a=0;b=3} else if(!wet(x-1,y+1)){a=1;b=3} else if(!wet(x+1,y-1)){a=0;b=4} else if(!wet(x-1,y-1)){a=1;b=4}
    X.drawImage(WI,f*48+a*T,b*T,T,T,x*T-cx,y*T-cy,T,T); } }
const CFB={houseOrange:['cf_h_home',0,96,2,112], houseBeige:['cf_h_lime',0,112,2,84], shop:['cf_h_shop',0,112,2,84], houseRed:['cf_h_church',0,112,3,128], temple:['cf_h_church',224,112,3,128], houseOrange2:['cf_h_fish',0,96,2,96], ginger:['cf_x_ginger',0,80,1,104]};
function cfBuilding(o,cx,cy){ const b=CFB[o.bld], im=IMG[b?.[0]]; if(!im) return false; const [_,sx,sw,dc,db]=b, x0=o.dx*T+16-(dc*T+8), y0=o.by*T-db; const sm={houseOrange:[65,19],houseBeige:[87,11],shop:[87,11]}[o.bld];
  X.drawImage(im,sx,0,sw,im.height,x0-cx,y0-cy,sw,im.height); if(sm) X.drawImage(IMG.cf_l_smoke,(Math.floor(anim*6+o.x)%5)*32,0,32,32,x0-cx+sm[0]-7,y0-cy+sm[1]-20,32,32); return true; }
const SNOWY={};
function snowy(im){ if(SNOWY[im.src]) return SNOWY[im.src]; const c=document.createElement('canvas'); c.width=im.width; c.height=im.height; const q=c.getContext('2d'); q.drawImage(im,0,0); const d=q.getImageData(0,0,c.width,c.height), p=d.data, W_=c.width, src=new Uint8ClampedArray(p);
  for(let y=1;y<c.height;y++) for(let x=0;x<W_;x++){ const i=(y*W_+x)*4; if(!src[i+3]) continue; const g2=src[i+1]>src[i]&&src[i+1]>src[i+2]-10; const up=src[((y-1)*W_+x)*4+3], up2=y>1?src[((y-2)*W_+x)*4+3]:0;
    if(g2&&(!up||!up2)){ p[i]=235; p[i+1]=246; p[i+2]=255; } else if(g2){ p[i]=Math.min(255,src[i]*.55+60); p[i+1]=Math.min(255,src[i+1]*.75+40); p[i+2]=Math.min(255,src[i+2]*.8+70); } }
  q.putImageData(d,0,0); return SNOWY[im.src]=c; }
function cfTree(o,cx,cy,wind){ const k=o.s[0]; let im=o.img==='natureA'?IMG.cf_birch:k===32?IMG.cf_spruce:k===224?IMG.cf_fruit:IMG.cf_oak; if(Z.snow) im=snowy(im); const h=im.height, x=o.x-cx, y=o.y-cy+32-h, ph=anim*1.4+o.x*.11+o.y*.07, sw=Math.round(Math.sin(ph)*wind), sw2=Math.round(Math.sin(ph-.6)*wind*.5);
  X.drawImage(im,32,h-16,32,16,x,y+h-16,32,16); X.drawImage(im,32,h-30,32,14,x+sw2,y+h-30,32,14); X.drawImage(im,32,0,32,h-30,x+sw,y,32,h-30); }
function buildGround(z){
  if(z.indoor) return buildIndoor(z);
  if(z.ground==='cave') return buildCave(z);
  if(z.ground==='dungeon') return buildDungeon(z);
  if(useCF(z)) return buildGroundCF(z);
  const c=document.createElement('canvas'); c.width=MW*T; c.height=MH*T; const g=c.getContext('2d'), F=IMG.floor, N=IMG.nature, W=IMG.water, Gr=GROUND[z.ground];
  const tile=(img,cx,cy,x,y)=>g.drawImage(img,cx*T,cy*T,T,T,x*T,y*T,T,T);
  for(let y=0;y<MH;y++) for(let x=0;x<MW;x++){
    tile(F,Gr.grass[0],Gr.grass[1],x,y);
    if(z.WATER[y][x]){ const [a,b]=autotile(z.WATER,x,y); tile(W,a,(z.ground==='sand'?0:6)+b,x,y); }
    if(z.DOCK[y][x]) drawPlank(g,z,x,y);
    if(z.PATH[y][x]&&!z.WATER[y][x]){ const [a,b]=autotile(z.PATH,x,y); tile(F,Gr.path[0]+a,Gr.path[1]+b,x,y); }
    if(z.STONE?.[y]?.[x]){ const X0=x*T, Y0=y*T; g.fillStyle='#6a5d52'; g.fillRect(X0,Y0,T,T);
      const st=[[0,0,7,5],[8,0,8,4],[0,6,5,5],[6,5,6,6],[13,5,3,5],[0,12,8,4],[9,12,7,4]];
      st.forEach(([a,b,w,h],k)=>{ const hsh=(x*31+y*17+k*13)%5, c=['#b8a896','#a89886','#c6b6a2','#9c8c7a','#b0a08c'][hsh]; g.fillStyle=c; g.fillRect(X0+a+1,Y0+b,w-2,h); g.fillRect(X0+a,Y0+b+1,w,h-2);
        g.fillStyle='rgba(255,245,225,.35)'; g.fillRect(X0+a+1,Y0+b,w-2,1); g.fillStyle='rgba(60,40,25,.35)'; g.fillRect(X0+a+1,Y0+b+h-1,w-2,1); }); }
    if(z.PLOT[y][x]){ const X0=x*T, Y0=y*T, P_=z.PLOT; g.fillStyle='#9a6338'; g.fillRect(X0,Y0,T,T);
      for(let r=1;r<T;r+=5){ g.fillStyle='#6e4022'; g.fillRect(X0,Y0+r+2,T,2); g.fillStyle='#b8804a'; g.fillRect(X0,Y0+r+1,T,1); }
      g.fillStyle='#4e2c14'; if(!P_[y-1]?.[x]) g.fillRect(X0,Y0,T,1); if(!P_[y+1]?.[x]) g.fillRect(X0,Y0+T-1,T,1); if(!P_[y][x-1]) g.fillRect(X0,Y0,1,T); if(!P_[y][x+1]) g.fillRect(X0+T-1,Y0,1,T); }
    const d=z.DECO[y][x]; if(d){ if(d.img==='floor') tile(F,d.c[0],d.c[1],x,y); else g.drawImage(N,d.c[0],d.c[1],T,T,x*T,y*T,T,T); }
    if(z.TALL[y][x]) g.drawImage(TALLC[z.TALL[y][x]]||TALLC[1],x*T,y*T);
  }
  if(z.autumn){ for(let y=0;y<MH;y++) for(let x=0;x<MW;x++){ if(z.STONE?.[y]?.[x]||z.WATER[y][x]) continue; g.fillStyle='rgba(225,115,10,.42)'; g.fillRect(x*T,y*T,T,T);
      for(let i=0;i<3;i++){ const h=(x*73+y*37+i*19)%97; g.fillStyle=['#e8892a','#c9502a','#f2b23a','#a0402a'][h%4]; g.fillRect(x*T+(h%14),y*T+((h*7)%14),2,1); } }
    for(let y=0;y<MH;y++) for(let x=0;x<MW;x++) if(z.STONE?.[y]?.[x]&&((x*13+y*7)%5===0)){ g.fillStyle=['#e8892a','#c9502a'][(x+y)%2]; g.fillRect(x*T+((x*5)%12),y*T+((y*3)%12),2,1); } }
  // manchas suaves para que el pasto no sea plano
  for(let y=0;y<MH;y++) for(let x=0;x<MW;x++){ if(z.WATER[y][x]||z.PATH[y][x]) continue; const n=Math.sin(x*.55+z.seed)*Math.cos(y*.47-z.seed*.3)+Math.sin((x+y)*.23);
    if(n>1.1&&!z.DECO[y][x]&&!z.SOLID[y][x]){ g.fillStyle='rgba(255,255,220,.35)'; g.fillRect(x*T+((x*7)%11),y*T+((y*5)%9),1,1); g.fillRect(x*T+((x*3)%13),y*T+((y*11)%12)+2,1,1); } }
  for(const [x,y] of z.shells||[]){ const X0=x*T+5, Y0=y*T+6; g.fillStyle='#ffd6e0'; g.fillRect(X0,Y0,6,4); g.fillStyle='#ff9cb8'; g.fillRect(X0+1,Y0+1,1,3); g.fillRect(X0+3,Y0+1,1,3); g.fillStyle='#fff'; g.fillRect(X0+2,Y0,2,1); }
  for(const [x,y] of z.lilies||[]){ const X0=x*T+3, Y0=y*T+5; g.fillStyle='#2f8a4a'; g.beginPath(); g.ellipse(X0+5,Y0+4,5,3.5,0,0,7); g.fill(); g.fillStyle='#57c77a'; g.beginPath(); g.ellipse(X0+5,Y0+3.5,4,2.8,0,0,7); g.fill();
    g.fillStyle='#2f8a4a'; g.fillRect(X0+5,Y0+1,1,3); if((x+y)%2){ g.fillStyle='#ffc4d8'; g.fillRect(X0+3,Y0+2,2,2); g.fillStyle='#fff'; g.fillRect(X0+3,Y0+2,1,1); } }
  const wet=(x,y)=>x<0||y<0||x>=MW||y>=MH||(z.WATER[y][x]&&!z.DOCK[y][x]);
  z.ripples=[]; for(let y=0;y<MH;y++) for(let x=0;x<MW;x++) if(wet(x,y)&&wet(x-1,y)&&wet(x+1,y)&&wet(x,y-1)&&wet(x,y+1)&&Math.random()<.12) z.ripples.push([x,y,Math.random()*4]);
  return c;
}

// ---------- ambiente ----------
const FX = [...Array(18)].map(() => ({x:Math.random()*VW, y:Math.random()*200, v:6+Math.random()*10, s:Math.random()*6}));
const isNight = () => { const h=new Date().getHours(); return h>=20||h<6; };
function hourTint(){ const h=new Date().getHours()+new Date().getMinutes()/60;
  if(h>=20||h<5.5) return {c:'rgba(40,60,150,.13)', night:1}; if(h>=18) return {c:'rgba(255,140,70,.09)'}; if(h<7) return {c:'rgba(255,190,150,.07)'}; return null; }
let tint = hourTint(); setInterval(()=>tint=hourTint(), 60000);
const WX = () => Z.dry||Z.snow ? 'sun' : weatherOf(today());
const RAIN = [...Array(70)].map(()=>({x:Math.random()*260, y:Math.random()*240, v:150+Math.random()*80}));

// ---------- dibujo ----------
// cuánto hay que bajar cada dibujo para que los pies queden sobre la casilla donde está parado
const DOWN=c=>c.vend?0:c.cf32?4:(c.cf||(c===P&&IMG.karolcf))?8:0;
function drawChar(c, cx, cy){
  const img=c.mate?1:IMG[c.sheet]||(c.animal?IMG.chicken:null); if(!img) return;
  if(c.mate&&mateSheet(c.mon)?.width>64){ const im=mateSheet(c.mon), fs=im.width/4, col={d:0,u:1,l:2,r:3}[c.dir]||0; X.drawImage(im,col*fs,(Math.floor(anim*(c.mv?8:3))%4)*fs,fs,fs,H2(c.px-cx+8-fs/2),H2(c.py-cy+14-fs),fs,fs); return; }
  if(c.mate){ const im=mateSheet(c.mon); if(!im) return; const col={d:0,u:1,l:2,r:3}[c.dir]||0, fr=Math.floor(anim*(c.mv?8:3))%4, x0=H2(c.px-cx), y0=H2(c.py-cy)-2+(c.mv?0:Math.round(Math.sin(anim*3)));
    X.fillStyle='rgba(0,0,0,.2)'; X.fillRect(x0+3,H2(c.py-cy)+13,10,2); X.drawImage(im,col*16,fr*16,16,16,x0,y0,16,16); return; }
  if(c.animal&&(c.sheet==='camel'||c.sheet==='snail')&&IMG.cf_a_camel){ const cam=c.sheet==='camel', im=cam?IMG.cf_a_camel:IMG.cf_a_snail, fw=cam?48:32, row=c.mv?(cam?1:3):0, n=cam?(c.mv?6:2):2, fr=Math.floor(anim*(c.mv?7:2))%n, x0=H2(c.px-cx+8-fw/2), y0=H2(c.py-cy-(cam?16:12)), fl=cam?c.flip:!c.flip;
    if(fl){ X.save(); X.translate(x0+fw,y0); X.scale(-1,1); X.drawImage(im,fr*fw,row*32,fw,32,0,0,fw,32); X.restore(); } else X.drawImage(im,fr*fw,row*32,fw,32,x0,y0,fw,32); return; }
  if(c.animal&&c.sheet==='reindeer'&&IMG.cf_x_reindeer){ const row=c.mv?1:0, n=c.mv?6:2, fr=Math.floor(anim*(c.mv?8:2))%n, x0=H2(c.px-cx-24), y0=H2(c.py-cy-40);
    if(c.flip){ X.save(); X.translate(x0+64,y0); X.scale(-1,1); X.drawImage(IMG.cf_x_reindeer,fr*64,row*64,64,64,0,0,64,64); X.restore(); } else X.drawImage(IMG.cf_x_reindeer,fr*64,row*64,64,64,x0,y0,64,64); return; }
  if(c.animal&&{chicken:1,duck:1,frog:1,swan:1}[c.sheet]&&IMG['cf_a_'+c.sheet]){ const im=IMG['cf_a_'+c.sheet], st=Math.floor(anim/5+(c.hx||0)*1.7+(c.hy||0))%4, a={chicken:[[0,2,2],[1,6,9],[2,8,7],[0,2,2]],duck:[[0,2,2],[1,6,9],[5,8,4],[0,2,2]],swan:[[0,2,2],[1,6,8],[5,8,4],[0,2,2]],frog:[[0,2,2],[1,8,12],[2,10,8],[1,8,6]]}[c.sheet], [row,n,sp_]=c.mv?a[1]:st===1?a[2]:st===2&&c.sheet==='frog'?a[3]:a[0], fr=Math.floor(anim*sp_+(c.hx||0))%n, x0=H2(c.px-cx-8), y0=H2(c.py-cy-14), fl=c.sheet==='frog'?!c.flip:c.flip;
    if(fl){ X.save(); X.translate(x0+32,y0); X.scale(-1,1); X.drawImage(im,fr*32,row*32,32,32,0,0,32,32); X.restore(); } else X.drawImage(im,fr*32,row*32,32,32,x0,y0,32,32); return; }
  if(c.animal&&IMG['cf_a_'+c.sheet]&&useCF(Z)){ const im=IMG['cf_a_'+c.sheet], ch=c.sheet==='chicken'||c.sheet==='duck', row=c.mv?(ch?1:4):(ch?0:1), n=c.mv?(ch?6:8):2, fr=Math.floor(anim*(c.mv?8:2))%n, x0=H2(c.px-cx-8), y0=H2(c.py-cy-14);
    if(c.flip){ X.save(); X.translate(x0+32,y0); X.scale(-1,1); X.drawImage(im,fr*32,row*32,32,32,0,0,32,32); X.restore(); } else X.drawImage(im,fr*32,row*32,32,32,x0,y0,32,32); return; }
  if(c.animal||c.pet){ const fw=img.width/2, fh=img.height, fr=(c.mv?Math.floor(anim*6):Math.floor(anim*1.5))%2;
    const x0=H2(c.px-cx+(16-fw)/2), y0=H2(c.py-cy+(16-fh));
    X.fillStyle='rgba(0,0,0,.2)'; X.fillRect(x0+3,y0+fh-3,fw-6,2);
    if(c.flip){ X.save(); X.translate(x0+fw,y0); X.scale(-1,1); X.drawImage(img,fr*fw,0,fw,fh,0,0,fw,fh); X.restore(); }
    else X.drawImage(img,fr*fw,0,fw,fh,x0,y0,fw,fh);
    if(c.pet&&c.love>0) X.drawImage(IMG.heart,x0+1,y0-13);
    return; }
  if(c===P&&IMG.karolcf){ const r0={d:0,l:1,r:1,u:2}[c.dir]||0, row=(c.mv?3:0)+r0, fr=Math.floor(anim*(c.mv?10:5))%6, x0=H2(c.px-cx-24), y0=H2(c.py-cy-26);
    if(RT.inv>0&&Math.floor(RT.inv*16)%2) return;
    if(c.dir==='l'){ X.save(); X.translate(x0+64,y0); X.scale(-1,1); X.drawImage(IMG.karolcf,fr*64,row*64,64,64,0,0,64,64); X.restore(); } else X.drawImage(IMG.karolcf,fr*64,row*64,64,64,x0,y0,64,64);
    drawAcc(X,x0+22,y0+18+(fr%2),c.dir); return; }
  if(c.spr){ const s=SPR[c.spr]; X.drawImage(IMG.cf_t_atlas,s[0]+(Math.floor(anim*3)%s[4])*s[2],s[1],s[2],s[3],H2(c.px-cx+8-s[2]/2),H2(c.py-cy+15-s[3]),s[2],s[3]); return; }
  if(c.mon){ const fs=img.width/4; X.drawImage(img,0,(Math.floor(anim*4)%4)*fs,fs,fs,H2(c.px-cx+8-fs/2),H2(c.py-cy+14-fs),fs,fs); return; }
  if(c.fs){ const fs=c.fs, r0={d:0,l:1,r:1,u:2}[c.dir]||0, row=(c.mv?3:0)+r0, fr=Math.floor(anim*(c.mv?10:4))%(c.mv?6:4), x0=H2(c.px-cx+8-fs/2), y0=H2(c.py-cy+(fs===48?-19:-12));
    if(c.dir==='l'){ X.save(); X.translate(x0+fs,y0); X.scale(-1,1); X.drawImage(img,fr*fs,row*fs,fs,fs,0,0,fs,fs); X.restore(); } else X.drawImage(img,fr*fs,row*fs,fs,fs,x0,y0,fs,fs); return; }
  if(c.cf32){ const r0={d:0,l:1,r:1,u:2}[c.dir]||0, row=(c.mv?3:0)+r0, fr=Math.floor(anim*(c.mv?10:5))%4, x0=H2(c.px-cx-8), y0=H2(c.py-cy-14+DOWN(c));
    if(c.dir==='l'){ X.save(); X.translate(x0+32,y0); X.scale(-1,1); X.drawImage(img,fr*32,row*32,32,32,0,0,32,32); X.restore(); } else X.drawImage(img,fr*32,row*32,32,32,x0,y0,32,32); return; }
  if(c.cf){ const r0={d:0,l:1,r:1,u:2}[c.dir]||0, row=(c.mv?3:0)+r0, fr=Math.floor(anim*(c.mv?10:5))%6, x0=H2(c.px-cx-24), y0=H2(c.py-cy-34+DOWN(c));
    if(c.dir==='l'){ X.save(); X.translate(x0+64,y0); X.scale(-1,1); X.drawImage(img,fr*64,row*64,64,64,0,0,64,64); X.restore(); } else X.drawImage(img,fr*64,row*64,64,64,x0,y0,64,64); return; }
  const col={d:0,u:1,l:2,r:3}[c.dir], rows=img.height/16, fr=(c===P&&RT.swing>0&&Z.dun&&rows>4)?4:c.mv?Math.floor(anim*8)%4%rows:0;
  const x0=H2(c.px-cx), y0=H2(c.py-cy)-3;
  X.fillStyle='rgba(0,0,0,.22)'; X.fillRect(x0+3,y0+15,10,3);
  if(c!==P&&!c.mv&&fr===0&&Math.sin(anim*2.2+(c.tx||0)*1.7)>.55){ X.drawImage(img,col*16,0,16,15,x0,y0+1,16,15); X.drawImage(img,col*16,15,16,1,x0,y0+15,16,1); return; }
  if(c===P&&RT.inv>0&&Math.floor(RT.inv*16)%2) return;
  X.drawImage(img,col*16,fr*16,16,16,x0,y0,16,16);
  if(c===P) drawAcc(X,x0,y0+(fr%2),c.dir);
}
function drawGacha(x,y){ // máquina de cápsulas dibujada a mano
  X.fillStyle='rgba(0,0,0,.22)'; X.fillRect(x+2,y+14,12,3);
  X.fillStyle='#3a2a2a'; X.fillRect(x+2,y-9,12,23); X.fillStyle='#e5395b'; X.fillRect(x+3,y+3,10,10); X.fillStyle='#ff6b81'; X.fillRect(x+3,y+3,10,2);
  X.fillStyle='#dff3ff'; X.fillRect(x+3,y-8,10,10); const cols=['#ffd34d','#5bb6ff','#57c77a','#b78cff','#ff9cc8'];
  for(let i=0;i<6;i++){ X.fillStyle=cols[i%5]; X.fillRect(x+4+(i%3)*3,y-6+Math.floor(i/3)*4+(Math.sin(anim*2+i)>.8?-1:0),2,2); }
  X.fillStyle='#fff'; X.fillRect(x+4,y-7,1,3); X.fillStyle='#3a2a2a'; X.fillRect(x+6,y+7,4,3); X.fillStyle='#ffd34d'; X.fillRect(x+7,y+8,2,1); }
const FILLP={};
function fillPat(){ if(Z.id in FILLP) return FILLP[Z.id]; let c=null;
  if(!Z.indoor&&!Z.dun&&!Z.dark&&IMG.nature){ c=document.createElement('canvas'); c.width=64; c.height=32; const q=c.getContext('2d');
    if(Z.WATER[MH-1]?.filter(Boolean).length>MW/2&&groundCache[Z.id]){ q.drawImage(groundCache[Z.id],0,MH*T-32,64,32,0,0,64,32); }
    else { q.fillStyle=Z.ground==='dark'?'#2f5a2c':'#3f7a3a'; q.fillRect(0,0,64,32); const im=Z.id==='forest'?IMG.natureA||IMG.nature:IMG.nature; q.drawImage(im,...PIECE.treeRound,0,0,32,32); q.drawImage(IMG.nature,...PIECE.treePine,32,0,32,32); } }
  return FILLP[Z.id]=c?X.createPattern(c,'repeat'):null; }
function blitGround(cx,cy){ const gc=groundCache[Z.id]; if(!gc) return;
  const out=cy<0||cy+VH+1>gc.height||cx<0||cx+VW+1>gc.width;
  if(out){ X.fillStyle={light:'#4f8a3c',dark:'#36602f',sand:'#e3c48a'}[Z.ground]||'#141020'; X.fillRect(0,0,VW+1,VH+1); }
  const sx=Math.max(0,cx), sy=Math.max(0,cy), ex=Math.min(gc.width,cx+VW+1), ey=Math.min(gc.height,cy+VH+1); if(ex>sx&&ey>sy) X.drawImage(gc,sx,sy,ex-sx,ey-sy,sx-cx,sy-cy,ex-sx,ey-sy);
  if(out&&!Z.indoor&&!Z.dun&&!Z.dark&&cy+VH+1>gc.height){ const mh=gc.height;
    // el suelo sigue: se repite la última fila del mapa (pasto, camino o mar)
    for(let y=mh;y<cy+VH+1;y+=T) X.drawImage(gc,sx,mh-T,ex-sx,T,sx-cx,y-cy,ex-sx,T);
    const sea=Z.WATER[MH-1].filter(Boolean).length>MW/2; if(sea) return;
    const open=[]; for(let x=0;x<MW;x++) if(Z.PATH[MH-1][x]||Z.DOCK[MH-1][x]) open.push(x*T);
    const TF={desert:['palm','cac2','palm2','cac4','drock'],volcano:['vr4','vr8','vtree1','vr6'],shroom:['mp0','mb0','mr0','mn0','mb2','mr2'],haunt:['ht00','ht01','ht10','ht02','ht11'],cherry:['ct00','ct01','ct20'],orcs:['ot00','dead','ot20'],cloud:['nt00','nt01','nt20']}[Z.theme];
    const kinds=Z.id==='forest'||Z.snow?['treePine','treeRound','treePine']:['treeRound','treePine','treeCherry','treeLime'];
    for(let r=0;mh-10+r*20<cy+VH+8;r++){ const y=mh-10+r*20;
      for(let x=-24+(r%2)*16;x<MW*T+8;x+=30){ if(open.some(px=>x+30>px-6&&x<px+T+6)) continue; if(x-cx<-34||x-cx>VW+2) continue;
        const h=(x*7+r*13)&1023, k=kinds[h%kinds.length], im=(Z.autumn||Z.id==='forest'&&h%3===0)&&IMG.natureA?IMG.natureA:IMG.nature;
        if(TF){ const s=SPR[TF[h%TF.length]]; X.drawImage(IMG.cf_t_atlas,s[0],s[1],s[2],s[3],x-cx+16-(s[2]>>1),y-cy+34-s[3],s[2],s[3]); } else if(useCF(Z)) cfTree({s:PIECE[k],x,y,img:im===IMG.natureA?'natureA':'nature'},cx,cy,0); else X.drawImage(im,...PIECE[k],x-cx,y-cy,32,32); } } } }
function camera(){ const c=camera0(); if(RT.shake>0&&Z.dun){ c[0]+=Math.round((Math.random()-.5)*4); c[1]+=Math.round((Math.random()-.5)*4); } return c; }
function camera0(){ if(Z.indoor) return [Math.round((Z.cw*T-VW)/2), Math.round(Math.min(0,(Z.ch*T-VHV)/2))];
  if(Z.dun||Z.dark) return [H2(Math.max(0,Math.min(MW*T-VW,P.px+8-VW/2))), H2(Math.max(-50,Math.min(MH*T-VHV,P.py+8-VHV*.55)))];
  { const mh=MH*T, cx=H2(Math.max(0,Math.min(MW*T-VW,P.px+8-VW/2))), cy=mh<=VHV?Math.round((mh-VHV)/2):H2(Math.max(0,Math.min(mh-VHV,P.py+8-VHV/2))); return [cx,cy]; } return [H2(Math.max(0,Math.min(MW*T-VW,P.px+8-VW/2))), H2(Math.max(0,Math.min(MH*T-VH,P.py+8-VH/2)))]; }
const FRAMES={ginger:['#5a2418','#e23b46','#fff4ee'],sand:['#7a4a26','#c98f55','#e8bd84'],rock:['#241a26','#4a3c4c','#6a5a68'],tent:['#4a2810','#8a5630','#b57a48']};
function roomFrame(cx,cy){ const f=FRAMES[Z.look]||['#2e1710','#7a4426','#a8683c'], x=-cx, y=-cy, w=Z.cw*T, h=Z.ch*T; X.fillStyle='rgba(0,0,0,.35)'; X.fillRect(x-9,y-6,w+18,h+20); X.fillStyle=f[0]; X.fillRect(x-9,y-9,w+18,h+18); X.fillStyle=f[1]; X.fillRect(x-8,y-8,w+16,h+16);
  if(Z.look==='ginger'){ X.fillStyle=f[2]; for(let i=-8;i<w+8;i+=8){ X.fillRect(x+i,y-8,4,7); X.fillRect(x+i+4,y+h+1,4,7); } for(let j=-4;j<h+4;j+=8){ X.fillRect(x-8,y+j,7,4); X.fillRect(x+w+1,y+j+4,7,4); } } else { X.fillStyle=f[2]; X.fillRect(x-7,y-7,w+14,2); X.fillRect(x-7,y-7,2,h+14); X.fillRect(x+w+5,y-7,2,h+14); }
  X.fillStyle=f[0]; X.fillRect(x-1,y-1,w+2,h+2); const e=Z.EXIT; if(e){ X.fillStyle='#120c12'; X.fillRect(x+e.xs[0]*T-2,y+h,e.xs.length*T+4,10); X.fillStyle='#8fd0a0'; X.fillRect(x+e.xs[0]*T+4,y+h+1,e.xs.length*T-8,6); } }
function roomGlow(cx,cy){ if(!Z.glow) return; X.save(); X.globalCompositeOperation='lighter'; Z.glow.forEach(([a,b,r],i)=>{ const q=r+Math.sin(anim*7+i*2)*2, x=a-cx, y=b-cy, s=X.createRadialGradient(x,y,2,x,y,q); s.addColorStop(0,'rgba(255,170,70,.32)'); s.addColorStop(1,'rgba(255,150,60,0)'); X.fillStyle=s; X.fillRect(x-q,y-q,q*2,q*2); }); X.restore();
  if(Z.look==='ginger') for(let x=5;x<Z.cw*T;x+=11){ const i=Math.floor(x/11), y=17+Math.round(Math.sin(x/9)*2); X.fillStyle='#3a5a30'; X.fillRect(x-cx-4,y-cy-1,9,1); X.globalAlpha=(Math.floor(anim*2)+i)%3?1:.35; X.fillStyle=['#ffd34d','#ff5a6a','#6fe08a','#6fc8ff'][i%4]; X.fillRect(x-cx,y-cy,2,3); X.globalAlpha=1; } }
// luces cercanas para la capa de luz
function gfxLights(cx,cy){ const fl=(i,a=.06)=>1-a+a*Math.sin(anim*7+i*2)+a*.6*Math.sin(anim*17+i*5), night=isNight()||WX()==='rain', warm=[1.9,1.05,.42];
  if(Z.indoor){ (Z.glow||[]).forEach(([a,b,r],i)=>GFX.light(a-cx,b-cy,r*2.3,warm.map(v=>v*.62*fl(i)))); return; }
  if(Z.dun){ [...(Z.torches||[]).map(([x,y])=>[x*T+8,y*T+6]),...Z.OBJ.filter(o=>o.img==='cf_g_obj'&&o.s[1]===26).map(o=>[o.x+8,o.y+4])].forEach(([x,y],i)=>GFX.light(x-cx,y-cy,74*fl(i,.04),warm.map(v=>v*.95*fl(i)))); GFX.light(P.px-cx+8,P.py-cy+2,70,[.35,.32,.26],20); return; }
  if(Z.dark){ GFX.light(P.px-cx+8,P.py-cy,88*fl(1,.03),[.95,.86,.62],18); return; }
  if(night){ (Z.props||[]).forEach((p,i)=>{ if(p.k==='lamp') GFX.light(p.x*T-cx+8,p.y*T-cy-8,86,warm.map(v=>v*1.15*fl(i,.03)),16); }); GFX.light(P.px-cx+8,P.py-cy+4,64,[.42,.36,.30],22); } }
function drawWorld(){ const c=camera(), cx=Math.floor(c[0]), cy=Math.floor(c[1]); CFX=c[0]-cx; CFY=c[1]-cy; X.save(); X.translate(-CFX,-CFY); try{ drawWorld0(cx,cy); }finally{ X.restore(); CFX=CFY=0; } }
function drawWorld0(cx,cy){
  if(Z.indoor){ X.fillStyle='#1d1a2b'; X.fillRect(0,0,VW+1,VH+1); roomFrame(cx,cy); X.drawImage(groundCache[Z.id],-cx,-cy); }
  else blitGround(cx,cy);
  const rf=Math.floor(anim*5);
  cfWater(cx,cy); drawLife(cx,cy);
  for(const [x,y,o] of Z.ripples) X.drawImage(IMG.ripples,((rf+Math.floor(o))%4)*16,0,16,16,x*T-cx,y*T-cy,16,16);
  drawPlots(cx,cy); if(Z.dun) drawDungeonBits(cx,cy);
  const wind=WX()==='rain'?2.2:1.15, hd=GFX.on&&mode!=='boot'; let gw=null;
  const list=[...Z.OBJ.filter(o=>!o.over).map(o=>({y:o.zy||(o.flat?-50:o.y+o.s[3]), f:()=>{ const fx=o.anim?(Math.floor(anim*o.anim.fps)%o.anim.n)*o.s[2]:0;
      if((o.img==='nature'||o.img==='natureA')&&o.s[2]===32&&o.s[3]===32&&o.s[1]===0&&useCF(Z)){ cfTree(o,cx,cy,wind); return; }
      if((o.img==='nature'||o.img==='natureA')&&o.s[2]===32&&o.s[3]===32&&!Z.indoor){ const ph=anim*1.4+o.x*.11+o.y*.07, sw=Math.round(Math.sin(ph)*wind), sw2=Math.round(Math.sin(ph-.6)*wind*.5), im=IMG[o.img];
        X.drawImage(im,o.s[0],o.s[1]+22,32,10,o.x-cx,o.y-cy+22,32,10); X.drawImage(im,o.s[0],o.s[1]+12,32,10,o.x-cx+sw2,o.y-cy+12,32,10); X.drawImage(im,o.s[0],o.s[1],32,12,o.x-cx+sw,o.y-cy,32,12); return; }
      if(!IMG[o.img]) return;
      if(o.sway){ const im=IMG[o.img], [a,b,w_,h_]=o.s, t1=Math.floor(h_*.42), t2=Math.floor(h_*.7), ph=anim*1.3+o.x*.09, s1=Math.round(Math.sin(ph)*1.2), s2=Math.round(Math.sin(ph-.5)*.6); X.drawImage(im,a,b+t2,w_,h_-t2,o.x-cx,o.y-cy+t2,w_,h_-t2); X.drawImage(im,a,b+t1,w_,t2-t1,o.x-cx+s2,o.y-cy+t1,w_,t2-t1); X.drawImage(im,a,b,w_,t1,o.x-cx+s1,o.y-cy,w_,t1); return; }
      if(o.bld&&useCF(Z)&&cfBuilding(o,cx,cy)) return;
      if(o.img==='house'&&o.s[1]===80&&o.s[2]===48&&useCF(Z)) return;
      X.drawImage(IMG[o.img],o.s[0]+fx,o.s[1],o.s[2],o.s[3],o.x-cx,o.y-cy,o.s[2],o.s[3]); }})),
    ...(Z.FENCE?Z.FENCE.flatMap((row,ty)=>row.map((v,tx)=>v?{y:ty*T+16, f:()=>drawFence(tx*T-cx,ty*T-cy,tx,ty)}:null).filter(Boolean)):[]),
    ...(Z.props||[]).map(p=>({y:(p.y+(p.h||1))*T, f:()=>drawProp(p,cx,cy)})),
    ...Z.chests.map(c=>({y:c.ty*T+16, f:()=>X.drawImage(IMG.chest,S.chests[c.id]?16:0,0,16,16,c.tx*T-cx,c.ty*T-cy,16,16)})),
    ...(Z.id==='home'?placed().map(f=>{ const im=IMG['f_'+f.id], x0=Math.round(f.at[0]*T-cx), y0=Math.round(f.at[1]*T-cy); return {y:f.wall?-99:y0+im.height, f:()=>X.drawImage(im,x0,y0)}; }):[]),
    ...(Z.GACHA?[{y:+Z.GACHA.split(',')[1]*T+16, f:()=>{ const [gx,gy]=Z.GACHA.split(',').map(Number); drawGacha(gx*T-cx,gy*T-cy); }}]:[]),
    ...[...chars(), ...(PET?[PET]:[]), ...(MATE?[MATE]:[])].map(c=>({y:c.py+16, f:()=>drawChar(c,cx,cy)}))];
  worldFx(cx,cy,1/60);
  list.sort((a,b)=>a.y-b.y);
  if(hd){ const out=!Z.indoor&&!Z.dun&&!Z.dark, wat=out&&Z.WATER?.some(r=>r.some(Boolean)), rn=out&&WX()==='rain'; gw=GFX.begin(VW,VH,Z,CFX,CFY,wat); gw.cx=cx+CFX; gw.cy=cy+CFY;
    for(const l of list){ const y0=l.y-cy; if(l.y<=-50||y0<-20||y0>VH+90) continue; X=GFX.lay(y0); l.f(); if((wat||rn)&&y0<VH){ X=GFX.flip(y0); l.f(); } }
    X=GFX.objects(KK,CFX,CFY,cv); }
  list.forEach(l=>l.f());
  for(const c of [P,...Z.npcs, ...(PET?[PET]:[])]){ const tx=Math.round(c.px/T), ty=Math.round(c.py/T), v=Z.TALL[ty]?.[tx]; if(v){ const tc=Z.theme==='shroom'?SHTALL():useCF(Z)?cfTall(v):(TALLC[v]||TALLC[1]); X.drawImage(tc,0,9,T,7,tx*T-cx,ty*T+9-cy,T,7); } }
  for(const [a,b,c,d] of Z.bunting||[]){ const x1=a*T-cx, y1=b*T-cy, x2=c*T-cx, y2=d*T-cy, n=Math.max(2,Math.round(Math.hypot(x2-x1,y2-y1)/8)), sag=Math.abs(y2-y1)<4?8:0;
    X.strokeStyle='#4a2810'; X.lineWidth=1; X.beginPath(); for(let i=0;i<=n;i++){ const t=i/n, px=x1+(x2-x1)*t, py=y1+(y2-y1)*t+Math.sin(t*Math.PI)*sag; if(i) X.lineTo(px,py); else X.moveTo(px,py); } X.stroke();
    for(let i=0;i<n;i++){ const t=(i+.5)/n, px=Math.round(x1+(x2-x1)*t), py=Math.round(y1+(y2-y1)*t+Math.sin(t*Math.PI)*sag), fl=Math.round(Math.sin(anim*4+i)*1); X.fillStyle=['#e5395b','#ffd34d','#e8892a','#57c77a'][i%4]; X.fillRect(px-2+fl,py,5,2); X.fillRect(px-1+fl,py+2,3,2); X.fillRect(px+fl,py+4,1,1); } }
  Z.OBJ.filter(o=>o.over&&!(o.img==='house'&&useCF(Z))).forEach(o=>X.drawImage(IMG[o.img],o.s[0],o.s[1],o.s[2],o.s[3],o.x-cx,o.y-cy,o.s[2],o.s[3]));
  drawStory(cx,cy);
  if(!Z.indoor&&mode!=='boot'){ for(const L of Z.labels||[]){ const x=L.x-cx, y=L.y-cy; if(x<-50||x>VW+50||y<-10||y>VH+10) continue; const a=tx(L.s), es=a[2].split(/[:.]/)[0].replace(' de la mamá de Jiwoo','');
      tag(`${esc(a[0])}<small>${esc(es)}</small>`,x,y,false,false,'place'); }
    { const L=(Z.labels||[]).find(l=>l.school); if(L&&S.lesson[LG]!==today()) X.drawImage(IMG.excl,Math.round(L.x-cx-IMG.excl.width/2),Math.round(L.y-cy-30+Math.sin(anim*3)*1.5)); } }
  for(const n of Z.npcs){ const bx=Math.round(n.px-cx+1), by=Math.round(n.py-cy-17+DOWN(n)+Math.sin(anim*3));
    if(n.heartT>0){ n.heartT-=1/60; X.fillStyle='#fff'; X.fillRect(bx+1,by-1,12,11); X.fillStyle='#3a2a2a'; X.fillRect(bx+1,by-2,12,1); X.fillRect(bx+1,by+10,12,1); X.fillRect(bx,by-1,1,11); X.fillRect(bx+13,by-1,1,11); X.fillRect(bx+5,by+11,3,2); X.drawImage(IMG.heart,bx+3,by+1); continue; }
    const sq=sideOf(n.name.es);
    if((n.quest&&questReady())||(n.teacher&&S.lesson[LG]!==today())||(n.fisher&&!S.rod)||(sq&&!S.side[sq.id]&&(sideMet(sq)||!S.sideSeen[sq.id]))) X.drawImage(IMG.excl,bx,by);
    else if(n.story&&n.story!=='haru'&&!(n.story==='witch'&&FL(S,'brew'))) X.drawImage(IMG.excl,bx,by);
    else if(!S.talked[Z.id+n.name.es]&&!n.mv&&!n.teacher) X.drawImage(IMG.dots,bx,by); }
  if(hd){ X=X2; X.save(); X.setTransform(1,0,0,1,0,0); X.drawImage(GFX.oc,0,0); X.restore(); gfxLights(cx,cy); }
  skyFx(cx,cy,1/60); lifeAir(cx,cy,1/60);
  if(Z.tint){ X.fillStyle=Z.tint; X.fillRect(0,0,VW+1,VH+1); }
  if(tint&&!hd&&!Z.indoor&&!Z.dun&&!Z.dark){ X.fillStyle=tint.c; X.fillRect(0,0,VW+1,VH+1); }
  if(hd){ if(Z.look==='ginger') roomGlow(cx,cy); } else if(!Z.indoor) lampGlow(cx,cy); else roomGlow(cx,cy);
  if(WX()==='rain'&&!Z.indoor&&!Z.dun&&!Z.dark){ if(!hd){ X.fillStyle='rgba(40,60,110,.16)'; X.fillRect(0,0,VW+1,VH+1); } X.strokeStyle='rgba(200,220,255,.55)'; X.lineWidth=1; X.beginPath();
    for(const r of RAIN){ r.y+=r.v/60; r.x-=r.v/240; if(r.y>VH){ r.y=-8; r.x=Math.random()*(VW+40); } X.moveTo(Math.round(r.x)+.5,Math.round(r.y)); X.lineTo(Math.round(r.x)-1.5,Math.round(r.y)+5); } X.stroke(); }
  if((Z.fx==='petals'||Z.fx==='fireflies')&&!tint?.night&&WX()!=='rain'){ const L=IMG[Z.fx==='petals'?'leafpink':'leaf']; FX.slice(0,Z.fx==='petals'?12:8).forEach((p,i)=>{ p.y+=p.v/90; p.x+=Math.sin(anim+p.s)*.35; if(p.y>VH){p.y=-8;p.x=Math.random()*VW;} X.drawImage(L,(Math.floor(anim*6+i)%9)*8,0,8,7,Math.round(p.x),Math.round(p.y),8,7); }); }
  if(!Z.indoor&&!Z.dun&&!Z.dark&&(tint?.night||Z.fx==='fireflies')){ FX.forEach(p=>{ const x=Math.round((p.x+Math.sin(anim*.7+p.s)*14+VW)%VW), y=Math.round((p.y+Math.cos(anim*.5+p.s*2)*10+VH)%VH);
    if(Math.sin(anim*2+p.s*3)>-.2){ X.fillStyle='rgba(255,240,120,.35)'; X.fillRect(x-1,y-1,3,3); X.fillStyle='#fff7a8'; X.fillRect(x,y,1,1); } }); }
  if(!Z.indoor&&!Z.dark&&!tint?.night&&WX()!=='rain'){ for(let i=0;i<(useCF(Z)?0:5);i++){ const t=anim*.35+i*1.7, x=Math.round(((Math.sin(t*.7+i)*.5+.5)*VW+i*40)%VW), y=Math.round(20+((Math.cos(t*.5+i*2)*.5+.5)*(VH-40))), w=Math.sin(anim*14+i)>0;
      X.fillStyle=['#ffe08a','#ffffff','#ffb3c6','#9fd8ff','#c8a8ff'][i%5]; X.fillRect(x-(w?2:1),y,w?2:1,2); X.fillRect(x+1,y,w?2:1,2); X.fillStyle='#3a2a2a'; X.fillRect(x,y,1,2); } }
  if(Z.id==='lake'&&!tint?.night){ X.fillStyle='#3a3550'; for(let i=0;i<3;i++){ const x=Math.round((anim*12+i*90)%(VW+40))-20, y=Math.round(24+i*18+Math.sin(anim+i)*3), f=Math.sin(anim*8+i)>0; X.fillRect(x-2,y-(f?1:0),2,1); X.fillRect(x,y,1,1); X.fillRect(x+1,y-(f?1:0),2,1); } }
  if(Z.fx==='sparkle'){ X.fillStyle='rgba(255,255,255,.85)'; for(const [x,y,o] of Z.ripples) if(Math.sin(anim*2+o*7)>.93) X.fillRect(x*T-cx+8,y*T-cy+5,1,1); }
  if(Z.BOSS){ const b=GYMS[Z.BOSS.gym], im=IMG[b.final?'b_dark':'b_'+b.boss]||IMG['b_'+b.boss], fr=Math.floor(anim*6)%b.frames, dw=Math.min(48,b.size), bx=Z.BOSS.x*T-cx+16-dw/2, by=Z.BOSS.y*T-cy+14-dw+Math.round(Math.sin(anim*2)*2);
    X.fillStyle='rgba(0,0,0,.25)'; X.beginPath(); X.ellipse(Z.BOSS.x*T-cx+16,Z.BOSS.y*T-cy+14,14,4,0,0,7); X.fill(); X.drawImage(im,fr*b.size,0,b.size,b.size,Math.round(bx),Math.round(by),dw,dw); }
  if(Z.dark) drawDark(cx,cy);
  if(Z.dun) dungeonLight(cx,cy);
  if(Z.dun){ drawCombatFx(cx,cy); drawLive(cx,cy); }
  if(mode==='fish') drawFishing(cx,cy);
  if(fadeA>0){ const px=P.px+8-cx, py=P.py+6-cy, R=Math.hypot(Math.max(px,VW-px),Math.max(py,VH-py))*(1-fadeA);
    X.fillStyle='#0d0a14'; X.beginPath(); X.rect(0,0,VW,VH); if(R>1) X.arc(px,py,R,0,Math.PI*2,true); X.fill('evenodd'); }
}

const darkC=document.createElement('canvas'), darkX=darkC.getContext('2d');
function drawDark(cx,cy){ darkC.width=VW+1; darkC.height=VH+1; darkX.fillStyle='rgba(10,4,18,.8)'; darkX.fillRect(0,0,VW+1,VH+1); darkX.globalCompositeOperation='destination-out';
  const hole=(x,y,r,a)=>{ const g=darkX.createRadialGradient(x,y,r*.2,x,y,r); g.addColorStop(0,`rgba(0,0,0,${a})`); g.addColorStop(1,'rgba(0,0,0,0)'); darkX.fillStyle=g; darkX.fillRect(x-r,y-r,r*2,r*2); };
  hole(P.px-cx+8,P.py-cy+6,80+Math.sin(anim*3)*2,1);
  for(const [x,y,,r] of Z.glows||[]) hole(x*T-cx+8,y*T-cy+8,(r||22)+Math.sin(anim*2+x)*2,.85);
  if(Z.BOSS) hole(Z.BOSS.x*T-cx+16,Z.BOSS.y*T-cy-8,40,.9);
  darkX.globalCompositeOperation='source-over'; X.drawImage(darkC,0,0);
  for(const [x,y,c] of Z.glows||[]) if(Math.sin(anim*3+x*y)>.6){ X.fillStyle=c; X.fillRect(x*T-cx+7,y*T-cy+3,2,2); } }

// ---------- diálogos ----------
let dlgQ=[], dlgEnd=null;
const line = (name, faceUrl, t) => ({name, face:faceUrl, ko:t[0], rom:t[1], es:t[2]});
const K = key => line('카롤 · Karol', KAROL, tx(PH[key]));
const KT = t => line('카롤 · Karol', KAROL, t);
function talk(list, end){ dlgQ=list.slice(); dlgEnd=end||null; mode='dialog'; nextLine(); }
function nextLine(){ const l=dlgQ.shift();
  if(!l){ $('dlg').hidden=true; mode='world'; const e=dlgEnd; dlgEnd=null; if(e) e(); return; }
  $('dlg').hidden=false; $('dface').src=l.face||KAROL; $('dface').hidden=l.face===null; $('dname').textContent=l.name||'';
  $('dko').textContent=l.ko||''; $('drom').textContent=l.rom||''; $('dsay').hidden=!l.ko; typeText($('des'),l.es||'');
  const d=$('dlg'); d.classList.remove('nl'); void d.offsetWidth; d.classList.add('nl');
  if(l.ko) say(l.ko); }
let TW=null;
function typeText(el,txt){ if(TW) clearInterval(TW.iv); el.textContent=''; let i=0; TW={el,txt,iv:setInterval(()=>{ i+=2; el.textContent=txt.slice(0,i); if(i>=txt.length){ clearInterval(TW.iv); TW=null; } },22)}; }
function finishType(){ if(!TW) return false; clearInterval(TW.iv); TW.el.textContent=TW.txt; TW=null; return true; }
function toast(t){ const e=$('toast'); e.textContent=t; e.hidden=false; toastT=2.4; }
let hudCoins=null;
function flyCoins(n){ const ov=document.querySelector('#scr .ov'), hb=$('hud').querySelector('img'); if(!ov||!hb||$('hud').hidden) return; const r0=ov.getBoundingClientRect(), r1=hb.getBoundingClientRect();
  const sx=(P.px+8-camera()[0])/VW*r0.width, sy=(P.py+4-camera()[1])/VH*r0.height, tx=r1.left-r0.left, ty=r1.top-r0.top;
  for(let i=0;i<Math.min(8,Math.max(2,Math.ceil(n/10)));i++){ const c=document.createElement('img'); c.src='assets/ui/coin.png'; c.className='flyc'; ov.appendChild(c);
    const dx=(Math.random()-.5)*60, dy=-20-Math.random()*30;
    c.animate([{transform:`translate(${sx}px,${sy}px) scale(.6)`,opacity:0},{transform:`translate(${sx+dx}px,${sy+dy}px) scale(1.3)`,opacity:1,offset:.35},{transform:`translate(${tx}px,${ty}px) scale(.9)`,opacity:1}],{duration:750+i*70,easing:'cubic-bezier(.5,0,.6,1)',delay:i*45}).onfinish=()=>{ c.remove(); const b=$('hud').querySelector('b'); if(b){ b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); } }; } }
let hudQ=false; function updHud(){ if(hudQ) return; hudQ=true; queueMicrotask(()=>{ hudQ=false; paintHud(); }); }
function paintHud(){ const l=lvlOf(S.xp); if(hudCoins!=null&&S.coins>hudCoins&&mode!=='boot'&&mode!=='battle'&&!Z.dun) setTimeout(()=>flyCoins(S.coins-hudCoins0),30); const hudCoins0=hudCoins??S.coins; hudCoins=S.coins;
  $('hud').innerHTML=`<img src="assets/ui/coin.png" alt=""><b>${S.coins}</b><span>${uw('level')}</span><b>${l}</b><span>${uw('guardians')}</span><b>${S.caught.length}/${MON.length}</b><span>🏅</span><b>${S.medals.length}</b>${S.daily?`<span>📅</span><b>${S.daily.tasks.filter(k=>k.p>=k.n).length}/3</b>`:''}`; }

// ---------- experiencia, misiones ----------
function levelUp(lv,c){ if(['battle','trans','fade','dialog'].includes(mode)){ setTimeout(()=>levelUp(lv,c),400); return; } sfx('levelup'); const e=$('lvup'); e.innerHTML=`<b>${LG==='en'?'LEVEL UP!':'레벨 업!'}</b><span>¡Subiste al nivel ${lv}! · +${c} 💰</span>${Array.from({length:12},(_,i)=>`<i style="--a:${i*30}deg;animation-delay:${i*.02}s"></i>`).join('')}`; e.hidden=false; e.classList.remove('go'); void e.offsetWidth; e.classList.add('go'); clearTimeout(e._t); e._t=setTimeout(()=>e.hidden=true,2600); }
function gainXP(n){ const before=lvlOf(S.xp); S.xp=(S.xp||0)+n; const after=lvlOf(S.xp);
  if(after>before){ const c=after*15; S.coins+=c; setTimeout(()=>levelUp(after,c),400); }
  updHud(); }
// dos caminos: la historia (nivel 1) y el mundo nuevo (nivel 2). Se muestra el del lugar donde estás
const q2on=()=>S.q2<QUESTS2.length&&(Z?.reg===2||Z?.dun&&ZONES[Z.dun.from]?.reg===2||ZONES[Z?.EXIT?.to]?.reg===2||FL(S,'name')&&S.q>=22), curQ=()=>q2on()?QUESTS2[S.q2]:QUESTS[S.q];
const quest2Ready=()=>(S.keys.k2||FL(S,'name')&&S.q>=22)&&S.q2<QUESTS2.length&&QUESTS2[S.q2].done(S);
function checkQuest2(){ if(!quest2Ready()) return; const c0=QUESTS2[S.q2].c; let sum=0; while(quest2Ready()){ sum+=QUESTS2[S.q2].coins; S.q2++; }
  S.coins+=sum; sfx('levelup'); toast(`¡Misión cumplida! +${sum} monedas`); updHud(); save(); const n=QUESTS2[S.q2]; if(!n) return;
  if(n.c!==c0) setTimeout(()=>chapterCard(n.c),1500); setTimeout(()=>toast('🎯 '+n.txt),n.c!==c0?5200:2600); }
const questReady = () => QUESTS[S.q]?.done(S);
function checkQuest(){ checkQuest2(); if(!questReady()||S.q>=QUESTS.length-1) return; const c0=QUESTS[S.q].c; let sum=0; while(questReady()&&S.q<QUESTS.length-1){ sum+=QUESTS[S.q].coins; S.q++; }
  S.coins+=sum; sfx('levelup'); toast(`¡Misión cumplida! +${sum} monedas`); refreshNpcs(); updHud(); save(); const n=QUESTS[S.q];
  if(n.c!==c0) setTimeout(()=>chapterCard(n.c),1500); setTimeout(()=>toast('🎯 '+n.txt),n.c!==c0?5200:2600); }
const today = () => { const d=new Date(); return d.getFullYear()*1000+Math.floor((d-new Date(d.getFullYear(),0,0))/86400000); };

// ---------- interacción ----------
function interact(){
  const [dx,dy]=D[P.dir], x=P.tx+dx, y=P.ty+dy, k=x+','+y;
  if(TUT) return;
  if(Z.indoor){ const f=furnAt(x,y); if(f){ useFurn(f); return; } }
  if(Z.dun){ const g=gateAt(x,y); if(g){ gateUse(g); return; } if(Z.smallChest&&x===Z.smallChest.tx&&y===Z.smallChest.ty){ smallChest(Z.smallChest); return; } if(Z.bigChest&&x===Z.bigChest.tx&&y===Z.bigChest.ty){ bigChest(Z.bigChest); return; } if(blockAt(x,y)){ toast('Caminá contra la piedra para empujarla'); return; } }
  if(Z.OBJ.some(o=>o.bush&&!o.cut&&o.x===x*T&&o.y===y*T)){ cutBush(x,y); return; }
  if(Z.BOSS&&y===Z.BOSS.y&&(x===Z.BOSS.x||x===Z.BOSS.x+1)){ const g=G(GYMS[Z.BOSS.gym]); if(S.medals.filter(m=>['g1','g2','g3'].includes(m)).length<(GYMS[Z.BOSS.gym].need||0)&&!S.medals.includes(Z.BOSS.gym)){ talk([line(g.leader+' · '+g.leaderEs,'assets/boss/'+g.boss+'_face.png',[LG==='en'?'Come back with three badges.':'배지 세 개를 가지고 와.',LG==='en'?'kam bak uiz zri bá-ches.':'baeji se gaereul gajigo wa.','Volvé cuando tengas tres medallas.'])]); return; } enterGym(Z.BOSS.gym); return; }
  const pp=Z.props?.find(p=>x>=p.x&&x<p.x+(p.w||1)&&y>=p.y&&y<p.y+(p.h||1)); if(pp){ propUse(pp); return; }
  if(Z.PLOT[y]?.[x]){ plot(x,y); return; }
  const ch=Z.chests.find(c=>c.tx===x&&c.ty===y); if(ch){ openChest(ch); return; }
  if(Z.BOARD===k){ board(); return; }
  if(Z.GACHA===k){ gacha(); return; }
  const n=Z.npcs.find(c=>c.tx===x&&c.ty===y);
  if(n){ n.heartT=1.6; if(n.story){ storyNpc(n); return; } if(n.quest&&!S.fl.sun){ S.talked[Z.id+n.name.es]=1; n.dir={u:'d',d:'u',l:'r',r:'l'}[P.dir]; scene('sun',()=>setFlag('sun')); return; } if(n.vend){ vendorTalk(n); return; } if(n.keeper){ keeperTalk(n); return; } if(n.sage){ sageTalk(n); return; }
    if(n.santa&&S.santa!==today()){ S.santa=today(); const it=pick(['potion','dict','cookie','ticket']); S.items[it]=(S.items[it]||0)+1; S.coins+=50; save(); sfx('medal'); talk([...tx(n.lines).slice(0,2).map(t=>line(nameOf(n.name),face(n.face),t)),{name:'🎁', face:null, es:`¡Regalo de Papá Noel! +50 💰 y 1 ${({potion:'poción',dict:'diccionario',cookie:'galleta',ticket:'boleto'})[it]}. Volvé mañana por otro.`}]); updHud(); return; } if(!n.still) n.dir={u:'d',d:'u',l:'r',r:'l'}[P.dir]; S.talked[Z.id+n.name.es]=1; sfx('accept');
    const nm_=nameOf(n.name), fc=face(n.face);
    if(n.teacher){ const sq=sideOf('Maestra Mi'); if(sq&&!S.side[sq.id]&&sideMet(sq)){ sideTalk(sq,nm_,fc); return; } choose('📚 ¿Qué querés hacer con la Maestra Mi?',['📖 Escuela: aprender por temas','Lección del día', LG==='en'?'Deletreo':'Escritura con el dedo','Nada'],i=>{ if(i===0) openSchool(); else if(i===1) lesson(); else if(i===2) openWriting(); }); return; }
    const L=tx(n.lines).map(t=>line(nm_,fc,t));
    if(n.quest) L.push(line(nm_,fc,[tx(PH.quest)[0],tx(PH.quest)[1],'Tu misión: '+curQ().txt]));
    const sq=sideOf(n.name.es); if(sq&&!S.side[sq.id]&&!(n.fisher&&!S.rod)){ talk(L,()=>sideTalk(sq,nm_,fc)); return; }
    if(n.fisher&&!S.rod){ L.push(line(nm_,fc,tx(PH.giveRod)),{name:'🎣', face:'assets/item/rod.png', es:'Recibiste la caña. Mirá el agua desde la orilla o el muelle y apretá A.'}); talk(L,()=>{ S.rod=1; sfx('levelup'); save(); }); return; }
    talk(L); return; }
  const a=Z.animals.find(c=>c.tx===x&&c.ty===y);
  if(a){ sfx('move'); talk([line(nameOf(a.name),null,tx(a.snd))]); return; }
  if(Z.DOOR[k]){ door(Z.DOOR[k]); return; }
  const s=Z.SIGN[k]; if(s){ sfx('move'); talk([line('Cartel',null,tx(s))]); return; }
  if(Z.WATER[y]?.[x]&&!Z.DOCK[y][x]){ if(S.rod) startFishing(x,y); else talk([K('noRod')]); return; }
}
function door(d){ if(d.type==='gate2'){ if(d.to!=='in_hall'&&!S.keys.k2){ sfx('cancel'); talk([{name:'🔒 Puerta Dorada', face:null, es:'Está cerrada con llave. Detrás está el mundo de Nivel 2.'},{name:'🔒 Puerta Dorada', face:null, es:'La alcaldesa Rosa da la llave a quien termina la historia… o a quien aprueba su prueba de nivel.'}]); return; } sfx('levelup'); goZone(d.to,d.tx,d.ty); return; }
  if(d.type==='knock'){ sfx('pop'); talk([{name:'🚪', face:null, ...(LG==='en'?{ko:'Knock, knock!',rom:'nok, nok!'}:{ko:'똑똑!',rom:'ttokttok!'}), es:'¡Toc, toc! Parece que no hay nadie en casa.'}]); return; }
  if(d.type==='enter'){ sfx('accept'); goZone(d.to,5,ZONES[d.to].ch-2); return; }
  if(d.type==='home'){ sfx('accept'); goZone('home',5,7); }
  else if(d.type==='furniture'){ const sq=sideOf('Mamá de Jiwoo'), m=nameOf({ko:'지우 엄마',en:"Jiwoo's mom",es:'Mamá de Jiwoo'}), f=face('woman');
    if(sq&&!S.side[sq.id]) talk([line(m,f,tx(PH.shopHi))],()=>sideTalk(sq,m,f,()=>openShop('furn'))); else openShop('furn'); }
  else if(d.type==='talk'){ sfx('accept'); const m='지우 엄마 · Mamá de Jiwoo', f=face('woman'); talk([line(m,f,tx(PH.kimchi1)),K('kimchi2'),line(m,f,tx(PH.kimchi3))]); }
  else if(d.type==='shop') openShop();
  else if(d.type==='gym') enterGym(d.gym);
  else if(d.type==='dungeon'){ sfx('accept'); goZone(d.dg,15,21); }
}

// ---------- historia ----------
const es_ = s => (Array.isArray(s)?s[LG==='en'?1:0]:s).replace(/\{N\}/g,NAME_ES[LG]||'Haru');
const WHO={sun:['할머니 · Abuela Sun','cf_n_jack'], boy:['???','cf_n_boy0'], olv:['망각 · El Olvido','cf_n_boy0'], wit:['모라 · Bruja Mora','cf_n_witch'], may:['로사 · Alcaldesa Rosa','cf_n_mayor'], luna:['루나 · Luna','cf_n_luna'], grum:['그룸 · Grum','m_orcgrunt'], bruk:['브룩 · Jefe Bruk','m_orcgrunt'], seri:['세리 · Seri','m_angel'], echo:['메아리 · El Eco','m_spirit2'], haru:['haru','cf_n_boy1']};
function sline(l){ const [w,ko,en,es]=l, t=LG==='en'?en:ko; if(!w) return {name:'✨', face:null, es:es_(es)};
  const nm=w==='karol'?(LG==='en'?'Karol':'카롤 · Karol'):w==='haru'?(LG==='en'?'Hope':'하루 · Haru'):LG==='en'?({sun:'Grandma Sun',boy:'???',olv:'Oblivion',wit:'Mora the Witch'}[w]):WHO[w][0];
  return line(nm,w==='karol'?KAROL:face(WHO[w][1]),[t[0],t[1],es_(es)]); }
function scene(k,end){ sfx('accept'); talk(STORY[k].map(sline),end); }
function setFlag(k){ S.fl[k]=1; save(); refreshNpcs(); checkQuest(); }
function refreshNpcs(){ for(const id in ZONES){ const z=ZONES[id]; z.allN=z.allN||z.npcs.slice(); if(z.allN.some(n=>n.when)) z.npcs=z.allN.filter(n=>!n.when||n.when(S)); } }
function storyNpc(n){ const k=n.story;
  if(k==='mayor'){ mayorTalk(n); return; }
  const k2={luna:'l2a',grum:'l2b',seri:'l2d'}[k]; if(k2){ if(!FL(S,k2)&&(k!=='seri'||FL(S,'l2c'))) scene(k2,()=>setFlag(k2)); else talk(tx(n.lines).map(t=>line(nameOf(n.name),face(n.face),t))); return; }
  if(k==='witch'){ if(FL(S,'brew')) scene('wit1',()=>brew()); else scene('wit1',()=>brew(true)); return; }
  if(k==='boy5'){ if(NP(S)<PAGES.length){ talk([...STORY.wait.map(sline),{name:'📜',face:null,es:`Tenés ${NP(S)} de ${PAGES.length} páginas doradas. Con todas va a poder recordar.`}]); return; } scene('name0',()=>nameStep(0)); return; }
  if(k==='haru'){ const gift=S.haru!==today(); scene('haru',()=>{ if(!gift) return; S.haru=today(); const w=pick(WD().vocab.filter(w=>!words().includes(w[0])).slice(0,60))||pick(WD().vocab); S.coins+=80; learned(w,true); save(); updHud(); sfx('medal'); talk([{name:'🎁 Regalo del día', face:null, ko:w[0], rom:w[1], es:w[2]+' · ¡Palabra nueva y +80 monedas!'}]); }); return; }
  scene(k,()=>setFlag(k)); }
// ---------- Ayuntamiento: llave, prueba de nivel y dificultad ----------
let mapReg=0;
const TIERS=[null,['🌱','Básico'],['⚡','Intermedio']];
function giveKey(end){ S.keys.k2=1; save(); sfx('medal'); toast('🗝️ ¡Conseguiste la Llave Dorada!'); updHud(); checkQuest(); end?.(); }
function mayorTalk(n){ sfx('accept');
  if(FL(S,'name')&&!S.keys.k2){ scene('key',()=>giveKey()); return; }
  if(FL(S,'l2e')&&!FL(S,'l2f')){ scene('l2f',()=>setFlag('l2f')); return; }
  const f=face(n.face), nm_=nameOf(n.name), t=LG==='en'?['Welcome to the town hall!','uél-kam tu de táun jol!','¡Bienvenida al Ayuntamiento!']:['시청에 잘 오셨어요!','sicheonge jal osyeosseoyo!','¡Bienvenida al Ayuntamiento!'];
  talk([line(nm_,f,t),{name:nm_,face:f,es:`Tu nivel es ${TIERS[S.tier].join(' ')}. ${S.keys.k2?'Podés cambiarlo cuando quieras.':'¿Creés que ya sabés más? Hacé la prueba: es opcional.'}`}],()=>
    choose('🏛️ ¿Qué querés hacer?',['📝 Prueba de nivel',S.keys.k2?'⚙️ Cambiar nivel':'🗝️ ¿Y esa puerta?','Nada'],i=>{ if(i===0) lvIntro(n); else if(i===1) S.keys.k2?tierPick():door({type:'gate2',to:'cherry'}); })); }
function tierPick(){ choose('⚙️ ¿Con qué nivel querés jugar?',['🌱 Básico','⚡ Intermedio'],i=>setTier(i+1),true); }
function setTier(t){ S.tier=t; save(); sfx('levelup'); toast(`Nivel ${TIERS[t][1]}: ${t===2?'preguntas más difíciles en todos lados':'preguntas para empezar tranqui'}`); }
function lvIntro(n){ const f=face(n.face), nm_=nameOf(n.name); talk([{name:nm_,face:f,es:'Son 12 preguntas, de fáciles a difíciles. No perdés nada si te equivocás. Si no sabés, elegí «No sé».'}],()=>{
  const b=shuffle(WD().vocab.filter(w=>w[3]>1&&!w[4])).slice(0,5), h=shuffle(WD().l2).slice(0,4), qs=[...b.map(w=>lvQ(w,WD().vocab.filter(w=>w[3]>1))),...h.map(w=>lvQ(w,WD().l2))], gs=[]; let g=0; while(gs.length<3&&g++<60){ const q=gapQ(); if(!gs.some(x=>x.w[0]===q.w[0])) gs.push(q); }
  lvAsk(n,[...qs,...gs],0,0,0); }); }
function lvQ(w,pool){ const seen=new Set([short(w[2])]), o=[short(w[2])]; for(const e of shuffle(pool)){ const k=short(e[2]); if(o.length>3) break; if(!seen.has(k)){ seen.add(k); o.push(k); } } return {w, answer:o[0], opts:shuffle(o), sayIt:1, prompt:`¿Qué significa <span class="ko">${esc(w[0])}</span>?`}; }
function lvAsk(n,qs,i,a,b){ if(i===5&&a<3||i>=qs.length){ lvEnd(n,i,a,b); return; } const q=qs[i]; if(q.sayIt) say(q.w[0]);
  choose(`📝 ${i+1}/12 · ${q.prompt}`,[...q.opts,'🤷 No sé'],k=>{ const ok=q.opts[k]===q.answer; sfx(ok?'pop':'cancel'); if(q.type!=='gap'&&ok) learned(q.w,true); if(i<5) a+=ok; else b+=ok; lvAsk(n,qs,i+1,a,b); },false); }
function lvEnd(n,i,a,b){ const f=face(n.face), nm_=nameOf(n.name), up=b>=5&&a>=3, first=!S.lvTest; S.lvTest=1; if(first){ S.coins+=50; updHud(); } save(); sfx(up?'medal':'accept');
  if(!up){ talk([{name:nm_,face:f,es:`Acertaste ${a+b} de ${i}. Tu nivel es 🌱 Básico: el juego de ahora es justo para vos.`},{name:nm_,face:f,es:`Podés repetir la prueba cuando quieras.${first?' +50 monedas por animarte 💰':''}`}],()=>{ if(S.tier>1) choose('¿Volvemos al nivel Básico?',['🌱 Sí, Básico','⚡ Seguir en Intermedio'],k=>{ if(k===0) setTier(1); }); }); return; }
  talk([{name:nm_,face:f,es:`¡Guau, ${a+b} de 12! Tu nivel es ⚡ Intermedio.${first?' +50 monedas 💰':''}`},{name:nm_,face:f,es:S.keys.k2?'¿Querés jugar con preguntas más difíciles?':'Si querés, te doy la llave del Nivel 2 y las preguntas se ponen más difíciles. La historia de este mundo te queda para cuando quieras.'}],()=>
    choose('¿Qué hacemos?',['⚡ ¡Quiero Intermedio!','🌱 Seguir en Básico'],k=>{ if(k===0){ setTier(2); if(!S.keys.k2) setTimeout(()=>giveKey(),900); } else setTier(1); },false)); }
// caldero: la bruja pide un ingrediente y hay que elegir el dibujo
const BREW=[['호박','pumpkin','🎃'],['박쥐','bat','🦇'],['거미','spider','🕷️'],['유령','ghost','👻'],['해골','skull','💀'],['사탕','candy','🍬'],['빗자루','broom','🧹'],['그림자','shadow','👤']];
function brew(first){ const set=shuffle(BREW).slice(0,5); let i=0, miss=0; const V=WD().vocab;
  const go=()=>{ const b=set[i], w=V.find(w=>w[0]===(LG==='en'?b[1]:b[0])), op=shuffle([b,...shuffle(BREW.filter(x=>x!==b)).slice(0,3)]); say(w[0]);
    choose(`🧪 Caldero ${i}/5 · La bruja pide: <span class="ko">${esc(w[0])}</span> <span class="rom">${esc(w[1])}</span>`, op.map(o=>o[2]), k=>{ const ok=op[k]===b; learned(w,ok);
      if(ok){ i++; sfx('splash'); gainXP(3); if(i<5){ go(); return; }
        const c=first?0:Math.max(20,60-miss*10); if(first) scene('wit2',()=>setFlag('brew')); else { S.coins+=c; updHud(); save(); sfx('medal'); toast(`🧪 ¡Poción lista! +${c} monedas`); } }
      else { miss++; sfx('cancel'); talk([{name:'💥 ¡Puf!', face:null, ko:w[0], rom:w[1], es:`Quiere decir «${w[2]}» ${b[2]}. ¡Probá de nuevo!`}],go); } }, false); }; go(); }
// el nombre, letra por letra
function nameStep(i){ const N=[...NAME[LG].toUpperCase()], ex=LG==='en'?['M','S','T','A','L']:['나','바','미','고','리']; const op=shuffle([N[i],...shuffle(ex).slice(0,3)]);
  choose(`¿Cómo se llama? <span class="ko">${N.map((c,j)=>j<i?c:'＿').join(' ')}</span><br><span class="rom">${LG==='en'?'Pista: «un deseo para mañana» = esperanza':'Pista: «un día» se lee ha-ru'}</span>`, op, k=>{
    if(op[k]!==N[i]){ sfx('cancel'); talk([{name:'🤔', face:null, es:'Mmm… así no era. Fijate en la pista.'}],()=>nameStep(i)); return; }
    sfx('coin'); if(i+1<N.length){ nameStep(i+1); return; }
    S.fl.name=1; S.coins+=1000; S.items.ticket=(S.items.ticket||0)+5; save(); sfx('medal'); say(NAME[LG]); scene('name1',()=>{ refreshNpcs(); checkQuest(); credits(); }); }, false); }
// páginas doradas
const pageLines = p => p.l.map(l=>line('📜 Página '+(PAGES.indexOf(p)+1),null,[...(LG==='en'?l[1]:l[0]),es_(l[2])]));
function openPage(p){ S.pages[p.z]=1; save(); sfx('medal'); const w=LG==='en'?p.q[1]:p.q[0], op=shuffle(p.q.slice(2));
  talk([{name:'✨ ¡Página dorada!', face:null, es:`Es la página ${PAGES.indexOf(p)+1} de un cuento viejo. Van ${NP(S)} de ${PAGES.length}.`},...pageLines(p)],()=>choose(`📜 En el cuento, ¿qué quiere decir <span class="ko">${esc(w)}</span>?`, op, k=>{ const ok=op[k]===p.q[2]; S.coins+=ok?80:20; gainXP(ok?10:4); sfx(ok?'levelup':'cancel');
    toast(ok?'¡Muy bien! +80 monedas':`Era «${p.q[2]}». +20 monedas`); updHud(); save(); }, false)); }
let stT=0; function storyTick(t){ if(mode!=='world'||P.mv||TUT||!S.started) return; const p=Z.page; if(p&&!S.pages[Z.id]&&P.tx===p[0]&&P.ty===p[1]){ openPage(PAGES.find(q=>q.z===Z.id)); return; }
  if(t-stT>900){ stT=t; if(quest2Ready()||questReady()&&S.q<QUESTS.length-1) checkQuest(); } }
let qtK=''; function drawTrack(){ const e=$('qtrack'), show=S.started&&!TUT&&mode==='world'&&!Z.dun; const k=show?S.q+'|'+NP(S)+'|'+(q2on()?S.q2:''):''; if(k===qtK) return; qtK=k; e.hidden=!show; if(!show) return; const q=curQ(); let t=q.txt.replace(/ 📜| 🏫/g,''); if(q.g===nextPage) t+=` (${NP(S)}/${S.q<17?6:PAGES.length})`; e.innerHTML=`<b>🎯</b><span>${esc(t)}</span>`; }
let capT=0; function chapterCard(c){ if(mode==='battle'||mode==='trans'){ setTimeout(()=>chapterCard(c),1500); return; } const e=$('capc'); e.innerHTML=`<small>${esc(CAPS[c][0])}</small><b>${esc(CAPS[c][1])}</b>`; e.hidden=false; e.classList.remove('go'); void e.offsetWidth; e.classList.add('go'); sfx('medal'); clearTimeout(capT); capT=setTimeout(()=>e.hidden=true,3600); }
// ---------- flecha que guía a la misión ----------
const parentZ = z => z?.dun?z.dun.from:z?.EXIT?.to||z?.id;
let gdKey='', gdHop=null;
function hopTo(from,to){ if(from===to) return null; const key=from+'>'+to; if(gdKey===key) return gdHop; const pr={[from]:null}, q=[from]; gdKey=key; gdHop=null;
  while(q.length){ const a=q.shift(); if(a===to){ let k=a; while(pr[k]&&pr[k][0]!==from) k=pr[k][0]; gdHop=pr[k][1]; break; } for(const s in ZONES[a]?.links||{}){ const b=ZONES[a].links[s]; if(!(b in pr)){ pr[b]=[a,s]; q.push(b); } } } return gdHop; }
const regOf=z=>z?.reg||ZONES[parentZ(z)]?.reg||1;
function guideTarget(){ let g=curQ()?.g?.(S); if(!g) return null; if(g.page) g={z:g.page,at:ZONES[g.page].page}; let T_=ZONES[g.z]; if(!T_) return null;
  if(regOf(T_)!==regOf(Z)){ g=regOf(Z)===1?{z:'in_hall',at:[8.5,2]}:{z:'cherry',at:[4.5,10]}; T_=ZONES[g.z]; } // hay que cruzar la puerta dorada
  if(Z.id===g.z){ if(g.at) return g.at; if(g.boss&&Z.BOSS) return [Z.BOSS.x+.5,Z.BOSS.y]; const n=Z.npcs.find(n=>n.name.es===g.npc); return n?[n.px/T,n.py/T]:null; }
  if(Z.EXIT) return [Z.EXIT.xs[0]+.5,Z.EXIT.y];
  const home=parentZ(T_); if(Z.id===home){ const k=Object.keys(Z.DOOR).find(k=>Z.DOOR[k].to===g.z||Z.DOOR[k].dg===g.z); return k?k.split(',').map(Number):null; }
  const s=hopTo(Z.id,home); if(!s) return null; const hor=s==='e'||s==='w', fx=s==='w'||s==='n'?0:(hor?MW:MH)-1; let best=null, bd=1e9;
  for(let i=0;i<(hor?MH:MW);i++){ const x=hor?fx:i, y=hor?i:fx; if(Z.SOLID[y][x]||(Z.WATER[y][x]&&!Z.DOCK[y][x])) continue; const d=Math.abs(hor?y-P.ty:x-P.tx)+(Z.PATH[y][x]||Z.DOCK[y][x]?0:12); if(d<bd){ bd=d; best=[x,y]; } } return best; }
function arrow(x,y,a){ X.save(); X.translate(Math.round(x),Math.round(y)); X.rotate(a); X.fillStyle='#3f2832'; X.beginPath(); X.moveTo(9,0); X.lineTo(-5,-8); X.lineTo(-2,0); X.lineTo(-5,8); X.fill(); X.fillStyle='#ffd34d'; X.beginPath(); X.moveTo(6.5,0); X.lineTo(-3,-5); X.lineTo(-.5,0); X.lineTo(-3,5); X.fill(); X.restore(); }
function drawStory(cx,cy){ if(mode==='boot') return; const p=Z.page; if(p&&!S.pages[Z.id]){ const x=p[0]*T-cx, y=p[1]*T-cy+Math.round(Math.sin(anim*3)*2)-3; X.fillStyle=`rgba(255,226,120,${.28+.14*Math.sin(anim*4)})`; X.beginPath(); X.arc(x+8,y+8,12,0,7); X.fill(); X.drawImage(IMG.pageIc,x+1,y); for(let i=0;i<4;i++){ const a=anim*1.6+i*1.57; X.fillStyle='#fff6c8'; X.fillRect(Math.round(x+8+Math.cos(a)*13),Math.round(y+8+Math.sin(a)*9),2,2); } }
  if(mode!=='world'||Z.dun&&Z.foes?.length) return; const g=guideTarget(); if(!g) return; const gx=g[0]*T+8-cx, gy=g[1]*T-cy, b=Math.sin(anim*6)*2;
  if(gx>14&&gx<VW-14&&gy>44&&gy<VHV-20){ if(Math.hypot(g[0]-P.px/T,g[1]-P.py/T)>1.6) arrow(gx,gy-30+b,Math.PI/2); return; }
  const px=P.px+8-cx, py=P.py+4-cy, a=Math.atan2(gy-py,gx-px); arrow(px+Math.cos(a)*(30+b),py+Math.sin(a)*(30+b),a); }
// ---------- tutorial con dibujos ----------
let TUT=null;
const tI=(s,c='')=>`<img class="${c}" src="assets/${s}" alt="">`, tM=(id,c='')=>`<i class="tm ${c}" style="background-image:url(assets/mon/${id}.png)"></i>`, tF=(id,w,c='')=>`<span class="tf ${c}"><em>${w}</em>${tM(id)}</span>`;
const TUTS={ b:()=>{ const w=LG==='en'?'water':'물'; return [
    ['¡Un guardián!',`${tM('slime','big')}`,'Para atraparlo no hace falta pegarle fuerte: hay que <b>saber palabras</b>.'],
    ['Elegí la respuesta',`<div class="tq">¿Qué significa <b>${w}</b>?</div><div class="to"><span class="ok">agua ✓</span><span>fuego</span></div>`,'Si acertás, le pegás y <b>baja su barra verde</b>.'],
    ['Cuidá tus corazones',`${tI('ui/cf/i_heart.png')}${tI('ui/cf/i_heart.png')}${tI('ui/cf/i_heart0.png')}`,'Si te equivocás, perdés uno. Sin corazones, volvés a casa.'],
    ['3 seguidas = golpe doble',`<div class="tq">✓ ✓ ✓ 🔥</div>${tM('slime')}<b class="dm">−2</b>`,'Cuando su barra llega a cero, <b>¡lo atrapás!</b>'],
    ['Si no sabés, pedí ayuda','<div class="tl"><span>📖 borra dos respuestas</span><span>🐾 poder de tu guardián</span><span>🎤 decila en voz alta: golpe x2</span></div>','Tocá esos botones arriba de las respuestas.']]; },
  d:()=>{ const a=LG==='en'?'water':'물', b=LG==='en'?'fire':'불'; return [
    ['Acá se pelea en vivo',`<div class="tq">🎯 Golpeá: <b>«agua»</b></div>`,'Arriba te dice <b>qué palabra buscar</b>.'],
    ['Buscá quién la lleva',`${tF('skeleton2',a,'hit')}${tF('devil',b)}`,`Cada monstruo tiene una palabra. «Agua» es <b>${a}</b>: ¡es ese!`],
    ['Acercate y pegale',`<img class="kr" src="${KAROL}" alt=""><b class="ab_ a">A</b>${tF('skeleton2',a,'hit')}`,'Mirá hacia el monstruo y apretá <b>A</b>.'],
    ['¡Ojo con equivocarte!',`${tF('devil',b,'bad')}${tI('ui/cf/i_heart0.png')}`,'Si le pegás a otro, <b>se enoja</b> y te persigue. Si te tocan, perdés un corazón.'],
    ['Tu guardián te ayuda',`${tM('slime','big')}<b class="ab_ b">B</b>`,'Con <b>B</b> usa su poder: curar, escudo, pista o golpe doble.'],
    ['Llegá hasta el líder',`<div class="tl"><span>🔑 llaves en los cofres</span><span>🪨 piedras sobre los botones</span><span>✨ puertas de palabras</span></div>`,'Abrí la reja y ganale para llevarte la <b>medalla</b>.']]; } };
function showTut(k,end){ TUT={k,i:0,end,l:TUTS[k]()}; for(const d in held) held[d]=0; sfx('accept'); $('tut').hidden=false; renderTut(); }
function renderTut(){ const [t,pic,txt]=TUT.l[TUT.i], n=TUT.l.length, e=$('tut'); e.innerHTML=`<div class="tbox"><h3>${t}</h3><div class="tp">${pic}</div><p>${txt}</p><div class="tdots">${TUT.l.map((_,i)=>`<i class="${i===TUT.i?'on':''}"></i>`).join('')}</div><div class="tb"><button data-t="s">Saltar</button><button data-t="n" class="go">${TUT.i===n-1?'¡A jugar!':'Seguir ▶︎'}</button></div></div>`;
  e.querySelectorAll('button').forEach(b=>b.onclick=ev=>{ ev.stopPropagation(); if(b.dataset.t==='s') tutEnd(); else tutNext(1); }); }
function tutNext(d){ if(TUT.i+d>=TUT.l.length){ tutEnd(); return; } TUT.i=Math.max(0,TUT.i+d); sfx('move'); renderTut(); }
function tutEnd(){ const {k,end}=TUT; TUT=null; S.tut[k]=1; $('tut').hidden=true; sfx('accept'); save(); if(k==='d'&&Z.dun) RT.hintT=30; if(end) end(); }

// ---------- cambio de zona ----------
function goZone(id, tx_, ty_){
  mapReg=0;
  mode='fade'; let t=0; const iv=setInterval(()=>{ t++; fadeA=Math.min(1,t/8); if(t===8){
      Z=ZONES[id]; refreshNpcs(); if(Z.id==='home') applyHome(); enterDungeon(); Z.OBJ.forEach(o=>{ if(o.cut){ o.cut=0; Z.SOLID[o.y/T][o.x/T]=1; } }); if(!groundCache[id]) groundCache[id]=buildGround(Z);
      P.tx=tx_; P.ty=ty_; P.px=tx_*T; P.py=ty_*T; P.mv=0; if(Z.dun) P.dir='u'; for(const c of [PET,MATE]) if(c){ c.tx=tx_; c.ty=ty_; c.px=P.px; c.py=P.py; c.mv=0; }
      S.visited[id]=1; playMusic(Z.music); save(); }
    if(t>8){ fadeA=Math.max(0,1-(t-8)/8); if(t>=16){ clearInterval(iv); fadeA=0; mode='world'; zoneBanner(); showTarget(); if(Z.dun&&!S.tut.d) setTimeout(()=>showTut('d'),500); } } }, 30);
}
function tryEdge(dir){
  const [dx,dy]=D[dir], nx=P.tx+dx, ny=P.ty+dy, side=ny<0?'n':ny>=MH?'s':nx<0?'w':nx>=MW?'e':null;
  if(!side||!Z.links?.[side]) return false;
  const z2=ZONES[Z.links[side]], hor=side==='e'||side==='w', fix=side==='e'||side==='s'?0:(hor?MW:MH)-1, free=i=>{ const x=hor?fix:i, y=hor?i:fix; return x>=0&&y>=0&&x<MW&&y<MH&&!z2.SOLID[y][x]&&(!z2.WATER[y][x]||z2.DOCK[y][x]); };
  const at=hor?P.ty:P.tx, road=i=>free(i)&&(z2.PATH[hor?i:fix][hor?fix:i]||z2.STONE?.[hor?i:fix]?.[hor?fix:i]); let best=at; for(const t of [road,free]){ let f=-1; for(let d=0;d<MW&&f<0;d++) for(const i of [at-d,at+d]) if(t(i)){ f=i; break; } if(f>=0){ best=f; break; } }
  goZone(Z.links[side], hor?fix:best, hor?best:fix); return true;
}

// ---------- preguntas (con repaso de las que fallaste) ----------
function makeQ(pool, qmode){
  let w=pick(pool); const wr=wrong().map(h=>pool.find(e=>e[0]===h)).filter(Boolean); if(wr.length&&Math.random()<.4) w=pick(wr);
  const key=e=>qmode==='rom'?e[1]:e[2];
  const types=['ko','ko','rev']; if(ttsOK&&ttsWorked&&!S.mute&&S.voice) types.push('listen');
  const ph=WD().hangul.includes(w), vow=LG==='ko'&&'ㅏㅑㅓㅕㅗㅛㅜㅠㅡㅣ'.includes(w[0]); let type=pick(types); if(type==='listen'&&ph&&!vow) type='ko'; // de oído, solo las vocales (las consonantes solas no tienen sonido propio)
  const show=type==='ko'?key:e=>e[0];
  const ex=(w[2].match(/'([^']+)'/)||[])[1], blank=ex&&ex.toLowerCase().includes(w[0])?ex.toLowerCase().replace(w[0],'__'):null;
  const EXW=new Set(WD().hangul.map(e=>((e[2].match(/'([^']+)'/)||[])[1]||'').toLowerCase()));
  const opts=new Map([[show(w),w]]); let guard=0;
  while(opts.size<4&&guard++<200){ const e=pick(pool); if(!opts.has(show(e))&&key(e)!==key(w)&&e[0]!==w[0]&&!(ph&&blank&&type==='rev'&&EXW.has(blank.replace('__',e[0])))) opts.set(show(e),e); }
  const W=`<span class="ko">${esc(w[0])}</span>`, R=w[3]>3?'':`<span class="rom">${esc(w[1])}</span>`;
  const prompt = type==='listen' ? `Escuchá y elegí ${ph?'la letra':'la palabra'} <span class="rom">(si no suena, tocá 🔊)</span>`
    : ph&&LG==='en' ? (type==='rev'&&blank?`Completá la palabra: <span class="ko">${esc(blank)}</span> <span class="rom">¿qué letras faltan?</span>`:type==='rev'?`¿Qué letras suenan así: «${esc(short(w[2]))}»?`:`¿Cómo suenan las letras ${W}?`)
    : ph ? (type==='rev'?`¿Qué letra hace el sonido «${esc(w[1])}»?`:`¿Qué sonido hace la letra ${W}?`)
    : type==='ko' ? (qmode==='rom'?`¿Cómo se lee ${W}?`:`¿Qué significa ${W} ${R}?`)
    : qmode==='rom'?`¿Qué letra suena «${esc(w[1])}»?`:`¿Cómo se dice «${esc(short(w[2]))}»?`;
  return {w, type, prompt, answer:show(w), opts:shuffle([...opts.keys()]), sayIt:type!=='rev'&&!(ph&&LG==='en'&&type==='ko')};
}
function learned(w, ok){ const list=wrong(), i=list.indexOf(w[0]);
  if(ok){ if(!words().includes(w[0])){ words().push(w[0]); track('words'); } if(i>=0) list.splice(i,1); } else if(i<0) list.push(w[0]); }
const zoneWords = z => WD().vocab.concat(WD().l2).filter(w=>w[4]===z);
// nivel elegido en el Ayuntamiento: 1 básico, 2 intermedio
const hard=()=>(S.tier||1)>1, lvPool=p=>hard()?[...WD().l2,...p.filter(w=>!(w[3]<2))]:p, stPool=st=>st>3?WD().l2.slice():lvPool(WD().vocab.filter(w=>w[3]<=st));
function gapQ(){ const g=pick(GAPS[LG==='en'?'en':'ko']), [a,b]=g[0].split('___'); return {w:[gapFull(g),g[4],g[3]], type:'gap', answer:g[1], opts:shuffle([g[1],...g[2]]), sayIt:false, prompt:`Completá: <span class="ko gap">${esc(a)}<u>____</u>${esc(b)}</span><br><span class="rom">«${esc(g[3])}»</span>`}; }
const wildPool = z => { const W=WD(), zw=zoneWords(z); if(ZONES[z]?.reg===2) return [...zw,...zw,...zw,...W.l2]; if(hard()) return [...zw,...W.l2]; if(zw.length) return [...zw,...zw,...zw,...W.vocab.filter(w=>w[3]<=2&&!w[4])]; if(z==='beach') z='lake'; return z==='cave' ? W.vocab.concat(W.numbers,W.particles) : z==='forest' ? W.vocab.concat(W.numbers) : z==='lake' ? W.vocab.concat(W.particles) : W.vocab.filter(w=>w[3]<=1); };

// ---------- batalla ----------
let B=null;
function startBattle(zone){
  if(zone==='beach') zone='lake'; let pool=MON.filter(m=>m.zone===zone); if(!pool.length) pool=MON.filter(m=>m.zone==='forest'); if(S.incense>0){ const ra=pool.filter(m=>m.w<=2); if(ra.length) pool=ra; S.incense--; }
  const night=isNight(), rain=WX()==='rain', wt=m=>m.w*(m.night&&night?4:1)*(rain&&m.zone==='lake'?2:1);
  let r=Math.random()*pool.reduce((s,m)=>s+wt(m),0), m=pool[0]; for(const k of pool){ r-=wt(k); if(r<0){ m=k; break; } }
  if(!S.seen.includes(m.id)) S.seen.push(m.id);
  const shiny=Math.random()<.04; if(shiny) S.shinies=(S.shinies||0)+1;
  B={kind:'wild', m, shiny, hp:3, max:3, hearts:3, phase:'intro', sel:0, hit:0, phit:0, cap:0, streak:0, pool:wildPool(zone), gap:Z.reg===2||hard()?.25:0, mode:'es', skill:skillUses()};
  transition(()=>{ playMusic('fight'); showBattle();
    bmsg(`${shiny?'✨ ¡Brillante! ':''}¡Apareció un <span class="ko">${esc(nm(m))}</span> salvaje!<br><span class="rom">${esc(pr(m))} · ${esc(m.es)} · ${RARE(m.w)}${S.incense?` · incienso ×${S.incense}`:''}</span>`); say(nm(m)); });
}
function enterGym(id){
  const g=G(GYMS[id]), won=S.medals.includes(id), bf='assets/boss/'+g.boss+'_face.png';
  sfx('accept'); playMusic(id==='g4'?'boss':'gym');
  talk([line(g.leader+' · '+g.leaderEs,bf,g.hello),
        {name:g.name+' · '+g.es, face:null, es: won?'Ya tenés esta medalla. ¿Revancha? Ganás monedas igual.':`Respondé bien ${g.hp} preguntas antes de perder tus corazones. Con B pedís ayuda a tus guardianes.`}],
    ()=>{ const start=()=>{ B={kind:'gym', g, id, final:!!g.final, hp:g.hp, max:g.hp, hearts:3, phase:'q0', sel:0, hit:0, phit:0, cap:0, streak:0, pool:id==='g3'||id==='g4'?lvPool(g.pool()):g.pool(), gap:g.gap||(hard()&&(id==='g3'||id==='g4')?.3:0), mode:g.mode, skill:skillUses()};
      transition(()=>{ showBattle(); ask(); }); };
      if(g.final) talk([{name:'🌑', face:null, es:'Una sombra enorme te rodea… ¡El Olvido se tragó tu arma, tus pociones y tu diccionario!'},K('stolen'),K('trust')],start); else start(); });
}
let transT=0;
function transition(done){ mode='trans'; sfx('move'); let n=0; transT=0; const iv=setInterval(()=>{ n++; flash=n<=4?(n%2):0; if(n>4) transT=Math.min(1,(n-4)/9); if(n>14){ clearInterval(iv); flash=0; transT=0; mode='battle'; done(); } },45); }
function showBattle(){ for(const i of ['ebox','pbox','bpanel']) $(i).hidden=false; $('hud').hidden=true; $('target').hidden=true;
  $('pname').innerHTML = `${LG==='en'?'Karol':'카롤'}<small>${LG==='en'?'':'Karol'}</small>`;
  $('ename').innerHTML = B.kind==='foe' ? `${esc(nm(B.foe))}<small>${esc(pr(B.foe))}</small>` : B.kind==='gym' ? `${esc(B.g.leader)}<small>${esc(B.g.leaderEs)}</small>` : `${B.shiny?'✨':''}${esc(nm(B.m))}<small>${esc(pr(B.m))}</small>`; updBars(); }
const skillUses = () => S.partner ? (evolved(S.partner)?2:1) : 0;
function useSkill(){ if(B?.phase!=='q'&&!(B&&B.phase==='res')) return; if(!S.partner){ toast('Elegí un guardián compañero en el menú (수호신)'); return; } if(B.skill<=0){ toast('Tu guardián ya usó su poder'); return; }
  const sk=SKILL_OF[S.partner]; if(sk==='hint'&&(B.phase!=='q'||!removeTwo())) return; B.skill--;
  if(sk==='heal') B.hearts=Math.min(3,B.hearts+1); if(sk==='double') B.dbl=1; if(sk==='shield') B.shield=1;
  B.fx={n:'spark',t:0,on:'me'}; sfx('levelup'); toast(`¡${mateName(S.partner)}: ${SKILL[sk]}! (${SKILL_INFO[sk]})`); updBars(); const b=$('bskill'); if(b) b.textContent='🐾'+B.skill; }
function updBars(){ $('ehp').style.width=(Math.max(0,B.hp)/B.max*100)+'%';
  $('hearts').innerHTML=heartsH(B.hearts,3);
  $('pitems').textContent=(!B.final&&S.items.potion?`🧪${S.items.potion}`:'')+(B.kind==='foe'||B.kind==='gym'&&!B.final?` ⚔️${WEAP().pow}`:'')+(B.streak>=2?` 🔥${B.streak}`:''); }
function bmsg(h){ $('bmsg').innerHTML=h; $('bopts').innerHTML=''; }
// ---------- micrófono: decí la palabra = golpe x2 (del Pokoreano original) ----------
const SRec=window.SpeechRecognition||window.webkitSpeechRecognition;
function listenWord(){ return new Promise(res=>{ if(!SRec) return res({ok:false,err:'no-support'}); const r=new SRec(); r.lang=LG==='en'?'en-US':'ko-KR'; r.interimResults=false; r.maxAlternatives=5; r.continuous=false; let done=false; const fin=v=>{ if(!done){ done=true; res(v); } };
  r.onresult=e=>{ const a=[]; for(const x of e.results) for(let i=0;i<x.length;i++) a.push(x[i].transcript); fin({ok:true,alts:a}); }; r.onerror=e=>fin({ok:false,err:e.error}); r.onend=()=>fin({ok:false,err:'no-speech'});
  try{ r.start(); }catch(e){ fin({ok:false,err:'start'}); } setTimeout(()=>{ try{ r.stop(); }catch(e){} },7000); }); }
const normW=s=>(s||'').toLowerCase().replace(/[\s.,!?~·'’-]/g,'');
function heardOK(t,alts){ const n=normW(t); return !!n&&alts.some(a=>{ const m=normW(a); return m===n||m.includes(n)||(n.includes(m)&&m.length>=Math.max(1,n.length-1)); }); }
async function shout(){ if(!B||B.phase!=='q'||B.listening||B.q.type==='gap') return; const q=B.q, t=q.w[0], btn=$('bmic'); B.listening=1; if(btn){ btn.textContent='🎙️'; btn.classList.add('on'); } toast(`🎤 Decí: «${t}»`);
  const r=await listenWord(); if(!B) return; B.listening=0; if(B.q!==q||B.phase!=='q') return; if(btn){ btn.textContent='🎤'; btn.classList.remove('on'); }
  if(r.ok&&heardOK(t,r.alts)){ B.sel=q.opts.indexOf(q.answer); B.voice=1; answer(); }
  else if(r.err==='not-allowed'||r.err==='service-not-allowed'||r.err==='start'||r.err==='audio-capture') micHelp(r.err);
  else toast(r.ok?`Escuché «${r.alts[0]}». ¡Probá de nuevo!`:'No te escuché 🙉 Probá de nuevo'); }
function micHelp(err){ const ios=/iPhone|iPad|iPod/.test(navigator.userAgent), saf=ios&&!/CriOS|FxiOS|EdgiOS|OPiOS/.test(navigator.userAgent);
  const msg=err==='service-not-allowed'||err==='start'
    ?(ios?'El reconocimiento de voz está apagado. En el iPhone: Ajustes → General → Teclado → activá «Dictado». '+(saf?'':'Si sigue sin andar, abrí el juego en Safari.'):'Este navegador no deja reconocer la voz. Probá con Chrome.')
    :(ios?(saf?'Safari bloqueó el micrófono. Tocá «aA» en la barra de direcciones → Configuración del sitio web → Micrófono → Permitir.':'El navegador bloqueó el micrófono. Andá a Ajustes del iPhone → buscá este navegador → activá Micrófono.'):'El navegador bloqueó el micrófono. Tocá el candado junto a la dirección → Micrófono → Permitir.');
  B&&(B.phase==='q')&&toast('🎤 Micrófono bloqueado'); $('bmsg').querySelector('.michelp')?.remove(); $('bmsg').insertAdjacentHTML('beforeend',`<div class="michelp">🎤 ${esc(msg)} <span class="rom">(${esc(err)})</span></div>`); }
function ask(){ const q=B.gap&&Math.random()<B.gap?gapQ():makeQ(B.pool,B.mode); B.q=q; B.phase='q'; B.sel=0;
  const dict=(S.items.dict>0&&!B.final?` <button class="say" id="bdict" aria-label="Diccionario">📖${S.items.dict}</button>`:'')+(S.partner&&B.kind!=='wild'||S.partner&&B.kind==='wild'?` <button class="say" id="bskill" aria-label="Poder del guardián">🐾${B.skill??0}</button>`:'')+(SRec&&q.type!=='gap'?` <button class="say mic" id="bmic" aria-label="Decirlo con la voz">🎤</button>`:'');
  $('bmsg').innerHTML=q.prompt+(q.sayIt?' <button class="say" id="bsay" aria-label="Escuchar">🔊</button>':'')+dict;
  $('bopts').innerHTML=q.opts.map((t,i)=>`<button data-i="${i}" class="${q.type!=='ko'&&q.type!=='gap'?'kopt':''}">${esc(t)}</button>`).join('');
  $('bopts').querySelectorAll('button').forEach(b=>b.onclick=()=>{ if(b.disabled) return; B.sel=+b.dataset.i; answer(); });
  $('bsay')?.addEventListener('click',e=>{ e.stopPropagation(); say(q.w[0]); });
  $('bdict')?.addEventListener('click',e=>{ e.stopPropagation(); useDict(); });
  $('bskill')?.addEventListener('click',e=>{ e.stopPropagation(); useSkill(); });
  $('bmic')?.addEventListener('click',e=>{ e.stopPropagation(); shout(); });
  if(q.sayIt) say(q.w[0]); selOpt(); }
function selOpt(){ $('bopts').querySelectorAll('button').forEach((b,i)=>b.classList.toggle('sel',i===B.sel)); }
function removeTwo(){ const wrongB=[...$('bopts').querySelectorAll('button')].filter((b,i)=>B.q.opts[i]!==B.q.answer&&!b.disabled); if(wrongB.length<2) return false;
  shuffle(wrongB).slice(0,2).forEach(b=>{ b.disabled=true; b.classList.add('off'); });
  if($('bopts').children[B.sel].disabled){ B.sel=B.q.opts.indexOf(B.q.answer); selOpt(); } return true; }
function useDict(){ if(B?.phase!=='q'||!S.items.dict) return; if(removeTwo()){ S.items.dict--; sfx('levelup'); const b=$('bdict'); if(b) b.textContent='📖'+S.items.dict; save(); } }
// después de responder sigue solo (tocar lo adelanta); el freno evita contestar la siguiente sin querer
function autoNext(q,ms,ph='res'){ const b=B; setTimeout(()=>{ if(B!==b||B.q!==q||B.phase!==ph||B.winShown) return; if(mode!=='battle') return autoNext(q,400,ph); battleA(); if(B!==b) return; B.autoT=performance.now(); if(['cap','beat','won','lose'].includes(B.phase)&&!B.winShown) autoNext(q,B.phase==='lose'?2200:1500,B.phase); },ms); }
function answer(){ if(B.phase!=='q'||performance.now()-(B.autoT||-1e9)<350) return; const q=B.q, ok=q.opts[B.sel]===q.answer; B.phase='res'; if(q.type==='gap') say(q.w[0]); else learned(q.w,ok);
  const reveal=`<span class="ko">${esc(q.w[0])}</span> <span class="rom">${esc(q.w[1])}</span> = ${esc(B.mode==='rom'?q.w[1]:q.w[2])}`;
  if(ok){ track('correct'); B.got=B.got||[]; if(!B.got.includes(q.w)&&q.type!=='gap') B.got.push(q.w); B.streak++; B.nOk=(B.nOk||0)+1; const crit=B.streak>=3, w=WEAP(); let dmg=crit?2:1, who='';
    if(B.kind==='foe'){ dmg=w.pow+(crit?1:0); if(w.first&&B.nOk===1) dmg=w.first; if(w.crit&&Math.random()<w.crit){ dmg*=2; who=' ¡Golpe crítico!'; } }
    if(B.final){ const team=[S.partner,...shuffle(S.caught.filter(c=>c!==S.partner)).slice(0,2)].filter(Boolean), g=pick(team.length?team:['slime']); dmg=1+(evolved(g)?1:0); B.attacker=g; who=` ¡${mateName(g)} ataca por vos!`; }
    if(B.dbl){ dmg*=2; B.dbl=0; who+=' ¡Doble!'; }
    if(w.heal&&B.kind!=='wild'&&!B.final&&B.streak%w.heal===0&&B.hearts<3){ B.hearts++; who+=' La varita te curó ♥'; }
    const bonus=(B.kind==='gym'?5:B.kind==='foe'?6:10)+(crit?B.streak*2:0)+(B.shiny?10:0);
    sfx(B.kind==='foe'||B.final?'slash':'hit'); if(B.voice){ dmg*=2; B.voice=0; pop(176,4,'🎤 ¡VOZ x2!','#9fd8ff',1); } B.hp-=dmg; B.hit=.5; pop(176+Math.round((Math.random()-.5)*16),34,'-'+dmg,dmg>=2?'#ffd34d':'#fff',dmg>=2); if(B.streak>=3) pop(176,14,'¡COMBO x'+B.streak+'!','#ff9cc8'); B.fx={n:B.final?'spark':B.kind==='foe'?(dmg>=3?'cutx':'slash'):'slash',t:0,on:'foe'}; S.coins+=bonus; gainXP(3); mateXP(); S.best=Math.max(S.best||0,B.streak);
    bmsg(`¡Correcto!${crit?` 🔥 Racha ×${B.streak}`:''}${who} −${dmg} · +${bonus} 💰<br>${reveal}`); }
  else { B.streak=0; let extra='';
    if(B.shield){ B.shield=0; sfx('pop'); extra='<br>🛡️ ¡El escudo de tu guardián te protegió!'; }
    else { sfx('cancel'); B.hearts-=(WEAP().risky&&B.kind==='foe'?2:1); B.phit=.5; B.fx={n:'claw',t:0,on:'me'}; pop(62,72,'-'+(WEAP().risky&&B.kind==='foe'?2:1)+' ♥','#ff6b81',1); }
    if(B.hearts<=0&&S.items.potion>0&&!B.final){ S.items.potion--; B.hearts=1; extra+='<br>¡Usaste una poción! Te queda 1 corazón.'; }
    bmsg('¡Uy! '+reveal+extra+'<br><span class="rom">La vas a volver a ver para repasarla.</span>'); }
  updBars(); updHud(); autoNext(q,ok?1000:2200); }
function battleA(){
  if(B.phase==='intro'){ if(!S.tut.b){ showTut('b',ask); return; } ask(); return; }
  if(B.phase==='q'){ answer(); return; }
  if(B.phase==='res'){
    if(B.hp<=0){ if(B.kind==='wild'){ B.phase='cap'; B.cap=.001; stopMusic(); sfx('capture'); const nw=!S.caught.includes(B.m.id);
        if(nw) S.caught.push(B.m.id); track('catch'); const c=(nw?30:20)*(B.shiny?2:1); S.coins+=c; gainXP(nw?12:6); B.gc=c; B.gx=nw?12:6; B.nw=nw; save();
        bmsg(`¡Atrapaste a <span class="ko">${esc(nm(B.m))}</span>!<br><span class="rom">${nw?'¡Nuevo guardián!':'Ya lo tenías.'} +${c} 💰</span>`); }
      else if(B.kind==='foe'){ B.phase='beat'; sfx('capture'); const st=B.stars, c=10+st*6; S.coins+=c; gainXP(4+st); B.gc=c; B.gx=4+st; let drop='';
        if(Math.random()<.3){ const it=pick(['potion','dict','seed_mu','cookie']); S.items[it]=(S.items[it]||0)+1; drop=' y soltó 1 '+(SHOP.find(s=>s.id===it)?.es.split(':')[0]||it); }
        Z.foes=Z.foes.filter(f=>f!==B.foeRef); save(); bmsg(`¡Venciste al ${esc(nm(B.foe))}! <span class="rom">${esc(B.foe.es)}</span><br>+${c} 💰${drop}`); }
      else { B.phase='won'; stopMusic(); sfx('medal'); const nw=!S.medals.includes(B.id); if(nw) S.medals.push(B.id); S.coins+=nw?150:50; gainXP(nw?50:15); B.gc=nw?150:50; B.gx=nw?50:15; B.nw=nw; save();
        bmsg(`¡Ganaste! ${nw?`Recibiste la <b>${esc(B.g.medal)}</b> (${esc(B.g.medalEs)}) y 150 💰`:'Revancha ganada: +50 💰'}`); }
      return; }
    if(B.hearts<=0){ B.phase='lose'; stopMusic(); sfx('lose'); bmsg(Z.dun?'Karol se cansó… vuelve a la entrada de la mazmorra.':'Karol se cansó… vuelve a casa a descansar.'); return; }
    ask(); B.autoT=performance.now(); return; }
  if(['cap','won','beat'].includes(B.phase)&&!B.winShown){ B.winShown=1; showWin(); return; } $('win').hidden=true;
  if(['cap','flee','lose','won','beat'].includes(B.phase)){ const lose=B.phase==='lose', won=B.phase==='won', g=B.g, B_id=B.id; endBattle();
    if(lose){ if(Z.dun) goZone(Z.id,15,21); else goZone('village',4,7); }
    else if(won) talk([line(g.leader+' · '+g.leaderEs,'assets/boss/'+g.boss+'_face.png',g.win)], {g4:'olv',g5:'l2c',g6:'l2e'}[B_id]&&!FL(S,{g4:'olv',g5:'l2c',g6:'l2e'}[B_id])?()=>{ const k={g4:'olv',g5:'l2c',g6:'l2e'}[B_id]; scene(k,()=>setFlag(k)); }:null); }
}
function battleB(){ if(B.phase!=='q') return;
  if(B.kind==='wild'){ B.phase='flee'; sfx('cancel'); bmsg('Escapaste sin problemas.'); return; }
  useSkill(); }
function startFoe(c){ if(mode!=='world'&&mode!=='fish') return; F=null; const st=Z.dun?.stars||1, pool=stPool(st).concat(st>1&&st<4?WD().numbers:[]);
  B={kind:'foe', gap:st>3||hard()?.25:0, foe:c.foe, foeRef:c, stars:st, hp:c.hp, max:c.hp, hearts:3, phase:'intro', sel:0, hit:0, phit:0, cap:0, streak:0, pool, mode:'es', skill:skillUses()};
  transition(()=>{ playMusic('fight'); showBattle(); bmsg(`¡Un <span class="ko">${esc(nm(c.foe))}</span> te ataca!<br><span class="rom">${esc(pr(c.foe))} · ${esc(c.foe.es)} · ${'★'.repeat(st)} · Monstruo del Olvido</span>`); say(nm(c.foe)); }); }
function showWin(){ const e=$('win'), st=Math.max(1,Math.min(3,B.hearts||1)), wild=B.kind==='wild', gym=B.kind!=='wild'&&B.kind!=='foe';
  const img=wild?'mon/'+B.m.id+'_face.png':gym?'boss/'+B.g.boss+'_face.png':'ui/trophy.png';
  const t=wild?(LG==='en'?['Caught!','¡Atrapado!']:['잡았다!','¡Atrapado!']):(LG==='en'?['Victory!','¡Victoria!']:['승리!','¡Victoria!']);
  const sub=wild?`${esc(nm(B.m))} · ${esc(B.m.es)}${B.nw?' · ¡Nuevo!':''}`:gym?(B.nw?`🏅 ${esc(B.g.medal)}`:'Revancha ganada'):esc(nm(B.foe)+' · '+B.foe.es);
  const ws=(B.got||[]).slice(-4).map(w=>`<span><b class="ko">${esc(w[0])}</b> ${esc(w[2])}</span>`).join('');
  e.innerHTML=`<div class="wbox"><h3>${t[0]}<small>${t[1]}</small></h3><div class="wstars">${[0,1,2].map(i=>`<i class="${i<st?'on':''}" style="animation-delay:${.35+i*.3}s">★</i>`).join('')}</div>
   <img class="wimg" src="assets/${img}" alt=""><p class="wsub">${sub}</p><div class="wrew"><span style="animation-delay:1.3s">💰 +${B.gc||0}</span><span style="animation-delay:1.5s">⭐ +${B.gx||0} XP</span></div>
   ${ws?`<div class="wwords"><small>Palabras de esta pelea</small>${ws}</div>`:''}<p class="wtap">A para seguir</p></div>`;
  e.hidden=false; sfx('medal'); for(let i=0;i<st;i++) setTimeout(()=>sfx('coin'),400+i*300); }
function endBattle(){ for(const i of ['ebox','pbox','bpanel']) $(i).hidden=true; $('hud').hidden=false; showTarget(); updHud(); B=null; mode='world'; playMusic(Z.music); save(); checkQuest(); }
const POPS=[];
function pop(x,y,text,col='#fff',big=0){ POPS.push({x,y,text,col,big,t:0}); }
function drawPops(){ for(const p of POPS){ p.t+=1/60; const k=Math.min(1,p.t/.35), y=p.y-Math.round((1-(1-k)*(1-k))*16)+(p.t>.35?Math.round((p.t-.35)*6):0), s=p.t<.12?1+(1-p.t/.12)*.8:1;
    X.save(); X.globalAlpha=p.t>.8?Math.max(0,1-(p.t-.8)/.3):1; X.translate(p.x,y); X.scale(s,s); X.font=`700 ${p.big?18:14}px "Pixelify Sans",monospace`; X.textAlign='center'; X.lineWidth=3; X.strokeStyle='#2b2236'; X.strokeText(p.text,0,0); X.fillStyle=p.col; X.fillText(p.text,0,0); X.restore(); }
  for(let i=POPS.length-1;i>=0;i--) if(POPS[i].t>1.1) POPS.splice(i,1); }
const STAGES={};
const BTH=()=>Z.theme||(Z.dark?'cave':null);
const BT={cherry:{sky:['#8fd3ff','#ffe3f0'],g:'cf_t_gr_cherry',b:['ct20','ct01','ct21','ct00'],d:['fl'],p:['#d88aa0','#f0b4c0']}, orcs:{sky:['#d88a4a','#f4cc88'],g:'cf_t_gr_orcs',b:['ot20','dead','tent2','ot21','ltower'],d:['skull2','ws0','drock2','wsp'],p:['#7a5a34','#a07c4a']}, cloud:{sky:['#7fb8ff','#f4ecff'],g:'cf_t_gr_cloud',b:['nt20','nt01','nt21','nt00'],d:['fl'],p:['#a8a0d0','#d8d0f0']}, haunt:{sky:['#1a1036','#c8602a'],g:'cf_t_gr_haunt',b:['ht00','ht10','scw1','ht02','ht01','dead'],d:['pk1','pk2','crx0','pk3','cof1'],p:['#b8703c','#d08a50']}, cave:{sky:['#1c0d14','#4a2226'],g:'cf_cave1',b:['mp3','mb2','mn2','mr2','mb0'],d:['mbs','mps','mns','mrs','mbt'],p:['#a8604a','#c47c5e']}, desert:{sky:['#7fc8f0','#ffe8b8'],g:'cf_path',b:['palm','cac2','palm2','cac4','acacia','cac1'],d:['succ','cac0','drock2','succ2','skull2'],p:['#e8c890','#f4dcae']}, volcano:{sky:['#2a1020','#c8401a'],g:'cf_t_gr_volcano',b:['vr4','vtree2','vr8','vr5','vtree1'],d:['vpl0','vpl1','vr0','vpl3','vr1'],p:['#6a5a66','#8a7884']}, shroom:{sky:['#2a2060','#8a60c8'],g:'cf_t_gr_shroom',b:['mp0','mb0','mr0','mn0','mp3','mb2','mr2'],d:['mrs','mbs','mps','mns','srock2'],p:['#6a5aa0','#8a78c0']}, camp:{sky:['#8fd3ff','#dff4ff'],g:'cf_gm1',b:['pal','pal','pal'],d:['wsp','fl','fl','lbench'],p:['#c98d5a','#e0b07a']}};
function themeStage(q,oy,H){ const t=BT[BTH()], Y=y=>y+oy, A=IMG.cf_t_atlas, s=q.createLinearGradient(0,0,0,Y(40)); s.addColorStop(0,t.sky[0]); s.addColorStop(1,t.sky[1]); q.fillStyle=s; q.fillRect(0,0,VW,H);
  if(Z.theme==='desert'||Z.theme==='volcano'){ q.fillStyle=Z.theme==='desert'?'#e0b070':'#3a2030'; q.beginPath(); q.moveTo(20,Y(40)); q.lineTo(70,Y(-8)); if(Z.theme==='volcano') q.lineTo(92,Y(-8)); else q.lineTo(71,Y(-8)); q.lineTo(142,Y(40)); q.fill(); if(Z.theme==='volcano'){ q.fillStyle='#ff7a2a'; q.fillRect(72,Y(-8),18,4); q.fillRect(78,Y(-4),5,20); } else { q.fillStyle='#c89450'; q.beginPath(); q.moveTo(70,Y(-8)); q.lineTo(142,Y(40)); q.lineTo(84,Y(40)); q.fill(); } }
  for(let y=Y(32);y<H;y+=16) for(let x=0;x<VW;x+=16){ if(t.g==='cf_cave1'){ const h=(x*7+y*3)/16%9; q.fillStyle='#8a4836'; q.fillRect(x,y,16,16); if(h<3) q.drawImage(IMG.cf_v_deco,(h|0)*16,0,16,16,x,y,16,16); } else if(t.g==='cf_path'||t.g==='cf_gm1') q.drawImage(IMG[t.g],x,y); else q.drawImage(IMG[t.g],32,48,16,16,x,y,16,16); }
  let i=0; for(let x=-6;x<VW;i++){ const p=SPR[t.b[i%t.b.length]]; q.drawImage(A,p[0],p[1],p[2],p[3],x,Y(42)-p[3],p[2],p[3]); x+=p[2]-4; } q.fillStyle='rgba(10,10,30,.2)'; q.fillRect(0,Y(40),VW,4);
  for(let k=0;k<20;k++){ const x=(k*53+11)%(VW-16), y=Y(54)+((k*37)%Math.max(20,H-Y(54)-10)); if(Math.hypot((x+8-176)/44,(y-Y(62))/22)<1.2||Math.hypot((x+8-62)/50,(y-Y(108))/24)<1.2) continue; const n=t.d[k%t.d.length]; if(n==='fl') q.drawImage(IMG['cf_fl'+(1+k%8)],0,0,16,16,x,y,16,16); else { const p=SPR[n]; q.drawImage(A,p[0],p[1],p[2],p[3],x,y-p[3]+16,p[2],p[3]); } }
  for(const [a,b,rx,ry] of [[176,62,36,10],[62,108,42,12]]){ q.fillStyle='rgba(0,0,0,.25)'; q.beginPath(); q.ellipse(a,Y(b)+4,rx+2,ry+2,0,0,7); q.fill(); q.fillStyle='rgba(0,0,0,.45)'; q.beginPath(); q.ellipse(a,Y(b)+1,rx,ry,0,0,7); q.fill(); q.fillStyle=t.p[0]; q.beginPath(); q.ellipse(a,Y(b),rx-1,ry-1.5,0,0,7); q.fill(); q.fillStyle=t.p[1]; q.beginPath(); q.ellipse(a,Y(b)-1.5,rx-5,ry-4,0,0,7); q.fill(); } }
function battleStage(oy){ const zid=Z.autumn?'market':Z.id, key=zid+':'+oy+':'+VH; if(STAGES[key]) return STAGES[key]; const H=VH, c=document.createElement('canvas'); c.width=VW; c.height=H; const q=c.getContext('2d'); q.imageSmoothingEnabled=false; if(BT[BTH()]){ themeStage(q,oy,H); return STAGES[key]=c; }
  const Y=y=>y+oy, sand=zid==='beach', lake=zid==='lake', aut=zid==='market', forest=zid==='forest';
  const sky=q.createLinearGradient(0,0,0,Y(40)); sky.addColorStop(0,aut?'#f4b37a':zid==='snow'?'#b8c8e8':'#8fd3ff'); sky.addColorStop(1,aut?'#ffe0b0':'#dff4ff'); q.fillStyle=sky; q.fillRect(0,0,VW,Y(40));
  q.fillStyle='rgba(255,255,255,.9)'; for(let i=0;i<5;i++){ const x=(i*61+17)%VW, y=Math.max(4,Y(-6)-((i*37)%Math.max(8,oy+20))); q.fillRect(x,y,26,5); q.fillRect(x+6,y-4,14,4); }
  // suelo
  for(let y=Y(28);y<H;y+=16) for(let x=0;x<VW;x+=16){ if(zid==='snow') q.drawImage(IMG.cf_x_grass,80,64,16,16,x,y,16,16); else q.drawImage(sand?IMG.cf_path:IMG.cf_gm1,x,y); }
  if(sand){ for(let x=0;x<VW;x+=16){ q.drawImage(IMG.cf_water,16,16,16,16,x,Y(10),16,16); q.drawImage(IMG.cf_water,16,32,16,16,x,Y(26),16,16); } }
  else { // dos filas de árboles al fondo
    const kinds=forest?[IMG.cf_spruce,IMG.cf_oak,IMG.cf_spruce]:aut?[IMG.cf_birch,IMG.cf_oak]:[IMG.cf_oak,IMG.cf_fruit,IMG.cf_oak];
    if(lake){ for(let x=0;x<VW;x+=16){ q.drawImage(IMG.cf_water,16,16,16,16,x,Y(26),16,16); q.drawImage(IMG.cf_water,16,32,16,16,x,Y(34),16,16); } }
    for(const [row,dy] of [[0,-4],[1,lake?14:10]]) for(let x=-12+(row?14:0);x<VW;x+=26){ let im=kinds[(x/26|0+row)%kinds.length]||kinds[0]; if(zid==='snow') im=snowy(IMG.cf_spruce); q.drawImage(im,32,0,32,im.height,x,Y(dy)+(lake&&row?-12:0)-im.height+40,32,im.height); }
    q.fillStyle='rgba(20,40,30,.18)'; q.fillRect(0,Y(40),VW,4); }
  if(aut){ q.fillStyle='rgba(225,115,10,.28)'; q.fillRect(0,Y(36),VW,H); }
  // flores y matitas
  for(let i=0;i<26;i++){ const x=(i*53+11)%(VW-16), y=Y(44)+((i*37)%Math.max(20,H-Y(44)-10)); if(Math.hypot((x+8-176)/40,(y+8-Y(62))/14)<1.2||Math.hypot((x+8-62)/46,(y+8-Y(108))/15)<1.2) continue; q.drawImage(IMG['cf_'+(i%3?'fl'+(1+i%8):'tuft'+(1+i%3))],0,0,16,16,x,y,16,16); }
  // plataformas
  const plat=(cx,cy,rx,ry)=>{ q.fillStyle='rgba(0,0,0,.18)'; q.beginPath(); q.ellipse(cx,cy+3,rx+2,ry+2,0,0,7); q.fill(); q.fillStyle='#7a4a26'; q.beginPath(); q.ellipse(cx,cy+1,rx,ry,0,0,7); q.fill();
    q.fillStyle=sand?'#e8c890':'#c98d5a'; q.beginPath(); q.ellipse(cx,cy,rx-1,ry-1.5,0,0,7); q.fill(); q.fillStyle=sand?'#f4dcae':'#e0b07a'; q.beginPath(); q.ellipse(cx,cy-1.5,rx-5,ry-4,0,0,7); q.fill();
    for(let a=0;a<6.28;a+=.42){ const x=Math.round(cx+Math.cos(a)*(rx-1)-8), y=Math.round(cy+Math.sin(a)*(ry-1)-12); if(!sand) q.drawImage(IMG['cf_tuft'+(1+Math.round(a*3)%3)],0,0,16,16,x,y,16,16); } };
  plat(176,Y(62),36,10); plat(62,Y(108),42,12);
  return STAGES[key]=c; }
const stgDark=()=>Z.theme==='haunt'||Z.theme==='volcano'||Z.theme==='shroom';
// sala del líder: muro de piedra, columnas, estandartes y velas
function gymStage(oy){ const n=Z.dun?.stars===2?2:1, key='gym'+(Z.dun?.stars||9)+oy+':'+VH; if(STAGES[key]) return STAGES[key]; const c=document.createElement('canvas'); c.width=VW; c.height=VH; const q=c.getContext('2d'), Y=y=>y+oy, t=IMG['cf_g_t'+n], ob=IMG.cf_g_obj; q.imageSmoothingEnabled=false;
  for(let y=Y(40),k=0;y>-32;y-=32,k++) for(let x=0;x<VW;x+=48) q.drawImage(t,64,96,48,32,x,y-32,48,32);
  const s=q.createLinearGradient(0,0,0,Y(40)); s.addColorStop(0,'rgba(8,6,24,.85)'); s.addColorStop(1,'rgba(8,6,24,.05)'); q.fillStyle=s; q.fillRect(0,0,VW,Y(40));
  for(let y=Y(40);y<VH;y+=48) for(let x=0;x<VW;x+=48) q.drawImage(t,160,0,48,48,x,y,48,48); q.fillStyle='rgba(6,6,26,.45)'; q.fillRect(0,Y(40),VW,5);
  for(const x of [2,58,114,222]){ q.drawImage(IMG['cf_g_pil'+n],0,0,16,48,x,Y(46)-48,16,48); }
  for(const x of [32,88,140,196]) q.drawImage(IMG.cf_t_atlas,SPR.ban2[0],SPR.ban2[1],SPR.ban2[2],SPR.ban2[3],x,Y(4)-10,SPR.ban2[2],SPR.ban2[3]);
  const L=[[12,60],[112,58],[222,66],[8,150],[222,160]]; for(const [x,y] of L) q.drawImage(ob,32,26,16,22,x,Y(y)-22,16,22);
  q.drawImage(IMG.cf_g_gold,32,0,32,36,200,Y(46)-30,32,36); for(let k=0;k<9;k++) q.drawImage(ob,k%2?48:32,k%2?32:0,16,k%2?16:14,(k*61+20)%(VW-20),Y(130)+(k*47)%Math.max(30,VH-Y(130)-20),16,k%2?16:14);
  if(Z.dun?.stars>1){ q.fillStyle={2:'rgba(40,130,70,.16)',4:'rgba(225,95,20,.28)',5:'rgba(190,80,255,.24)'}[Z.dun.stars]||'rgba(70,190,255,.18)'; q.fillRect(0,0,VW,VH); }
  q.globalCompositeOperation='lighter'; for(const [x,y] of L){ const r=44, a=x+8, b=Y(y)-18, w=q.createRadialGradient(a,b,2,a,b,r); w.addColorStop(0,'rgba(255,170,70,.4)'); w.addColorStop(1,'rgba(255,150,60,0)'); q.fillStyle=w; q.fillRect(a-r,b-r,r*2,r*2); } q.globalCompositeOperation='source-over';
  for(const [a,b,rx,ry] of [[176,62,38,11],[62,108,42,12]]){ q.fillStyle='rgba(0,0,0,.4)'; q.beginPath(); q.ellipse(a,Y(b)+3,rx+2,ry+2,0,0,7); q.fill(); q.fillStyle='#e0a83a'; q.beginPath(); q.ellipse(a,Y(b),rx,ry,0,0,7); q.fill(); q.fillStyle='#8a2230'; q.beginPath(); q.ellipse(a,Y(b),rx-2,ry-1.5,0,0,7); q.fill(); q.fillStyle='#b83244'; q.beginPath(); q.ellipse(a,Y(b)-1,rx-6,ry-4,0,0,7); q.fill(); }
  return STAGES[key]=c; }
function drawBattle(){
  const gym=B.kind==='gym', oy=VHV>230?Math.round((VHV-160)*.42):VHV-160, bd=VHV-160-oy; if(bd!==drawBattle.bd){ drawBattle.bd=bd; $('scr').style.setProperty('--bd',bd); }
  X.save(); X.fillStyle=gym?'#5b3a52':Z.id==='cave'?'#2a2333':Z.id==='forest'?'#9fd0c0':Z.id==='lake'?'#9fd8ff':'#bde6ff'; X.fillRect(0,0,VW,VH); if(oy>20&&!gym&&!Z.dark&&!stgDark()){ X.fillStyle='rgba(255,255,255,.85)'; for(let i=0;i<4;i++){ const cx=Math.round(((anim*5+i*80)%(VW+60))-30), cy=Math.round(12+i*(oy-10)/4); X.fillRect(cx,cy,28,5); X.fillRect(cx+6,cy-4,16,4); } }
  X.translate(0,oy); X.fillStyle=gym?'#9a6438':Z.id==='cave'?'#2a2333':Z.id==='forest'?'#3f7a3a':Z.id==='lake'?'#3f8fc8':'#6cb84f'; X.fillRect(0,150,VW,VH); if(B.hit>.32||B.phit>.32) X.translate(Math.round((Math.random()-.5)*4),Math.round((Math.random()-.5)*3));
  const g=X.createLinearGradient(0,0,0,160);
  if(gym){ g.addColorStop(0,'#5b3a52'); g.addColorStop(.3,'#8a5a6e'); g.addColorStop(.31,'#c98f5a'); g.addColorStop(1,'#9a6438'); }
  else { const top=Z.id==='cave'?['#1d1828','#3a3046','#4e4160','#2a2333']:Z.id==='forest'?['#9fd0c0','#d6efe2','#5f9a4a','#3f7a3a']:Z.id==='lake'?['#9fd8ff','#e2f6ff','#6fc0e8','#3f8fc8']:['#bde6ff','#e9f7ff','#9ad46a','#6cb84f'];
    g.addColorStop(0,top[0]); g.addColorStop(.3,top[1]); g.addColorStop(.31,top[2]); g.addColorStop(1,top[3]); }
  X.fillStyle=g; X.fillRect(0,0,VW,160);
  const stg=!IMG.cf_gm1?null:gym?gymStage(oy):battleStage(oy); if(stg) X.drawImage(stg,0,-oy);
  if(stg){} else if(gym){ X.fillStyle='rgba(255,255,255,.08)'; for(let x=0;x<VW;x+=20) X.fillRect(x,48,10,VH); }
  else if(Z.id==='cave') for(let x=0;x<VW;x+=24) X.drawImage(IMG.nature,(x/24%4)*16,224,16,16,x,38,16,16);
  else if(Z.id!=='lake') for(let x=0;x<VW;x+=16) X.drawImage(IMG.nature,112,176,16,16,x,40,16,16);
  if(!stg){ X.fillStyle='rgba(30,60,20,.3)'; X.beginPath(); X.ellipse(176,62,38,9,0,0,7); X.fill(); X.beginPath(); X.ellipse(62,108,40,9,0,0,7); X.fill(); }
  const hd=GFX.on; if(hd) X=GFX.objects(KK,0,-oy,cv);
  const blink=B.hit>0&&Math.floor(B.hit*20)%2, ox=B.hit>0?Math.round(Math.sin(B.hit*60)*3):0;
  if(B.kind==='foe'){ const img=IMG['foe_'+B.foe.id], fr=Math.floor(anim*4)%4; if(!blink&&B.foe.m){ const f=img.width/4, w=Math.round(f*2.2); X.drawImage(img,0,fr*f,f,f,176+ox-w/2,64-w,w,w); } else if(!blink) X.drawImage(img,0,fr*16,16,16,152+ox,14,48,48); }
  else if(gym){ const b=B.g, img=IMG[b.final?'b_dark':'b_'+b.boss]||IMG['b_'+b.boss], fr=Math.floor(anim*7)%b.frames, sz=b.size, dw=Math.min(84,sz*(b.size<50?2:1.2));
    if(!blink) X.drawImage(img,fr*sz,0,sz,sz,Math.round(176-dw/2)+ox,Math.round(64-dw),Math.round(dw),Math.round(dw)); }
  else { const img=IMG['m_'+B.m.id], fr=Math.floor(anim*4)%4; let sc=3; if(B.cap){ B.cap=Math.min(1,B.cap+1/60/.8); sc=3*(1-B.cap); }
    if(!blink&&sc>0){ const w=16*sc; const fs=img.width/4, big=fs>16; if(big){ const k=sc/3*2, bw=fs*k; X.drawImage(img,0,fr*fs,fs,fs,Math.round(176-bw/2)+ox,Math.round(66-bw+Math.sin(anim*3)*1.5),Math.round(bw),Math.round(bw)); } else X.drawImage(img,0,fr*16,16,16,Math.round(176-w/2)+ox,Math.round(62-w+2+Math.sin(anim*3)*1.5),w,w); }
    if(B.shiny&&!B.cap){ X.fillStyle='#fff6a0'; for(let i=0;i<5;i++){ const a=anim*2+i*1.3; if(Math.sin(a*3)>.3) X.fillRect(Math.round(176+Math.cos(a)*22),Math.round(40+Math.sin(a*1.7)*16),2,2); } }
    if(B.cap>0){ X.fillStyle='#fff6a0'; for(let i=0;i<8;i++){ const a=i/8*6.28+anim*4, r=10+B.cap*22; X.fillRect(Math.round(176+Math.cos(a)*r),Math.round(50+Math.sin(a)*r),2,2); } } }
  const px=B.phit>0?Math.round(Math.sin(B.phit*60)*3):0; if(IMG.karolcf) X.drawImage(IMG.karolcf,(Math.floor(anim*5)%6)*64+20,128+14,24,30,38+px,48,48,60); else X.drawImage(IMG.karol,16,Math.floor(anim*2)%2*16,16,16,38+px,60,48,48);
  if(!B.final&&(B.kind==='foe'||B.kind==='gym')){ const wi=IMG['w_'+S.weapon]; if(wi){ X.save(); X.translate(82+px,84); X.rotate(B.hit>0?-.9+B.hit:.5); X.drawImage(wi,-wi.width,-wi.height,wi.width*2,wi.height*2); X.restore(); } }
  if(S.partner){ const im=mateSheet(S.partner); if(im){ const fs=im.width/4, dw=fs>16?fs*1.25:28; X.drawImage(im,fs,(Math.floor(anim*4)%4)*fs,fs,fs,106-dw/2,104-dw+Math.round(Math.sin(anim*3)*2),dw,dw); } }
  else if(PET){ const img=IMG[PET.sheet], fw=img.width/2; X.drawImage(img,(Math.floor(anim*3)%2)*fw,0,fw,img.height,92,100-img.height,fw,img.height); }
  if(B.final&&B.attacker&&B.hit>0){ const im=mateSheet(B.attacker); if(im){ const fs=im.width/4; X.drawImage(im,0,0,fs,fs,140,30-Math.round(B.hit*30),32,32); } }
  if(hd){ X=X2; X.save(); X.setTransform(1,0,0,1,0,0); X.drawImage(GFX.oc,0,0); X.restore(); GFX.battle(VW,VH,oy,gym||Z.dark||Z.dun||stgDark()); }
  if(B.fx){ const f=IMG['fx_'+B.fx.n]; if(f){ const n=Math.floor(f.width/f.height), fh=f.height, k=Math.floor(B.fx.t*12); if(k<n){ const [x,y]=B.fx.on==='foe'?[176,38]:[62,84]; X.drawImage(f,k*fh,0,fh,fh,x-fh,y-fh,fh*2,fh*2); } else B.fx=null; } if(B.fx) B.fx.t+=1/60; }
  drawPops();
  B.hit=Math.max(0,B.hit-1/60); B.phit=Math.max(0,B.phit-1/60);
  X.restore();
}

// ---------- elegir entre opciones ----------
let CH=null;
function choose(html, opts, cb, cancel){ CH={opts, cb, cancel, sel:0}; mode='choose'; $('bpanel').hidden=false; $('bmsg').innerHTML=html;
  $('bopts').innerHTML=opts.map((t,i)=>`<button data-i="${i}">${esc(t)}</button>`).join('');
  $('bopts').querySelectorAll('button').forEach(b=>b.onclick=()=>{ if(!CH) return; CH.sel=+b.dataset.i; chooseA(); }); chooseSel(); }
const heartsH=(n,m)=>Array.from({length:Math.max(m,n)},(_,i)=>`<img class="hrt" src="assets/ui/cf/i_heart${i<n?'':'0'}.png" alt="${i<n?'♥':'♡'}">`).join('');
function chooseSel(){ $('bopts').querySelectorAll('button').forEach((b,i)=>b.classList.toggle('sel',i===CH.sel)); }
function chooseA(){ const c=CH; CH=null; $('bpanel').hidden=true; mode='world'; sfx('accept'); c.cb(c.sel); }
function chooseB(){ const c=CH; if(c.cancel===false) return; CH=null; $('bpanel').hidden=true; mode='world'; sfx('cancel'); if(typeof c.cancel==='function') c.cancel(); }
function chooseMove(k){ const n=CH.opts.length, c=CH.sel%2, r=CH.sel>>1; const v=k==='l'||k==='r'?r*2+(1-c):(k==='u'?r-1:r+1)*2+c; if(v>=0&&v<n){ CH.sel=v; sfx('move'); chooseSel(); } }

// ---------- lección diaria con la maestra ----------
const TEACH = {ko:'선생님', en:'Teacher Mi', es:'Maestra Mi'};
function lesson(){ const tf=face('master'), tn=nameOf(TEACH), done=S.lesson[LG]===today();
  const pool=WD().vocab, fresh=pool.filter(w=>!words().includes(w[0])&&w[3]<=2), set=shuffle(fresh.length>=4?fresh:pool).slice(0,4);
  const cards=set.map((w,i)=>({name:`${tn} · ${i+1}/4`, face:tf, ko:w[0], rom:w[1], es:w[2]}));
  talk([line(tn,tf,tx(done?PH.lessonAgain:PH.lessonHi)), ...cards], ()=>quiz(set,0,0,done)); }
function quiz(set,i,ok,done){ const tf=face('master'), tn=nameOf(TEACH);
  if(i>=set.length){ const coins=done?0:ok*10, xp=done?ok:ok*5; S.coins+=coins; gainXP(xp); if(!done){ S.lesson[LG]=today(); S.lessons=(S.lessons||0)+1; track('lesson'); } save(); sfx(ok>=3?'medal':'accept');
    talk([line(tn,tf,tx(PH.lessonDone)),{name:'📚', face:null, es:`Acertaste ${ok} de ${set.length}. ${done?'':'+'+coins+' monedas · '}+${xp} XP`}], checkQuest); return; }
  const w=set[i], others=shuffle(WD().vocab.filter(e=>short(e[2])!==short(w[2]))).slice(0,3).map(e=>short(e[2])), opts=shuffle([short(w[2]),...others]);
  say(w[0]);
  choose(`📚 ${i+1}/${set.length} · ¿Qué significa <span class="ko">${esc(w[0])}</span> <span class="rom">${esc(w[1])}</span>?`, opts, k=>{ const good=opts[k]===short(w[2]); learned(w,good); sfx(good?'pop':'cancel');
    if(!good) talk([line(tn,tf,[w[0],w[1],'Era: '+w[2]])],()=>quiz(set,i+1,ok,done)); else quiz(set,i+1,ok+1,done); }, false); }

// ---------- máquina de cartas ----------
function gacha(){ const have=Object.keys(S.cards).length, tk=S.items.ticket||0;
  choose(`🎰 뽑기 · Máquina de cartas. Cada tirada: ${GACHA_PRICE} 💰 (tenés ${S.coins})${tk?` · 🎟️ boletos: ${tk}`:''}. Cartas: ${have}/${CARDS.length}`, [tk?'¡Tirar con boleto!':'¡Tirar!','No, gracias'], i=>{ if(i) return;
    if(tk) S.items.ticket--; else { if(S.coins<GACHA_PRICE){ sfx('cancel'); toast('No te alcanzan las monedas'); return; } S.coins-=GACHA_PRICE; }
    updHud(); say(tx(PH.gacha)[0]);
    const roll=Math.random(), r=roll<.04?4:roll<.16?3:roll<.45?2:1, c=pick(CARDS.filter(c=>c.r===r)), nw=!S.cards[c.id];
    S.cards[c.id]=(S.cards[c.id]||0)+1; if(!nw) S.coins+=15; gainXP(2); save(); reveal(c,nw); }); }
function reveal(c,nw){ mode='reveal'; sfx(c.r>=3?'medal':'capture'); const e=$('reveal'); e.hidden=false;
  e.querySelector('.card').className='card r'+c.r; e.querySelector('img').src='assets/'+c.img;
  e.querySelector('b').textContent=nm(c); e.querySelector('small').textContent=pr(c)+' · '+c.es; e.querySelector('em').textContent=RLABEL[c.r]+(nw?' · ¡Nueva!':' · Repetida: +15 💰');
  setTimeout(()=>say(nm(c)),300); }

// ---------- huerta ----------
const cropOf = id => CROPS.find(c=>c.id===id);
function plotState(k){ const p=S.plots[k]; if(!p) return null; const c=cropOf(p.crop), f=(Date.now()-p.t0)/(c.min*60000);
  return {c, f:Math.min(1,f), left:Math.max(1,Math.ceil(c.min-(Date.now()-p.t0)/60000))}; }
function drawPlots(cx,cy){ if(Z.id!=='village') return;
  for(let y=0;y<MH;y++) for(let x=0;x<MW;x++){ if(!Z.PLOT[y][x]) continue; const st=plotState(x+','+y); if(!st) continue; const X0=x*T-cx, Y0=y*T-cy;
    if(st.f<.5) X.drawImage(IMG['i_seed_'+st.c.id],X0+4,Y0+5);
    else if(st.f<1) X.drawImage(IMG.nature,208,176,16,16,X0,Y0-2,16,16);
    else { const im=IMG['i_'+st.c.id], sc=Math.min(1,16/Math.max(im.width,im.height)), w=Math.round(im.width*sc), h=Math.round(im.height*sc);
      X.drawImage(im,0,0,im.width,im.height,X0+Math.round((16-w)/2),Y0+(15-h)+Math.round(Math.sin(anim*3)*.6),w,h);
      if(Math.sin(anim*4+x)>.6){ X.fillStyle='#fff8b0'; X.fillRect(X0+12,Y0+1,2,2); } } } }
function plot(x,y){ const k=x+','+y, st=plotState(k);
  if(!st){ const seeds=CROPS.filter(c=>(S.items['seed_'+c.id]||0)>0);
    if(!seeds.length){ talk([K('noSeeds')]); return; }
    choose('¿Qué plantamos?', [...seeds.map(c=>`${nm(c)} · ${c.es} ×${S.items['seed_'+c.id]}`),'Nada'], i=>{ if(i>=seeds.length) return; const c=seeds[i];
      S.items['seed_'+c.id]--; S.plots[k]={crop:c.id, t0:Date.now()}; sfx('pop'); save();
      talk([KT([tx(PH.planted)[0],tx(PH.planted)[1],`¡Planté ${c.es.toLowerCase()}! Va a estar lista en ${c.min} minutos.`])]); }); return; }
  if(st.f<1){ talk([KT([tx(PH.growing)[0],tx(PH.growing)[1],`Está creciendo… faltan ${st.left} min.`])]); return; }
  delete S.plots[k]; S.inv[st.c.id]=(S.inv[st.c.id]||0)+1; S.harvests=(S.harvests||0)+1; track('harvest'); sfx('coin'); gainXP(3); save();
  talk([{name:'¡Cosecha!', face:'assets/item/'+st.c.id+'.png', ko:nm(st.c), rom:pr(st.c), es:st.c.es+' · se vende a '+st.c.price+' monedas'}]); }

// ---------- cofres con acertijo ----------
function openChest(c){ if(S.chests[c.id]){ talk([{name:'Cofre', face:null, es:'Está vacío. Ya lo abriste.'}]); return; }
  const q=makeQ(wildPool(Z.id),'es'); if(q.sayIt) say(q.w[0]);
  choose('🔒 Para abrirlo: '+q.prompt, q.opts, i=>{ const ok=q.opts[i]===q.answer; learned(q.w,ok);
    if(!ok){ sfx('cancel'); talk([{name:'Cofre', face:null, ko:q.w[0], rom:q.w[1], es:'No se abrió… era «'+q.w[2]+'». Probá otra vez.'}]); return; }
    S.chests[c.id]=1; const coins=60+Math.floor(Math.random()*5)*20, extra=pick(['potion','cookie','dict','seed_dangeun','seed_mu','seed_baechu']);
    S.coins+=coins; S.items[extra]=(S.items[extra]||0)+1; sfx('capture'); gainXP(5); save();
    const it=SHOP.find(it=>it.id===extra);
    talk([{name:'¡Cofre abierto!', face:'assets/item/bomul.png', ko:tx(PH.treasure)[0], rom:tx(PH.treasure)[1], es:`Encontraste ${coins} monedas y 1 ${nm(it)} (${short(it.es)}).`}]); }); }

// ---------- tablero de pedidos ----------
function board(){ const d=today(), r=dailyRequest(d), it=r.it, have=S.inv[it.id]||0, bn=nameOf({ko:'게시판',en:'Board',es:'Tablero'});
  if(S.req.day===d&&S.req.done){ talk([line(bn,null,tx(PH.tomorrow))]); return; }
  const ask_ = LG==='en' ? [`Please bring ${r.n} × ${it.en.toLowerCase()}!`,`plis bring ${r.n} ${it.enp}!`] : [`${it.ko} ${r.n}개 주세요!`,`${it.rom} ${r.n}gae juseyo!`];
  talk([line(bn,null,[ask_[0],ask_[1],`Pedido de hoy: ${r.n} × ${it.es} (${r.type==='fish'?'se pesca':'de la huerta'}). Premio: ${r.coins} monedas y una galleta. Tenés: ${have}.`])], ()=>{
    if(have<r.n) return;
    choose(`¿Entregar ${r.n} × <span class="ko">${esc(nm(it))}</span>?`, ['Entregar','Más tarde'], i=>{ if(i) return;
      S.inv[it.id]-=r.n; S.coins+=r.coins; S.items.cookie=(S.items.cookie||0)+1; S.req={day:d, done:1}; sfx('medal'); gainXP(10); save();
      talk([line(bn,null,[tx(PH.thanks)[0],tx(PH.thanks)[1],`¡Gracias! Ganaste ${r.coins} monedas y una galleta.`])]); }); }); }

// ---------- pesca ----------
let F=null;
function startFishing(x,y){ const [dx,dy]=D[P.dir]; let tx_=x, ty_=y; if(Z.WATER[y+dy]?.[x+dx]&&!Z.DOCK[y+dy][x+dx]){ tx_=x+dx; ty_=y+dy; }
  F={phase:'cast', t:0, tx:tx_, ty:ty_, wait:1.5+Math.random()*3.5}; mode='fish'; sfx('move'); toast('Tiraste la caña… esperá que pique'); }
function pickFish(){ let r=Math.random()*FISH.reduce((a,f)=>a+f.w,0); for(const f of FISH){ r-=f.w; if(r<0) return f; } return FISH[0]; }
function updateFishing(dt){ if(!F) return; F.t+=dt;
  if(F.phase==='cast'&&F.t>.5){ F.phase='wait'; F.t=0; sfx('splash'); }
  else if(F.phase==='wait'&&F.t>F.wait){ F.phase='bite'; F.t=0; sfx('bite'); }
  else if(F.phase==='bite'&&F.t>1.1){ endFishing('Se escapó… ¡Hay que apretar A apenas aparece el «!»!'); }
  else if(F.phase==='reel'){ const b=F.bar; b.pos+=b.dir*dt*70*b.f.speed; if(b.pos>116){ b.pos=116; b.dir=-1; } if(b.pos<0){ b.pos=0; b.dir=1; } } }
function fishA(){
  if(F.phase==='wait'||F.phase==='cast'){ endFishing('¡Muy pronto! Esperá a que pique.'); return; }
  if(F.phase==='bite'){ if(Math.random()<.08){ F=null; mode='world'; toast('¡Es un guardián!'); setTimeout(()=>startBattle('lake'),300); return; }
    const f=pickFish(); F.phase='reel'; F.bar={f, pos:0, dir:1, zx:20+Math.random()*(96-f.zone), hits:0, miss:0}; sfx('accept'); return; }
  if(F.phase==='reel'){ const b=F.bar;
    if(b.pos>=b.zx-1&&b.pos<=b.zx+b.f.zone+1){ b.hits++; sfx('pop'); if(b.hits>=3){ catchFish(b.f); return; } b.zx=Math.random()*(116-b.f.zone); }
    else { b.miss++; sfx('cancel'); if(b.miss>=3) endFishing('¡Se cortó la línea! El pez se escapó.'); } } }
function endFishing(msg){ F=null; mode='world'; talk([KT([tx(PH.oops)[0],tx(PH.oops)[1],msg])]); }
function catchFish(f){ F=null; mode='world'; sfx('capture'); gainXP(4);
  if(f.treasure){ const c=80+Math.floor(Math.random()*4)*20; S.coins+=c; updHud(); save();
    talk([{name:'¡Pescaste!', face:'assets/item/bomul.png', ko:nm(f), rom:pr(f), es:`¡Un cofre del fondo del agua! Adentro había ${c} monedas.`}]); return; }
  const cm=f.cm[0]+Math.floor(Math.random()*(f.cm[1]-f.cm[0]+1)), d=S.fishdex[f.id]||{n:0,best:0}, nw=!d.n, rec=cm>d.best&&d.n;
  S.fishdex[f.id]={n:d.n+1, best:Math.max(d.best,cm)}; track('fish'); S.inv[f.id]=(S.inv[f.id]||0)+1; save();
  talk([{name:'¡Pescaste!', face:'assets/item/'+f.id+'.png', ko:nm(f), rom:pr(f), es:`${f.es} · ${cm} cm${nw?' · ¡Nuevo en tu libro!':rec?' · ¡Récord!':''}`}], checkQuest); }
function drawFishing(cx,cy){ if(!F) return;
  const hx=P.px-cx+8+D[P.dir][0]*7, hy=P.py-cy+7+D[P.dir][1]*4, bx=F.tx*T-cx+8, by=F.ty*T-cy+9;
  let x=bx, y=by;
  if(F.phase==='cast'){ const k=Math.min(1,F.t/.5); x=hx+(bx-hx)*k; y=hy+(by-hy)*k-Math.sin(k*Math.PI)*14; }
  else y+=F.phase==='bite'?Math.round(Math.sin(F.t*30)*2)+1:Math.round(Math.sin(anim*3));
  X.strokeStyle='rgba(255,255,255,.8)'; X.lineWidth=1; X.beginPath(); X.moveTo(hx,hy); X.quadraticCurveTo((hx+x)/2,Math.max(hy,y)+6,x,y); X.stroke();
  X.fillStyle='#e5395b'; X.fillRect(Math.round(x)-1,Math.round(y)-2,3,2); X.fillStyle='#fff'; X.fillRect(Math.round(x)-1,Math.round(y),3,1);
  if(F.phase!=='cast'){ const r=(anim*12)%10; X.strokeStyle=`rgba(255,255,255,${.5-r/25})`; X.beginPath(); X.ellipse(Math.round(x),Math.round(y)+2,2+r,1+r/3,0,0,7); X.stroke(); }
  if(F.phase==='bite') X.drawImage(IMG.excl,Math.round(P.px-cx+1),Math.round(P.py-cy-19+DOWN(P)));
  if(F.phase==='reel'){ const b=F.bar, X0=Math.round(VW/2-62), Y0=VHV-30, fi=IMG['i_'+b.f.id];
    X.fillStyle='rgba(30,22,40,.88)'; X.fillRect(X0-6,Y0-20,136,34);
    X.drawImage(fi,0,0,fi.width,fi.height,X0-2,Y0-18,12,12);
    X.fillStyle='#fff'; X.font='8px monospace'; X.fillText('A en lo verde',X0+14,Y0-9);
    for(let i=0;i<3;i++){ X.fillStyle=i<b.hits?'#5fd068':'#5a4a6a'; X.fillRect(X0+90+i*8,Y0-15,6,6); }
    for(let i=0;i<b.miss;i++){ X.fillStyle='#e5395b'; X.fillRect(X0+90+i*8,Y0-7,6,2); }
    X.fillStyle='#3a3550'; X.fillRect(X0,Y0,124,9); X.fillStyle='#5fd068'; X.fillRect(X0+2+Math.round(b.zx),Y0+1,b.f.zone,7);
    X.fillStyle='#ffe08a'; X.fillRect(X0+2+Math.round(b.pos),Y0-2,3,13); } }

// ---------- tienda ----------
let shopSel=0;
let shopKind='gen';
const shopList = () => shopKind==='furn' ? FURN.filter(f=>f.price>0).map(f=>({...f, furn:1, icon:'furn/'+f.id+'.png'}))
  : [...SHOP, ...WEAPONS.filter(w=>w.price>0).map(w=>({...w, weap:1, icon:'weap/'+w.id+'.png'})), ...OUTFITS.filter(o=>o.price>0).map(o=>({...o, outfit:1, icon:'ui/outfit.png'}))];
function openShop(kind='gen'){ shopKind=kind; mode='shop'; sfx('accept'); playMusic('shop'); $('shop').hidden=false; shopSel=0; renderShop(); say(tx(PH.shopHi)[0]); }
function renderShop(){ const L=shopList(); $('scoins').textContent=S.coins; $('stitle').textContent=shopKind==='furn'?nameOf({ko:'가구점',en:'Furniture',es:'Muebles'}):uw('shop')+' · Tienda'; $('sface').src=face(shopKind==='furn'?'woman':'villager');
  $('slist').innerHTML=L.map((it,i)=>{ const own=(it.weap&&S.weapons.includes(it.id))||(it.pet&&S.pets.includes(it.id))||(it.outfit&&S.outfits.includes(it.id))||(it.furn&&ownsFurn(it.id)), on=(it.weap&&S.weapon===it.id)||(it.pet&&S.pet===it.id)||(it.outfit&&S.outfit===it.id)||(it.furn&&isPlaced(it.id));
    return `<button data-i="${i}" class="${i===shopSel?'sel':''}"><img src="assets/${it.icon}" alt=""><span class="ko">${esc(nm(it))}</span><span>${it.sell?'💰':on?'★':own?'✓':it.price+' 💰'}</span></button>`; }).join('');
  $('slist').querySelectorAll('button').forEach(b=>b.onclick=()=>{ shopSel=+b.dataset.i; buy(); });
  const it=L[shopSel]; $('sdesc').textContent=`${pr(it)} — ${it.es}${it.weap?'':it.furn?(ownsFurn(it.id)?' · A: poner o guardar':' · Aparece en tu cuarto'):it.pet||it.sell||it.outfit?'':' Tenés: '+(S.items[it.id]||0)}`; keepVisible($('slist'),$('slist').children[shopSel]); $('scr').scrollTop=0; }
// ---------- armas en grande (estilo dibujo animado) ----------
const CEL={sword:'Espada de las Letras', katana:'Katana legendaria'}; let CELON=0;
function showCel(id,nuevo){ if(!CEL[id]) return false; const w=WEAPONS.find(x=>x.id===id), e=$('cel'), im=new Image(); CELON=performance.now();
  e.innerHTML=`<i class="rays"></i><h3>${nuevo?'¡Arma nueva!':'Equipada'}</h3><div class="pic"><img class="px" src="assets/weap/${id}.png" alt=""></div><b>${esc(nm(w))}</b><small>${esc(pr(w))}</small><em>${CEL[id]} · pega ${w.pow}</em><p>Tocá para seguir</p>`;
  im.alt=''; im.onload=()=>{ const c=e.querySelector('.pic'); if(CELON&&c&&e.dataset.id===id) c.replaceChildren(im); }; e.dataset.id=id; im.src='assets/cel/'+id+'.webp'; e.hidden=false; if(nuevo) sfx('medal'); return true; }
function closeCel(){ if(performance.now()-CELON<450) return; CELON=0; $('cel').hidden=true; $('cel').innerHTML=''; sfx('move'); }
function sellAll(){ let tot=0; for(const [id,n] of Object.entries(S.inv)){ const f=FISH.find(x=>x.id===id)||cropOf(id); if(f&&n>0){ tot+=f.price*n; S.inv[id]=0; } }
  if(!tot){ toast('No tenés nada para vender'); sfx('cancel'); return; } S.coins+=tot; sfx('coin'); toast('Vendiste todo: +'+tot+' monedas'); updHud(); save(); renderShop(); }
function buy(){ const it=shopList()[shopSel]; if(it.sell){ sellAll(); return; }
  if(it.furn&&ownsFurn(it.id)){ toggleFurn(it.id); renderShop(); return; }
  if(it.weap&&S.weapons.includes(it.id)){ S.weapon=it.id; toast('Equipaste: '+nm(it)); save(); renderShop(); return; }
  if(it.pet&&S.pets.includes(it.id)){ S.pet=S.pet===it.id?null:it.id; makePet(); toast(S.pet?'¡'+nm(it)+' te acompaña!':'Mascota guardada'); save(); renderShop(); return; }
  if(it.outfit&&S.outfits.includes(it.id)){ S.outfit=S.outfit===it.id?'classic':it.id; applyOutfit(); toast('Karol se cambió de ropa'); save(); renderShop(); return; }
  if(S.coins<it.price){ sfx('cancel'); toast('No te alcanzan las monedas'); return; }
  S.coins-=it.price; sfx('coin');
  if(it.pet){ S.pets.push(it.id); S.pet=it.id; makePet(); toast('¡'+nm(it)+' es tu mascota!'); }
  else if(it.outfit){ S.outfits.push(it.id); S.outfit=it.id; applyOutfit(); toast('¡Ropa nueva: '+nm(it)+'!'); }
  else if(it.weap){ S.weapons.push(it.id); S.weapon=it.id; if(!showCel(it.id,1)) toast('¡Nueva arma: '+nm(it)+'!'); say(nm(it)); }
  else if(it.furn){ giveFurn(it.id); toast('¡'+nm(it)+' ya está en tu cuarto!'); say(nm(it)); }
  else if(it.id==='incense'){ S.incense=(S.incense||0)+3; toast('Incienso: 3 guardianes raros'); }
  else { S.items[it.id]=(S.items[it.id]||0)+1; toast('Compraste '+nm(it)); }
  updHud(); save(); renderShop(); }
function closeShop(){ $('shop').hidden=true; mode='world'; playMusic(Z.music); sfx('cancel'); talk([line(shopKind==='furn'?nameOf({ko:'지우 엄마',en:"Jiwoo's mom",es:'Mamá de Jiwoo'}):nameOf({ko:'주인',en:'Shopkeeper',es:'Tendera'}),face(shopKind==='furn'?'woman':'villager'),tx(PH.shopBye))]); }
function makePet(){ PET = S.pet ? {sheet:'pet_'+S.pet, tx:P.tx, ty:P.ty, px:P.px, py:P.py, mv:0, pet:1, flip:0, love:0} : null; }

// ---------- menú ----------
let tab=0, msel=0;
const TABS=['guardians','fish','cards','words','bag','quest','trophies','settings'];
function openMenu(){ mode='menu'; sfx('accept'); $('menu').hidden=false; msel=0; renderMenu(); }
function bagRows(){ const r=[{t:`💰 Monedas: ${S.coins}`}, {t:'🏅 Medallas: '+(Object.keys(GYMS).map(k=>S.medals.includes(k)?G(GYMS[k]).medal:'—').join(' · '))},
  {t:`🧪 ${nm(SHOP[0])} × ${S.items.potion||0}`, info:'Se usa sola si te quedás sin corazones.'},
  {t:`📖 ${nm(SHOP[1])} × ${S.items.dict||0}`, info:'En batalla tocá 📖 para borrar 2 respuestas falsas.'},
  {t:`🥠 ${nm(SHOP[3])} × ${S.items.cookie||0}`, act:'cookie', info:'A: comerla y leer el refrán.'}];
  if(S.incense) r.push({t:`🕯️ ${nm(SHOP[2])}: ${S.incense} guardianes raros`, info:'Se gasta en las próximas batallas.'});
  for(const [id,n] of Object.entries(S.inv)) if(n>0){ const f=FISH.find(x=>x.id===id)||cropOf(id); if(f) r.push({t:`🧺 ${nm(f)} · ${f.es} × ${n}`, info:`Se vende a ${f.price} cada uno en la tienda.`}); }
  for(const c of CROPS) if(S.items['seed_'+c.id]) r.push({t:`🌱 ${nm(c)} · semillas × ${S.items['seed_'+c.id]}`, info:'Plantalas en la huerta al lado de tu casa.'});
  S.weapons.forEach(w=>{ const it=WEAPONS.find(x=>x.id===w); r.push({t:`${S.weapon===w?'★':'☆'} ⚔️ ${nm(it)} · pega ${it.pow}`, act:'weapon:'+w, info:it.es}); });
  if(S.items.ticket) r.push({t:`🎟️ Boleto de cartas × ${S.items.ticket}`, info:'Tirada gratis en la máquina 뽑기.'});
  r.push({t:`🛋️ Muebles: ${S.furn.length}/${FURN.length}`, info:'Se compran en la mueblería del pueblo (casa beige).'});
  if(S.rod) r.push({t:'🎣 Caña de pescar', info:'Mirá el agua y apretá A.'});
  S.outfits.forEach(o=>{ const it=OUTFITS.find(x=>x.id===o); if(it) r.push({t:`${S.outfit===o?'★':'☆'} 👗 ${nm(it)} · ${it.es}`, act:'outfit:'+o, info:'A: ponerte esta ropa.'}); });
  S.pets.forEach(p=>{ const it=SHOP.find(s=>s.id===p); r.push({t:`${S.pet===p?'★':'☆'} 🐾 ${nm(it)}`, act:'pet:'+p, info:'A: que te acompañe o guardarla.'}); });
  return r; }
function setRows(){ return [
  {t:`🌐 Idioma que aprendés: ${LANGS[LG].name} (${LANGS[LG].es})`, act:'lang', info:'A: cambiar entre coreano e inglés. Tu progreso se guarda igual.'},
  {t:'❓ Cómo se pelea (tutorial)', act:'tut', info:'A: volver a ver las explicaciones del combate.'},
  {t:'✂️ Cambiar look de Karol', act:'look', info:'A: abrir el creador de personaje (pelo, piel, ropa y accesorios).'},
  ...(isPC()?[]:[{t:`📱 Pantalla: ${S.view!=='console'?'completa':'consola'}`, act:'view', info:'A: cambiar entre la consola rosa y pantalla completa con controles flotantes.'}]),
  ...(GFX.el.dead?[]:[{t:`✨ Gráficos: ${GFX.off?'simples':'con luces'}`, act:'gfx', info:'A: cambiar. Con luces: sombras, reflejos y brillo. Simples: gasta menos batería.'}]),
  {t:`🕹️ Controles: ${S.ctrl==='joy'?'joystick':'cruz'}`, act:'ctrl', info:'A: cambiar entre la cruz y el joystick analógico.'},
  {t:`🔊 Voz: ${S.voice?'sí':'no'}${S.voice&&!ttsWorked?' (todavía no sonó)':''}`, act:'voice', info:'¿No se escucha? Sacá el modo silencio del iPhone (botón del costado), subí el volumen y tocá esta opción para probar.'},
  {t:`🎵 Sonido y música: ${S.mute?'no':'sí'}`, act:'mute', info:'También con el botón SONIDO.'},
  {t:'🗑️ Empezar de cero', act:'reset', info:'Borra toda tu partida (pide confirmación).'}]; }
function wordRows(){ const all=Object.values(WD()).flat(); return words().slice().reverse().map(h=>all.find(w=>w[0]===h)).filter(Boolean); }
function grid(list, cls){ return `<div class="dex">${list.map((x,i)=>`<div class="${cls(x)} ${i===msel?'sel':''}"><img src="assets/${x.img}" alt=""></div>`).join('')}</div>`; }
function renderMenu(){
  { const pe=PAUSE.find(e=>e.id===TABS[tab]); $('mtabs').innerHTML=`<span class="on">${pe.ic} ${esc(uw(TABS[tab]))} · ${esc(pe.es)}</span>`; }
  { const m=$('mtabs'), o=m.querySelector('.on'); if(o){ const l=o.offsetLeft-m.offsetLeft; if(l<m.scrollLeft||l+o.offsetWidth>m.scrollLeft+m.clientWidth) m.scrollLeft=l-8; } }
  const body=$('mbody'), info=$('minfo'); let rows=null;
  if(tab===0){ body.innerHTML=grid(MON.map(m=>({...m,img:'mon/'+m.id+'_face.png'})), m=>S.caught.includes(m.id)?'':S.seen.includes(m.id)?'seen':'no');
    const m=MON[msel], c=S.caught.includes(m.id);
    info.innerHTML=c?`${S.partner===m.id?'🐾 ':''}<span class="ko">${esc(mateName(m.id))}</span> ${esc(pr(m))} · ${esc(m.es)} · Nv.${glv(m.id).lv} · Poder: ${SKILL[SKILL_OF[m.id]]} · A: ${S.partner===m.id?'que descanse':'llevarlo de compañero'}`:S.seen.includes(m.id)?`Lo viste en el ${ZN(m.zone)}, pero no lo atrapaste.`:`??? — Vive en el ${ZN(m.zone)}${m.night?', sobre todo de noche':''}.`; }
  else if(tab===1){ body.innerHTML=grid(FISH.map(f=>({...f,img:'item/'+f.id+'.png'})), f=>S.fishdex[f.id]?'':'no');
    const f=FISH[Math.min(msel,FISH.length-1)], d=S.fishdex[f.id]; info.innerHTML=d?`<span class="ko">${esc(nm(f))}</span> ${esc(pr(f))} · ${esc(f.es)} · pescados: ${d.n} · récord: ${d.best} cm`:f.treasure?'Algo brillante del fondo del agua…':'??? — Todavía no lo pescaste.'; }
  else if(tab===2){ body.innerHTML=grid(CARDS, c=>(S.cards[c.id]?'':'no')+' rr'+c.r);
    const c=CARDS[Math.min(msel,CARDS.length-1)], n=S.cards[c.id]; info.innerHTML=n?`<span class="ko">${esc(nm(c))}</span> ${esc(pr(c))} · ${esc(c.es)} · ${RLABEL[c.r]}${n>1?' · ×'+n:''}`:`??? · ${RLABEL[c.r]} · Tenés ${Object.keys(S.cards).length}/${CARDS.length}. Máquina 뽑기 al lado de la tienda.`; }
  else if(tab===3){ rows=wordRows().map(w=>({t:`${w[0]} · ${w[1]} · ${w[2]}${wrong().includes(w[0])?' ⟳':''}`, ko:1}));
    if(!rows.length) rows=[{t:'Todavía no aprendiste palabras. ¡Ganá batallas o tomá la lección de la maestra!'}]; }
  else if(tab===4){ renderBag(body,info); return; }
  else if(tab===5){ const l=lvlOf(S.xp), a=xpFor(l), b=xpFor(l+1), pct=Math.round(((S.xp||0)-a)/(b-a)*100), fc=Object.keys(S.fishdex).length, ch=Object.keys(S.chests).length;
    ensureDaily(); const dt_=S.daily.tasks.map(k=>`<p class="dt ${k.p>=k.n?'ok':''}">${k.p>=k.n?'✅':'▫️'} ${esc(k.es)} <span class="pb"><i style="width:${Math.round(k.p/k.n*100)}%"></i></span> ${k.p}/${k.n} · ${k.c}💰</p>`).join('');
    body.innerHTML=`<div class="quest"><b>📅 Tareas de hoy · racha 🔥${S.dstreak||0}</b>${dt_}<p class="small">${S.daily.all?'🎁 ¡Cofre del día abierto! Volvé mañana.':'Completá las 3 para abrir el cofre del día 🎁'} · Semana: ${Math.min(S.weekly.p,S.weekly.n)}/${S.weekly.n} palabras${S.weekly.done?' ✅':''}</p><b>📖 ${esc(CAPS[curQ().c].join(' · '))}</b><p>🎯 ${esc(curQ().txt)}</p><div class="pgs">${PAGES.map((p,i)=>`<button data-pg="${i}" class="${PG(S,p.z)?'on':''}">${i+1}</button>`).join('')}</div><p class="small">📜 Páginas doradas ${NP(S)}/${PAGES.length}${NP(S)?' · tocá una para volver a leerla':''}</p><p>⭐ ${uw('level')} ${l} <span class="xpbar"><i style="width:${pct}%"></i></span> ${S.xp||0}/${b} XP</p>
      <p>📖 ${words().length} palabras · ${uw('guardians')} ${S.caught.length}/${MON.length} · 🏅 ${S.medals.length}/${Object.keys(GYMS).length} · 🎣 ${fc}/${FISH.length-1} · 🃏 ${Object.keys(S.cards).length}/${CARDS.length} · 🗝️ ${ch}/6 · 🔥 mejor racha ${S.best||0}</p>
      <p class="small">${esc(nameOf(Z.name))} · Pedido del día en el ${uw('board')} del pueblo · Clima: ${esc(tx(WEATHER[WX()])[0])} (${tx(WEATHER[WX()])[2]})</p>
      <b>Favores de los vecinos (${SIDEQ.filter(q=>S.side[q.id]).length}/${SIDEQ.length})</b>${SIDEQ.map(q=>`<p class="sq ${S.side[q.id]?'ok':''}">${S.side[q.id]?'✅':sideMet(q)?'❗':'▫️'} ${esc(q.es)}</p>`).join('')}</div>`; info.textContent=''; }
  else if(tab===6){ const got=ACH.filter(a=>S.ach[a.id]).length; rows=ACH.map(a=>({t:`${S.ach[a.id]?'🏆':'⬜'} ${a.es} · ${a.coins} 💰`})); }
  else rows=setRows();
  if(rows){ msel=Math.min(msel,rows.length-1); body.innerHTML=`<div class="bag">${rows.map((x,i)=>`<div class="${i===msel?'sel':''} ${x.ko?'kw':''}">${esc(x.t)}</div>`).join('')}</div>`;
    if(tab===6) info.textContent=`${ACH.filter(a=>S.ach[a.id]).length}/${ACH.length} logros`; else info.textContent=tab===3?`${words().length} palabras aprendidas · ${wrong().length} para repasar (⟳) · A: escuchar`:(rows[msel]?.info||''); keepVisible(body,body.querySelector('.sel')); }
  body.querySelectorAll('.dex div,.bag div').forEach((d,i)=>d.onclick=()=>{ msel=i; if(rows) menuA(); else renderMenu(); });
}
function menuA(){
  if(tab===4){ bagUse(); return; }
  if(tab===3){ const w=wordRows()[msel]; if(w) say(w[0]); renderMenu(); return; }
  if(tab===0){ const m=MON[msel]; if(S.caught.includes(m.id)) setPartner(m.id); else toast('Primero tenés que atraparlo'); renderMenu(); return; }
  const rows=tab===4?bagRows():tab===7?setRows():null, r=rows?.[msel]; if(!r?.act){ renderMenu(); return; }
  if(r.act==='cookie'){ if(!S.items.cookie){ toast('No tenés galletas'); return; } S.items.cookie--; save(); const f=pick(FORTUNES[LG]); $('menu').hidden=true;
    talk([{name:'🥠 '+nm(SHOP[3]), face:null, ko:f[0], rom:f[1], es:f[2]}]); return; }
  if(r.act.startsWith('pet:')){ const p=r.act.slice(4); S.pet=S.pet===p?null:p; makePet(); }
  if(r.act.startsWith('weapon:')){ S.weapon=r.act.slice(7); toast('Equipaste: '+nm(WEAPONS.find(w=>w.id===S.weapon))); }
  if(r.act.startsWith('outfit:')){ S.outfit=r.act.slice(7); applyOutfit(); toast('Karol se cambió de ropa'); }
  if(r.act==='lang') setLang(LG==='ko'?'en':'ko');
  if(r.act==='tut'){ showTut('b',()=>showTut('d')); return; }
  if(r.act==='look'){ $('menu').hidden=true; $('m2').hidden=true; openCreator(); return; }
  if(r.act==='view'){ S.view=S.view==='console'?'full':'console'; applyView(); save(); toast(S.view==='full'?'Pantalla completa':'Modo consola'); }
  if(r.act==='gfx'){ S.gfx=GFX.off?'on':'off'; GFX.off=S.gfx==='off'; slow=0; toast(GFX.off?'Gráficos simples':'Gráficos con luces'); }
  if(r.act==='ctrl'){ S.ctrl=S.ctrl==='joy'?'pad':'joy'; applyCtrl(); toast(S.ctrl==='joy'?'Ahora usás el joystick':'Ahora usás la cruz'); }
  if(r.act==='voice'){ if(S.voice&&!ttsWorked){ say(LG==='en'?'Hello! Can you hear me?':'안녕하세요! 들려요?'); toast('Probando la voz…'); } else S.voice=S.voice?0:1; }
  if(r.act==='mute'){ press('select'); }
  if(r.act==='reset'){ $('menu').hidden=true; mode='world'; choose('¿Seguro? Se borra todo tu progreso.',['Sí, borrar todo','No'],i=>{ if(!i){ try{ localStorage.removeItem('pokoreano2'); }catch(e){} location.reload(); } }); return; }
  sfx('accept'); save(); renderMenu(); }
function menuMove(k){ const n=[MON.length,FISH.length,CARDS.length][tab];
  if(tab===4){ if(k==='l'||k==='r'){ pocket=(pocket+(k==='l'?POCKETS.length-1:1))%POCKETS.length; msel=0; } else msel=Math.max(0,msel+(k==='u'?-1:1)); sfx('move'); renderMenu(); return; }
  if(n!=null){ msel=Math.max(0,Math.min(n-1,msel+({l:-1,r:1,u:-8,d:8}[k]))); sfx('move'); renderMenu(); return; }
  if(k==='u'||k==='d'){ msel=Math.max(0,msel+(k==='u'?-1:1)); sfx('move'); renderMenu(); } }
function setLang(l){ LG=l; vStop(); voicePack(l); S.lang=l; updHud(); save(); toast('Ahora aprendés '+LANGS[l].es.toLowerCase()+' · '+LANGS[l].name); }


// ---------- casa de Karol ----------
const ownsFurn = id => S.furn.includes(id);
const isPlaced = id => { const f=FURN.find(f=>f.id===id); return ownsFurn(id)&&(f.slot==='bed'?S.bed===id:S.placed[id]!==0); };
const placed = () => FURN.filter(f=>isPlaced(f.id));
function applyHome(){ const z=ZONES.home; z.baseSolid(); for(const f of placed()) if(f.foot) rect(z.SOLID,...f.foot); }
function giveFurn(id){ if(!ownsFurn(id)) S.furn.push(id); const f=FURN.find(f=>f.id===id); if(f.slot==='bed') S.bed=id; else S.placed[id]=1; applyHome(); save(); }
function toggleFurn(id){ const f=FURN.find(f=>f.id===id); if(f.slot==='bed'){ S.bed=id; toast('Cambiaste la cama'); }
  else { S.placed[id]=S.placed[id]===0?1:0; toast(S.placed[id]?'Lo pusiste en tu cuarto':'Lo guardaste'); }
  if(Z.indoor&&P&&ZONES.home.SOLID[P.ty]?.[P.tx]&&S.placed[id]!==0){ S.placed[id]=0; toast('Karol está parada ahí: movete primero'); }
  applyHome(); save(); }
function furnAt(x,y){ for(const f of placed()){ if(f.foot){ const [fx,fy,fw,fh]=f.foot; if(x>=fx&&x<fx+fw&&y>=fy&&y<fy+fh) return f; }
    else if(f.wall&&y<=1&&x>=Math.floor(f.at[0])&&x<=Math.floor(f.at[0]+.9)) return f;
    else if(!f.wall&&!f.foot&&x===Math.floor(f.at[0])&&y===Math.round(f.at[1])) return f; } return null; }
function useFurn(f){ const t=[nm(f),pr(f),f.es];
  if(f.slot==='bed'){ sfx('accept'); talk([line(nameOf({ko:'침대',en:'Bed',es:'Cama'}),'assets/furn/'+f.id+'.png',t),K('home'),{name:'💾', face:null, es:'Dormiste un ratito. ¡Partida guardada!'},{name:'🌙 Resumen del día', face:null, es:daySummary()}], save); return; }
  if(f.id==='desk'){ choose('📚 Escritorio',['Repasar palabras', LG==='en'?'Deletreo':'Escritura','Nada'],i=>{ if(i===0) study(); else if(i===1) openWriting(); }); return; }
  sfx('move'); talk([line(nameOf({ko:'가구',en:'Furniture',es:'Mueble'}),'assets/furn/'+f.id+'.png',t)]); }
function study(){ const all=Object.values(WD()).flat(), pool=wrong().map(h=>all.find(w=>w[0]===h)).filter(Boolean).concat(words().map(h=>all.find(w=>w[0]===h)).filter(Boolean));
  if(pool.length<4){ talk([KT([LG==='en'?"Let's study!":'공부하자!',LG==='en'?'lets stá-di!':'gongbuhaja!','Todavía sé muy pocas palabras para repasar. ¡Salí a jugar y volvé!'])]); return; }
  const set=shuffle([...new Map(pool.map(w=>[w[0],w])).values()]).slice(0,5); let ok=0;
  const step_=i=>{ if(i>=set.length){ gainXP(ok*2); save(); sfx(ok>=4?'medal':'accept'); talk([{name:'📚 Repaso', face:null, es:`Repasaste ${set.length} palabras y acertaste ${ok}. +${ok*2} XP`}]); return; }
    const w=set[i], others=shuffle(all.filter(e=>short(e[2])!==short(w[2]))).slice(0,3).map(e=>short(e[2])), opts=shuffle([short(w[2]),...others]); say(w[0]);
    choose(`📚 Repaso ${i+1}/${set.length} · <span class="ko">${esc(w[0])}</span> <span class="rom">${esc(w[1])}</span>`, opts, k=>{ const g=opts[k]===short(w[2]); learned(w,g); if(g){ ok++; sfx('pop'); step_(i+1); } else { sfx('cancel'); talk([{name:'📚', face:null, ko:w[0], rom:w[1], es:'Era: '+w[2]}],()=>step_(i+1)); } }, false); };
  step_(0); }

// ---------- favores de los vecinos ----------
const sideOf = name => SIDEQ.find(q=>q.npc===name);
const fishTotal = () => Object.values(S.fishdex).reduce((a,d)=>a+d.n,0);
function sideMet(q){ const n=q.need; switch(n.t){
  case 'caught': return S.caught.length>=n.n; case 'inv': return (S.inv[n.id]||0)>=n.n; case 'words': return words().length>=n.n;
  case 'catch': return S.caught.includes(n.id); case 'medal': return S.medals.includes(n.id); case 'fish': return fishTotal()>=n.n; case 'lessons': return (S.lessons||0)>=n.n; } return false; }
function sideTalk(q,name,fc,after){ S.sideSeen[q.id]=1;
  if(!sideMet(q)){ save(); talk([line(name,fc,tx(q.req)),{name:'📜 Favor', face:null, es:q.es+(q.need.t==='words'?` (llevás ${words().length})`:q.need.t==='fish'?` (llevás ${fishTotal()})`:q.need.t==='lessons'?` (llevás ${S.lessons||0})`:'')}], after); return; }
  if(q.need.t==='inv') S.inv[q.need.id]-=q.need.n;
  const r=q.reward, got=[]; S.coins+=r.coins; got.push(r.coins+' monedas');
  if(r.furn){ giveFurn(r.furn); got.push('el mueble «'+FURN.find(f=>f.id===r.furn).es+'» para tu cuarto'); }
  if(r.outfit&&!S.outfits.includes(r.outfit)){ S.outfits.push(r.outfit); got.push('ropa: '+OUTFITS.find(o=>o.id===r.outfit).es); }
  if(r.item){ if(r.item==='incense') S.incense=(S.incense||0)+r.qty; else S.items[r.item]=(S.items[r.item]||0)+r.qty; got.push(r.qty+' × '+(SHOP.find(s=>s.id===r.item)?.es.split(':')[0]||r.item)); }
  if(r.card){ S.cards[r.card]=(S.cards[r.card]||0)+1; got.push('una carta'); }
  S.side[q.id]=1; gainXP(15); sfx('medal'); save();
  talk([line(name,fc,tx(q.done)),{name:'🎁 ¡Favor cumplido!', face:null, es:'Recibiste '+got.join(', ')+'.'}], after); }

// ---------- asistencia diaria ----------
function attendance(){ const d=today(), a=S.att; if(a.last===d) return;
  a.streak=(a.last===d-1)?(a.streak||0)+1:1; a.last=d; a.total=(a.total||0)+1; const r=ATT[(a.streak-1)%7];
  let txt=''; if(r.coins){ S.coins+=r.coins; txt=r.coins+' monedas'; } else { S.items[r.item]=(S.items[r.item]||0)+r.qty; txt=r.qty+' × '+({dict:'diccionario',potion:'poción',ticket:'boleto para la máquina de cartas'}[r.item]); }
  save(); updHud(); const w=tx(WEATHER[WX()]);
  setTimeout(()=>{ if(mode!=='world') return; sfx('coin');
    talk([{name:'📅 출석 체크 · Asistencia', face:null, ko:LG==='en'?'Welcome back!':'다시 왔어요!', rom:LG==='en'?'uél-com bak!':'dasi wasseoyo!', es:`Día ${((a.streak-1)%7)+1} de 7 seguidos: ${txt}. ¡Volvé mañana por más!`},
          {name:'☁️ Clima de hoy', face:null, ko:w[0], rom:w[1], es:w[2]+(WX()==='rain'?': en el lago aparecen más guardianes de agua.':'.')}]); }, 900); }

// ---------- final ----------
function credits(){ S.ended=1; save(); mode='credits'; playMusic('credits'); const e=$('credits'); e.hidden=false;
  const st=[`📖 ${Object.values(S.wordsBy).reduce((a,l)=>a+l.length,0)} palabras aprendidas`,`${uw('guardians')}: ${S.caught.length}/${MON.length}`,`🏅 ${S.medals.length} medallas`,`🃏 ${Object.keys(S.cards).length} cartas`,`🎣 ${Object.values(S.fishdex).reduce((a,d)=>a+d.n,0)} peces`,`⭐ ${uw('level')} ${lvlOf(S.xp)}`];
  e.querySelector('.roll').innerHTML=`<h3>Calabozos y Lenguajes</h3><p>${LG==='en'?'Congratulations, Karol!':'축하해요, 카롤!'}</p><p>${es_('{N} volvió a tener nombre, y las palabras volvieron a casa.')}</p><p>¡Felicitaciones! Sos una maestra guardiana.</p>${st.map(t=>`<p>${esc(t)}</p>`).join('')}
    <p>Arte: Cute Fantasy, de Kenmi · Ninja Adventure, de Pixel-boy y AAA (CC0)</p><p>Katana en grande: aimrdy, dotta-experiments (MIT)</p><p>Música: Ninja Adventure (CC0)</p><p>Pueblo, bosque, lago y cueva te siguen esperando: hay cartas, peces y palabras por descubrir.</p><h3>${LG==='en'?'Thank you for playing!':'감사합니다!'}</h3>`; }

// ---------- armas ----------
const WEAP = () => WEAPONS.find(w=>w.id===S.weapon)||WEAPONS[0];
const BLADES = ['sword','axe','lance','hammer','katana'];

// ---------- compañero guardián y mascota (te siguen en fila) ----------
let MATE = null;
const glv = id => S.glv[id] || (S.glv[id]={lv:1, xp:0});
const evolved = id => glv(id).lv >= EVOLVE_AT;
const mateName = id => { const m=MON.find(m=>m.id===id); return (evolved(id)?(LG==='en'?'Mega ':'큰 '):'')+nm(m); };
function evoImg(id){ const k='evo_'+id; if(!IMG[k]&&IMG['m_'+id]){ const src=IMG['m_'+id], c=document.createElement('canvas'); c.width=src.width; c.height=src.height; const g=c.getContext('2d');
    for(let y=0;y<src.height;y+=T) for(let x=0;x<src.width;x+=T) g.drawImage(hueTile(src,x,y,{h:150,s:1.1,l:1.05}),x,y); IMG[k]=c; } return IMG[k]; }
const mateSheet = id => evolved(id) ? evoImg(id) : IMG['m_'+id];
function makeMate(){ MATE = S.partner ? {mon:S.partner, tx:P.tx, ty:P.ty, px:P.px, py:P.py, mv:0, dir:P.dir, mate:1} : null; }
function follow(c, x, y){ if(!c) return; if(c.mv){ c.tx=c.nx; c.ty=c.ny; } c.nx=x; c.ny=y; c.mv=1; c.prog=0; if(x!==c.tx) c.flip=x>c.tx; c.dir=x>c.tx?'r':x<c.tx?'l':y>c.ty?'d':'u'; }
function followers(ox, oy){ if(MATE){ const mx=MATE.mv?MATE.nx:MATE.tx, my=MATE.mv?MATE.ny:MATE.ty; follow(MATE,ox,oy); if(PET) follow(PET,mx,my); } else if(PET) follow(PET,ox,oy);
  steps++; if(PET&&steps%25===0&&Math.random()<.35) petFind(); }
let steps=0;
function petFind(){ const r=Math.random(); let txt; if(r<.6){ const c=5+Math.floor(Math.random()*16); S.coins+=c; txt=c+' monedas'; } else { const it=pick(['seed_dangeun','seed_mu','seed_baechu','cookie']); S.items[it]=(S.items[it]||0)+1; txt='1 '+(SHOP.find(s=>s.id===it)?.es.split(':')[0]||it); }
  PET.love=2; sfx('coin'); toast(`🐾 ¡Tu mascota escarbó y encontró ${txt}!`); updHud(); save(); }
function setPartner(id){ S.partner=S.partner===id?null:id; makeMate(); save(); if(S.partner){ const sk=SKILL_OF[id]; toast(`¡${mateName(id)} te acompaña! Poder: ${SKILL[sk]}`); say(nm(MON.find(m=>m.id===id))); } else toast('Guardián descansando'); }
function mateXP(){ if(!S.partner) return; const g=glv(S.partner); g.xp++; if(g.xp>=g.lv*4){ g.xp=0; g.lv++; const evo=g.lv===EVOLVE_AT;
    setTimeout(()=>{ sfx(evo?'medal':'levelup'); toast(evo?`✨ ¡${nm(MON.find(m=>m.id===S.partner))} evolucionó! Ahora su poder se usa 2 veces`:`${mateName(S.partner)} subió a nivel ${g.lv}`); },700); } }

// ---------- monstruos del Olvido ----------
function spawnFoes(){ Z.foes=[]; if(!Z.foeSpots) return; const d=Z.dun, ws=foeWords(Z.foeSpots.length);
  Z.foeSpots.forEach(([x,y],i)=>{ const f=FOES.find(f=>f.id===Z.foeKinds[i%Z.foeKinds.length]); Z.foes.push({sheet:'foe_'+f.id, foe:f, mon:f.m?f.id:0, word:ws[i%ws.length], tx:x, ty:y, px:x*T, py:y*T, hx:x, hy:y, dir:'d', mv:0, t:1+Math.random()*2, hp:f.hp+(d.stars-1)}); });
  RT.hp=RT.max; RT.cleared=false; RT.fl=[]; pickTarget(); }
function foeAI(c, dt){ if(c.windup>0){ c.windup-=dt; if(c.windup<=0&&Math.abs(c.tx-P.tx)+Math.abs(c.ty-P.ty)<=1&&!c.mv) hurt(c); return; } advance(c,dt,c.angry>0?3.6:2.4); if(c.mv) return; c.t-=dt; if(c.t>0) return; c.t=(c.angry>0?.25:.5)+Math.random()*.6;
  const dx=P.tx-c.tx, dy=P.ty-c.ty, near=Math.abs(dx)+Math.abs(dy)<=5;
  let k = near ? (Math.abs(dx)>Math.abs(dy)?(dx>0?'r':'l'):(dy>0?'d':'u')) : pick(['u','d','l','r']);
  const [sx,sy]=D[k]; if(c.tx+sx===P.tx&&c.ty+sy===P.ty){ c.dir=k; c.windup=c.angry>0?.32:.5; c.t=1; return; }
  if(!near&&(Math.abs(c.tx+sx-c.hx)>3||Math.abs(c.ty+sy-c.hy)>3)) return; step(c,k); }

// ---------- mazmorras: rejas, piedras, hielo ----------
const DS = () => S.dgs[Z.id] || (S.dgs[Z.id]={open:{}, key:0});
const gateAt = (x,y) => (Z.gates||[]).find(g=>!DS().open[g.id]&&y===g.y&&x>=g.x&&x<g.x+g.w);
const blockAt = (x,y) => (Z.blocks||[]).find(b=>b[0]===x&&b[1]===y);
function enterDungeon(){ if(!Z.dun) return; Z.blocks=DS().open.boss?[]:Z.blocks0.map(b=>b.slice()); spawnFoes(); }
function checkPlates(){ if(!Z.plates?.length||DS().open.boss) return; if(Z.plates.every(([x,y])=>blockAt(x,y))){ DS().open.boss=1; sfx('medal'); toast('¡Click! La reja se abrió'); save(); } }
function pushBlock(k){ const [dx,dy]=D[k], bx=P.tx+dx, by=P.ty+dy, b=blockAt(bx,by); if(!b) return false; const nx=bx+dx, ny=by+dy;
  if(nx<0||ny<0||nx>=MW||ny>=MH||Z.SOLID[ny][nx]||gateAt(nx,ny)||blockAt(nx,ny)||chars().some(c=>c.tx===nx&&c.ty===ny)) { sfx('cancel'); return true; }
  b[0]=nx; b[1]=ny; sfx('pop'); checkPlates(); return false; }
function gateUse(g){ const d=Z.dun;
  if(g.kind==='plates'){ talk([{name:'🧱 Reja', face:null, es:'Está cerrada. Empujá las piedras grandes sobre los dos botones del piso.'}]); return; }
  if(g.kind==='key'){ if(DS().key>0){ DS().key--; DS().open[g.id]=1; sfx('medal'); toast('🔑 Abriste la reja'); save(); }
    else talk([{name:'🔒 Reja con cerradura', face:null, es:'Necesitás la llave de esta mazmorra. Buscala en un cofre chico.'}]); return; }
  const pool=stPool(d.stars).concat(d.stars>1&&d.stars<4?WD().numbers:[]), q=makeQ(pool,'es'); if(q.sayIt) say(q.w[0]);
  choose('✨ Puerta de palabras: '+q.prompt, q.opts, i=>{ const ok=q.opts[i]===q.answer; learned(q.w,ok);
    if(ok){ DS().open[g.id]=1; sfx('medal'); gainXP(4); toast('¡La puerta de palabras se abrió!'); save(); }
    else { sfx('cancel'); talk([{name:'✨ Puerta', face:null, ko:q.w[0], rom:q.w[1], es:'No… era «'+q.w[2]+'». Probá otra vez.'}]); } }); }
function smallChest(c){ const st=DS(); if(st.small){ talk([{name:'Cofre', face:null, es:'Está vacío.'}]); return; } st.small=1;
  if(c.gives==='key'){ st.key=(st.key||0)+1; sfx('levelup'); talk([{name:'🔑 ¡Una llave!', face:null, ko:LG==='en'?'key':'열쇠', rom:LG==='en'?'ki':'yeolsoe', es:'Abre la reja que lleva al líder.'}]); }
  else { S.items.potion=(S.items.potion||0)+2; sfx('capture'); talk([{name:'Cofre', face:'assets/ui/potion.png', es:'Encontraste 2 pociones.'}]); } save(); }
function bigChest(c){ const st=DS(); if(st.big){ talk([{name:'Cofre grande', face:null, es:'Ya lo abriste.'}]); return; } st.big=1;
  const w=WEAPONS.find(w=>w.id===c.weapon); if(!S.weapons.includes(w.id)) S.weapons.push(w.id); S.weapon=w.id; S.coins+=100; sfx('medal'); gainXP(10); save(); updHud();
  talk([{name:'🗡️ ¡Cofre grande!', face:'assets/weap/'+w.id+'.png', ko:nm(w), rom:pr(w), es:w.es+' ¡Ya la tenés equipada! También había 100 monedas.'}]); showCel(w.id,1); }
function cutBush(x,y){ const o=Z.OBJ.find(o=>o.bush&&!o.cut&&o.x===x*T&&o.y===y*T); if(!o) return false;
  if(!BLADES.includes(S.weapon)){ talk([{name:'🌿 Arbusto', face:null, es:'Con una espada o un hacha lo podrías cortar.'}]); return true; }
  o.cut=1; Z.SOLID[y][x]=0; sfx('slash'); const r=Math.random();
  if(r<.3){ const c=5+Math.floor(Math.random()*15); S.coins+=c; toast(`${tx(PH.cut)[0]} +${c} monedas`); updHud(); }
  else if(r<.42){ const it=pick(['seed_dangeun','seed_mu','potion']); S.items[it]=(S.items[it]||0)+1; toast(tx(PH.cut)[0]+' ¡Encontraste algo!'); } else toast(tx(PH.cut)[0]);
  save(); return true; }
const GA={};
function drawDungeonBits(cx,cy){ const n=dgN(Z);
  for(const [x,y] of Z.torches||[]){ const X0=x*T-cx, Y0=y*T-cy; if(!inView(X0,Y0)) continue; X.drawImage(IMG.cf_g_obj,0,32,16,16,X0,Y0-2,16,16); const f=Math.floor(anim*8+x)%3; X.fillStyle='#ffb347'; X.fillRect(X0+6,Y0-1-f%2,4,4); X.fillStyle='#ffe08a'; X.fillRect(X0+7,Y0-2+f%2,2,4); }
  for(const [x,y] of Z.plates||[]){ const on=blockAt(x,y)||(P.tx===x&&P.ty===y); X.drawImage(IMG['cf_g_plate'+n],on?(5+Math.floor(anim*8)%20)*16:0,on?16:0,16,16,x*T-cx,y*T-cy,16,16); if(!on){ X.fillStyle=`rgba(90,220,255,${.25+.2*Math.sin(anim*3)})`; X.fillRect(x*T-cx+3,y*T-cy+3,10,10); } }
  for(const g of Z.gates||[]){ const op=!!DS().open[g.id], X0=g.x*T-cx, Y0=g.y*T-cy-16, k=Z.id+g.id, word=g.kind==='word', im=IMG[(word?'cf_g_door':'cf_g_gate')+n], N=Math.floor(im.width/32); if(GA[k]===undefined) GA[k]=op?1:0; if(op&&GA[k]<1) GA[k]=Math.min(1,GA[k]+1/60/.7);
      if(g.id==='wL2') continue; X.drawImage(im,Math.floor(GA[k]*(N-1))*32,0,32,32,X0,Y0,32,32);
      if(!op){ const b=Math.round(Math.sin(anim*3)*1.5), c=word?'#fff3a0':g.kind==='key'?'#ffd34d':'#7fe8ff'; X.fillStyle='#1a1424'; X.fillRect(X0+10,Y0-8+b,12,10); X.fillStyle=c; X.fillRect(X0+11,Y0-7+b,10,8); X.fillStyle='#2a1a2a'; X.font='8px monospace'; X.fillText(word?'?':g.kind==='key'?'⚿':'◎',X0+13,Y0+b); } }
  for(const b of Z.blocks||[]){ const X0=b[0]*T-cx, Y0=b[1]*T-cy; X.fillStyle='rgba(0,0,0,.3)'; X.fillRect(X0+1,Y0+13,14,3); X.drawImage(IMG.cf_g_obj,96,12,16,20,X0,Y0-5,16,20); }
  const sc=Z.smallChest; if(sc) X.drawImage(IMG.chest,DS().small?16:0,0,16,16,sc.tx*T-cx,sc.ty*T-cy,16,16);
  const bc=Z.bigChest; if(bc){ const op=DS().big; if(GA[Z.id+'big']===undefined) GA[Z.id+'big']=op?1:0; if(op&&GA[Z.id+'big']<1) GA[Z.id+'big']=Math.min(1,GA[Z.id+'big']+1/60/.8); const X0=bc.tx*T-cx-8, Y0=bc.ty*T-cy-14; X.drawImage(IMG.cf_g_chest,Math.floor(GA[Z.id+'big']*7)*32,0,32,32,X0,Y0,32,32); if(!op) for(let i=0;i<3;i++){ const t=(anim*.7+i*.33)%1; X.globalAlpha=1-t; X.fillStyle='#ffe08a'; X.fillRect(Math.round(X0+7+i*8),Math.round(Y0+10-t*12),1,2); X.globalAlpha=1; } } }
// penumbra con luz de antorchas
const dimC=document.createElement('canvas');
function dungeonLight(cx,cy){ dimC.width=VW+1; dimC.height=VH+1; const q=dimC.getContext('2d'); q.fillStyle='rgba(10,8,34,.3)'; q.fillRect(0,0,VW+1,VH+1); q.globalCompositeOperation='destination-out';
  const L=(x,y,r)=>{ if(!inView(x,y,r)) return; const s=q.createRadialGradient(x,y,2,x,y,r); s.addColorStop(0,'rgba(0,0,0,1)'); s.addColorStop(1,'rgba(0,0,0,0)'); q.fillStyle=s; q.fillRect(x-r,y-r,r*2,r*2); };
  L(P.px-cx+8,P.py-cy+6,66); const lights=[...(Z.torches||[]).map(([x,y])=>[x*T+8,y*T+6]), ...Z.OBJ.filter(o=>o.img==='cf_g_obj'&&o.s[1]===26).map(o=>[o.x+8,o.y+4])]; lights.forEach(([x,y],i)=>L(x-cx,y-cy,40+Math.sin(anim*7+i*2)*2)); q.globalCompositeOperation='source-over'; X.drawImage(dimC,0,0);
  X.save(); X.globalCompositeOperation='lighter'; lights.forEach(([x,y],i)=>{ x-=cx; y-=cy; if(!inView(x,y,30)) return; const r=26+Math.sin(anim*7+i*2)*2, s=X.createRadialGradient(x,y,1,x,y,r); s.addColorStop(0,'rgba(255,160,60,.34)'); s.addColorStop(1,'rgba(255,140,50,0)'); X.fillStyle=s; X.fillRect(x-r,y-r,r*2,r*2); }); X.restore(); }
const dgN = z => z.dun.stars===2?2:1;
function buildDungeon(z){ const c=document.createElement('canvas'); c.width=MW*T; c.height=MH*T; const g=c.getContext('2d'), F=faceFn(z), n=dgN(z), im=IMG['cf_g_t'+n], fy=n===2?96:96, roof=(x,y)=>F(x,y)===0;
  for(let y=0;y<MH;y++) for(let x=0;x<MW;x++){ const X0=x*T, Y0=y*T, f=F(x,y);
    if(f===0){ let near=false; for(let j=-1;j<2;j++) for(let i=-1;i<2;i++) if(x+i>=0&&y+j>=0&&x+i<MW&&y+j<MH&&F(x+i,y+j)!==0) near=true; g.fillStyle=n===2?'#171523':'#12142a'; g.fillRect(X0,Y0,T,T); if(near) g.drawImage(im,64+(x%3)*16,64,16,16,X0,Y0,16,16);
      g.fillStyle=n===2?'#6a6a92':'#7284b8'; const L=!roof(x-1,y),R=!roof(x+1,y),U=!roof(x,y-1),B=!roof(x,y+1); if(L) g.fillRect(X0,Y0,3,T); if(R) g.fillRect(X0+13,Y0,3,T); if(U) g.fillRect(X0,Y0,T,3); if(B) g.fillRect(X0,Y0+12,T,4);
      g.fillStyle='#14142a'; if(L) g.fillRect(X0+3,Y0,1,T); if(R) g.fillRect(X0+12,Y0,1,T); if(U) g.fillRect(X0,Y0+3,T,1); if(B){ g.fillRect(X0,Y0+11,T,1); g.fillRect(X0,Y0+15,T,1); } if(B||U) g.fillRect(X0+((x%2)?4:11),U?Y0:Y0+12,1,U?3:4); if((L||R)&&y%2) g.fillRect(L?X0:X0+13,Y0+8,3,1); continue; }
    if(f>0){ g.drawImage(im,64+(x%3)*16,f===1?fy+16:fy,16,16,X0,Y0,16,16); if(f===1){ g.fillStyle='rgba(0,0,0,.35)'; g.fillRect(X0,Y0+13,T,3); } continue; }
    if(z.ice?.[y][x]){ g.fillStyle='#a8dcfa'; g.fillRect(X0,Y0,T,T); g.fillStyle='#c8ecff'; g.fillRect(X0,Y0,T,1); g.fillRect(X0,Y0,1,T); g.fillStyle='#eefaff'; g.fillRect(X0+3+(x*5)%6,Y0+3,4,1); g.fillRect(X0+2+(x*5)%6,Y0+4,2,1); g.fillRect(X0+9,Y0+10,3,1); g.fillStyle='#86c4ea'; g.fillRect(X0,Y0+15,T,1); g.fillRect(X0+15,Y0,1,T); }
    else g.drawImage(im,160+(x%3)*16,(y%3)*16,16,16,X0,Y0,16,16);
    if(F(x,y-1)===1){ g.fillStyle='rgba(8,8,30,.35)'; g.fillRect(X0,Y0,T,5); } }
  // alfombra real hasta el líder
  for(const [a,b] of [[4,8],[17,21]]) for(let y=a;y<=b;y++){ const X0=15*T, Y0=y*T; g.fillStyle='#5a1420'; g.fillRect(X0+2,Y0,28,T); g.fillStyle='#e0a83a'; g.fillRect(X0+3,Y0,26,T); g.fillStyle='#a82a3a'; g.fillRect(X0+5,Y0,22,T); g.fillStyle='#c23c4a'; g.fillRect(X0+15,Y0+4,2,8); g.fillRect(X0+13,Y0+6,6,4); if(y===a||y===b){ g.fillStyle='#5a1420'; g.fillRect(X0+2,y===a?Y0:Y0+15,28,1); g.fillStyle='#e0a83a'; g.fillRect(X0+3,y===a?Y0+1:Y0+13,26,2); } }
  // moho o escarcha según la mazmorra
  if(z.dun.stars>1) for(let k=0;k<230;k++){ const x=(k*73+11)%(MW*T), y=(k*131+7)%(MH*T), f=F(x>>4,y>>4); if(f===0) continue; g.fillStyle=z.dun.stars===2?['#4f8a4a','#3d6e42','#6aa85a'][k%3]:z.dun.stars===4?['#6a3a22','#8a4a2a','#4a2a1a'][k%3]:['#d8f2ff','#a8dcfa','#ffffff'][k%3]; g.fillRect(x,y,2+k%3,1); g.fillRect(x+1,y+1,1+k%2,1+(f>0?k%4:0)); }
  if(z.dun.stars>1){ g.globalCompositeOperation='source-atop'; g.fillStyle={2:'rgba(40,130,70,.14)',4:'rgba(225,95,20,.3)',5:'rgba(190,80,255,.24)'}[z.dun.stars]||'rgba(70,190,255,.16)'; g.fillRect(0,0,c.width,c.height); g.globalCompositeOperation='source-over'; }
  g.fillStyle='#120c12'; g.fillRect(15*T-1,22*T+9,2*T+2,7); g.fillStyle='#8fd0a0'; g.fillRect(15*T+3,22*T+11,2*T-6,5);
  z.ripples=[]; return c; }


// ---------- menú de pausa (como en los juegos de Pokémon) ----------
const PAUSE = [
  {id:'guardians', ic:'🐾', es:'Guardianes'}, {id:'bag', ic:'🎒', es:'Mochila'}, {id:'map', ic:'🗺️', es:'Mapa'}, {id:'tcard', ic:'🪪', es:'Tarjeta'}, {id:'write', ic:'✍️', es:'Escritura'},
  {id:'fish', ic:'🎣', es:'Peces'}, {id:'cards', ic:'🃏', es:'Cartas'}, {id:'words', ic:'📖', es:'Palabras'},
  {id:'quest', ic:'📜', es:'Misiones'}, {id:'trophies', ic:'🏆', es:'Logros'}, {id:'settings', ic:'⚙️', es:'Ajustes'}, {id:'save', ic:'💾', es:'Guardar'}];
let psel=0, pocket=0;
function openPause(){ mode='pause'; psel=0; sfx('accept'); $('pause').hidden=false; renderPause(); $('pause').scrollTop=0; }
function closePause(){ $('pause').hidden=true; mode='world'; sfx('cancel'); }
function renderPause(){ $('plist').innerHTML=PAUSE.map((e,i)=>`<div class="${i===psel?'sel':''}" data-i="${i}"><span>${e.ic}</span><b>${esc(UIW[e.id]?uw(e.id):e.es)}</b><small>${esc(e.es)}</small></div>`).join('')+`<p class="pfoot">📍 ${esc(Z.name[LG]||Z.name.ko)} · 💰 ${S.coins}</p>`;
  $('plist').querySelectorAll('div').forEach(d=>d.onclick=()=>{ psel=+d.dataset.i; openSection(PAUSE[psel].id); }); }
function openSection(id){ sfx('accept');
  if(id==='save'){ save(); toast('💾 ¡Partida guardada!'); return; }
  if(id==='map'){ openMap(); return; }
  if(id==='tcard'){ showCard(); return; }
  if(id==='write'){ openWriting(); return; }
  $('pause').hidden=true; tab=TABS.indexOf(id); msel=0; mode='menu'; $('menu').hidden=false; renderMenu(); }
function backToPause(){ $('menu').hidden=true; mode='pause'; $('pause').hidden=false; sfx('cancel'); renderPause(); }

// ---------- tarjeta de entrenadora con estuche de medallas ----------
const MEDAL = {g1:['#ff6f91','한','S'], g2:['#ffc04d','숫','N'], g3:['#5bb6ff','말','W'], g4:['#b78cff','★','★'], g5:['#8fc04d','북','D'], g6:['#8fd8ff','운','C']};
function showCard(){ $('pause').hidden=true; mode='tcard'; const e=$('tcard'); e.hidden=false; sfx('accept');
  const h=Math.floor((S.playSec||0)/3600), m=Math.floor((S.playSec||0)%3600/60), wl=Object.values(S.wordsBy).reduce((a,l)=>a+l.length,0);
  const d=S.since?new Date(S.since):new Date();
  e.innerHTML=`<div class="tc"><div class="tchead"><b>${LG==='en'?'TRAINER CARD':'트레이너 카드'}</b><span>No. ${String(S.since||0).slice(-5)}</span></div>
   <div class="tcbody"><img src="${KAROL}" alt=""><div><p class="tcname">${LG==='en'?'Karol':'카롤'} <small>Karol</small></p>
   <p>⭐ ${uw('level')} <b>${lvlOf(S.xp)}</b></p><p>💰 <b>${S.coins}</b></p><p>⏱️ <b>${h}h ${String(m).padStart(2,'0')}m</b></p>
   <p>${uw('guardians')} <b>${S.caught.length}/${MON.length}</b> · 📖 <b>${wl}</b> · 🃏 <b>${Object.keys(S.cards).length}</b></p>
   <p class="small">Aventura desde el ${d.getDate()}/${d.getMonth()+1}/${d.getFullYear()} · ${LANGS[LG].name}</p></div></div>
   <div class="medals">${Object.keys(GYMS).map(k=>{ const [c,ko,en]=MEDAL[k], has=S.medals.includes(k);
     return `<div class="md ${has?'on':''}" style="--c:${c}"><i>${has?(LG==='en'?en:ko):'?'}</i><small>${has?esc(G(GYMS[k]).medal):esc(GYMS[k].es)}</small></div>`; }).join('')}</div>
   <p class="tcfoot">${S.medals.length}/${Object.keys(GYMS).length} medallas · ${ACH.filter(a=>S.ach[a.id]).length} logros · A o B para volver</p></div>`;
  e.onclick=()=>closeCard(); }
function closeCard(){ $('tcard').hidden=true; mode='pause'; $('pause').hidden=false; renderPause(); sfx('cancel'); }

// ---------- mochila con bolsillos ----------
const POCKETS=[{id:'items', ic:'🧪', es:'Objetos'},{id:'weapons', ic:'⚔️', es:'Armas'},{id:'clothes', ic:'👗', es:'Ropa'},{id:'goods', ic:'🧺', es:'Pesca y huerta'},{id:'key', ic:'🔑', es:'Clave'}];
function pocketItems(id){ const r=[], it=k=>SHOP.find(s=>s.id===k);
  if(id==='items'){
    r.push({img:'ui/potion.png', t:nm(it('potion')), n:S.items.potion||0, info:'Poción: en batalla te salva si te quedás sin corazones (se usa sola).'});
    r.push({img:'ui/dict.png', t:nm(it('dict')), n:S.items.dict||0, info:'Diccionario: en batalla tocá 📖 y se borran 2 respuestas falsas.'});
    r.push({img:'ui/incense.png', t:nm(it('incense')), n:S.incense||0, info:'Incienso: los próximos guardianes que aparezcan son raros.'});
    r.push({img:'ui/cookie.png', t:nm(it('cookie')), n:S.items.cookie||0, act:'cookie', info:'Galleta de la suerte. A: comerla y leer el refrán.'});
    r.push({img:'ui/ticket.png', t:LG==='en'?'Card ticket':'뽑기 티켓', n:S.items.ticket||0, info:'Boleto: tirada gratis en la máquina de cartas del pueblo.'});
    for(const c of CROPS) r.push({img:'item/seed_'+c.id+'.png', t:nm(it('seed_'+c.id)), n:S.items['seed_'+c.id]||0, info:'Semillas: plantalas en la huerta al lado de tu casa.'});
    return r.filter(x=>x.n>0); }
  if(id==='weapons') return S.weapons.map(w=>{ const x=WEAPONS.find(y=>y.id===w); return {img:'weap/'+w+'.png', t:nm(x), n:S.weapon===w?'★':'', act:'weapon:'+w, info:`${pr(x)} — ${x.es} A: equipar.`}; });
  if(id==='clothes') return S.outfits.map(o=>{ const x=OUTFITS.find(y=>y.id===o); return {img:'ui/outfit.png', t:nm(x), n:S.outfit===o?'★':'', act:'outfit:'+o, info:`${pr(x)} — ${x.es} A: ponértelo.`}; });
  if(id==='goods'){ for(const [k,n] of Object.entries(S.inv)) if(n>0){ const f=FISH.find(x=>x.id===k)||cropOf(k); if(f) r.push({img:'item/'+k+'.png', t:nm(f), n, info:`${pr(f)} — ${f.es}. Se vende a ${f.price} en la tienda.`}); } return r; }
  r.push({img:'ui/map.png', t:uw('map'), n:'', act:'map', info:'Mapa del mundo. A: abrirlo y viajar a zonas que ya visitaste.'});
  if(S.rod) r.push({img:'item/rod.png', t:LG==='en'?'Fishing rod':'낚싯대', n:'', info:'Caña: mirá el agua y apretá A para pescar.'});
  for(const [k,v] of Object.entries(S.dgs)) if(v.key>0) r.push({img:'ui/key.png', t:(LG==='en'?'Key':'열쇠')+' · '+nameOf(DUNGEONS[k].name), n:v.key, info:'Abre la reja de esa mazmorra.'});
  for(const g of Object.keys(GYMS)) if(S.medals.includes(g)) r.push({img:'ui/trophy.png', t:G(GYMS[g]).medal, n:'', info:'Medalla de '+GYMS[g].es+'.'});
  S.pets.forEach(p=>{ const x=SHOP.find(s=>s.id===p); r.push({img:x.icon, t:nm(x), n:S.pet===p?'★':'', act:'pet:'+p, info:'Mascota. A: que te acompañe o que descanse.'}); });
  r.push({img:'ui/coin.png', t:LG==='en'?'Coins':'돈', n:S.coins, info:'Tus monedas.'});
  return r; }
function renderBag(body, info){ const P0=POCKETS[pocket], list=pocketItems(P0.id); msel=Math.min(msel,Math.max(0,list.length-1));
  $('mtabs').innerHTML=POCKETS.map((p,i)=>`<span class="${i===pocket?'on':''}" data-p="${i}">${p.ic} ${i===pocket?esc(p.es):''}</span>`).join('');
  $('mtabs').querySelectorAll('span').forEach(s=>s.onclick=()=>{ pocket=+s.dataset.p; msel=0; sfx('move'); renderMenu(); });
  body.innerHTML=list.length?`<div class="bag2">${list.map((x,i)=>`<div class="${i===msel?'sel':''}"><img src="assets/${x.img}" alt=""><span>${esc(x.t)}</span><b>${x.n===''?'':typeof x.n==='number'?'×'+x.n:x.n}</b></div>`).join('')}</div>`:`<p class="empty">Este bolsillo está vacío.</p>`;
  info.textContent=list[msel]?.info||'◀︎ ▶︎ cambiar bolsillo';
  body.querySelectorAll('.bag2 div').forEach((d,i)=>d.onclick=()=>{ msel=i; bagUse(); });
  keepVisible(body,body.querySelector('.sel')); }
function bagUse(){ const x=pocketItems(POCKETS[pocket].id)[msel]; if(!x?.act){ renderMenu(); return; } const a=x.act;
  if(a==='map'){ $('menu').hidden=true; openMap(); return; }
  if(a==='cookie'){ if(!S.items.cookie) return; S.items.cookie--; save(); const f=pick(FORTUNES[LG]); $('menu').hidden=true; talk([{name:'🥠 '+nm(SHOP.find(s=>s.id==='cookie')), face:null, ko:f[0], rom:f[1], es:f[2]}]); return; }
  if(a.startsWith('weapon:')){ S.weapon=a.slice(7); if(!showCel(S.weapon)) toast('Equipaste: '+nm(WEAPONS.find(w=>w.id===S.weapon))); }
  if(a.startsWith('outfit:')){ S.outfit=a.slice(7); applyOutfit(); toast('Karol se cambió de ropa'); }
  if(a.startsWith('pet:')){ const p=a.slice(4); S.pet=S.pet===p?null:p; makePet(); }
  sfx('accept'); save(); renderMenu(); }

// ---------- mapa del mundo ----------
const WMAPS=[null,[[null,'camp','forest','cave',null],['snow','market','village','lake',null],['haunt','shroom','beach','desert','volcano']],[[null,null,'cloud',null,null],[null,null,'cherry','orcs',null],[null,null,null,null,null]]]; let WMAP=WMAPS[1];
const ARRIVE={cherry:[7,11], orcs:[2,11], cloud:[14,20], haunt:[28,10], desert:[2,7], volcano:[2,11], shroom:[14,3], camp:[14,20], snow:[28,11], village:[15,12], forest:[16,12], lake:[5,11], beach:[15,6], cave:[2,9], market:[28,11]};
const SPOTS={snow:[[7,5,'shop']], market:[[5,8,'shop']], village:[[25,6,'g1'],[4,6,'home'],[18,6,'shop']], forest:[[15,5,'g2']], lake:[[7,6,'g3']], cave:[[27,4,'g4']], beach:[]};
let mapSel=[1,2];
function openMap(){ $('pause').hidden=true; mode='map'; WMAP=WMAPS[regOf(Z)]; const z=parentZ(Z);
  for(let r=0;r<3;r++) for(let c=0;c<5;c++) if(WMAP[r][c]===z) mapSel=[r,c];
  for(const row of WMAP) for(const id of row) if(id&&S.visited[id]&&!groundCache[id]) groundCache[id]=buildGround(ZONES[id]);
  $('maphint').hidden=false; $('hud').hidden=true; mapHint(); }
function closeMap(){ $('maphint').hidden=true; $('hud').hidden=false; mode='pause'; $('pause').hidden=false; renderPause(); sfx('cancel'); }
function mapHint(){ const id=WMAP[mapSel[0]][mapSel[1]], z=ZONES[id], here=parentZ(Z)===id;
  $('maphint').innerHTML=S.visited[id]?`<b>${esc(nameOf(z.name))}</b> ${here?'· Estás acá':'· A: viajar'}`:'<b>???</b> · Todavía no fuiste'; }
function mapMove(k){ const [dr,dc]={u:[-1,0],d:[1,0],l:[0,-1],r:[0,1]}[k]; let r=mapSel[0]+dr, c=mapSel[1]+dc; if(r<0||c<0||r>2||c>4||!WMAP[r][c]) return; mapSel=[r,c]; sfx('move'); mapHint(); }
function mapA(){ const id=WMAP[mapSel[0]][mapSel[1]]; if(!S.visited[id]){ sfx('cancel'); return; } const here=parentZ(Z)===id&&!Z.dun&&!Z.indoor; if(here){ toast('Ya estás acá'); return; }
  $('maphint').hidden=true; $('hud').hidden=false; sfx('accept'); const [x,y]=ARRIVE[id]; goZone(id,x,y); }
function drawMap(){ const cw=45, ch=34, ox=Math.round((VW-cw*5)/2), oy=Math.round((VHV-ch*3)/2)-6;
  X.fillStyle='#e9d8b4'; X.fillRect(0,0,VW,VH); X.fillStyle='#d8c49a'; for(let i=0;i<VW;i+=6) X.fillRect(i,(i*7)%VH,2,1);
  X.fillStyle='#6fc0e8'; X.fillRect(ox-4,oy-4,cw*5+8,ch*3+8);
  const cur=parentZ(Z);
  for(let r=0;r<3;r++) for(let c=0;c<5;c++){ const id=WMAP[r][c], x=ox+c*cw, y=oy+r*ch; if(!id) continue;
    if(S.visited[id]&&groundCache[id]) X.drawImage(groundCache[id],0,0,MW*T,MH*T,x,y,cw,ch);
    else { X.fillStyle='#8a8aa0'; X.fillRect(x,y,cw,ch); X.fillStyle='#b8b8cc'; X.font='bold 14px monospace'; X.fillText('?',x+cw/2-4,y+ch/2+5); }
    if(S.visited[id]) for(const [sx,sy,k] of SPOTS[id]||[]){ const px=x+sx*cw/MW, py=y+sy*ch/MH; X.fillStyle=k==='home'?'#ff6f91':k==='shop'?'#5bb6ff':S.medals.includes(k)?'#ffd34d':'#e5395b'; X.fillRect(Math.round(px)-2,Math.round(py)-2,5,5); X.fillStyle='#3a2a2a'; X.fillRect(Math.round(px)-2,Math.round(py)+3,5,1); }
    X.strokeStyle='#3a2a2a'; X.lineWidth=1; X.strokeRect(x+.5,y+.5,cw-1,ch-1);
    if(id===cur&&Math.sin(anim*6)>-.3){ const px=x+(Z.dun||Z.indoor?ARRIVE[cur][0]:P.tx)*cw/MW, py=y+(Z.dun||Z.indoor?ARRIVE[cur][1]:P.ty)*ch/MH; X.fillStyle='#fff'; X.fillRect(Math.round(px)-3,Math.round(py)-3,7,7); X.fillStyle='#e5395b'; X.fillRect(Math.round(px)-2,Math.round(py)-2,5,5); }
    if(r===mapSel[0]&&c===mapSel[1]){ X.strokeStyle=Math.sin(anim*8)>0?'#fff':'#ffd34d'; X.lineWidth=2; X.strokeRect(x+1,y+1,cw-2,ch-2); } }
  X.fillStyle='#3a2a2a'; X.font='bold 9px monospace'; X.fillText((LG==='en'?'MAP':'지도')+' · Mapa',6,11); }


// ---------- combate en vivo en las mazmorras ----------
const RT = {hp:5, max:5, inv:0, target:null, swing:0, hintT:0, shieldT:0, dbl:false, cd:0, fl:[], cleared:false};
function foeWords(n){ const st=Z.dun?.stars||1, pool=shuffle(stPool(st)), out=[], seen=new Set();
  for(const w of pool){ const k=short(w[2]); if(seen.has(k)) continue; seen.add(k); out.push(w); if(out.length>=n) break; } return out; }
function pickTarget(){ const alive=(Z.foes||[]); RT.target=alive.length?pick(alive).word:null; showTarget(); }
let tgWord='';
function showTarget(){ const e=$('target'); document.body.classList.toggle('indun',!!Z.dun); if(!Z.dun){ e.hidden=true; return; } e.hidden=false;
  const h=heartsH(RT.hp,RT.max);
  const w=RT.target?short(RT.target[2]):'';
  e.innerHTML=`<div class="tr"><span class="th">${h}</span>${S.partner?`<span class="tc2">🐾 ${RT.cd>0?Math.ceil(RT.cd):'B'}</span>`:''}</div>`+(w?`<div class="tw"><small>🎯 Golpeá a</small><b class="${w.length>13?'lg':''}">${esc(w)}</b></div>`:`<div class="tw"><small>${RT.cleared?'✨ ¡Mazmorra limpia!':'Sin monstruos a la vista'}</small></div>`);
  if(w!==tgWord){ tgWord=w; if(w){ e.classList.remove('new'); void e.offsetWidth; e.classList.add('new'); } } }
function floater(x,y,text,color='#fff'){ RT.fl.push({x,y,text,color,t:0}); }
function hurt(c){ if(RT.inv>0) return; if(RT.shieldT>0){ RT.inv=.6; floater(P.px+8,P.py-6,'🛡️','#9fd8ff'); sfx('pop'); return; }
  RT.hp--; RT.inv=1.3; sfx('cancel'); floater(P.px+8,P.py-6,'−1 ♥','#ff6b81');
  const [dx,dy]=[Math.sign(P.tx-c.tx),Math.sign(P.ty-c.ty)]; if(!P.mv&&free(P.tx+dx,P.ty+dy,P)){ P.nx=P.tx+dx; P.ny=P.ty+dy; P.mv=1; P.prog=0; }
  if(RT.hp<=0){ if(S.items.potion>0){ S.items.potion--; RT.hp=2; toast('¡Usaste una poción! +2 ♥'); sfx('levelup'); }
    else { sfx('lose'); toast('Karol se desmayó… vuelve a la entrada'); RT.hp=RT.max; goZone(Z.id,15,21); } }
  showTarget(); }
function frontTiles(){ const [dx,dy]=D[P.dir], n=S.weapon==='lance'?2:1, out=[]; for(let i=1;i<=n;i++) out.push([P.tx+dx*i,P.ty+dy*i]); return out; }
function attack(){ if(RT.swing>0) return; RT.swing=SWING[S.weapon]||.28;
  if(RANGED[S.weapon]){ shoot(); return; }
  sfx('slash'); const tiles=frontTiles();
  const f=(Z.foes||[]).find(f=>tiles.some(([x,y])=>(f.tx===x&&f.ty===y)||(f.mv&&f.nx===x&&f.ny===y)));
  const [hx,hy]=tiles[0]; RT.fxAt={x:hx*T+8,y:hy*T+8,t:0};
  if(f) hitFoe(f); }
function fieldSkill(){ if(!S.partner){ toast('Elegí un guardián compañero en el menú'); return; } if(RT.cd>0){ toast(`Tu guardián descansa ${Math.ceil(RT.cd)} s`); return; }
  const sk=SKILL_OF[S.partner]; RT.cd=evolved(S.partner)?10:16;
  if(sk==='heal') RT.hp=Math.min(RT.max,RT.hp+1); if(sk==='double') RT.dbl=true; if(sk==='hint') RT.hintT=8; if(sk==='shield') RT.shieldT=5;
  sfx('levelup'); toast(`¡${mateName(S.partner)}: ${SKILL[sk]}!`); floater(P.px+8,P.py-8,'✨','#fff3a0'); showTarget(); }
function liveTick(dt){ RT.inv=Math.max(0,RT.inv-dt); RT.swing=Math.max(0,RT.swing-dt); RT.hintT=Math.max(0,RT.hintT-dt); RT.shieldT=Math.max(0,RT.shieldT-dt);
  const cd0=Math.ceil(RT.cd); RT.cd=Math.max(0,RT.cd-dt); if(Math.ceil(RT.cd)!==cd0) showTarget();
  for(const f of Z.foes||[]){ f.flash=Math.max(0,(f.flash||0)-dt); f.angry=Math.max(0,(f.angry||0)-dt); }
  for(const fl of RT.fl) fl.t+=dt; RT.fl=RT.fl.filter(fl=>fl.t<1.3); if(RT.fxAt) RT.fxAt.t+=dt; }
let TAGN=0; const TAGS=[];
function tag(t,x,y,angry,tgt,cls){ let e=TAGS[TAGN]; if(!e){ e=document.createElement('div'); e.className='wtag'; $('tags').appendChild(e); TAGS.push(e); } TAGN++;
  if(e._t!==t){ e._t=t; if(cls&&cls!=='foe') e.innerHTML=t; else e.textContent=t; } const L_=((x-CFX)/VW*100).toFixed(2)+'%', T_=((y-CFY)/VH*100).toFixed(2)+'%', C_='wtag'+(angry?' angry':'')+(tgt?' tgt':'')+(cls?' '+cls:''); if(e._l!==L_) e.style.left=e._l=L_; if(e._y!==T_) e.style.top=e._y=T_; if(e._c!==C_) e.className=e._c=C_; if(e.hidden) e.hidden=false; }
function flushTags(){ for(let i=TAGN;i<TAGS.length;i++) if(!TAGS[i].hidden) TAGS[i].hidden=true; TAGN=0; }
function drawLive(cx,cy){
  for(const f of Z.foes||[]){ const isT=RT.target&&f.word[0]===RT.target[0], x=Math.round(f.px-cx+8), y=Math.round(f.py-cy-9);
    tag(f.word[0],x,y-3,f.angry>0,isT,'foe');
    if(isT&&RT.hintT>0){ X.fillStyle='#ffd34d'; const b=Math.round(Math.sin(anim*8)*2); X.fillRect(x-2,y-16+b,5,3); X.fillRect(x-1,y-13+b,3,2); }
    if(f.flash>0&&Math.floor(f.flash*30)%2){ X.fillStyle='rgba(255,255,255,.7)'; X.fillRect(Math.round(f.px-cx),Math.round(f.py-cy)-3,16,16); } }
  if(RT.swing>0){ const wi=IMG['w_'+S.weapon], [dx,dy]=D[P.dir]; if(wi){ X.save(); X.translate(Math.round(P.px-cx+8+dx*9),Math.round(P.py-cy+10+dy*9)); X.rotate(Math.atan2(dy,dx)+Math.PI/2+(RT.swing/.28-.5)*2); X.drawImage(wi,-wi.width/2,-wi.height,wi.width,wi.height); X.restore(); } }
  if(RT.fxAt){ const f=IMG.fx_slash, n=4, k=Math.floor(RT.fxAt.t*16); if(k<n) X.drawImage(f,k*32,0,32,32,Math.round(RT.fxAt.x-cx-16),Math.round(RT.fxAt.y-cy-16),32,32); else RT.fxAt=null; }
  if(RT.shieldT>0){ X.strokeStyle=`rgba(159,216,255,${.5+Math.sin(anim*10)*.3})`; X.lineWidth=1; X.beginPath(); X.arc(Math.round(P.px-cx+8),Math.round(P.py-cy+11),11,0,7); X.stroke(); }
  for(const fl of RT.fl){ X.font='bold 8px Jua, sans-serif'; const w=X.measureText(fl.text).width; X.fillStyle='rgba(0,0,0,.5)'; X.fillText(fl.text,Math.round(fl.x-cx-w/2)+1,Math.round(fl.y-cy-fl.t*14)+1); X.fillStyle=fl.color; X.fillText(fl.text,Math.round(fl.x-cx-w/2),Math.round(fl.y-cy-fl.t*14)); } }
const canTalkAt = (x,y) => gateAt(x,y)||(Z.smallChest&&x===Z.smallChest.tx&&y===Z.smallChest.ty)||(Z.bigChest&&x===Z.bigChest.tx&&y===Z.bigChest.ty)||blockAt(x,y)||(Z.BOSS&&y===Z.BOSS.y&&(x===Z.BOSS.x||x===Z.BOSS.x+1))||Z.npcs.some(n=>n.tx===x&&n.ty===y);


// ---------- curso de escritura (hangul con el dedo · deletreo en inglés) ----------
const circ=(cx,cy,r)=>{ const p=[]; for(let i=0;i<=20;i++){ const a=-Math.PI/2-i/20*Math.PI*2; p.push([cx+Math.cos(a)*r, cy+Math.sin(a)*r]); } return p; };
// trazos en una caja de 100×100, en orden y dirección
const JAMO = {
  'ㄱ':[[[20,20],[80,20],[80,85]]], 'ㄴ':[[[20,15],[20,80],[85,80]]], 'ㄷ':[[[20,20],[80,20]],[[20,20],[20,80],[85,80]]],
  'ㄹ':[[[20,15],[80,15],[80,48]],[[20,48],[80,48]],[[20,48],[20,85],[85,85]]], 'ㅁ':[[[22,20],[22,80]],[[22,20],[78,20],[78,80]],[[22,80],[78,80]]],
  'ㅂ':[[[28,15],[28,85]],[[72,15],[72,85]],[[28,48],[72,48]],[[28,85],[72,85]]], 'ㅅ':[[[50,15],[18,85]],[[48,45],[82,85]]],
  'ㅇ':[circ(50,50,32)], 'ㅈ':[[[20,20],[80,20],[22,85]],[[52,50],[85,85]]], 'ㅊ':[[[50,6],[50,18]],[[20,28],[80,28],[22,88]],[[52,56],[85,88]]],
  'ㅋ':[[[20,20],[80,20],[80,85]],[[20,52],[80,52]]], 'ㅌ':[[[20,15],[80,15]],[[20,48],[80,48]],[[20,15],[20,85],[85,85]]],
  'ㅍ':[[[15,18],[85,18]],[[36,18],[36,80]],[[64,18],[64,80]],[[15,80],[85,80]]], 'ㅎ':[[[50,6],[50,16]],[[20,26],[80,26]],circ(50,64,20)],
  'ㅏ':[[[40,10],[40,90]],[[40,50],[72,50]]], 'ㅑ':[[[38,10],[38,90]],[[38,38],[70,38]],[[38,62],[70,62]]],
  'ㅓ':[[[28,50],[60,50]],[[60,10],[60,90]]], 'ㅕ':[[[28,38],[60,38]],[[28,62],[60,62]],[[60,10],[60,90]]],
  'ㅗ':[[[50,28],[50,60]],[[15,60],[85,60]]], 'ㅛ':[[[38,28],[38,60]],[[62,28],[62,60]],[[15,60],[85,60]]],
  'ㅜ':[[[15,40],[85,40]],[[50,40],[50,78]]], 'ㅠ':[[[15,40],[85,40]],[[38,40],[38,78]],[[62,40],[62,78]]],
  'ㅡ':[[[15,50],[85,50]]], 'ㅣ':[[[50,10],[50,90]]]
};
const JORDER = 'ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅊㅋㅌㅍㅎㅏㅑㅓㅕㅗㅛㅜㅠㅡㅣ'.split('');
const JEX = {'ㄱ':['고양이','gato'],'ㄴ':['나비','mariposa'],'ㄷ':['달','luna'],'ㄹ':['라면','fideos'],'ㅁ':['물','agua'],'ㅂ':['불','fuego'],'ㅅ':['사과','manzana'],'ㅇ':['우유','leche'],'ㅈ':['집','casa'],'ㅊ':['책','libro'],'ㅋ':['코','nariz'],'ㅌ':['토끼','conejo'],'ㅍ':['포도','uva'],'ㅎ':['하늘','cielo'],
  'ㅏ':['아빠','papá'],'ㅑ':['야구','béisbol'],'ㅓ':['어머니','madre'],'ㅕ':['여름','verano'],'ㅗ':['오늘','hoy'],'ㅛ':['요리','cocina'],'ㅜ':['우산','paraguas'],'ㅠ':['유령','fantasma'],'ㅡ':['으악','¡ay!'],'ㅣ':['이','diente / dos']};
const JNAME = {'ㄱ':'기역','ㄴ':'니은','ㄷ':'디귿','ㄹ':'리을','ㅁ':'미음','ㅂ':'비읍','ㅅ':'시옷','ㅇ':'이응','ㅈ':'지읒','ㅊ':'치읓','ㅋ':'키읔','ㅌ':'티읕','ㅍ':'피읖','ㅎ':'히읗'};
let TR=null;
function resample(pts,n=16){ const d=[0]; for(let i=1;i<pts.length;i++) d.push(d[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1])); const L=d[d.length-1]||1, out=[];
  for(let k=0;k<n;k++){ const t=k/(n-1)*L; let i=1; while(i<d.length-1&&d[i]<t) i++; const a=pts[i-1], b=pts[i]||a, s=(t-d[i-1])/((d[i]-d[i-1])||1); out.push([a[0]+(b[0]-a[0])*s, a[1]+(b[1]-a[1])*s]); } return out; }
function strokeOK(user, tpl){ if(user.length<2) return false; const a=resample(user), b=resample(tpl); let s=0; for(let i=0;i<a.length;i++) s+=Math.hypot(a[i][0]-b[i][0],a[i][1]-b[i][1]); return s/a.length<17; }
function openWriting(){ $('pause').hidden=true; $('menu').hidden=true; mode='write'; const e=$('write'); e.hidden=false; sfx('accept');
  if(LG==='en') return openSpelling();
  const next=JORDER.find(j=>!S.hangul[j])||pick(JORDER); startTrace(next); }
function startTrace(j){ TR={j, i:0, cur:null, done:[]}; const e=$('write'), n=Object.keys(S.hangul).length;
  e.innerHTML=`<div class="wtop"><b>✍️ 쓰기 · Escritura</b><span>Sellos ${n}/${JORDER.length}</span></div><div class="wcbox"><canvas id="wc" width="200" height="200"></canvas></div>
   <div class="wbot"><p id="wmsg">Seguí las flechas, en orden.</p><div class="wbtns"><button id="wprev">◀︎</button><button id="wsay">🔊</button><button id="wnext">▶︎</button><button id="wexit">Salir</button></div></div>`;
  const c=$('wc'); c.onpointerdown=ev=>{ ev.preventDefault(); c.setPointerCapture(ev.pointerId); TR.cur=[pt(ev)]; drawTrace(); };
  c.onpointermove=ev=>{ if(TR?.cur){ TR.cur.push(pt(ev)); drawTrace(); } };
  c.onpointerup=c.onpointercancel=()=>{ if(!TR?.cur) return; const tpl=JAMO[TR.j][TR.i];
    if(strokeOK(TR.cur,tpl)){ TR.done.push(tpl); TR.i++; sfx('pop'); if(TR.i>=JAMO[TR.j].length) traceDone(); }
    else { sfx('cancel'); $('wmsg').textContent='Casi… mirá la flechita: empezá en el número y seguí la dirección.'; }
    TR.cur=null; drawTrace(); };
  const go=d=>{ const k=(JORDER.indexOf(TR.j)+d+JORDER.length)%JORDER.length; startTrace(JORDER[k]); sfx('move'); };
  $('wprev').onclick=()=>go(-1); $('wnext').onclick=()=>go(1); $('wsay').onclick=()=>say(JNAME[TR.j]||TR.j); $('wexit').onclick=closeWriting;
  say(JNAME[j]||j); drawTrace(); }
function pt(ev){ const r=ev.target.getBoundingClientRect(); return [(ev.clientX-r.left)/r.width*100,(ev.clientY-r.top)/r.height*100]; }
function drawTrace(){ const c=$('wc'); if(!c) return; const g=c.getContext('2d'), s=2; g.clearRect(0,0,200,200);
  g.fillStyle='#fff8ec'; g.fillRect(0,0,200,200); g.strokeStyle='#f0dcc0'; g.lineWidth=1; g.strokeRect(10,10,180,180); g.beginPath(); g.moveTo(100,10); g.lineTo(100,190); g.moveTo(10,100); g.lineTo(190,100); g.stroke();
  const line=(p,col,w)=>{ g.strokeStyle=col; g.lineWidth=w; g.lineCap='round'; g.lineJoin='round'; g.beginPath(); p.forEach(([x,y],i)=>i?g.lineTo(x*s,y*s):g.moveTo(x*s,y*s)); g.stroke(); };
  JAMO[TR.j].forEach(p=>line(p,'#e8dcc8',18));
  TR.done.forEach(p=>line(p,'#2b2236',14));
  const nx=JAMO[TR.j][TR.i]; if(nx){ line(nx,`rgba(229,57,91,${.35+Math.sin(anim*6)*.15})`,8);
    const [x0,y0]=nx[0], [x1,y1]=nx[nx.length>3?3:1], a=Math.atan2(y1-y0,x1-x0);
    g.fillStyle='#e5395b'; g.beginPath(); g.arc(x0*s,y0*s,9,0,7); g.fill(); g.fillStyle='#fff'; g.font='bold 11px sans-serif'; g.fillText(TR.i+1,x0*s-3.5,y0*s+4);
    g.save(); g.translate((x0+(x1-x0)*.5)*s,(y0+(y1-y0)*.5)*s); g.rotate(a); g.fillStyle='#e5395b'; g.beginPath(); g.moveTo(8,0); g.lineTo(-4,-6); g.lineTo(-4,6); g.fill(); g.restore(); }
  if(TR.cur) line(TR.cur,'#5b6bd8',10); }
function traceDone(){ const j=TR.j, nw=!S.hangul[j]; S.hangul[j]=(S.hangul[j]||0)+1; const ex=JEX[j];
  sfx(nw?'medal':'capture'); gainXP(nw?6:2); if(nw) S.coins+=10; track('trace'); save(); updHud();
  $('wmsg').innerHTML=`${nw?'🏅 ¡Sello nuevo! ':'¡Muy bien! '}<b>${j}</b> ${JNAME[j]?'('+JNAME[j]+')':''} → <span class="wko">${ex[0]}</span> = ${ex[1]}`;
  setTimeout(()=>say(ex[0]),400);
  if(Object.keys(S.hangul).length===JORDER.length&&!S.weapons.includes('brush')){ S.weapons.push('brush'); save(); setTimeout(()=>toast('🖌️ ¡Completaste el hangul! Ganaste el Pincel mágico'),1200); }
  setTimeout(()=>{ if(mode==='write'&&TR&&TR.j===j){ const k=JORDER.find(x=>!S.hangul[x]); if(k) startTrace(k); } },2600); }
function openSpelling(){ const w=pick(WD().vocab.filter(w=>/^[a-z]{3,7}$/i.test(w[0]))), letters=shuffle(w[0].toLowerCase().split(''));
  TR={spell:w, got:''}; const e=$('write');
  e.innerHTML=`<div class="wtop"><b>✍️ Spelling · Deletreo</b><span>«${esc(short(w[2]))}»</span></div><div class="spell" id="sp"></div><div class="tiles">${letters.map((l,i)=>`<button data-i="${i}">${l}</button>`).join('')}</div>
   <div class="wbot"><p id="wmsg">Escuchá y armá la palabra tocando las letras.</p><div class="wbtns"><button id="wsay">🔊</button><button id="wnext">▶︎</button><button id="wexit">Salir</button></div></div>`;
  const draw=()=>$('sp').innerHTML=w[0].split('').map((_,i)=>`<i>${TR.got[i]||''}</i>`).join('');
  e.querySelectorAll('.tiles button').forEach(b=>b.onclick=()=>{ const need=w[0].toLowerCase()[TR.got.length];
    if(b.textContent===need){ TR.got+=need; b.disabled=true; sfx('pop'); draw(); if(TR.got.length===w[0].length){ sfx('medal'); learned(w,true); gainXP(4); S.coins+=8; track('trace'); save(); updHud(); $('wmsg').innerHTML=`¡Perfecto! <b>${esc(w[0])}</b> = ${esc(w[2])}`; say(w[0]); setTimeout(()=>{ if(mode==='write') openSpelling(); },2200); } }
    else { sfx('cancel'); b.classList.add('no'); setTimeout(()=>b.classList.remove('no'),300); } });
  $('wsay').onclick=()=>say(w[0]); $('wnext').onclick=openSpelling; $('wexit').onclick=closeWriting; draw(); say(w[0]); }
function closeWriting(){ $('write').hidden=true; TR=null; mode='world'; sfx('cancel'); }

// ---------- tareas diarias, racha y tarea semanal ----------
const DAILY_POOL = [
  {t:'words', n:5, es:'Aprendé 5 palabras nuevas', c:40}, {t:'trace', n:3, es:'Practicá 3 veces la escritura', c:40}, {t:'catch', n:2, es:'Atrapá 2 guardianes', c:50},
  {t:'fish', n:1, es:'Pescá 1 pez', c:30}, {t:'foe', n:4, es:'Vencé 4 monstruos del Olvido', c:50}, {t:'lesson', n:1, es:'Tomá la lección de la Maestra Mi', c:40},
  {t:'correct', n:10, es:'Respondé bien 10 preguntas', c:40}, {t:'harvest', n:1, es:'Cosechá algo de tu huerta', c:30}];
const weekOf = d => Math.floor(d/7);
function ensureDaily(){ const d=today();
  if(S.daily?.day!==d){ let s=d*131; const r=()=>(s=(s*9301+49297)%233280)/233280, pool=DAILY_POOL.slice(), tasks=[];
    while(tasks.length<3){ const k=Math.floor(r()*pool.length); tasks.push({...pool.splice(k,1)[0], p:0}); }
    if(S.daily&&S.daily.day===d-1&&!S.daily.all) S.dstreak=0; S.daily={day:d, tasks, all:false}; }
  if(S.weekly?.w!==weekOf(d)) S.weekly={w:weekOf(d), p:0, n:30, done:false}; }
function track(t, n=1){ ensureDaily(); let changed=false; if(S.today?.d!==today()) S.today={d:today()}; S.today[t]=(S.today[t]||0)+n;
  for(const k of S.daily.tasks) if(k.t===t&&k.p<k.n){ k.p=Math.min(k.n,k.p+n); changed=true; if(k.p>=k.n){ S.coins+=k.c; gainXP(5); achQ.push(`✅ Tarea cumplida: ${k.es} · +${k.c} 💰`); } }
  if(t==='words'&&!S.weekly.done){ S.weekly.p+=n; if(S.weekly.p>=S.weekly.n){ S.weekly.done=true; S.coins+=300; S.items.ticket=(S.items.ticket||0)+1; achQ.push('🗓️ ¡Tarea de la semana! +300 💰 y un boleto'); } }
  if(!S.daily.all&&S.daily.tasks.every(k=>k.p>=k.n)){ S.daily.all=true; S.dstreak=(S.dstreak||0)+1; const big=S.dstreak%7===0, gift=pick(['ticket','potion','dict','incense']);
    S.coins+=big?300:80; if(gift==='incense') S.incense=(S.incense||0)+2; else S.items[gift]=(S.items[gift]||0)+(big?3:1);
    achQ.push(`🎁 ¡Cofre del día! Racha 🔥${S.dstreak} · +${big?300:80} 💰 y ${big?'3':'1'} × ${({ticket:'boleto',potion:'poción',dict:'diccionario',incense:'incienso'})[gift]}`); }
  if(changed) updHud(); }

// ---------- combate en vivo: más lindo ----------
const SWING = {stick:.26, sword:.24, axe:.34, lance:.3, hammer:.5, katana:.2, wand:.42, bow:.38, brush:.36};
const RANGED = {wand:'orb', bow:'arrow', brush:'orb'};
RT.proj=[]; RT.shake=0; RT.stop=0; RT.combo=0; RT.comboT=0; RT.sparks=[];
function shoot(){ const [dx,dy]=D[P.dir], kind=RANGED[S.weapon]; RT.proj.push({x:P.px+8+dx*8, y:P.py+6+dy*8, dx, dy, kind, life:kind==='arrow'?.9:.75}); sfx(kind==='arrow'?'move':'levelup'); }
function hitFoe(f){ if(RT.target&&f.word[0]===RT.target[0]){ const w=WEAP(); let dmg=w.pow; if(w.crit&&Math.random()<w.crit) dmg*=2; if(RT.dbl){ dmg*=2; RT.dbl=false; }
    RT.combo++; RT.comboT=3; f.hp-=dmg; f.flash=.3; RT.shake=.18; RT.stop=.06; sfx('hit');
    for(let i=0;i<8;i++) RT.sparks.push({x:f.px+8,y:f.py+6,vx:(Math.random()-.5)*90,vy:(Math.random()-.8)*90,t:0,c:i%2?'#ffd34d':'#fff'});
    floater(f.px+8,f.py-4,'−'+dmg+(RT.combo>1?`  combo ×${RT.combo}`:''),'#ffd34d');
    const [kx,ky]=[Math.sign(f.tx-P.tx),Math.sign(f.ty-P.ty)]; if(f.hp>0&&!f.mv&&free(f.tx+kx,f.ty+ky,f)){ f.nx=f.tx+kx; f.ny=f.ty+ky; f.mv=1; f.prog=0; f.windup=0; }
    if(f.hp<=0){ Z.foes=Z.foes.filter(x=>x!==f); learned(f.word,true); mateXP(); track('foe'); track('correct'); const st=Z.dun.stars, c=8+st*5+RT.combo*2; S.coins+=c; gainXP(3+st);
      floater(f.px+8,f.py-14,`${f.word[0]} = ${short(f.word[2])}`,'#fff3a0'); floater(f.px+8,f.py+6,`+${c} 💰`,'#9fe36b'); saySoon(f.word[0]);
      for(let i=0;i<14;i++) RT.sparks.push({x:f.px+8,y:f.py+8,vx:(Math.random()-.5)*120,vy:(Math.random()-.5)*120,t:0,c:['#b78cff','#fff','#5bb6ff'][i%3]});
      if(Math.random()<.25){ const it=pick(['potion','dict','seed_mu','cookie']); S.items[it]=(S.items[it]||0)+1; floater(f.px+8,f.py+14,'+1 '+(SHOP.find(s=>s.id===it)?.ko||''),'#9fe36b'); }
      if(!Z.foes.length){ RT.cleared=true; S.coins+=20*st; sfx('medal'); toast(`¡Mazmorra limpia! +${20*st} monedas`); }
      updHud(); saveSoon(); pickTarget(); } }
  else { RT.combo=0; f.angry=4; f.flash=.2; if(!f.mv){ const [dx,dy]=D[P.dir]; for(const [x,y] of [[dx,dy],[dy,dx],[-dy,-dx]]) if(free(f.tx+x,f.ty+y,f)){ f.nx=f.tx+x; f.ny=f.ty+y; f.mv=1; f.prog=0; f.windup=0; break; } } learned(f.word,false); floater(f.px+8,f.py-12,`${f.word[0]} = ${short(f.word[2])}`,'#ff9cc8'); saySoon(f.word[0]); toast('¡Ese no era! Buscá «'+short(RT.target?.[2]||'')+'»'); } }
function combatTick(dt){ RT.shake=Math.max(0,RT.shake-dt); RT.comboT=Math.max(0,RT.comboT-dt); if(!RT.comboT) RT.combo=0;
  for(const s of RT.sparks){ s.t+=dt; s.x+=s.vx*dt; s.y+=s.vy*dt; s.vy+=160*dt; } RT.sparks=RT.sparks.filter(s=>s.t<.5);
  for(const p of RT.proj){ p.life-=dt; p.x+=p.dx*170*dt; p.y+=p.dy*170*dt; const tx=Math.floor(p.x/T), ty=Math.floor(p.y/T);
    if(Z.SOLID[ty]?.[tx]||gateAt(tx,ty)||blockAt(tx,ty)){ p.life=0; for(let i=0;i<5;i++) RT.sparks.push({x:p.x,y:p.y,vx:(Math.random()-.5)*60,vy:(Math.random()-.5)*60,t:0,c:'#ccc'}); continue; }
    const f=(Z.foes||[]).find(f=>Math.hypot(f.px+8-p.x,f.py+8-p.y)<11); if(f){ p.life=0; hitFoe(f); } }
  RT.proj=RT.proj.filter(p=>p.life>0); }
function drawCombatFx(cx,cy){
  for(const p of RT.proj){ const x=Math.round(p.x-cx), y=Math.round(p.y-cy);
    if(p.kind==='arrow'){ const im=IMG.arrow; X.save(); X.translate(x,y); X.rotate(Math.atan2(p.dy,p.dx)); X.drawImage(im,-im.width/2,-im.height/2); X.restore(); }
    else { X.fillStyle='rgba(183,140,255,.35)'; X.beginPath(); X.arc(x-p.dx*5,y-p.dy*5,4,0,7); X.fill(); X.drawImage(IMG.fx_orb,(Math.floor(anim*14)%4)*16,0,16,16,x-8,y-8,16,16); } }
  for(const s of RT.sparks){ X.fillStyle=s.c; X.fillRect(Math.round(s.x-cx),Math.round(s.y-cy),2,2); }
  for(const f of Z.foes||[]){ const x=Math.round(f.px-cx), y=Math.round(f.py-cy); const mx=f.foe.hp+(Z.dun.stars-1);
    X.fillStyle='#3a2a2a'; X.fillRect(x+1,y+15,14,3); X.fillStyle=f.angry>0?'#ff6b81':'#5fd068'; X.fillRect(x+2,y+16,Math.max(0,Math.round(12*f.hp/mx)),1);
    if(f.windup>0){ X.drawImage(IMG.excl,x+1,y-30); } } }


// ---------- pantalla de inicio ----------
let tsel=0, tconfirm=false;
const TOPTS = () => S.started ? ['Continuar','Nueva partida','Idioma: '+(S.lang?LANGS[S.lang].name:'—')] : ['Empezar aventura','Idioma: '+(S.lang?LANGS[S.lang].name:'elegís al empezar')];
let tAt=0;
const TCUR = () => tconfirm ? ['No, volver','Sí, borrar todo'] : TOPTS();
function renderTitle(){ const m=$('tmenu'); if(!m) return; m.innerHTML=(tconfirm?'<p>¿Empezar de cero? <br>Se borra todo tu progreso.</p>':'')+TCUR().map((t,i)=>`<div class="${i===tsel?'sel':''}${tconfirm&&i===1?' danger':''}" data-i="${i}">${esc(t)}</div>`).join('');
  m.querySelectorAll('div').forEach(d=>d.onclick=e=>{ e.stopPropagation(); if(tconfirm&&performance.now()-tAt<500) return; /* que un doble toque no borre nada */ tsel=+d.dataset.i; renderTitle(); titleA(); }); }
function titleA(){ if(tconfirm){ if(performance.now()-tAt<500) return; if(tsel===1){ try{ localStorage.removeItem('pokoreano2'); }catch(e){} location.reload(); return; } tconfirm=false; tsel=0; sfx('cancel'); renderTitle(); return; }
  const o=TOPTS()[tsel];
  if(o.startsWith('Idioma')){ if(!S.lang) S.lang='ko'; setLang(S.lang==='ko'?'en':'ko'); sfx('move'); renderTitle(); return; }
  if(o==='Nueva partida'){ tconfirm=true; tsel=0; tAt=performance.now(); sfx('cancel'); renderTitle(); return; }
  bootGo(); }
const TLET=['가','A','나','B','말','Hi','한','C','글','Z','물','Ñ'], TMON=['skeleton2','slime','pumpkin','devil','mushroom','reaper'];
function drawTitle(){ const W=VW, H=VH, big=H>260, hz=Math.round(big?H*.52:H*.72), g=X.createLinearGradient(0,0,0,hz), A=IMG.cf_t_atlas;
  g.addColorStop(0,'#17122e'); g.addColorStop(.45,'#4a2c6a'); g.addColorStop(.8,'#c85a5a'); g.addColorStop(1,'#ffb070'); X.fillStyle=g; X.fillRect(0,0,W,hz+2);
  for(let i=0;i<34;i++){ const tw=Math.sin(anim*2+i*3); if(tw>-.3){ X.fillStyle=tw>.8?'#fff':'#a898d8'; X.fillRect((i*53+i*i)%W,(i*29+i*7)%Math.round(hz*.6),1,1); } }
  const mx=Math.round(W*.84), my=big?hz-118:-60; X.fillStyle='rgba(255,240,200,.16)'; X.beginPath(); X.arc(mx,my,20+Math.sin(anim*2)*1.5,0,7); X.fill(); X.fillStyle='#fff0c8'; X.beginPath(); X.arc(mx,my,12,0,7); X.fill(); X.fillStyle='#e8d0a0'; X.fillRect(mx-5,my-3,3,3); X.fillRect(mx+3,my+3,2,2);
  const mount=(base,amp,col,seed)=>{ X.fillStyle=col; X.beginPath(); X.moveTo(0,hz+2); for(let x=0;x<=W;x+=4) X.lineTo(x,Math.round(base-Math.abs(Math.sin(x*.03+seed))*amp-Math.sin(x*.11+seed)*amp*.25)); X.lineTo(W,hz+2); X.fill(); };
  mount(hz-22,34,'#5a3868',1); mount(hz-10,24,'#3a2650',4);
  // suelo y camino
  X.fillStyle='#2f7a4a'; X.fillRect(0,hz,W,H-hz); X.fillStyle='#3e8948'; X.fillRect(0,hz,W,2);
  for(let i=0;i<(big?70:24);i++){ const x=(i*67+13)%W, y=hz+6+((i*41)%Math.max(8,H-hz-10)); X.fillStyle=i%3?'#256a40':'#4a9a55'; X.fillRect(x,y,3,1); X.fillRect(x+1,y-1,1,1); }
  const cx=big?120:72, base=hz+(big?14:16), road=y=>cx+Math.sin((y-base)*.028)*(big?16:5), rw=y=>9+(y-base)*(big?.11:.3);
  for(let y=base-6;y<H;y++){ const x=Math.round(road(y)), w=Math.round(rw(y)); X.fillStyle='#b86f50'; X.fillRect(x-w-1,y,w*2+2,1); X.fillStyle='#e4a672'; X.fillRect(x-w,y,w*2,1); }
  if(!A||!IMG.cf_h_church) return;
  const tr=(n,x,y,f=1)=>{ const im=IMG['cf_'+n], w=n==='oakbig'?64:32; if(im) X.drawImage(im,w*f,0,w,im.height,Math.round(x-w/2),Math.round(y-im.height),w,im.height); };
  for(const [n,x,y] of [['spruce',6,8],['spruce',26,6],['oak',46,8],['spruce',186,6],['oak',206,8],['spruce',226,7],['oakbig',2,26],['oakbig',238,26]]) if(big||x<30||x>150) tr(n,x,hz+y);
  X.drawImage(IMG.cf_h_church,224,0,112,144,cx-56,base-132,112,144);
  const gl=.55+.12*Math.sin(anim*3), rg=X.createRadialGradient(cx,base-14,2,cx,base-14,46); rg.addColorStop(0,`rgba(255,200,90,${gl})`); rg.addColorStop(1,'rgba(255,160,60,0)'); X.fillStyle=rg; X.fillRect(cx-46,base-60,92,92);
  // murciélagos
  for(let i=0;i<4;i++){ const x=(anim*(14+i*4)+i*70)%(W+40)-20, y=(big?hz-96:hz-44)+i*13+Math.sin(anim*2+i*2)*9; X.fillStyle='#1a1230'; const f=Math.sin(anim*14+i)>0?-2:1; X.fillRect(Math.round(x),Math.round(y),3,2); X.fillRect(Math.round(x)-3,Math.round(y)+f,3,1); X.fillRect(Math.round(x)+3,Math.round(y)+f,3,1); }
  const pf=SPR.potfire; for(const s of [-1,1]){ const x=cx+s*(big?38:34); X.drawImage(A,pf[0]+(Math.floor(anim*9+s)%pf[4]+pf[4])%pf[4]*pf[2],pf[1],pf[2],pf[3],Math.round(x-pf[2]/2),base+4-pf[3]+6,pf[2],pf[3]); }
  // los personajes, de atrás hacia adelante
  const L=[], len=big?(H-base)*.62:H-base-4, n=big?4:2;
  for(let i=0;i<n;i++){ const t=(anim*(big?.045:.06)+i/n)%1, k=Math.floor(anim*(big?.045:.06)+i/n), id=TMON[(k*n+i)%TMON.length], im=IMG['m_'+id], y=base-2+t*len; if(im) L.push({y,f:()=>{ const fs=im.width/4; X.globalAlpha=Math.min(1,t*9,(1-t)*7); X.fillStyle='rgba(0,0,0,.25)'; X.fillRect(Math.round(road(y))-6,Math.round(y)-2,12,3); X.drawImage(im,0,(Math.floor(anim*5+i)%4)*fs,fs,fs,Math.round(road(y)-fs/2),Math.round(y-fs/2-8-Math.abs(Math.sin(anim*6+i))*2),fs,fs); X.globalAlpha=1; }}); }
  const kx=big?58:28, ky=big?hz+70:H-6; L.push({y:ky,f:()=>{ X.fillStyle='rgba(0,0,0,.28)'; X.beginPath(); X.ellipse(kx,ky-1,14,3,0,0,7); X.fill();
    if(IMG.karolcf) X.drawImage(IMG.karolcf,(Math.floor(anim*5)%6)*64+20,14,24,30,kx-24,ky-54,48,60);
    const mi=IMG['m_'+(S.partner||'slime')]; if(mi&&big){ const fs=mi.width/4; X.drawImage(mi,0,(Math.floor(anim*4)%4)*fs,fs,fs,Math.round(kx-30-fs*.75),Math.round(ky-fs*1.2+Math.sin(anim*3)*2),fs*1.5,fs*1.5); } }});
  if(big) for(const [k,x,dy] of [['pk1',196,34],['pk3',212,46],['skull2',26,112],['pk2',204,128]]){ const s=SPR[k]; L.push({y:hz+dy,f:()=>X.drawImage(A,s[0]+(s[4]?Math.floor(anim*6)%s[4]:0)*s[2],s[1],s[2],s[3],x,hz+dy-s[3],s[2],s[3])}); }
  L.sort((a,b)=>a.y-b.y).forEach(o=>o.f());
  // las letras se escapan por la puerta
  X.textAlign='center'; X.font='13px Jua,sans-serif'; const NL=big?9:6, up=big?170:70;
  for(let i=0;i<NL;i++){ const v=anim*.11+i/NL, t=v%1, c=TLET[(Math.floor(v)*NL+i*5)%TLET.length], a=(i*2.4)%6.28, x=Math.round(cx+Math.cos(a)*t*(big?96:60)+Math.sin(anim*1.5+i)*5), y=Math.round(base-14-t*up+Math.sin(a)*14*t); X.globalAlpha=Math.min(1,t*6,(1-t)*3); X.fillStyle='#2a1838'; X.fillText(c,x+1,y+1); X.fillStyle=['#ff8fa8','#ffd34d','#7fe08f','#8fd0ff','#d0b0ff'][i%5]; X.fillText(c,x,y); }
  X.globalAlpha=1; X.textAlign='left';
  for(let i=0;i<(big?14:5);i++){ const x=Math.round((i*37+Math.sin(anim*.7+i)*14+W)%W), y=Math.round(hz+10+((i*53)%Math.max(10,H-hz-20))+Math.cos(anim*.5+i)*8); if(Math.sin(anim*2+i*3)>-.2){ X.fillStyle='rgba(255,240,120,.35)'; X.fillRect(x-1,y-1,3,3); X.fillStyle='#fff7a8'; X.fillRect(x,y,1,1); } } }

// ---------- cartel de zona ----------
let zbT=null;
function zoneBanner(){ const e=$('zbanner'); e.innerHTML=`<b>${esc(Z.name[LG]||Z.name.ko)}</b><span>${esc(Z.name.es)}</span>`; e.hidden=false; e.classList.remove('out'); void e.offsetWidth; e.classList.add('in');
  clearTimeout(zbT); zbT=setTimeout(()=>{ e.classList.add('out'); setTimeout(()=>{ e.hidden=true; },400); },2600); }


// ---------- menú nuevo: pantalla completa con pestañas de íconos ----------
const MTABS = [
  {id:'bag', ic:'🎒', im:'ui/cf/i_bag.png', es:'Mochila'}, {id:'guardians', ic:'🐾', im:'ui/cf/i_guard.png', es:'Guardianes'}, {id:'places', ic:'🗺️', im:'ui/map.png', es:'Mapa'}, {id:'quest', ic:'📜', im:'ui/cf/i_quest.png', es:'Misiones'},
  {id:'school', ic:'📚', im:'ui/cf/i_school.png', es:'Escuela'}, {id:'words', ic:'📖', im:'ui/cf/i_words.png', es:'Palabras'}, {id:'write', ic:'✍️', im:'weap/brush.png', es:'Escritura'}, {id:'cards', ic:'🃏', im:'ui/card.png', es:'Cartas'}, {id:'fish', ic:'🎣', im:'item/rod.png', es:'Peces'},
  {id:'trophies', ic:'🏆', im:'ui/cf/i_trophy.png', es:'Logros'}, {id:'tcard', ic:'🪪', im:'ui/cf/i_crown.png', es:'Tarjeta'}, {id:'settings', ic:'⚙️', im:'ui/cf/i_gear.png', es:'Ajustes'}];
let mt=0, ms=0;
function openMenu2(tabId){ if(tabId) mt=Math.max(0,MTABS.findIndex(t=>t.id===tabId)); mode='menu2'; ms=0; sfx('accept'); $('m2').hidden=false; $('hotbar').hidden=true; renderM2(); }
function closeM2(){ $('m2').hidden=true; mode='world'; sfx('cancel'); updHud(); showHotbar(); }
const thumbs={};
function zoneThumb(id){ if(thumbs[id]) return thumbs[id]; const c=document.createElement('canvas'); c.width=128; c.height=96; if(!groundCache[id]) groundCache[id]=buildGround(ZONES[id]);
  c.getContext('2d').drawImage(groundCache[id],0,0,MW*T,MH*T,0,0,128,96); return thumbs[id]=c.toDataURL(); }
function m2Rows(id){
  if(id==='bag'){ const out=[]; for(const p of POCKETS){ const L=pocketItems(p.id); if(!L.length) continue; out.push({head:`${p.ic} ${p.es}`}); L.forEach(x=>out.push({...x, pocket:p.id})); } return out; }
  if(id==='places'){ const here=Z.dun?Z.dun.from:Z.indoor?(Z.EXIT?.to||'village'):Z.id; const rg=mapReg||regOf(Z), L=(rg===2?['cherry','orcs','cloud']:['village','forest','lake','beach','cave','market','snow','camp','shroom','desert','volcano','haunt']).map(z=>({place:z, here:z===here, open:!!S.visited[z]})); if(S.visited.cherry) L.push({place:rg===2?'village':'cherry', sw:rg===2?1:2, open:1}); return L; }
  if(id==='settings') return setRows();
  if(id==='school') return THEMES.map((t,i)=>{ const st=schoolStars(t.id); return {t:`${t.ic} ${t.es}`, n:'★'.repeat(st)+'☆'.repeat(3-st), info:`${themeWords(t).length} palabras · A: aprender este tema con la Maestra Mi`, ti:i}; });
  if(id==='trophies') return ACH.map(a=>({t:`${S.ach[a.id]?'🏆':'⬜'} ${a.es}`, n:a.coins+' 💰'}));
  if(id==='words') return wordRows().map(w=>({t:`${w[0]} · ${w[2]}`, sub:w[1], say:w[0], again:wrong().includes(w[0])}));
  return null; }
function renderM2(){ const T0=MTABS[mt]; { const sb=$('m2snd'); if(sb){ sb.innerHTML=`<img src="assets/ui/cf/i_${S.mute?'mute':'snd'}.png" alt="">`; sb.onclick=()=>{ press('select'); renderM2(); }; } }
  $('m2tabs').innerHTML=MTABS.map((t,i)=>`<button class="${i===mt?'on':''}" data-i="${i}" aria-label="${t.es}">${t.im?`<img src="assets/${t.im}" alt="">`:t.ic}<em>${t.es}</em></button>`).join('');
  $('m2tabs').querySelectorAll('button').forEach(b=>b.onclick=()=>{ mt=+b.dataset.i; ms=0; sfx('move'); renderM2(); });
  { const bar=$('m2tabs'), on=bar.querySelector('.on'); if(on){ const l=on.offsetLeft-bar.offsetLeft; if(l<bar.scrollLeft||l+on.offsetWidth>bar.scrollLeft+bar.clientWidth) bar.scrollLeft=l-30; } }
  $('m2title').innerHTML=`<b>${esc(UIW[T0.id]?uw(T0.id):T0.es)}</b>${UIW[T0.id]&&uw(T0.id)!==T0.es?` <span>${esc(T0.es)}</span>`:''}`;
  const body=$('m2body'), info=$('m2info'); info.textContent=''; body.className='';
  if(T0.id==='guardians'||T0.id==='cards'||T0.id==='fish'){ const list=T0.id==='guardians'?MON.map(m=>({...m,img:'mon/'+m.id+'_face.png'})):T0.id==='cards'?CARDS:FISH.map(f=>({...f,img:'item/'+f.id+'.png'}));
    ms=Math.min(ms,list.length-1); const has=x=>T0.id==='guardians'?S.caught.includes(x.id):T0.id==='cards'?!!S.cards[x.id]:!!S.fishdex[x.id];
    body.className='g'; body.innerHTML=`<div class="m2dex"><span>${list.filter(has).length}/${list.length}</span><i><u style="width:${100*list.filter(has).length/list.length}%"></u></i></div><div class="m2grid">${list.map((x,i)=>`<div class="${has(x)?'':'no'} ${i===ms?'sel':''} ${T0.id==='cards'?'rr'+x.r:''} ${T0.id==='guardians'&&S.partner===x.id?'mate':''}">${/^mon\/.*_face/.test(x.img)?`<i class="mf" style="background-image:url(assets/${x.img.replace('_face','')})"></i>`:`<img src="assets/${x.img}" alt="">`}</div>`).join('')}</div>`;
    body.querySelectorAll('.m2grid div').forEach((d,i)=>d.onclick=()=>{ if(ms===i) m2A(); else { ms=i; sfx('move'); renderM2(); } }); keepVisible(body,body.querySelector('.sel'));
    const x=list[ms], h=has(x);
    if(T0.id==='guardians') info.innerHTML=h?`${S.partner===x.id?'🐾 ':''}<b>${esc(mateName(x.id))}</b> ${esc(pr(x))} · ${esc(x.es)} · Nv.${glv(x.id).lv} · ${SKILL[SKILL_OF[x.id]]} · <u>A: ${S.partner===x.id?'que descanse':'compañero'}</u>`:`??? · vive en el ${ZN(x.zone)}${x.night?' (de noche)':''}`;
    else if(T0.id==='cards') info.innerHTML=h?`<b>${esc(nm(x))}</b> ${esc(pr(x))} · ${esc(x.es)} · ${RLABEL[x.r]}`:`??? · ${RLABEL[x.r]} · ${Object.keys(S.cards).length}/${CARDS.length} cartas`;
    else { const d=S.fishdex[x.id]; info.innerHTML=d?`<b>${esc(nm(x))}</b> ${esc(pr(x))} · ${esc(x.es)} · ${d.n} pescados · récord ${d.best} cm`:'??? · todavía no lo pescaste'; } }
  else if(T0.id==='bag'){ const sel=m2Rows('bag').filter(r=>!r.head); ms=Math.min(ms,Math.max(0,sel.length-1)); let k=-1, html='';
    for(const p of POCKETS){ const L=pocketItems(p.id); if(!L.length) continue; html+=`<h4>${esc(p.ic+' '+p.es)}</h4><div class="m2grid inv">`;
      for(const x of L){ k++; html+=`<div class="${k===ms?'sel':''}" data-k="${k}"><img src="assets/${x.img}" alt="">${x.n!==''&&x.n!=null?`<i>${typeof x.n==='number'?x.n:esc(x.n)}</i>`:''}</div>`; }
      for(let e=L.length%5?5-L.length%5:0;e>0;e--) html+='<div class="empty"></div>'; html+='</div>'; }
    body.innerHTML=html||'<p class="m2p">La mochila está vacía.</p>';
    body.querySelectorAll('.inv div[data-k]').forEach(d=>d.onclick=()=>{ const i=+d.dataset.k; if(ms===i) m2A(); else { ms=i; sfx('move'); renderM2(); } });
    const cur=sel[ms]; info.innerHTML=cur?`<b>${esc(cur.t)}</b> · ${esc(cur.info||'')}`:''; keepVisible(body,body.querySelector('.sel')); }
  else if(T0.id==='places'){ const rows=m2Rows('places'); ms=Math.min(ms,rows.length-1);
    const POS={snow:[10,46],camp:[30,16],forest:[50,16],cave:[70,16],market:[30,46],village:[50,46],lake:[70,46],shroom:[30,77],beach:[50,77],desert:[70,77],volcano:[90,77],haunt:[10,77], cherry:[36,62], orcs:[66,62], cloud:[36,24]}, R2=rows.some(r=>r.place==='orcs'), LINKS=R2?[['cherry','orcs'],['cherry','cloud']]:[['haunt','shroom'],['snow','market'],['camp','market'],['shroom','market'],['market','village'],['forest','village'],['village','lake'],['village','beach'],['forest','cave'],['beach','desert'],['desert','volcano']];
    body.className='wm'; body.innerHTML=`<div class="wmap"><svg viewBox="0 0 100 100" preserveAspectRatio="none">${LINKS.map(([a,b])=>`<line x1="${POS[a][0]}" y1="${POS[a][1]}" x2="${POS[b][0]}" y2="${POS[b][1]}"/>`).join('')}</svg>
      ${rows.map((r,i)=>{ const z=ZONES[r.place], [x,y]=r.sw?(r.sw===2?[90,46]:[88,18]):POS[r.place]; if(r.sw) return `<div class="wnode ${i===ms?'sel':''}" data-k="${i}" style="left:${x}%;top:${y}%"><img src="${zoneThumb(r.place)}" alt=""><b>🗝️ Nivel ${r.sw}</b></div>`; return `<div class="wnode ${i===ms?'sel':''} ${r.open?'':'lock'}" data-k="${i}" style="left:${x}%;top:${y}%">${r.open?`<img src="${zoneThumb(r.place)}" alt="">`:'<i>?</i>'}<b>${r.open?esc(z.name.es):'???'}</b>${r.open?`<small>${esc(z.name[LG]||z.name.ko)}</small>`:''}${r.here?'<em>📍</em>':''}</div>`; }).join('')}</div>`;
    body.querySelectorAll('.wnode').forEach(d=>d.onclick=()=>{ const i=+d.dataset.k; if(ms===i) m2A(); else { ms=i; sfx('move'); renderM2(); } });
    const ctr=()=>{ const n=body.querySelector('.wnode.sel'); if(!n) return; const R=body.getBoundingClientRect(), q=n.getBoundingClientRect(); body.scrollTop+=q.top+q.height/2-R.top-R.height/2; }; ctr(); requestAnimationFrame(ctr); body.querySelectorAll('.wnode img').forEach(i=>{ if(!i.complete) i.onload=ctr; }); const r=rows[ms]; info.innerHTML=r.sw?`🗝️ A: ver el mapa del Nivel ${r.sw}`:r.here?'📍 Estás acá':r.open?`<b>${esc(ZONES[r.place].name.es)}</b> · ${esc(nameOf(ZONES[r.place].name).split(' · ')[0])} · A: viajar hasta acá`:'Todavía no fuiste. Caminá hasta ahí para abrirlo.'; }
  else if(T0.id==='quest'){ renderMenuInto(5, body); body.querySelectorAll('[data-pg]').forEach(b=>b.onclick=()=>{ const p=PAGES[+b.dataset.pg]; if(!PG(S,p.z)){ toast('Todavía no encontraste esa página: está en '+ZONES[p.z].name.es); return; } $('m2').hidden=true; $('hud').hidden=false; mode='world'; talk(pageLines(p)); }); }
  else if(T0.id==='tcard'){ body.innerHTML=cardHTML(); }
  else if(T0.id==='write'){ if(LG==='en'){ body.innerHTML=`<p class="m2p">Escuchá palabras en inglés y armalas tocando letras.</p><button class="m2big" id="m2go">✍️ Empezar deletreo</button>`; }
    else { const n=Object.keys(S.hangul).length; body.innerHTML=`<p class="m2p">Sellos ${n}/${JORDER.length} · tocá una letra para practicarla</p><div class="jgrid">${JORDER.map(j=>`<button class="${S.hangul[j]?'ok':''}" data-j="${j}">${j}</button>`).join('')}</div><button class="m2big" id="m2go">✍️ Siguiente letra</button>`;
      body.querySelectorAll('.jgrid button').forEach(b=>b.onclick=()=>{ $('m2').hidden=true; mode='write'; $('write').hidden=false; startTrace(b.dataset.j); }); }
    $('m2go').onclick=()=>{ $('m2').hidden=true; openWriting(); }; }
  else { const rows=m2Rows(T0.id)||[]; const sel=rows.filter(r=>!r.head); ms=Math.min(ms,Math.max(0,sel.length-1)); let k=-1;
    body.innerHTML=rows.length?rows.map(r=>{ if(r.head) return `<h4>${esc(r.head)}</h4>`; k++;
      if(r.place){ const z=ZONES[r.place]; return `<div class="row place ${k===ms?'sel':''} ${r.open?'':'lock'}" data-k="${k}">${r.open?`<img class="th" src="${zoneThumb(r.place)}" alt="">`:'<i class="th">?</i>'}<span><b>${r.open?esc(z.name[LG]||z.name.ko):'???'}</b><small>${r.open?esc(z.name.es):'Todavía no fuiste'}</small></span><em>${r.here?'📍 Acá':r.open?'Viajar ▶︎':''}</em></div>`; }
      return `<div class="row ${k===ms?'sel':''}" data-k="${k}">${r.img?`<img src="assets/${r.img}" alt="">`:''}<span>${esc(r.t)}${r.sub?`<small>${esc(r.sub)}</small>`:''}</span>${r.n!=null&&r.n!==''?`<em>${typeof r.n==='number'?'×'+r.n:esc(r.n)}</em>`:''}${r.again?'<em>⟳</em>':''}</div>`; }).join('')
      :'<p class="m2p">Todavía no hay nada acá.</p>';
    body.querySelectorAll('.row').forEach(d=>d.onclick=()=>{ ms=+d.dataset.k; renderM2(); m2A(); });
    const cur=sel[ms]; info.textContent=cur?.info||(T0.id==='words'?`${words().length} palabras · ${wrong().length} para repasar ⟳ · A: escuchar`:T0.id==='places'?'Elegí un lugar que ya visitaste para viajar':'');
    keepVisible(body,body.querySelector('.sel')); } }
function renderMenuInto(t, body){ const old=$('mbody'), oldInfo=$('minfo'); const ot=tab; tab=t; renderMenu(); body.innerHTML=old.innerHTML; tab=ot; }
function cardHTML(){ const h=Math.floor((S.playSec||0)/3600), m=Math.floor((S.playSec||0)%3600/60), wl=Object.values(S.wordsBy).reduce((a,l)=>a+l.length,0);
  return `<div class="tc"><div class="tchead"><b>${LG==='en'?'TRAINER CARD':'트레이너 카드'}</b><span>No. ${String(S.since||0).slice(-5)}</span></div>
   <div class="tcbody"><img src="${KAROL}" alt=""><div><p class="tcname">${LG==='en'?'Karol':'카롤'}</p><p>⭐ ${uw('level')} <b>${lvlOf(S.xp)}</b> · 💰 <b>${S.coins}</b> · ⏱️ <b>${h}h${String(m).padStart(2,'0')}</b></p>
   <p>${uw('guardians')} <b>${S.caught.length}/${MON.length}</b> · 📖 <b>${wl}</b> · 🃏 <b>${Object.keys(S.cards).length}</b></p></div></div>
   <div class="medals">${Object.keys(GYMS).map(k=>{ const [c,ko,en]=MEDAL[k], has=S.medals.includes(k); return `<div class="md ${has?'on':''}" style="--c:${c}"><i>${has?(LG==='en'?en:ko):'?'}</i></div>`; }).join('')}</div></div>`; }
function m2Move(k){ const T0=MTABS[mt];
  if(k==='l'||k==='r'){ mt=(mt+(k==='l'?MTABS.length-1:1))%MTABS.length; ms=0; sfx('move'); renderM2(); return; }
  ms=Math.max(0,ms+(k==='u'?-1:1)); sfx('move'); renderM2(); }
function m2A(){ const T0=MTABS[mt];
  if(T0.id==='guardians'){ const m=MON[ms]; if(S.caught.includes(m.id)) setPartner(m.id); else toast('Primero tenés que atraparlo'); renderM2(); return; }
  if(T0.id==='write'){ $('m2').hidden=true; openWriting(); return; }
  if(T0.id==='bag'){ const sel=m2Rows('bag').filter(r=>!r.head), x=sel[ms]; if(!x) return; pocket=POCKETS.findIndex(p=>p.id===x.pocket); msel=pocketItems(x.pocket).findIndex(y=>y.t===x.t&&y.img===x.img);
    if(x.act==='map'){ mt=MTABS.findIndex(t=>t.id==='places'); ms=0; renderM2(); return; }
    if(x.act==='cookie'){ $('m2').hidden=true; } bagUse(); if(!$('m2').hidden||x.act!=='cookie'){ mode='menu2'; $('menu').hidden=true; renderM2(); } return; }
  if(T0.id==='places'){ const r=m2Rows('places')[ms]; if(!r.open){ sfx('cancel'); return; } if(r.here&&!Z.dun&&!Z.indoor){ toast('Ya estás acá'); return; }
    if(r.sw){ mapReg=r.sw; ms=0; sfx('move'); renderM2(); return; } mapReg=0;
    $('m2').hidden=true; showHotbar(); sfx('accept'); const [x,y]=ARRIVE[r.place]; goZone(r.place,x,y); return; }
  if(T0.id==='words'){ const w=wordRows()[ms]; if(w) say(w[0]); return; }
  if(T0.id==='school'){ $('m2').hidden=true; openSchool(ms); return; }
  if(T0.id==='settings'){ tab=7; msel=ms; const keep=mode; menuA(); if(mode==='menu') mode='menu2'; $('menu').hidden=true; if(mode==='menu2') renderM2(); return; } }

// ---------- reloj y barra rápida ----------
const DOW={ko:['일요일','월요일','화요일','수요일','목요일','금요일','토요일'], en:['Sun','Mon','Tue','Wed','Thu','Fri','Sat']};
function updClock(){ const d=new Date(), e=$('clock'); if(!e) return; const w=WX()==='rain'?'🌧️':isNight()?'🌙':'☀️';
  e.innerHTML=`<b>${DOW[LG][d.getDay()]}</b><span>${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')} ${w}</span>`; }
setInterval(updClock,20000);
function showHotbar(){ const e=$('hotbar'); if(!e) return; if(mode!=='world'){ e.hidden=true; return; } e.hidden=false; const wi=WEAP();
  e.innerHTML=`<button id="hbw" aria-label="Arma"><img src="assets/weap/${wi.id}.png" alt=""></button><button id="hbp" aria-label="Pociones"><img src="assets/ui/potion.png" alt=""><i>${S.items.potion||0}</i></button><button id="hbm" aria-label="Mapa"><img src="assets/ui/map.png" alt=""></button><button id="hbb" aria-label="Mochila"><img src="assets/ui/bag.png" alt=""></button>`;
  $('hbw').onclick=()=>{ const L=S.weapons, i=L.indexOf(S.weapon); S.weapon=L[(i+1)%L.length]; sfx('move'); toast('⚔️ '+nm(WEAP())); save(); showHotbar(); };
  $('hbp').onclick=()=>toast('Las pociones se usan solas cuando te quedás sin corazones');
  $('hbm').onclick=()=>openMenu2('places'); $('hbb').onclick=()=>openMenu2('bag'); }

// ---------- buzón, resumen del día ----------
const LETTERS={ko:[['카롤, 오늘도 화이팅!','karol, oneuldo hwaiting!','¡Karol, hoy también, a darlo todo!'],['밥 잘 먹어요!','bap jal meogeoyo!','¡Comé bien!'],['사랑해요, 할머니가.','saranghaeyo, halmeoniga.','Te quiero, la abuela.'],['오늘 날씨가 좋아요.','oneul nalssiga joayo.','Hoy hace lindo día.'],['새 단어를 배워요!','sae daneoreul baewoyo!','¡Aprendé palabras nuevas!'],['천천히, 하지만 매일.','cheoncheonhi, hajiman maeil.','Despacio, pero todos los días.']],
  en:[['Karol, do your best today!','károl, du iór best tu-déi!','¡Karol, hoy también, a darlo todo!'],['Eat well!','it uel!','¡Comé bien!'],['Love, Grandma.','lav, grán-ma.','Te quiero, la abuela.'],['The weather is nice today.','de ué-der is nais tu-déi.','Hoy hace lindo día.'],['Learn new words!','lern niu uerds!','¡Aprendé palabras nuevas!'],['Slowly, but every day.','slóu-li, bat é-vri dei.','Despacio, pero todos los días.']]};
function mailbox(){ const d=today(); if(S.mail===d){ talk([{name:'📮 Buzón', face:null, es:'No hay cartas nuevas. Mañana llega otra.'}]); return; }
  S.mail=d; const L=LETTERS[LG][d%LETTERS[LG].length], gift=pick(['cookie','seed_dangeun','seed_mu','potion']); S.items[gift]=(S.items[gift]||0)+1; save(); sfx('coin');
  talk([{name:'💌 Carta de la abuela', face:face('oldwoman'), ko:L[0], rom:L[1], es:L[2]},{name:'📮 Buzón', face:null, es:'Adentro había 1 '+(SHOP.find(s=>s.id===gift)?.es.split(':')[0].toLowerCase()||gift)+'.'}]); }
function daySummary(){ const t=S.today||{}; return `Hoy: 📖 ${t.words||0} palabras nuevas · 🐾 ${t.catch||0} guardianes · 👾 ${t.foe||0} monstruos · 🎣 ${t.fish||0} peces · ✍️ ${t.trace||0} escrituras · 📅 ${S.daily?S.daily.tasks.filter(k=>k.p>=k.n).length:0}/3 tareas`; }


// ---------- props del pueblo (cercos, faroles, buzón) ----------
function drawFence(x,y,tx,ty){ if(IMG.cf_fence&&useCF(Z)){ const F=Z.FENCE, L=F[ty]?.[tx-1], Rr=F[ty]?.[tx+1], U=F[ty-1]?.[tx], Dn=F[ty+1]?.[tx]; let a,b;
    if((L||Rr)&&(U||Dn)){ a=!L?1:!Rr?3:2; b=!U?1:!Dn?3:2; } else if(L||Rr){ a=!L?1:!Rr?3:2; b=0; } else if(U||Dn){ a=0; b=!U?0:!Dn?2:1; } else { a=0; b=3; }
    X.drawImage(IMG.cf_fence,a*T,b*T,T,T,x,y,T,T); return; } const F=Z.FENCE, L=F[ty]?.[tx-1], Rr=F[ty]?.[tx+1], U=F[ty-1]?.[tx], Dn=F[ty+1]?.[tx];
  X.fillStyle='rgba(0,0,0,.18)'; X.fillRect(x+5,y+13,7,3);
  if(U||Dn){ X.fillStyle='#3a2a2a'; X.fillRect(x+6,U?y-2:y+4,4,(U?6:0)+(Dn?18:10)-(U?0:6)); X.fillStyle='#f2d6a2'; X.fillRect(x+7,U?y-2:y+4,2,(U?6:0)+(Dn?18:10)-(U?0:6)); }
  for(const ry of [5,9]){ if(L){ X.fillStyle='#3a2a2a'; X.fillRect(x,y+ry-1,8,4); X.fillStyle='#f2d6a2'; X.fillRect(x,y+ry,8,2); } if(Rr){ X.fillStyle='#3a2a2a'; X.fillRect(x+8,y+ry-1,8,4); X.fillStyle='#f2d6a2'; X.fillRect(x+8,y+ry,8,2); } }
  X.fillStyle='#3a2a2a'; X.fillRect(x+5,y+1,6,14); X.fillStyle='#c4692c'; X.fillRect(x+6,y+2,4,12); X.fillStyle='#e8965a'; X.fillRect(x+6,y+2,4,2); }
function drawPortal(p,cx,cy){ const x=p.x*T-cx, y=p.y*T-cy, on=S.keys.k2||Z.reg===2, B0=y+16, H=42;
  X.fillStyle='rgba(0,0,0,.25)'; X.fillRect(x-3,B0-2,38,4);
  const arch=(i,c)=>{ X.fillStyle=c; X.beginPath(); X.moveTo(x-2+i,B0); X.lineTo(x-2+i,B0-H+18); X.quadraticCurveTo(x-2+i,B0-H+i,x+16,B0-H+i); X.quadraticCurveTo(x+34-i,B0-H+i,x+34-i,B0-H+18); X.lineTo(x+34-i,B0); X.fill(); };
  arch(0,'#4a2a1a'); arch(1,'#e8a83a'); arch(3,'#ffd97a'); arch(5,'#a86a20'); arch(6,on?'#6a3ad0':'#5a3a2a');
  if(on){ X.save(); X.beginPath(); X.rect(x+4,B0-H+9,24,H-10); X.clip(); for(let i=0;i<4;i++){ const t=(anim*.5+i/4)%1; X.strokeStyle=['#ff9cc8','#ffd97a','#9fe8ff','#c8a8ff'][i]; X.globalAlpha=1-t; X.lineWidth=2; X.beginPath(); X.ellipse(x+16,B0-16,2+t*14,3+t*20,0,0,7); X.stroke(); } X.globalAlpha=1; X.fillStyle='#fff'; for(let i=0;i<5;i++){ const t=(anim*.4+i*.21)%1; X.fillRect(Math.round(x+8+(i*7)%18),Math.round(B0-3-t*30),1,1); } X.restore(); }
  else { X.fillStyle='#7a5236'; for(let i=0;i<4;i++) X.fillRect(x+5+i*6,B0-30+(i===0||i===3?4:0),5,30-(i===0||i===3?4:0)); X.fillStyle='#3a2418'; X.fillRect(x+4,B0-22,24,2); X.fillRect(x+4,B0-7,24,2); X.fillStyle='#4a2a1a'; X.fillRect(x+11,B0-19,10,10); X.fillStyle='#ffd34d'; X.fillRect(x+12,B0-18,8,8); X.fillStyle='#4a2a1a'; X.fillRect(x+15,B0-16,2,4); } }
function drawProp(p,cx,cy){ if(p.k==='portal'){ drawPortal(p,cx,cy); return; } if(p.k==='mill'){ drawMill(p,cx,cy); return; } const x=p.x*T-cx, y=p.y*T-cy;
  if(p.k==='pumpkin'){ X.fillStyle='rgba(0,0,0,.2)'; X.fillRect(x+3,y+13,10,3); X.fillStyle='#8a3a08'; X.fillRect(x+2,y+5,12,10); X.fillStyle='#e8701a'; X.fillRect(x+3,y+5,10,9); X.fillStyle='#f59a3a'; X.fillRect(x+4,y+6,2,7); X.fillRect(x+9,y+6,2,7); X.fillStyle='#b8500c'; X.fillRect(x+7,y+6,1,8); X.fillStyle='#3f7a3a'; X.fillRect(x+7,y+2,2,4); X.fillStyle='#6fb84a'; X.fillRect(x+9,y+3,3,2); return; }
  if(p.k==='bench'){ X.fillStyle='rgba(0,0,0,.2)'; X.fillRect(x+2,y+13,28,3); X.fillStyle='#4a2810'; X.fillRect(x+3,y+8,2,7); X.fillRect(x+27,y+8,2,7); X.fillRect(x+1,y+2,30,4); X.fillRect(x+1,y+7,30,4); X.fillStyle='#b8743a'; X.fillRect(x+2,y+3,28,2); X.fillRect(x+2,y+8,28,2); X.fillStyle='#d8955a'; X.fillRect(x+2,y+3,28,1); X.fillRect(x+2,y+8,28,1); return; }
  if(p.k==='fountain'&&useCF(Z)&&IMG.cf_d_fountain){ X.fillStyle='rgba(0,0,0,.2)'; X.beginPath(); X.ellipse(x+24,y+40,20,6,0,0,7); X.fill(); X.save(); X.translate(x+24,y+44); X.scale(1.5,1.5); X.drawImage(IMG.cf_d_fountain,0,40,32,40,-16,-36,32,40); X.restore(); for(let i=0;i<6;i++){ const t=(anim*1.4+i/6)%1, sd=i%2?1:-1; X.fillStyle=`rgba(210,240,255,${1-t})`; X.fillRect(Math.round(x+24+sd*t*12),Math.round(y+4+t*t*26-Math.sin(t*3.14)*6),2,2); } return; }
  if(p.k==='fountain'){ const W=48, cx0=x+24, cy0=y+26; X.fillStyle='rgba(0,0,0,.22)'; X.beginPath(); X.ellipse(cx0,cy0+14,23,7,0,0,7); X.fill();
    X.fillStyle='#5a5048'; X.beginPath(); X.ellipse(cx0,cy0+4,23,14,0,0,7); X.fill(); X.fillStyle='#a89d94'; X.beginPath(); X.ellipse(cx0,cy0+2,22,13,0,0,7); X.fill(); X.fillStyle='#c2b7ac'; X.beginPath(); X.ellipse(cx0,cy0,22,12,0,0,7); X.fill();
    X.fillStyle='#3f8fc8'; X.beginPath(); X.ellipse(cx0,cy0,18,9,0,0,7); X.fill(); X.fillStyle='#6fc0e8'; X.beginPath(); X.ellipse(cx0,cy0-1,16,7,0,0,7); X.fill();
    for(let i=0;i<6;i++){ const a=anim*1.5+i, r=4+((anim*8+i*3)%12); X.fillStyle='rgba(255,255,255,.7)'; X.fillRect(Math.round(cx0+Math.cos(a)*r),Math.round(cy0-1+Math.sin(a)*r*.45),2,1); }
    X.fillStyle='#8a7f76'; X.fillRect(cx0-4,cy0-16,8,16); X.fillStyle='#b8ada3'; X.fillRect(cx0-3,cy0-16,6,15); X.fillStyle='#a89d94'; X.beginPath(); X.ellipse(cx0,cy0-16,9,4,0,0,7); X.fill(); X.fillStyle='#6fc0e8'; X.beginPath(); X.ellipse(cx0,cy0-17,7,2.5,0,0,7); X.fill();
    for(let i=0;i<8;i++){ const t=(anim*1.6+i/8)%1, side=i%2?1:-1, px=cx0+side*t*12, py=cy0-24+t*t*26-Math.sin(t*3.14)*6; X.fillStyle=`rgba(200,235,255,${1-t*.6})`; X.fillRect(Math.round(px),Math.round(py),2,2); }
    X.fillStyle='#e8f6ff'; X.fillRect(cx0-1,cy0-26+Math.round(Math.sin(anim*8)),2,4); return; }
  if(p.k==='stall'&&useCF(Z)&&IMG.cf_d_stalls){ const i={veg:3,fruit:0,fish:2,flower:1}[p.v]||0; X.drawImage(IMG.cf_d_stalls,i*48,0,48,48,x,y-32,48,48); return; }
  if(p.k==='stall'){ const W=48, goods={veg:['i_dangeun','i_mu','i_baechu'],fruit:['furn_apples'],fish:[],flower:[]}[p.v]||[];
    X.fillStyle='rgba(0,0,0,.2)'; X.fillRect(x+2,y+13,W-4,3);
    X.fillStyle='#4a2810'; X.fillRect(x+1,y-28,3,42); X.fillRect(x+W-4,y-28,3,42);
    X.fillStyle='#4a2810'; X.fillRect(x,y+1,W,13); X.fillStyle='#a8662f'; X.fillRect(x+1,y+2,W-2,11); X.fillStyle='#c9864a'; X.fillRect(x+1,y+2,W-2,3); X.fillStyle='#6b3a18'; for(let i=8;i<W;i+=8) X.fillRect(x+i,y+6,1,7);
    const items={veg:['#e8701a','#f59a3a','#6fb84a','#e8701a'],fruit:['#e5395b','#ff6b81','#ffd34d','#e5395b'],fish:['#9fc8e8','#7cb0d8','#cfe6f5','#9fc8e8'],flower:['#ff9cc8','#ffd34d','#b78cff','#fff']}[p.v];
    for(let i=0;i<9;i++){ const ix=x+3+i*5, iy=y-1+((i%2)?1:0); X.fillStyle='#3a2a1a'; X.fillRect(ix,iy+1,4,3); X.fillStyle=items[i%4]; X.fillRect(ix,iy,4,3); X.fillStyle='rgba(255,255,255,.5)'; X.fillRect(ix,iy,1,1); }
    const ay=y-34, cols=p.v==='fish'?['#3f8fc8','#f4f4f4']:p.v==='flower'?['#e5799b','#fff2d6']:p.v==='fruit'?['#e5395b','#fff2d6']:['#e8891a','#fff2d6'];
    X.fillStyle='#4a2810'; X.fillRect(x-2,ay,W+4,12); for(let i=0;i<W+2;i+=6){ X.fillStyle=cols[(i/6)%2]; X.fillRect(x-1+i,ay+1,6,9); }
    for(let i=0;i<W+2;i+=6){ X.fillStyle=cols[(i/6)%2]; X.fillRect(x-1+i,ay+10,6,2); X.fillRect(x+i,ay+12,4,1); }
    X.fillStyle='rgba(255,255,255,.3)'; X.fillRect(x-1,ay+1,W+2,1); return; }
  if(useCF(Z)&&IMG.cf_d_lamp&&p.k==='lamp'){ X.drawImage(IMG.cf_d_lamp,(Math.floor(anim*6)%6)*16,0,16,48,x,y-32,16,48); return; }
  if(useCF(Z)&&IMG.cf_d_scare&&p.k==='scare'){ X.drawImage(IMG.cf_d_scare,64,0,32,32,x-8,y-16,32,32); return; }
  if(useCF(Z)&&IMG.cf_d_hay&&p.k==='hay'){ X.drawImage(IMG.cf_d_hay,0,0,16,16,x,y,16,16); return; }
  if(p.k==='lamp'){ X.fillStyle='rgba(0,0,0,.2)'; X.fillRect(x+4,y+13,8,3); X.fillStyle='#3a2a2a'; X.fillRect(x+6,y-10,4,25); X.fillStyle='#5a5470'; X.fillRect(x+7,y-9,2,23);
    X.fillStyle='#3a2a2a'; X.fillRect(x+3,y-17,10,9); const on=isNight()||WX()==='rain'||Z.dark; X.fillStyle=on?'#ffe08a':'#cfd8e8'; X.fillRect(x+4,y-16,8,7); if(on){ X.fillStyle='#fff7d0'; X.fillRect(x+6,y-14,4,3); } X.fillStyle='#3a2a2a'; X.fillRect(x+2,y-19,12,3); return; }
  const im=IMG[p.k]; if(!im) return; X.drawImage(im,x,y+16-im.height);
  if(p.k==='mail'&&S.mail!==today()) X.drawImage(IMG.excl,x+1,y-26+Math.sin(anim*3)); }
function lampGlow(cx,cy){ if(!Z.props?.some(p=>p.k==='lamp')) return; if(!(isNight()||WX()==='rain')) return; X.save(); X.globalCompositeOperation='lighter';
  for(const p of Z.props) if(p.k==='lamp'){ const x=p.x*T-cx+8, y=p.y*T-cy-12; if(x<-50||x>VW+50||y<-50||y>VH+50) continue; const r=34+Math.sin(anim*3+p.x)*1.5, gr=X.createRadialGradient(x,y,2,x,y+10,r);
    gr.addColorStop(0,'rgba(255,210,120,.45)'); gr.addColorStop(1,'rgba(255,180,80,0)'); X.fillStyle=gr; X.fillRect(x-r,y-r,r*2,r*2+10); } X.restore(); }
const VEND={veg:['dangeun','mu','baechu'], fruit:[], fish:[], flower:[]};
const SAGES={desert:['🏜️','Sello del Desierto'], volcano:['🌋','Sello del Fuego'], shroom:['🍄','Sello del Bosque'], camp:['⛺','Sello del Héroe']};
function sageTalk(n){ sfx('accept'); const fc=face(n.face), nm_=nameOf(n.name), [ic,es]=SAGES[n.sage]; S.seals=S.seals||{};
  talk(tx(n.lines).map(t=>line(nm_,fc,t)),()=>choose(`${ic} Desafío: 5 palabras del lugar${S.seals[n.sage]?' · ya tenés el '+es:' · ganá el '+es}`,['¡Acepto!','Ahora no'],i=>{ if(i===0) sageQuiz(n,shuffle(zoneWords(n.sage)).slice(0,5),0,0); })); }
function sageQuiz(n,set,i,ok){ const fc=face(n.face), nm_=nameOf(n.name), [ic,es]=SAGES[n.sage];
  if(i>=set.length){ const key=n.sage+today(), first=(S.sageDay||{})[n.sage]!==today(), win=ok>=4, coins=win&&first?100+(ok===5?50:0):ok*5; if(win) S.sageDay={...(S.sageDay||{}),[n.sage]:today()}; S.coins+=coins; gainXP(ok*4);
    const nw=ok===5&&!S.seals[n.sage]; if(nw) S.seals[n.sage]=1; const all=Object.keys(SAGES).every(k=>S.seals[k]), big=nw&&all; if(big){ S.coins+=1000; S.items.ticket=(S.items.ticket||0)+5; } save(); sfx(win?'medal':'accept');
    talk([line(nm_,fc,win?[LG==='en'?'Excellent!':'훌륭해요!',LG==='en'?'ék-se-lent!':'hullyunghaeyo!','¡Excelente!']:[LG==='en'?'Try again!':'다시 해 봐요!',LG==='en'?'trai a-guén!':'dasi hae bwayo!','¡Probá otra vez!']),{name:ic, face:null, es:`${ok}/${set.length} · +${coins} 💰${nw?` · ¡Ganaste el ${es}!`:''}${big?' ¡Juntaste los 4 sellos! +1000 💰 y 5 boletos':''}`}],checkQuest); updHud(); return; }
  const w=set[i], opts=shuffle([short(w[2]),...shuffle(zoneWords(n.sage).filter(e=>e[0]!==w[0])).slice(0,3).map(e=>short(e[2]))]); say(w[0]);
  choose(`${ic} ${i+1}/${set.length} · ¿Qué significa <span class="ko">${esc(w[0])}</span> <span class="rom">${esc(w[1])}</span>?`,opts,k=>{ const good=opts[k]===short(w[2]); learned(w,good); sfx(good?'pop':'cancel');
    if(!good) talk([line(nm_,fc,[w[0],w[1],'Era: '+w[2]])],()=>sageQuiz(n,set,i+1,ok)); else sageQuiz(n,set,i+1,ok+1); },false); }
function keeperTalk(n){ n.heartT=1.6; sfx('accept'); const nm_=nameOf(n.name), fc=face(n.face);
  if(n.keeper==='furniture'){ const sq=sideOf('Mamá de Jiwoo'); if(sq&&!S.side[sq.id]) talk([line(nm_,fc,tx(PH.shopHi))],()=>sideTalk(sq,nm_,fc,()=>openShop('furn'))); else { talk([line(nm_,fc,tx(PH.shopHi))],()=>openShop('furn')); } return; }
  talk([line(nm_,fc,tx(n.lines)[0])],()=>openShop(n.keeper==='gen'?undefined:n.keeper)); }
function vendorTalk(n){ n.heartT=1.6; sfx('accept'); const nm_=nameOf(n.name), fc=face(n.face);
  choose(`🛒 ${esc(nm_)}`, ['Comprar','Charlar','Nada'], i=>{ if(i===0) openShop(); else if(i===1) talk(tx(n.lines).map(t=>line(nm_,fc,t))); }); }
function propUse(p){ if(p.k==='portal'){ door(Z.DOOR[p.x+','+p.y]); return; } sfx('accept');
  if(p.k==='mill'){ const o=LG==='en'?['Windmill','uínd-mil']:['풍차','pungcha']; talk([{name:o[0],face:null,ko:o[0],rom:o[1],es:'Molino de viento: muele el trigo del pueblo.'}]); return; }
  if(p.k==='mail'){ mailbox(); return; }
  if(p.k==='counter'){ const n=Z.npcs.find(n=>n.keeper); if(n) keeperTalk(n); return; }
  if(p.k==='stall'){ const n=Z.npcs.find(n=>n.vend===p.v); if(n) vendorTalk(n); return; }
  const T_={lamp:[{ko:'가로등',rom:'garodeung',en:'Street lamp',enp:'strit lamp'},'Farol: de noche se prende solo.'],scare:[{ko:'허수아비',rom:'heosuabi',en:'Scarecrow',enp:'skér-krou'},'El espantapájaros cuida tu huerta.'],
    hay:[{ko:'건초',rom:'geoncho',en:'Hay',enp:'jei'},'Un fardo de pasto seco para la vaca.'],wash:[{ko:'빨래',rom:'ppallae',en:'Laundry',enp:'lón-dri'},'Ropa secándose al sol.']}[p.k];
  if(!T_) return; const o=T_[0]; talk([{name:nm(o), face:null, ko:nm(o), rom:pr(o), es:T_[1]}]); say(nm(o)); }
let hbMode='';
// ---------- creador de personaje ----------
const LOOK={
  hair:[{es:'Castaño',m:{}},{es:'Negro',m:{hairD:'2a2230',hairL:'4e3f5c'}},{es:'Rubio',m:{hairD:'c08a2a',hairL:'f2d36b'}},{es:'Pelirrojo',m:{hairD:'9a3a1a',hairL:'e0703a'}},{es:'Gris',m:{hairD:'6a6a7a',hairL:'b8b8c8'}},
    {es:'Rosa',m:{hairD:'d0508a',hairL:'ff9cc8'},need:'pink'},{es:'Menta',m:{hairD:'3a9a88',hairL:'8fe3cf'},need:'mint'}],
  skin:[{es:'Clara',m:{}},{es:'Durazno',m:{skin:'f5d0b0',skinS:'e0a888'}},{es:'Trigueña',m:{skin:'d9a06e',skinS:'b87a4e'}},{es:'Morena',m:{skin:'a8704a',skinS:'84522f'}},{es:'Oscura',m:{skin:'7a4a2e',skinS:'5a321c'}}],
  shirt:[{es:'Blanca',m:{}},{es:'Rosa',m:{shirt:'ffc4d8',shirtS:'e895b5'}},{es:'Celeste',m:{shirt:'a8dcff',shirtS:'6ab0e8'}},{es:'Amarilla',m:{shirt:'ffe27a',shirtS:'e8b840'}},{es:'Verde',m:{shirt:'a8e6a0',shirtS:'6cbf64'}},{es:'Lila',m:{shirt:'d4b8ff',shirtS:'a88ae0'}},{es:'Negra',m:{shirt:'3a3550',shirtS:'25213a'}}],
  pants:[{es:'Jean',m:{}},{es:'Negro',m:{pants:'2b2a3a',pantsL:'4a4860'}},{es:'Beige',m:{pants:'c8a878',pantsL:'e0c898'}},{es:'Rosa',m:{pants:'e5799b',pantsL:'ffa8c0'}},{es:'Verde',m:{pants:'4a7a4a',pantsL:'6fa06a'}}],
  style:[{es:'Corto'},{es:'Flequillo'},{es:'Cresta'},{es:'Media melena'},{es:'Largo'},{es:'Rodete'}],
  acc:[{es:'Nada'},{es:'Moño rojo',c:'e5395b'},{es:'Moño celeste',c:'5bb6ff'},{es:'Flor',c:'ff9cc8',f:1},{es:'Flor amarilla',c:'ffd34d',f:1},{es:'Anteojos',g:1}]};
const LROWS=[['style','💁','Peinado'],['hair','💇','Pelo'],['skin','🖐️','Piel'],['shirt','👕','Remera'],['pants','👖','Pantalón'],['acc','🎀','Accesorio']];
let CC=null;
function lookMap(){ const L=S.look||{}, m={}; for(const k of ['hair','skin','shirt','pants']) Object.assign(m,(LOOK[k][L[k]||0]||LOOK[k][0]).m); return m; }
function lookOK(k,i){ const o=LOOK[k][i]; return !o.need||S.outfits.includes(o.need); }
function openCreator(done){ S.look=S.look||{hair:0,skin:0,shirt:0,pants:0,acc:0}; if(S.look.style==null) S.look.style=4; CC={sel:0, done, back:{...S.look}}; mode='creator'; $('cc').hidden=false; $('hotbar').hidden=true; renderCC(); sfx('accept'); }
function renderCC(){ const L=S.look;
  $('ccrows').innerHTML=LROWS.map(([k,ic,es],i)=>{ const o=LOOK[k][L[k]??(k==='style'?4:0)], sw=o.m?(o.m.hairL||o.m.skin||o.m.shirt||o.m.pants):o.c; const base={hair:'c08a4e',skin:'f2c39a',shirt:'ffffff',pants:'3d6fb3'}[k];
    return `<div class="ccr ${CC.sel===i?'sel':''}" data-i="${i}"><b>${ic} ${es}</b><button data-d="-1" aria-label="Anterior">◀︎</button><span><i style="background:#${sw||base||'0000'}${k==='acc'&&!o.c?';opacity:0':''}"></i>${esc(o.es)}</span><button data-d="1" aria-label="Siguiente">▶︎</button></div>`; }).join('')
    +`<button class="m2big ${CC.sel===LROWS.length?'sel':''}" id="ccok">✔ ¡Listo!</button>`;
  $('ccrows').querySelectorAll('.ccr').forEach(r=>{ r.onclick=()=>{ CC.sel=+r.dataset.i; renderCC(); }; r.querySelectorAll('button').forEach(b=>b.onclick=e=>{ e.stopPropagation(); CC.sel=+r.dataset.i; ccChange(+b.dataset.d); }); });
  $('ccok').onclick=ccDone; applyOutfit(); }
function ccChange(d){ const k=LROWS[CC.sel][0], n=LOOK[k].length; let i=S.look[k]??(k==='style'?4:0); do{ i=(i+d+n)%n; } while(!lookOK(k,i)); S.look[k]=i; sfx('move'); renderCC(); }
function ccDone(){ $('cc').hidden=true; mode='world'; sfx('accept'); applyOutfit(); save(); const d=CC.done; CC=null; showHotbar(); if(d) d(); else toast('✨ ¡Nuevo look!'); }
function ccPress(k){ if(k==='u'||k==='d'){ CC.sel=(CC.sel+(k==='u'?LROWS.length:1))%(LROWS.length+1); sfx('move'); renderCC(); }
  else if(k==='l'||k==='r'){ if(CC.sel<LROWS.length) ccChange(k==='l'?-1:1); }
  else if(k==='a'){ if(CC.sel===LROWS.length) ccDone(); else ccChange(1); }
  else if(k==='b'&&!CC.done){ S.look=CC.back; applyOutfit(); $('cc').hidden=true; mode='world'; CC=null; sfx('cancel'); showHotbar(); } }
function drawCCPreview(){ const c=$('ccv'); if(!c||!IMG.karol) return; const g=c.getContext('2d'); g.imageSmoothingEnabled=false; g.clearRect(0,0,64,64);
  const dirs=['d','l','u','r'], dir=dirs[Math.floor(anim/1.4)%4], col={d:0,u:1,l:2,r:3}[dir], fr=Math.floor(anim*6)%4;
  g.fillStyle='rgba(90,40,0,.25)'; g.beginPath(); g.ellipse(32,58,14,3,0,0,7); g.fill();
  if(IMG.karolcf){ const r0={d:0,l:1,r:1,u:2}[dir], row=3+r0; g.save(); if(dir==='l'){ g.translate(64,0); g.scale(-1,1); } g.drawImage(IMG.karolcf,fr*64+20,row*64+14,24,30,8,4,40,50); g.restore(); return; }
  g.save(); g.scale(3,3); g.translate(2.6,1.5); g.drawImage(IMG.karol,col*16,fr*16,16,16,0,0,16,16); drawAcc(g,0,0,dir); g.restore(); }
function drawAcc(g,x,y,dir){ const a=LOOK.acc[S.look?.acc||0]; if(!a||!a.c) return; const ax=x+(dir==='l'?3:dir==='r'?9:10), ay=y+1;
  g.fillStyle='#'+a.c; if(a.f){ g.fillRect(ax+1,ay,1,1); g.fillRect(ax,ay+1,3,1); g.fillRect(ax+1,ay+2,1,1); g.fillStyle='#fff7a8'; g.fillRect(ax+1,ay+1,1,1); }
  else { g.fillRect(ax-1,ay,2,2); g.fillRect(ax+2,ay,2,2); g.fillStyle='#141b1b'; g.fillRect(ax+1,ay,1,2); } }


// ---------- vida del mundo: partículas, viento, nubes ----------
const WP=[], FOOT=[], CLOUDS=[...Array(4)].map((_,i)=>({x:i*150+Math.random()*80, y:40+Math.random()*300, w:70+Math.random()*50, h:28+Math.random()*16, v:5+Math.random()*4}));
const LEAVES=[...Array(10)].map(()=>({x:Math.random()*240, y:Math.random()*216, v:10+Math.random()*10, s:Math.random()*6, c:Math.random()<.5?'#e8892a':'#c9502a'}));
let lastStep='', smokeT=0;
function wp(x,y,vx,vy,life,col,size,grow=0){ if(WP.length<160) WP.push({x,y,vx,vy,t:0,life,col,size,grow}); }
function worldFx(cx,cy,dt){ if(Z.indoor) return;
  // pasos: polvo, pasto, huellas
  const k=P.tx+','+P.ty+Z.id; if(k!==lastStep){ const was=lastStep; lastStep=k; if(was){ const fx_=P.px+8, fy=P.py+14;
    if(Z.TALL[P.ty]?.[P.tx]){ for(let i=0;i<4;i++) wp(fx_+(Math.random()-.5)*8,fy-4,(Math.random()-.5)*30,-25-Math.random()*20,.5,Math.random()<.5?'#5fae4a':'#8fd66a',2); }
    else if(Z.ground==='sand'&&!Z.PATH[P.ty]?.[P.tx]&&!Z.DOCK[P.ty]?.[P.tx]){ FOOT.push({x:P.px+5,y:P.py+12,t:0,d:P.dir}); if(FOOT.length>40) FOOT.shift(); }
    else if(!Z.dun&&!Z.DOCK[P.ty]?.[P.tx]){ for(let i=0;i<2;i++) wp(fx_+(Math.random()-.5)*6,fy,(Math.random()-.5)*14,-6-Math.random()*6,.45,'rgba(200,170,120,.7)',2,3); } } }
  // humo de chimeneas
  smokeT-=dt; if(smokeT<=0&&!Z.dun&&!Z.dark){ smokeT=.4; for(const o of Z.OBJ) if(o.img==='house'&&o.s[2]>=64&&!useCF(Z)){ const x=o.x+o.s[2]*.74, y=o.y+3; if(x-cx>-20&&x-cx<VW+20&&y-cy>-30&&y-cy<VH+30) wp(x+(Math.random()-.5)*3,y,4+Math.random()*4,-10-Math.random()*4,2.4,'rgba(240,240,250,.8)',3,6); } }
  // huellas
  for(const f of FOOT){ f.t+=dt; const a=Math.max(0,.35-f.t/14); if(a<=0) continue; X.fillStyle=`rgba(120,90,50,${a})`; const x=Math.round(f.x-cx), y=Math.round(f.y-cy);
    if(f.d==='l'||f.d==='r'){ X.fillRect(x,y,2,1); X.fillRect(x+4,y+2,2,1); } else { X.fillRect(x,y,1,2); X.fillRect(x+5,y+2,1,2); } }
  // partículas
  for(let i=WP.length-1;i>=0;i--){ const p=WP[i]; p.t+=dt; if(p.t>=p.life){ WP.splice(i,1); continue; } p.x+=p.vx*dt; p.y+=p.vy*dt; if(p.size===2&&p.col[0]==='#') p.vy+=60*dt;
    const k2=p.t/p.life, s=Math.round(p.size+p.grow*k2); X.globalAlpha=1-k2; X.fillStyle=p.col; X.fillRect(Math.round(p.x-cx-s/2),Math.round(p.y-cy-s/2),s,s); }
  X.globalAlpha=1; }
// ---------- vida: todo lo que se mueve en el mapa ----------
const LIFE={tw:0,talk:null,talkT:4,bird:null,birdT:3,lava:0};
const inView=(x,y,m=24)=>x>-m&&x<VW+m&&y>-m&&y<VH+m;
function lifeOf(z){ if(z._life) return z._life; const L=z._life={fish:[],lil:[],capy:[],swim:[],bees:[],but:[]}; const w=(x,y)=>x>=0&&y>=0&&x<MW&&y<MH&&z.WATER[y][x]&&!z.DOCK[y][x], deep=(x,y)=>w(x,y)&&w(x-1,y)&&w(x+1,y)&&w(x,y-1)&&w(x,y+1);
  if(!z.theme&&!z.snow){ const used=new Set(), D2=[]; for(let y=1;y<MH-1;y++) for(let x=1;x<MW-1;x++) if(deep(x,y)) D2.push([x,y]);
    D2.forEach(([x,y],i)=>{ const h=(x*37+y*53)%29; if(h===3&&D2.length>12&&L.capy.length<3&&deep(x+1,y)&&deep(x,y+1)&&deep(x+1,y+1)&&!used.has(x+','+y)){ L.capy.push([x,y,h+x]); [[0,0],[1,0],[0,1],[1,1]].forEach(([a,b])=>used.add((x+a)+','+(y+b))); } });
    D2.forEach(([x,y])=>{ if(used.has(x+','+y)) return; const h=(x*31+y*17)%13; if(h<2) L.fish.push([x,y,h*5+x]); else if(h===5&&z.id!=='beach') L.lil.push([x,y,(x+y)%3+1]); });
    if(z.id==='lake'&&D2.length>40){ const c=D2[Math.floor(D2.length*.35)]; L.swim.push({x:c[0],y:c[1],r:2.2,s:0},{x:c[0]+1,y:c[1]+6,r:1.8,s:3}); } }
  for(const o of z.OBJ) if(o.img==='cf_d_hive') for(let i=0;i<3;i++) L.bees.push({x:o.x+8,y:o.y+4,s:i*2.1+o.x});
  if(!z.dark&&!z.snow&&z.theme!=='volcano'&&z.theme!=='desert') for(let i=0;i<9;i++) L.but.push({x:40+((i*137)%(MW*T-80)),y:40+((i*89)%(MH*T-80)),s:i*1.3,k:i%8});
  return L; }
function drawLife(cx,cy){ if(!useCF(Z)) return; const L=lifeOf(Z), x0=Math.max(0,Math.floor(cx/T)), y0=Math.max(0,Math.floor(cy/T)), x1=Math.min(MW-1,Math.ceil((cx+VW)/T)), y1=Math.min(MH-1,Math.ceil((cy+VH)/T));
  for(const [x,y,s] of L.fish){ const X0=x*T-cx, Y0=y*T-cy; if(inView(X0,Y0)) X.drawImage(IMG.cf_l_fish,(Math.floor(anim*6+s)%16)*16,0,16,16,X0,Y0,16,16); }
  for(const [x,y,k] of L.lil){ const X0=x*T-cx, Y0=y*T-cy; if(inView(X0,Y0)) X.drawImage(IMG['cf_l_lil'+k],(Math.floor(anim*4+x)%8)*16,0,16,16,X0,Y0,16,16); }
  for(const [x,y,s] of L.capy){ const X0=x*T-cx, Y0=y*T-cy, dive=Math.floor(anim/9+s)%2; if(inView(X0,Y0)) X.drawImage(dive?IMG.cf_l_capy2:IMG.cf_l_capy,(Math.floor(anim*5+s)%9)*32,0,32,32,X0,Y0,32,32); }
  for(const s of L.swim){ const a=anim*.22+s.s, px=s.x*T+Math.cos(a)*s.r*T-cx, py=s.y*T+Math.sin(a)*s.r*T*.6-cy; if(!inView(px,py)) continue; X.fillStyle='rgba(255,255,255,.35)'; X.fillRect(Math.round(px-9-Math.sin(anim*3)*2),Math.round(py+7),18,1); const l=Math.sin(a)>0; X.save(); X.translate(Math.round(px),Math.round(py+Math.sin(anim*2+s.s))); if(!l) X.scale(-1,1); X.drawImage(IMG.cf_a_swan,0,4*32,32,25,-16,-18,32,25); X.restore(); }
  // flores que se mecen
  for(const [x,y,n] of Z._fl||[]) if(x>=x0&&x<=x1&&y>=y0&&y<=y1) X.drawImage(IMG[n],(Math.floor(anim*5+x*1.7+y)%8)*16,0,16,16,x*T-cx,y*T-cy,16,16);
  // olas de viento en el pasto alto
  if(Z.theme!=='shroom'){ const wd=WX()==='rain'?1.7:1.1; for(let y=y0;y<=y1;y++) for(let x=x0;x<=x1;x++){ const v=Z.TALL[y][x]; if(!v) continue; const c=cfTall(v), X0=x*T-cx, Y0=y*T-cy, s=Math.round(Math.sin(anim*2.2-x*.55-y*.25)*wd); X.drawImage(c,0,8,T,8,X0,Y0+8,T,8); X.drawImage(c,0,0,T,8,X0+s,Y0,T,8); } } }
function lifeAir(cx,cy,dt){ if(!useCF(Z)) return; const L=lifeOf(Z), night=isNight(), rain=WX()==='rain';
  if(!rain) for(const b of L.bees){ const a=anim*1.6+b.s, x=b.x+Math.cos(a)*13+Math.sin(anim*3+b.s)*4-cx-8, y=b.y+Math.sin(a*1.3)*9-cy-12; if(inView(x,y)) X.drawImage(IMG.cf_l_bee,(Math.floor(anim*14+b.s)%4)*16,0,16,16,Math.round(x),Math.round(y),16,16); }
  if(!rain) for(const b of L.but){ const x=b.x+Math.sin(anim*.35+b.s)*46+Math.sin(anim*2+b.s)*5-cx, y=b.y+Math.cos(anim*.28+b.s*2)*32+Math.sin(anim*3.1+b.s)*4-cy; if(!inView(x,y)) continue; if(night||Z.theme==='haunt'){ X.drawImage(IMG.cf_l_bat,(Math.floor(anim*10+b.s)%6)*16,0,16,16,Math.round(x),Math.round(y-10),16,16); continue; } X.fillStyle='rgba(0,0,0,.14)'; X.fillRect(Math.round(x)+2,Math.round(y)+15,4,1); X.drawImage(IMG.cf_l_butter,(Math.floor(anim*9+b.s)%2)*8,b.k*8,8,8,Math.round(x),Math.round(y),8,8); }
  // bandada de pájaros con su sombra
  LIFE.birdT-=dt; if(!LIFE.bird&&LIFE.birdT<=0&&!night&&!rain){ LIFE.bird={x:-40,y:30+Math.random()*VH*.5,n:3+Math.floor(Math.random()*3)}; }
  if(LIFE.bird){ const b=LIFE.bird; b.x+=58*dt; for(let i=0;i<b.n;i++){ const r=Math.ceil(i/2), x=Math.round(b.x-r*11), y=Math.round(b.y+(i%2?-r:r)*8+Math.sin(anim*3+i)*2), up=Math.sin(anim*11+i)>0; X.fillStyle='rgba(0,0,0,.12)'; X.fillRect(x-3,y+44,7,2); X.fillStyle=Z.theme==='desert'||Z.theme==='volcano'?'#3a2a2a':'#fff'; X.fillRect(x-1,y,3,2); if(up){ X.fillRect(x-4,y-2,3,1); X.fillRect(x+2,y-2,3,1); X.fillRect(x-2,y-1,1,1); X.fillRect(x+2,y-1,1,1); } else { X.fillRect(x-4,y+1,3,1); X.fillRect(x+2,y+1,3,1); } } if(b.x>VW+60){ LIFE.bird=null; LIFE.birdT=9+Math.random()*14; } }
  // lava que salta
  if(Z.theme==='volcano'){ LIFE.lava-=dt; if(LIFE.lava<=0){ LIFE.lava=.28; for(let k=0;k<12;k++){ const x=Math.floor((cx+Math.random()*VW)/T), y=Math.floor((cy+Math.random()*VH)/T); if(Z.WATER[y]?.[x]&&!Z.DOCK[y][x]){ for(let i=0;i<4;i++) wp(x*T+8,y*T+8,(Math.random()-.5)*26,-34-Math.random()*22,.8,i%2?'#ffd34d':'#ff8a2a',2); break; } } } }
  // planta rodadora
  if(Z.theme==='desert'){ const w=(MW*T+80), x=(anim*34)%w-40-cx, y=(9.6+Math.floor(anim*34/w)%3*4.2)*T-Math.abs(Math.sin(anim*4))*7-cy; if(inView(x,y)){ X.fillStyle='rgba(0,0,0,.18)'; X.fillRect(Math.round(x)-5,Math.round(y+7+Math.abs(Math.sin(anim*4))*7),10,2); X.save(); X.translate(Math.round(x),Math.round(y)); X.rotate(anim*5); X.strokeStyle='#7a5228'; X.lineWidth=1; for(let i=0;i<4;i++){ X.beginPath(); X.ellipse(0,0,6,2.5,i*.785,0,7); X.stroke(); } X.restore(); } }
  // la arquera practica
  if(Z.theme==='camp'){ const t=(anim%2.4)/2.4, y=Math.round(8.1*T-cy), x=Math.round((22+Math.min(1,t*3)*3.1)*T-cx); if(t<.75&&inView(x,y)){ X.fillStyle='#6b3a18'; X.fillRect(x-7,y,8,1); X.fillStyle='#e8e8f0'; X.fillRect(x+1,y-1,2,3); X.fillStyle='#e5395b'; X.fillRect(x-8,y-1,2,1); X.fillRect(x-8,y+1,2,1); } }
  // vecinos que comentan cosas
  if(mode==='world'){ LIFE.talkT-=dt; if(LIFE.talk&&(LIFE.talkT<=0||!Z.npcs.includes(LIFE.talk.n))){ LIFE.talk=null; LIFE.talkT=4+Math.random()*4; }
    else if(!LIFE.talk&&LIFE.talkT<=0){ const c=Z.npcs.filter(n=>tx(n.lines||{ko:[],en:[]}).length&&inView(n.px-cx,n.py-cy,-24)&&n.py-cy>50&&Math.hypot(n.px-P.px,n.py-P.py)>26); if(c.length){ const n=pick(c); LIFE.talk={n,t:pick(tx(n.lines))[0]}; LIFE.talkT=3; } else LIFE.talkT=2; }
    if(LIFE.talk){ const n=LIFE.talk.n; tag(esc(LIFE.talk.t),n.px+8-cx,n.py-cy-16+DOWN(n),false,false,'say'); } } }
function drawMill(p,cx,cy){ const x=p.x*T-cx+24-64+32, y=(p.y+1)*T-cy-110; X.drawImage(IMG.cf_l_mill,0,0,64,112,x-0,y,64,112); X.drawImage(IMG.cf_l_sail,(Math.floor(anim*5)%4)*64,0,64,80,x,y+0,64,80); }
function skyFx(cx,cy,dt){ if(Z.indoor||Z.dun||Z.dark) return;
  if(Z.theme==='volcano'||Z.theme==='shroom'){ const v=Z.theme==='volcano'; for(const l of LEAVES.concat(FX||[])){ l.ey=(l.ey??Math.random()*VH)-(6+(l.s||1)*2)*dt; if(l.ey<0) l.ey=VH; const x=Math.round(((l.x||0)+Math.sin(anim*.8+(l.s||0))*10+VW)%VW); X.globalAlpha=.45+.4*Math.sin(anim*3+(l.s||0)*4); X.fillStyle=v?((l.s||0)>3?'#ffd34d':'#ff7a2a'):((l.s||0)>4?'#ffd0ff':(l.s||0)>2?'#9fe8ff':'#d8a0ff'); X.fillRect(x,Math.round(l.ey),(l.s||0)>3?2:1,(l.s||0)>3?2:1); } X.globalAlpha=1; return; }
  if(Z.snow){ X.fillStyle='rgba(255,255,255,.9)'; for(const l of LEAVES.concat(FX||[])){ l.sy=(l.sy??Math.random()*VH)+(8+(l.s||1)*2)*dt; if(l.sy>VH) l.sy=-2; const x=Math.round(((l.x||0)+Math.sin(anim+(l.s||0))*6+VW)%VW), y=Math.round(l.sy); X.fillRect(x,y,(l.s||0)>3?2:1,(l.s||0)>3?2:1); } return; }
  if(WX()!=='rain'){ X.fillStyle='rgba(25,35,70,.09)'; for(const c of CLOUDS){ c.x+=c.v*dt; if(c.x-c.w>MW*T) { c.x=-c.w; c.y=30+Math.random()*(MH*T-60); }
    const x=c.x-cx, y=c.y-cy; if(x+c.w<-10||x-c.w>VW+10||y+c.h<-10||y-c.h>VH+10) continue; X.beginPath(); X.ellipse(x,y,c.w,c.h,0,0,7); X.ellipse(x+c.w*.45,y-c.h*.4,c.w*.55,c.h*.7,0,0,7); X.fill(); } }
  if((Z.id==='forest'||Z.autumn)&&WX()!=='rain'){ for(const l of LEAVES){ l.y+=l.v*dt; l.x+=Math.sin(anim*1.5+l.s)*12*dt-4*dt; if(l.y>VH+4){ l.y=-4; l.x=Math.random()*(VW+40); } if(l.x<-4) l.x+=VW+8;
    X.fillStyle=l.c; const fl=Math.sin(anim*4+l.s)>0; X.fillRect(Math.round(l.x),Math.round(l.y),fl?2:1,fl?1:2); } } }

// ---------- escuela: aprender por temas antes de practicar ----------
const THEMES=[
  {id:'hi', ic:'👋', es:'Saludos y frases', k:['hola','adiós','gracias','sí','no','perdón','está bien','¡vamos!','buenas noches','que duermas bien','te extraño','feliz cumpleaños','tengo hambre','¿cómo te llamas?','¿cuánto cuesta?','¿cómo estás?','no entiendo','te amo','¡vamos! ¡ánimo!','¿dónde es?','¿dónde está?']},
  {id:'food', ic:'🍎', es:'Comida', k:['agua','pan','leche','manzana','café','té','carne','pescado','huevo','fruta','frutilla','uva','sandía','jugo','queso','arroz','kimchi','fideos','fideos instantáneos','verdura','rico']},
  {id:'color', ic:'🎨', es:'Colores', k:['rojo','azul','amarillo','verde','negro','blanco','rosa','violeta']},
  {id:'body', ic:'🖐️', es:'El cuerpo', k:['cabeza','ojo','nariz','boca','oreja','mano','pie','pierna','cabeza / pelo']},
  {id:'clothes', ic:'👕', es:'La ropa', k:['ropa','camisa','sombrero','gorro','zapatos','pollera','pantalón','anteojos','bolso','mochila']},
  {id:'family', ic:'👨‍👩‍👧', es:'La familia', k:['familia','mamá','papá','abuela','abuelo','hermano','hermana','hermano/a menor','bebé','amigo','vecino']},
  {id:'places', ic:'🏫', es:'Lugares', k:['casa','escuela','tienda','negocio','mercado','hospital','restaurante','parque','biblioteca','baño','calle','ciudad','habitación','cocina','jardín','camino']},
  {id:'nature', ic:'🌤️', es:'Naturaleza y clima', k:['sol','luna','estrella','nube','viento','lluvia','mar','montaña','cielo','flor','árbol','hacer calor','hacer frío','caliente','frío','tiempo']},
  {id:'verbs', ic:'🏃', es:'Acciones', k:['comer','beber','ir','venir','leer','escribir','escuchar','hablar','caminar','correr','jugar','reír','llorar','comprar','dormir','ver','hacer','esperar','estudiar','trabajar','descansar']},
  {id:'adj', ic:'✨', es:'Cómo es', k:['grande','chico','lindo/a','divertido','difícil','fácil','rápido','valiente','ser valiente']},
  {id:'snow', ic:'❄️', es:'Invierno y Navidad', z:'snow'}, {id:'desert', ic:'🏜️', es:'El desierto', z:'desert'}, {id:'volcano', ic:'🌋', es:'El volcán', z:'volcano'}, {id:'shroom', ic:'🍄', es:'Bosque mágico', z:'shroom'}, {id:'camp', ic:'⛺', es:'El campamento', z:'camp'}, {id:'haunt', ic:'🎃', es:'Halloween', z:'haunt'}, {id:'cherry', ic:'🌸', es:'Nivel 2 · Los cerezos', z:'cherry'}, {id:'orcs', ic:'🥁', es:'Nivel 2 · Los orcos', z:'orcs'}, {id:'cloud', ic:'☁️', es:'Nivel 2 · Las nubes', z:'cloud'},
  {id:'num', ic:'🔢', es:'Números', nums:1},
  {id:'abc', ic:'🔤', es:'Letras y sonidos', abc:1}];
const baseEs = s => s.replace(/\s*\(.*?\)/g,'').split(' / ')[0].trim().toLowerCase();
function themeWords(t){ const W=WD(); if(t.z) return zoneWords(t.z); if(t.nums) return W.numbers.slice(0,12); if(t.abc) return W.hangul; const ks=new Set(t.k); const seen=new Set();
  return W.vocab.filter(w=>{ const b=baseEs(w[2]); if(!(ks.has(b)||ks.has(w[2].toLowerCase()))||seen.has(w[0])) return false; seen.add(w[0]); return true; }); }
let SC=null;
const schoolStars = id => ((S.school||{})[LG]||{})[id]||0;
function openSchool(ti){ S.school=S.school||{}; S.school[LG]=S.school[LG]||{}; mode='school'; $('school').hidden=false; $('hotbar').hidden=true; SC={view:'menu', sel:SC?.sel||0}; if(ti!=null){ SC.sel=ti; startTheme(ti); return; } renderSchool(); sfx('accept'); }
function closeSchool(){ $('school').hidden=true; mode='world'; SC=null; sfx('cancel'); showHotbar(); }
function startTheme(i){ const t=THEMES[i], all=themeWords(t), learnedSet=new Set(words()); const fresh=all.filter(w=>!learnedSet.has(w[0]));
  const set=(fresh.length>=4?fresh:shuffle(all)).slice(0,6); SC={view:'card', sel:i, t, set, i:0}; renderSchool(); say(set[0][0]); }
function renderSchool(){ const e=$('school'), tn=nameOf(TEACH);
  if(SC.view==='menu'){ e.innerHTML=`<div class="cch">📚 ${LG==='en'?'School':'학교'} <small>Escuela de la ${esc(TEACH.es)}</small></div>
    <p class="scp">Elegí un tema: te enseño las palabras una por una y después practicamos.</p>
    <div class="scgrid">${THEMES.map((t,i)=>{ const n=themeWords(t).length, st=schoolStars(t.id); return `<button class="${i===SC.sel?'sel':''}" data-i="${i}"><span class="ic">${t.ic}</span><b>${esc(t.es)}</b><small>${n} palabras</small><i>${'★'.repeat(st)}${'☆'.repeat(3-st)}</i></button>`; }).join('')}</div>
    <p class="m2help">▲▼◀︎▶︎ elegir · A empezar · B salir</p>`;
    e.querySelectorAll('.scgrid button').forEach(b=>b.onclick=()=>{ SC.sel=+b.dataset.i; sfx('accept'); startTheme(SC.sel); });
    keepVisible(e.querySelector('.scgrid'),e.querySelector('.scgrid .sel')); return; }
  const w=SC.set[SC.i], last=SC.i===SC.set.length-1, ph=SC.t.abc;
  e.innerHTML=`<div class="cch">${SC.t.ic} ${esc(SC.t.es)} <small>${SC.i+1} / ${SC.set.length}</small></div>
    <div class="sccard"><img src="assets/char/master_face.png" alt="" class="scface"><div class="scbub">${ph?(LG==='en'?'Estas letras suenan así:':'Esta letra suena así:'):'Esta palabra es:'}</div>
      <div class="scword">${esc(w[0])}</div><div class="scrom">${esc(w[1])}</div><div class="sces">${esc(w[2])}</div>
      <button class="scsay" id="scsay">🔊 Escuchar</button></div>
    <div class="scnav"><button id="scprev" ${SC.i?'':'disabled'}>◀︎</button><div class="scdots">${SC.set.map((_,k)=>`<i class="${k===SC.i?'on':''}"></i>`).join('')}</div><button id="scnext" class="${last?'go':''}">${last?'✏️ Practicar':'▶︎'}</button></div>
    <p class="m2help">◀︎▶︎ pasar · A ${last?'practicar':'siguiente'} · B volver</p>`;
  $('scsay').onclick=()=>say(w[0]); $('scprev').onclick=()=>scMove(-1); $('scnext').onclick=()=>scMove(1); }
function scMove(d){ if(SC.view!=='card') return; const n=SC.i+d; if(n<0) return; if(n>=SC.set.length){ schoolQuiz(SC.set,0,0); return; } SC.i=n; sfx('move'); renderSchool(); say(SC.set[n][0]); }
function schoolQuiz(set,i,ok){ $('school').hidden=true; const t=SC.t, ti=SC.sel;
  if(i>=set.length){ const st=ok===set.length?3:ok>=set.length-1?2:1, prev=schoolStars(t.id), gain=Math.max(0,st-prev)*15; S.school[LG][t.id]=Math.max(prev,st); S.coins+=gain; gainXP(ok*2); save(); sfx(st===3?'medal':'accept');
    talk([line(nameOf(TEACH),face('master'),[LG==='en'?'Great job!':'잘했어요!',LG==='en'?'greit yob':'jalhaesseoyo','¡Muy bien!']),{name:'📚', face:null, es:`${t.es}: ${ok}/${set.length} · ${'★'.repeat(st)}${'☆'.repeat(3-st)}${gain?` · +${gain} 💰`:''}`}], ()=>openSchool()); return; }
  const w=set[i], pool=themeWords(t).length>=4?themeWords(t):WD().vocab, others=shuffle(pool.filter(e=>short(e[2])!==short(w[2]))).slice(0,3).map(e=>short(e[2])), opts=shuffle([short(w[2]),...others]);
  say(w[0]);
  choose(`✏️ ${i+1}/${set.length} · ¿Qué significa <span class="ko">${esc(w[0])}</span> <span class="rom">${esc(w[1])}</span>?`, opts, k=>{ const good=opts[k]===short(w[2]); learned(w,good); sfx(good?'pop':'cancel');
    if(!good) talk([line(nameOf(TEACH),face('master'),[w[0],w[1],'Era: '+w[2]])],()=>schoolQuiz(set,i+1,ok)); else schoolQuiz(set,i+1,ok+1); }, false); }
function schoolPress(k){ if(SC.view==='menu'){ const cols=2;
    if(k==='b') closeSchool(); else if(k==='a') startTheme(SC.sel);
    else if(D[k]){ const d={l:-1,r:1,u:-cols,d:cols}[k]; SC.sel=Math.max(0,Math.min(THEMES.length-1,SC.sel+d)); sfx('move'); renderSchool(); } return; }
  if(k==='b'){ SC.view='menu'; sfx('cancel'); renderSchool(); } else if(k==='a'||k==='r') scMove(1); else if(k==='l') scMove(-1); }

// ---------- controles ----------
const held={};
function press(k){
  if(CELON){ if(k==='a'||k==='b'||k==='start') closeCel(); return; }
  if(TUT){ if(k==='a'||k==='r'||k==='start') tutNext(1); else if(k==='l') tutNext(-1); else if(k==='b') tutEnd(); return; }
  if(k==='select'){ S.mute^=1; if(S.mute){ MU.pause(); vStop(); try{speechSynthesis.cancel()}catch(e){} } else muPlay(); toast(S.mute?'Sonido: no':'Sonido: sí'); save(); if(mode==='menu') renderMenu(); return; }
  if(mode==='boot'){ if(k==='u'||k==='d'){ tsel=(tsel+(k==='u'?TCUR().length-1:1))%TCUR().length; sfx('move'); renderTitle(); } else if(k==='b'&&tconfirm){ tconfirm=false; tsel=0; sfx('cancel'); renderTitle(); } else if(k==='a'||k==='start') titleA(); return; }
  if(mode==='dialog'){ if(k==='a'||k==='b'){ if(finishType()) return; sfx('move'); nextLine(); } return; }
  if(mode==='credits'){ if(k==='a'||k==='b'){ $('credits').hidden=true; mode='world'; playMusic(Z.music); } return; }
  if(mode==='reveal'){ if(k==='a'||k==='b'){ $('reveal').hidden=true; mode='world'; updHud(); } return; }
  if(mode==='choose'){ if(k==='a') chooseA(); else if(k==='b') chooseB(); else if(D[k]) chooseMove(k); return; }
  if(mode==='fish'){ if(k==='a') fishA(); else if(k==='b'){ F=null; mode='world'; sfx('cancel'); } return; }
  if(mode==='write'){ if(k==='b'||k==='start') closeWriting(); return; }
  if(mode==='tcard'){ if(k==='a'||k==='b') closeCard(); else if(k==='start'){ $('tcard').hidden=true; mode='world'; } return; }
  if(mode==='creator'){ ccPress(k); return; }
  if(mode==='school'){ schoolPress(k); return; }
  if(mode==='menu2'){ if(k==='b'||k==='start') closeM2(); else if(k==='a') m2A(); else if(D[k]) m2Move(k); return; }
  if(mode==='pause'){ if(k==='b'||k==='start') closePause(); else if(k==='a') openSection(PAUSE[psel].id); else if(k==='u'||k==='d'){ psel=(psel+(k==='u'?PAUSE.length-1:1))%PAUSE.length; sfx('move'); renderPause(); } return; }
  if(mode==='map'){ if(k==='b') closeMap(); else if(k==='start'){ $('maphint').hidden=true; $('hud').hidden=false; mode='world'; } else if(k==='a') mapA(); else if(D[k]) mapMove(k); return; }
  if(mode==='menu'){ if(k==='b') backToPause(); else if(k==='start'){ $('menu').hidden=true; mode='world'; sfx('cancel'); } else if(k==='a') menuA(); else if(D[k]) menuMove(k); return; }
  if(mode==='shop'){ if(k==='b') closeShop(); else if(k==='a') buy(); else if(D[k]){ const n=shopList().length; shopSel=(shopSel+({u:-2,d:2,l:-1,r:1}[k])+n)%n; sfx('move'); renderShop(); } return; }
  if(k==='skill'){ if(mode==='battle') useSkill(); return; }
  if(mode==='battle'){ if(k==='a') battleA(); else if(k==='b') battleB();
    else if(B.phase==='q'&&D[k]){ const c=B.sel%2, r=B.sel>>1, n=k==='l'||k==='r'?r*2+(1-c):(1-r)*2+c; if(!$('bopts').children[n]?.disabled){ B.sel=n; sfx('move'); selOpt(); } } return; }
  if(mode==='world'&&Z.dun&&(k==='a'||k==='b')){ const [dx,dy]=D[P.dir], x=P.tx+dx, y=P.ty+dy; if(k==='b'){ fieldSkill(); return; } if(!canTalkAt(x,y)){ attack(); return; } }
  if(mode==='world'){ if(k==='a'&&!P.mv) interact(); if(k==='start') openMenu2(); if(D[k]&&!P.mv) walk(k); }
}
addEventListener('pointerdown',unlockTTS,true); addEventListener('keydown',unlockTTS,true);
const KEY={c:'skill',ArrowUp:'u',ArrowDown:'d',ArrowLeft:'l',ArrowRight:'r',w:'u',s:'d',a:'l',d:'r',z:'a',' ':'a',x:'b',Escape:'b',Backspace:'b',Enter:'start',m:'select'};
addEventListener('keydown',e=>{ const k=KEY[e.key.length==1?e.key.toLowerCase():e.key]; if(!k) return; e.preventDefault(); if(D[k]) held[k]=1; if(!e.repeat||(D[k]&&mode!=='world')) press(k); });
addEventListener('keyup',e=>{ const k=KEY[e.key.length==1?e.key.toLowerCase():e.key]; if(k) held[k]=0; });
addEventListener('blur',()=>{ for(const k in held) held[k]=0; });
document.querySelectorAll('[data-k]').forEach(b=>{ const k=b.dataset.k;
  b.addEventListener('pointerdown',e=>{ e.preventDefault(); b.classList.add('down'); b.setPointerCapture?.(e.pointerId); if(D[k]) held[k]=1; press(k); });
  const up=()=>{ b.classList.remove('down'); if(D[k]) held[k]=0; }; b.addEventListener('pointerup',up); b.addEventListener('pointercancel',up); b.addEventListener('lostpointercapture',up); });
// ---------- joystick analógico ----------
function applyCtrl(){ const j=S.ctrl==='joy'; $('joy').hidden=!j; document.querySelector('.dpad').hidden=j; document.body.classList.toggle('joyon',j); }
{ const joy=$('joy'), knob=$('knob'); let cur=null, rep_=null, pid=null;
  const setDir=d=>{ if(d===cur) return; if(cur) held[cur]=0; clearInterval(rep_); cur=d;
    if(d){ held[d]=1; press(d); rep_=setInterval(()=>{ if(cur&&mode!=='world') press(cur); },230); } };
  const move=e=>{ const r=joy.getBoundingClientRect(), cx=r.left+r.width/2, cy=r.top+r.height/2; let dx=e.clientX-cx, dy=e.clientY-cy;
    const max=r.width/2-24, dist=Math.hypot(dx,dy); if(dist>max){ dx=dx/dist*max; dy=dy/dist*max; }
    knob.style.transform=`translate(${dx}px,${dy}px)`; setDir(dist<r.width*.14?null:Math.abs(dx)>Math.abs(dy)?(dx>0?'r':'l'):(dy>0?'d':'u')); };
  joy.addEventListener('pointerdown',e=>{ e.preventDefault(); pid=e.pointerId; joy.setPointerCapture?.(pid); joy.classList.add('active'); move(e); });
  joy.addEventListener('pointermove',e=>{ if(e.pointerId===pid) move(e); });
  const end=()=>{ pid=null; joy.classList.remove('active','fl'); joy.style.left=''; joy.style.top=''; knob.style.transform=''; setDir(null); };
  joy.addEventListener('pointerup',end); joy.addEventListener('pointercancel',end); joy.addEventListener('lostpointercapture',end);
  const zone=$('jzone');
  zone.addEventListener('pointerdown',e=>{ if(S.ctrl!=='joy') return; e.preventDefault(); pid=e.pointerId; zone.setPointerCapture?.(pid); joy.classList.add('active','fl'); joy.style.left=(e.clientX-joy.offsetWidth/2)+'px'; joy.style.top=(e.clientY-joy.offsetHeight/2)+'px'; move(e); });
  zone.addEventListener('pointermove',e=>{ if(e.pointerId===pid) move(e); });
  zone.addEventListener('pointerup',end); zone.addEventListener('pointercancel',end); zone.addEventListener('lostpointercapture',end); }
$('mbtn').addEventListener('click',()=>press('start'));
$('dlg').addEventListener('pointerdown',e=>{ if(e.target.id==='dsay') return; press('a'); });
$('dsay').addEventListener('pointerdown',e=>{ e.stopPropagation(); say($('dko').textContent); });

$('reveal').addEventListener('pointerdown',()=>press('a'));
$('cel').addEventListener('click',()=>press('a'));
$('win').addEventListener('pointerdown',()=>press('a'));
$('bmsg').addEventListener('pointerdown',e=>{ if(e.target.tagName!=='BUTTON'&&B&&B.phase!=='q'&&mode==='battle') press('a'); });

$('qtrack').addEventListener('click',()=>{ if(mode!=='world') return; press('start'); const i=MTABS.findIndex(t=>t.id==='quest'); setTimeout(()=>{ const b=document.querySelectorAll('#m2tabs button')[i]; if(b) b.click(); },30); });
// ---------- arranque ----------
function bootGo(){ document.body.classList.remove('title'); size(); mode='fade'; sfx('accept'); $('boot').style.opacity=0;
  setTimeout(()=>{ $('boot').hidden=true; $('hud').hidden=false; updHud(); playMusic(Z.music); mode='world';
    const intro=()=>{ if(!S.started){ S.started=1; save(); openCreator(()=>talk([K('start1'),K('start2'),
        {name:'✨', face:null, es:'En este mundo las palabras están desapareciendo, y nadie sabe por qué.'},
        {name:'✨', face:null, es:'Vos podés salvarlas: cada palabra que aprendés te hace más fuerte.'},
        {name:'🎯 Cómo jugar', face:null, es:'Seguí la flecha dorada: te lleva a tu misión. Arriba siempre vas a ver qué tenés que hacer.'},
        {name:'🎯 Cómo jugar', face:null, es:'Con A hablás y abrís cosas. Para entrar a una casa, caminá hacia la puerta.'}],()=>chapterCard(0))); }
      else zoneBanner(); attendance(); setTimeout(checkQuest,4000); };
    if(!S.lang) choose('🌐 ¿Qué idioma querés aprender? (después lo podés cambiar en el menú)', ['🇰🇷 Coreano · 한국어','🇬🇧 Inglés · English'], i=>{ setLang(i?'en':'ko'); intro(); }, false);
    else intro(); }, 600); }
let last=0, calm=4;
function loop(t){ try{ TAGN=0; frame(t); if(mode==='battle'||mode==='trans'||mode==='boot') TAGN=0; flushTags(); GFX.fade=fadeA; GFX.render(cv,VW,VH,anim,WX()==='rain',mode==='map'); }catch(e){ X=X2; GFX.skip(); console.error(e); if(mode==='trans'||mode==='fade'){ mode='world'; fadeA=0; } } requestAnimationFrame(loop); }
let slow=0;
function frame(t){ if(KK>1&&mode==='world'&&last){ const d=t-last; if(d<200&&!GFX.hold) slow=Math.max(0,slow+(d>(GFX.on?40:25)?1:-1)); if(slow>150){ if(GFX.on){ GFX.off=true; slow=0; toast('Gráficos simples, para que ande fluido'); } else { KK=1; size(); } } } // teléfono muy lento: dibuja con menos detalle
  let dt=Math.min(.05,(t-last)/1000||0); if(TUT) dt=0; last=t; anim+=dt; storyTick(t); drawTrack(); if(mode==='creator') drawCCPreview(); if(mode!==hbMode){ const ib=mode==='battle'||mode==='trans'; if(document.body.classList.contains('inbattle')!==ib){ document.body.classList.toggle('inbattle',ib); size(); } hbMode=mode; showHotbar(); $('clock').hidden=mode!=='world'; $('mbtn').hidden=mode!=='world'; if(mode==='world') updClock(); } if(mode!=='boot') S.playSec=(S.playSec||0)+dt;
  if(toastT>0){ toastT-=dt; if(toastT<=0) $('toast').hidden=true; }
  if(achQ.length&&toastT<=0&&mode==='world'){ toast(achQ.shift()); sfx('levelup'); updHud(); }
  if(mode==='battle') drawBattle();
  else if(mode==='boot') drawTitle();
  else if(mode==='map') drawMap();
  else {
    if(mode==='fish') updateFishing(dt);
    if(mode==='world'&&!P.mv){ const k=heldDir(); if(k) walk(k); }
    else if(mode==='world'&&!Z.dun&&!Z.ice&&held[OPP[P.dir]]&&!held[P.dir]&&P.prog<.85){ [P.tx,P.nx,P.ty,P.ny]=[P.nx,P.tx,P.ny,P.ty]; P.prog=1-P.prog; P.dir=OPP[P.dir]; } // media vuelta sin esperar a la casilla
    const wsp=Z.ice?.[P.ny]?.[P.nx]?7:5; if(PET) advance(PET,dt,wsp); if(MATE) advance(MATE,dt,wsp);
    if(advance(P,dt,wsp)){ if(Z.ice?.[P.ty]?.[P.tx]&&mode==='world'){ const ox=P.tx, oy=P.ty; if(step(P,P.dir)){ followers(ox,oy); } } calm=Math.max(0,calm-1); if(!calm&&((Z.TALL[P.ty][P.tx]&&Math.random()<.07)||(Z.dark&&P.tx>4&&!(P.tx>=24&&P.ty<=8)&&Math.random()<.045))){ calm=6; startBattle(Z.id); } else if(mode==='world'){ const k=heldDir(), ov=P.over; if(k){ walk(k); if(P.mv) for(const c of [P,PET,MATE]) if(c?.mv&&c.prog===0){ c.prog=Math.min(.5,ov); advance(c,0,0); } } } }
    if(PET){ PET.love=Math.max(0,PET.love-dt); if(Math.random()<dt/9) PET.love=1.4; }
    if(Z.dun){ liveTick(dt); combatTick(dt); }
    if(mode==='world'&&!(RT.stop>0)) for(const f of Z.foes||[]) foeAI(f,dt); RT.stop=Math.max(0,RT.stop-dt);
    for(const c of [...Z.npcs,...Z.animals]){ if(mode!=='world'&&!c.mv) continue; advance(c,dt,c.animal?3:2.2); if(c.mv||c.still) continue; c.t-=dt; if(c.t>0) continue; c.t=1.5+Math.random()*3;
      const ks=Object.keys(D).filter(k=>{ const [dx,dy]=D[k]; return Math.abs(c.tx+dx-c.hx)<=2&&Math.abs(c.ty+dy-c.hy)<=2; }); const k=pick(ks);
      if(Math.random()<.6&&step(c,k)){ if(c.animal&&D[k][0]) c.flip=D[k][0]>0; } else if(!c.animal) c.dir=k; }
    drawWorld();
    if(mode==='trans'&&flash){ X.fillStyle='#fff'; X.fillRect(0,0,VW,VH); }
    if(mode==='trans'&&transT>0){ X.fillStyle='#0d0a14'; const n=Math.ceil(VH/12); for(let i=0;i<n;i++){ const k=Math.max(0,Math.min(1,transT*1.6-i/n*.6)), w=Math.round(k*VW); if(i%2) X.fillRect(VW-w,i*12,w,12); else X.fillRect(0,i*12,w,12); } }
  } }
const OPP={u:'d',d:'u',l:'r',r:'l'}, heldDir=()=>['u','d','l','r'].find(k=>held[k]);
function walk(k){ const ox=P.tx, oy=P.ty;
  if(Z.blocks&&blockAt(P.tx+D[k][0],P.ty+D[k][1])){ P.dir=k; if(pushBlock(k)) return; }
  if(step(P,k)){ followers(ox,oy); return; }
  P.dir=k; if(Z.EXIT&&k==='d'&&P.ty===Z.EXIT.y&&Z.EXIT.xs.includes(P.tx)){ sfx('accept'); goZone(Z.EXIT.to,Z.EXIT.tx,Z.EXIT.ty); return; }
  if(tryEdge(k)) return; const [dx,dy]=D[k], d=Z.DOOR[(P.tx+dx)+','+(P.ty+dy)]; if(d&&k==='u') door(d); }
const isPC=()=>matchMedia('(hover:hover) and (pointer:fine)').matches&&!('ontouchstart' in window)&&!navigator.maxTouchPoints;
function applyView(){ const pc=isPC(); document.body.classList.toggle('pc',pc); document.body.classList.toggle('full',pc||S.view!=='console'); size(); }
function size(){ const e=$('scr'), full=document.body.classList.contains('full'), ov=document.querySelector('#scr > .ov'); let nv, vis=0;
  if(full){ const W=innerWidth, H=innerHeight, port=H>W*1.1, pc=isPC();
    if(port&&!pc){ nv=Math.round(Math.min(560,Math.max(160,240*H/W))); e.style.width=W+'px'; const ctrl=Math.min(250,Math.round(H*.26)); vis=Math.round(nv*(H-ctrl)/H); const free=document.body.classList.contains('title')||document.body.classList.contains('inbattle'); if(free) vis=0; ov.style.bottom=free?'':ctrl+'px'; }
    else { nv=160; e.style.width=Math.floor(Math.min(pc?W:W-2*Math.min(170,W*.22),H*VW/nv))+'px'; ov.style.bottom=''; } }
  else { e.style.width=''; ov.style.bottom=''; nv=innerHeight/innerWidth>1.55?216:160; }
  const w=e.clientWidth; if(!w) return;
  if(nv!==VH||cv.height!==nv*KK||X.getTransform().a!==KK){ VH=nv; cv.width=VW*KK; cv.height=VH*KK; X.setTransform(KK,0,0,KK,0,0); X.imageSmoothingEnabled=false; e.style.aspectRatio=VW+'/'+VH; }
  VHV=vis||VH; e.style.setProperty('--px',(w/VW)+'px'); e.style.setProperty('--vh',VHV); }
addEventListener('resize',size);
new ResizeObserver(size).observe($('scr'));
if(location.search.includes('debug')) window.__dbg={GFX, IMG, bigChest, openShop, showCel, F:()=>F, mode:()=>mode, S, RT, Z:()=>Z, P, B:()=>B, startBattle, makeQ, POPS:()=>POPS, levelUp, flyCoins, hitFoe, say, sfx, goal:()=>guideTarget(), TUT:()=>TUT, refreshNpcs, openMenu2, openPage, goZone, playMusic, MU, voice:()=>({vSrc,vPlay,VP,AC,n:VBUF.size})};
window.claude?.hot?.snapshot(()=>{ save(); return {...S}; });
function start(d){
  let saved={}; try{ saved=JSON.parse(localStorage.getItem('pokoreano2')||'{}'); }catch(e){}
  Object.assign(S, saved, d&&d.caught?d:{}); if(S.sv!==2){ S.q=0; S.sv=2; } S.fl=S.fl||{}; S.keys=S.keys||{}; S.q2=S.q2||0; S.tier=S.tier||1; S.pages=S.pages||{}; S.tut=S.tut||{}; S.seals=S.seals||{}; refreshNpcs();
  S.items={potion:1,cookie:0,dict:2,...S.items}; for(const k of ['talked','inv','fishdex','chests','plots','req','cards','lesson']) S[k]=S[k]||{};
  for(const k of ['seen','medals','pets','caught']) S[k]=S[k]||[]; S.outfits=S.outfits||['classic']; S.outfit=S.outfit||'classic'; if(S.voice==null) S.voice=1;
  for(const k of ['side','sideSeen','ach','att','glv','dgs']) S[k]=S[k]||{}; S.weapons=S.weapons||['stick']; S.visited=S.visited||{}; S.visited.village=1; S.since=S.since||Date.now(); S.hangul=S.hangul||{}; ensureDaily(); S.ctrl=S.ctrl||'joy'; GFX.init(); GFX.off=S.gfx==='off'; applyCtrl(); applyView(); S.weapon=S.weapon||'stick'; S.furn=S.furn||['bed_y']; S.bed=S.bed||'bed_y'; S.placed=S.placed||{};
  S.wordsBy=S.wordsBy||{ko:[],en:[]}; S.wrongBy=S.wrongBy||{ko:[],en:[]}; if(saved.words&&!saved.wordsBy) S.wordsBy.ko=saved.words;
  if(saved.started&&!saved.lang) S.lang='ko';
  if(S.lang) LG=S.lang;
  Z=ZONES[S.zone]||ZONES.village; let x=S.x??15, y=S.y??12; if(Z.SOLID[y]?.[x]||(Z.WATER[y]?.[x]&&!Z.DOCK[y][x])){ x=15; y=12; }
  P.tx=x; P.ty=y; P.px=x*T; P.py=y*T; P.dir=S.dir||'d'; makePet(); makeMate(); S.visited[parentZ(Z)]=1; size();
  let nL=0; const NS=Object.keys(SRC).length, ld=()=>{ $('loadb').style.transform=`scaleX(${++nL/NS})`; };
  Promise.all(Object.entries(SRC).map(([k,v])=>new Promise(ok=>{ const i=new Image(); i.onload=()=>{ IMG[k]=i; ld(); ok(); }; i.onerror=()=>{ ld(); ok(); }; i.src='assets/'+v; })))
   .then(()=>{ setTimeout(showTarget,50); setTimeout(()=>{ size(); document.body.classList.remove('loading'); voicePack(LG); },60); renderTitle(); TALLC=TALLV.map(v=>v?hueTile(IMG.nature,112,176,v):null); { const src=IMG.nature, c=document.createElement('canvas'); c.width=src.width; c.height=src.height; const q=c.getContext('2d'); q.drawImage(src,0,0); const d=q.getImageData(0,0,c.width,c.height),p=d.data; for(let i=0;i<p.length;i+=4){ const r=p[i],gg=p[i+1],b=p[i+2]; if(gg>r+8&&gg>b){ p[i]=Math.min(255,gg*1.15+40); p[i+1]=gg*.62+r*.15; p[i+2]=b*.45; } } q.putImageData(d,0,0); IMG.natureA=c; } updClock(); { const src=IMG.b_spirit, c=document.createElement('canvas'); c.width=src.width; c.height=src.height; const g=c.getContext('2d'); g.drawImage(src,0,0); const d=g.getImageData(0,0,c.width,c.height),p=d.data; for(let i=0;i<p.length;i+=4){ const l=(p[i]+p[i+1]+p[i+2])/3; p[i]=l*.55+40; p[i+1]=l*.25; p[i+2]=l*.7+50; } g.putImageData(d,0,0); IMG.b_dark=c; } enterDungeon(); applyOutfit(); applyHome(); groundCache[Z.id]=buildGround(Z); $('led').classList.add('on'); requestAnimationFrame(loop); });
}
window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data ?? {});
}
