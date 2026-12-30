{
"use strict";
/* ---------- dati ---------- */
const {U,S:SO,N,C,M,B,G}=DATA,$=(s,e=document)=>e.querySelector(s),app=$('#app');
const IT={},PH=[],WO=[],SW=[],GR=[],NU=[],KU=[],BI=[],VO=[];           // ogni scheda ha un id fisso
const reg=(a,x)=>{IT[x.id]=x;a.push(x)};
U.forEach((u,i)=>{
  u.f.forEach((f,k)=>reg(PH,{id:`${u.id}_${k}`,ty:'p',u:i,no:f[0],it:f[1],gl:f[2].split(';'),n:f[3]}));
  u.w.forEach((w,k)=>reg(WO,{id:`w_${u.id}_${k}`,ty:'w',u:i,no:w[0],it:w[1]}));
  reg(GR,{id:`g_${u.id}`,ty:'g',u:i,g:u.g})});
SO.forEach((s,i)=>s.w.forEach((w,k)=>reg(SW,{id:`l_${i}_${k}`,ty:'l',s:i,no:w[0],it:w[1],n:w[2]})));
N.forEach((n,i)=>reg(NU,{id:`n_${i}`,ty:'n',no:n[1],it:String(n[0]),num:1}));
M.months.forEach((m,i)=>reg(NU,{id:`m_${i}`,ty:'n',no:m[0],it:m[1]}));
C.forEach((c,i)=>reg(KU,{id:`c_${i}`,ty:'c',k:c[0],t:c[1],ln:c[2],n:c[3]}));
B.forEach((b,i)=>b[7].forEach((w,k)=>reg(BI,{id:`b_${b[0]}_${k}`,ty:'b',b:i,no:w[0],it:w[1],x:w[2],y:w[3]})));
// frasi con la voce di persone vere (archivio NST): l'id è il posto nella lista, le nuove vanno in fondo
const LL=['A1','A2','B1','B2','C1'];
DATA.V.forEach((v,i)=>reg(VO,{id:`v_${i}`,ty:'v',s:'v'+v[0],lv:LL.indexOf(v[0]),no:v[1],it:v[2],who:v[3]}));
VO.sort((a,b)=>a.lv-b.lv);

/* ---------- memoria ---------- */
const KEY='norsk-hver-dag',GAP=[0,1,3,7,16,35,75,150],MINS=[5,10,15];
const day=(d=new Date())=>Math.round(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5);
let S={v:1,c:{},days:{},done:{},min:15};
const clean=o=>{ // accetta solo schede note e numeri, dalla memoria o da un codice incollato
  const r={v:1,c:{},days:{},done:{},min:MINS.includes(o.min)?o.min:15},n=x=>Number.isFinite(x)&&x>=0;
  for(const k in o.c||{})if(Object.hasOwn(IT,k)&&Array.isArray(o.c[k])&&o.c[k].length===4&&o.c[k].every(n)&&o.c[k][0]>=1)r.c[k]=[Math.min(o.c[k][0]|0,GAP.length-1),...o.c[k].slice(1)];
  for(const k in o.days||{})if(/^\d{5}$/.test(k)&&n(o.days[k]))r.days[k]=o.days[k];
  for(const k in o.done||{})if(U.some(u=>k==='d_'+u.id||k==='t_'+u.id))r.done[k]=1;
  if(o.mute)r.mute=1;
  if(['A2','B1','B2','C1'].includes(o.from))r.from=o.from;
  return r};
let canSave=true;
try{const s=localStorage.getItem(KEY);if(s)S=clean(JSON.parse(s))}catch(e){canSave=false}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S));canSave=true}catch(e){canSave=false}};
const known=id=>!!S.c[id];
// scheda = [livello, giorno del prossimo ripasso, volte vista, errori]
const grade=(id,ok)=>{const o=S.c[id],b=!o?1:ok?Math.min(o[0]+1,GAP.length-1):1;
  S.c[id]=[b,day()+GAP[b],(o?o[2]:0)+1,(o?o[3]:0)+(ok?0:1)];save()};

/* ---------- audio: un file per unità, caricato quando serve ---------- */
window.AUD=window.AUD||{};
const au=new Audio(),wait={};
const HOV=matchMedia('(hover:hover)').matches;
const cl=t=>t.replace(/[«»]/g,'').trim();
// '@parola' e '#LETTERA' sono registrazioni di persone; se una frase o parola le ha, vincono sulla voce sintetica
const vk=t=>'@'+t.toLowerCase().replace(/[?!.,:;«»"–-]/g,' ').replace(/\s+/g,' ').trim();
const key4=t=>{t=cl(t);const r=vk(t);return Object.hasOwn(AIDX,r)?r:t},has=t=>Object.hasOwn(AIDX,key4(t));
const real=t=>Object.hasOwn(AIDX,vk(t)),stem=t=>t.replace(/^(en|ei|et|å) /,'');
const load=g=>AUD[g]?Promise.resolve():wait[g]||(wait[g]=new Promise(r=>{const s=document.createElement('script');s.src=`audio-${g}.js`;s.onload=r;s.onerror=()=>{delete wait[g];r()};document.head.append(s)}));
let turn=0;
const play=(t,slow)=>{t=key4(t);if(!Object.hasOwn(AIDX,t))return;const g=AFILES[AIDX[t]],me=++turn;
  const go=()=>{if(me!==turn||!AUD[g])return;au.src='data:audio/mpeg;base64,'+AUD[g][t];au.preservesPitch=true;au.playbackRate=au.defaultPlaybackRate=slow?.7:1;const p=au.play();p&&p.catch(()=>{})};
  AUD[g]?go():load(g).then(go)};
const auto=t=>{if(!S.mute)play(t)};
const ICO='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3 9.500v5a1 1 0 0 0 1 1h3.200l4.600 3.800a1 1 0 0 0 1.600-.8V5.500a1 1 0 0 0-1.600-.8L7.200 8.500H4a1 1 0 0 0-1 1z"/><path d="M16.300 8.300a5 5 0 0 1 0 7.400M18.800 5.600a9 9 0 0 1 0 12.800" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
const esc=t=>String(t).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const spk=t=>has(t)?`<button class="ply" data-play="${esc(t)}" aria-label="Ascolta: ${esc(t)}">${ICO}</button>`:'<span class="ply void"></span>';
const PER='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="8" r="4.200"/><path d="M4 20.500c0-4.400 3.600-7 8-7s8 2.600 8 7z"/></svg>';
// voce vera della parola senza articolo, quando c'è
const human=t=>{const w=stem(t);return w!==t&&real(w)?`<button class="per" data-play="${esc(w)}" aria-label="Voce vera: ${esc(w)}" title="Voce vera">${PER}</button>`:''};
const both=t=>`<div class="row mid">${spk(t)}<button data-slow="${esc(t)}">Lento</button>${human(t)}</div>`;
document.addEventListener('click',e=>{const b=e.target.closest('[data-play],[data-slow]');if(b)play(b.dataset.play||b.dataset.slow,!!b.dataset.slow)});

/* ---------- utilità ---------- */
const shuf=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const bare=t=>t.replace(/[?!.,:;«»]/g,''),words=t=>t.split(' ').map(bare).filter(Boolean);
const uniq=(a,f)=>a.filter((x,i)=>a.findIndex(y=>f(y)===f(x))===i);
const fold=t=>t.toLowerCase().replace(/æ/g,'ae').replace(/ø/g,'o').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const no=t=>`<span lang="nb">${esc(t)}</span>`;
const dot=t=>esc(t)+(/[?!.]$/.test(t)?'':'.');
const pl=(n,a,b)=>`${n} ${n===1?a:b}`;

/* ---------- il lavoro di oggi ---------- */
//        ripassi, frasi, parole, numeri
const LIM={5:[9,1,2,1,1],10:[18,2,4,2,1],15:[28,4,6,2,2]}; // l'ultimo: frasi con voce vera
const soundNext=()=>SO.findIndex((s,i)=>s.w.some((_,k)=>!known(`l_${i}_${k}`)));
const base=()=>S.from?U.findIndex(u=>u.lv===S.from):0; // prima unità del livello scelto
const adv=()=>['B1','B2','C1'].includes(S.from); // chi parte da qui salta suoni e numeri, che restano nella pagina Oggi
const todo=()=>PH.filter(x=>!known(x.id)&&x.u>=base());
const full=u=>U[u].f.every((_,k)=>known(`${U[u].id}_${k}`));
const plan=extra=>{
  const [cap,np,nw,nn,nv]=LIM[S.min],t=day();
  const due=Object.keys(S.c).filter(k=>S.c[k][1]<=t).sort((a,b)=>S.c[a][0]-S.c[b][0]||S.c[a][1]-S.c[b][1]);
  const done=!!S.days[t],go=!done||extra,room=due.length>cap?.75:1,first=!Object.keys(S.c).length;
  let snd=go&&!adv()&&!(S.min===5&&due.length>6)?soundNext():-1;
  const cut=x=>Math.max(1,Math.round(x*room*(snd>=0?.6:1)));
  const nP=go?todo().slice(0,cut(np)):[],at=nP.length?nP[0].u:U.length;
  const nW=go?WO.filter(x=>!known(x.id)&&x.u<=at&&x.u>=base()).slice(0,cut(nw)):[];
  const nN=go&&!adv()&&!first&&snd<0?NU.filter(x=>!known(x.id)).slice(0,cut(nn)):[];
  const lvl=LL.indexOf(U[Math.min(at,U.length-1)].lv),nV=go&&!first?VO.filter(x=>!known(x.id)&&x.lv<=lvl&&x.lv>=LL.indexOf(S.from||'A1')).slice(0,cut(nv)):[];
  const nC=go?KU.filter(x=>!known(x.id)).slice(0,1):[];
  const nG=go&&!first?GR.filter(x=>!known(x.id)&&U[x.u].f.filter((_,k)=>known(`${U[x.u].id}_${k}`)).length>=4).slice(0,1):[];
  const dl=go?U.findIndex((u,i)=>u.d.length&&full(i)&&!S.done['d_'+u.id]):-1;
  const tx=go?U.findIndex((u,i)=>full(i)&&!S.done['t_'+u.id]):-1;
  const np0=PH.filter(x=>known(x.id)).length,pi=go&&snd<0&&dl<0&&tx<0?B.findIndex((b,i)=>np0>=8+i*12&&BI.some(x=>x.b===i&&!known(x.id))):-1;
  return{pi,due:due.slice(0,cap),left:Math.max(0,due.length-cap),snd,nP,nW,nN,nV,nC,nG,dl,tx,done}};
const none={due:[],snd:-1,nP:[],nW:[],nN:[],nV:[],nC:[],nG:[],dl:-1,tx:-1,pi:-1};
const size=p=>p.due.length+p.nP.length+p.nW.length+p.nN.length+p.nV.length+p.nC.length+p.nG.length+(p.snd>=0)+(p.dl>=0)+(p.tx>=0)+(p.pi>=0);
const mins=p=>Math.max(1,Math.min(S.min,Math.round((p.due.length*11+p.nP.length*62+p.nW.length*27+p.nN.length*25+p.nV.length*40+p.nC.length*45+p.nG.length*95+(p.snd>=0?190:0)+(p.dl>=0?60:0)+(p.tx>=0?100:0)+(p.pi>=0?110:0))/60)));

/* ---------- sessione ---------- */
const review=x=>{const [b,,n]=S.c[x.id];
  if(x.ty==='p')return b<=1?'read':b===2?'gap':b===3?'hear':['flash','gap','read'][n%3];
  if(x.ty==='w')return b<=1?'wread':b===2?'wrev':b===3?'whear':['flash','wrev'][n%2];
  if(x.ty==='v')return b<=1?'vhear':['read','vhear'][n%2];
  if(x.ty==='l')return n%2?'lhear':'lmean';
  if(x.ty==='g')return'gcl';
  if(x.ty==='b')return'btap';
  if(x.ty==='n')return n%2?'nread':'nhear';
  return'cgap'};
const sess=p=>{
  const q=[],add=(t,k,id,o)=>q.push({t,k,id,...o});
  p.due.forEach((id,j)=>add(j*.9,review(IT[id]),id));
  let t=Math.min(4,p.due.length);
  if(p.snd>=0){const i=p.snd,s=SO[i];add(t,'lintro','s'+i,{i});
    s.p.slice(0,3).forEach((_,k)=>add(t+1+k*.1,'pair','p'+i+k,{i,j:k}));
    s.w.forEach((_,k)=>add(t+2+k,'lhear',`l_${i}_${k}`,{first:1}));
    s.s.forEach((_,k)=>add(t+8+k*2,'lsent','z'+i+k,{i,j:k}));t+=5}
  p.nG.forEach(x=>{add(t,'gintro',x.id);x.g.e.forEach((_,k)=>add(t+.1+k*(k>1?1.6:.05),'gcl',x.id,{j:k,first:!k}));t+=4});
  p.nP.forEach((x,i)=>{const a=t+i*4;add(a,'intro',x.id);add(a+.1,'hear',x.id,{first:1});add(a+5.3,'gap',x.id);add(a+11.3,'flash',x.id)});
  for(let i=0;i<p.nW.length;i+=3){const g=p.nW.slice(i,i+3),a=t+2+i*2.6;add(a,'wset',g[0].id,{g:g.map(x=>x.id)});g.forEach((x,j)=>{add(a+.1+j*.1,'wread',x.id,{first:1});add(a+6+j*1.3,'wrev',x.id)})}
  p.nN.forEach((x,i)=>{const a=t+3+i*6;add(a,'nintro',x.id);add(a+2.2,'nhear',x.id,{first:1})});
  p.nV.forEach((x,i)=>{const a=t+5+i*5;add(a,'vintro',x.id);add(a+4.2,'vhear',x.id,{first:1})});
  p.nC.forEach(x=>{const a=t+p.nP.length*4-1.5;add(a,'cread',x.id);add(a+3,'cgap',x.id,{first:1})});
  q.sort((a,b)=>a.t-b.t);
  if(p.pi>=0){q.push({k:'bexp',id:'e_'+B[p.pi][0],i:p.pi});shuf(BI.filter(x=>x.b===p.pi)).forEach(x=>q.push({k:'btap',id:x.id,first:1}))}
  if(p.al)shuf(ALF).slice(0,10).forEach(l=>q.push({k:'alf',id:'a_'+l,l}));
  if(p.dl>=0)q.push({k:'dlg',id:'d_'+U[p.dl].id,u:p.dl});
  if(p.tx>=0)q.push({k:'text',id:'t_'+U[p.tx].id,u:p.tx});
  return q};

const run=p=>{
  const q=sess(p);if(!q.length)return home();
  new Set(q.flatMap(s=>s.u!==undefined?[U[s.u].id]:IT[s.id]&&IT[s.id].u!==undefined?[U[IT[s.id].u].id]:s.id[0]==='c'?['kultur0']:/^[be]_/.test(s.id)?['bilder']:['lyd'])).forEach(load);load('ekte');
  document.body.classList.add('busy');
  let i=0,sec=0,spent=0,last=Date.now(),cut=false,key=null;const miss=new Set(),seen=new Set(),redo=new Set(),fresh=new Set();
  const tick=()=>{const n=Date.now();sec+=Math.min(45,(n-last)/1000);last=n};
  const log=()=>{if(sec>=1&&seen.size){S.days[day()]=Math.round((S.days[day()]||0)+sec);sec=0;save()}};
  const onkey=e=>{if(key)key(e)};
  const quit=()=>{tick();log();document.removeEventListener('keydown',onkey);removeEventListener('hashchange',leave);document.body.classList.remove('busy');turn++;au.pause()};
  const leave=()=>quit();
  document.addEventListener('keydown',onkey);addEventListener('hashchange',leave);
  app.innerHTML=`<div class="ses"><div class="top"><button class="ply" id="x" aria-label="Chiudi la sessione">✕</button><div class="bar"><i style="width:0"></i></div><button class="ply" id="mu" aria-pressed="${!!S.mute}" aria-label="Audio automatico"></button></div><div class="stage" id="st"></div><div class="foot" id="ft" aria-live="polite"></div></div>`;
  $('#x').onclick=()=>{quit();home()};
  const mu=$('#mu'),mute=()=>{mu.innerHTML=ICO;mu.classList.toggle('off',!!S.mute);mu.setAttribute('aria-pressed',!S.mute)};mute();
  mu.onclick=()=>{S.mute?delete S.mute:S.mute=1;au.pause();save();mute()};
  const st=$('#st'),ft=$('#ft');
  const foot=(html,cls='')=>{ft.className='foot '+cls;ft.innerHTML=`<div>${html}</div>`};
  const next=()=>{const b=sec;tick();spent+=sec-b;i++;
    if(!cut&&spent>S.min*60){cut=true; // tempo finito: restano solo gli esercizi su cose già cominciate
      for(let j=q.length-1;j>=i;j--)if(q[j].u!==undefined||!seen.has(q[j].id))q.splice(j,1)}
    i<q.length?step():end()};
  const enter=f=>e=>{if(e.key==='Enter'){e.preventDefault();f()}};
  const go=(l='Continua')=>{const b=$('#go');b.textContent=l;b.onclick=next;key=enter(()=>b.click());b.focus({preventScroll:true})};
  const tell=(msg,l)=>{foot(`<span class="msg soft">${msg}</span><button class="go" id="go"></button>`);go(l)};
  // esito: aggiorna il ripasso e, dopo un errore, ripropone l'esercizio poco più avanti
  const result=(s,ok,x)=>{
    const c=S.c[s.id],counts=IT[s.id]&&!redo.has(s.id)&&(s.first||(c&&c[1]<=day()));
    if(counts){if(!c)fresh.add(s.id);grade(s.id,ok);redo.add(s.id)}
    seen.add(s.id);
    if(!ok){if(IT[s.id])miss.add(s.id);if((s.n||0)<2)q.splice(Math.min(q.length,i+4),0,{...s,first:0,n:(s.n||0)+1})}
    foot(`<div class="msg"><h3>${ok?'Giusto':'Non ancora'}</h3>${x}</div><button class="go" id="go"></button>`,ok?'ok':'no');go()};
  const sol=(x,extra='')=>`<b>${no(x.no)}</b> · ${esc(x.it)}${extra}`;
  const choose=(s,opts,right,x,say)=>{ // opts: html già sicuro
    const el=$('.opts',st);el.innerHTML=opts.map(o=>`<button>${o}</button>`).join('');
    const bs=[...el.children],pick=n=>{if(bs[0].disabled)return;bs.forEach(b=>b.disabled=true);bs[right].classList.add('ok');if(n!==right)bs[n].classList.add('no');if(say)auto(say);result(s,n===right,x)};
    bs.forEach((b,n)=>b.onclick=()=>pick(n));foot('<span class="soft">Scegli una risposta</span>');
    key=e=>{const n=+e.key-1;if(bs[n])pick(n)}};
  // alternative sbagliate: prima dalla stessa unità, poi da cose già viste
  const wrong=(x,all,f,n=2)=>{const ok=y=>y.id!==x.id&&f(y)!==f(x),near=shuf(all.filter(y=>ok(y)&&(y.u??y.s)===(x.u??x.s))),kn=shuf(all.filter(y=>ok(y)&&known(y.id)));
    return uniq([...shuf([...near.slice(0,3),...kn.slice(0,2)]),...shuf(all.filter(ok)).slice(0,4)],f).slice(0,n)};
  const mc=(s,x,all,f,show,x2,say)=>{const o=shuf([x,...wrong(x,all,f)]);choose(s,o.map(show),o.indexOf(x),x2,say)};
  const head=(ask,inner)=>{st.innerHTML=`<p class="ask">${ask}</p>${inner}`};
  const O='<div class="opts"></div>',big=t=>`<div class="big">${no(t)}</div>`,card=h=>`<div class="card">${h}</div>`;
  const gloss=(t,g)=>`<div class="gl">${words(t).map((w,j)=>`<span><b>${no(w)}</b>${esc(g[j]||'')}</span>`).join('')}</div>`;
  const listen=(s,x,all,f,show,x2)=>{ // con l'audio spento si legge invece di ascoltare
    head(S.mute?'Leggi: che cosa vuol dire?':'Ascolta: che cosa vuol dire?',card(S.mute?big(x.no):both(x.no))+O);mc(s,x,all,f,show,x2);auto(x.no)};
  const it=y=>esc(y.it),nn=y=>no(y.no);
  const E={
    intro(s,x){seen.add(x.id);head('Frase nuova',card(big(x.no)+`<div class="mean">${esc(x.it)}</div>${both(x.no)}`)+(x.gl.length>1?gloss(x.no,x.gl):'')+`<p class="note">${esc(x.n)}</p>`);
      tell('Leggila ad alta voce, parola per parola.','Fatto');auto(x.no)},
    read(s,x){head('Leggi: che cosa vuol dire?',card(big(x.no))+O);mc(s,x,x.ty==='v'?VO:PH,y=>y.it,it,sol(x),x.no)},
    vintro(s,x){seen.add(x.id);head('Voce vera',card(`<div class="big">${no(x.no).replace(esc(x.no),wd(x.no))}</div><div class="mean">${esc(x.it)}</div>${both(x.no)}<p class="soft who">${who(x)}</p>`)+`<p class="note">${HOV?'Passa sopra':'Tocca'} una parola per sapere che cosa vuol dire.</p>`);
      tell('Ascolta seguendo il testo con gli occhi.','Fatto');auto(x.no)},
    vhear(s,x){listen(s,x,VO,y=>y.it,it,sol(x,`<br><span class="soft">${who(x)}</span>`))},
    alf(s){if(S.mute){foot('<span class="msg soft">Accendi l\'audio per questo esercizio.</span><button class="go" id="go"></button>');return go()}
      const o=shuf([s.l,...shuf(ALF.filter(l=>l!==s.l)).slice(0,2)]);head('Quale lettera senti?',card(`<div class="row mid">${spk('#'+s.l)}</div>`)+O);choose(s,o.map(l=>`<span lang="nb">${l} ${l.toLowerCase()}</span>`),o.indexOf(s.l),`Era la <b>${s.l}</b>`);play('#'+s.l)},
    hear(s,x){listen(s,x,PH,y=>y.it,it,sol(x))},
    flash(s,x){head('Leggi e pensa alla traduzione',card(big(x.no)+'<div id="sol"></div>'));
      foot('<span class="msg soft">Prima rispondi a mente, poi controlla.</span><button class="go" id="go">Mostra</button>');
      const show=()=>{auto(x.no);$('#sol').innerHTML=`<div class="mean">${esc(x.it)}</div>${both(x.no)}`;if(x.gl&&x.gl.length>1)st.insertAdjacentHTML('beforeend',gloss(x.no,x.gl));
        foot('<span class="msg soft">L\'avevi capita?</span><button id="bad">Non del tutto</button><button class="go" id="ok">Sì</button>');
        $('#ok').onclick=()=>result(s,true,sol(x));$('#bad').onclick=()=>result(s,false,sol(x));
        key=e=>{if(e.key==='Enter'||e.key==='1'){e.preventDefault();$('#ok').click()}else if(e.key==='2')$('#bad').click()}};
      $('#go').onclick=show;key=enter(show)},
    gap(s,x){const w=words(x.no);if(w.length<3)return E.read(s,x);
      const long=w.map((z,j)=>j).filter(j=>w[j].length>2&&!/^[A-ZÅÆØ]/.test(w[j])),j=long.length?shuf(long)[0]:w.length-1,a=w[j],g=x.gl[j];
      const pool=PH.filter(y=>y.id!==x.id&&(y.u===x.u||known(y.id))).flatMap(y=>{const z=words(y.no);return z.map((k,n)=>({k,g:y.gl[n]}))}).filter(o=>o.g!==g&&o.k.toLowerCase()!==a.toLowerCase()&&!w.includes(o.k)&&o.k.length>1&&!/^[A-ZÅÆØ]/.test(o.k));
      const o=shuf([{k:a},...uniq(shuf(pool).sort((p,q)=>Math.abs(p.k.length-a.length)-Math.abs(q.k.length-a.length)).slice(0,8),z=>z.k).sort(()=>Math.random()-.5).slice(0,2)]);
      let n=-1;const t=x.no.split(' ').map(z=>{if(bare(z))n++;return n===j&&bare(z)===a?z.replace(a,'_____'):z}).join(' ');
      head('Quale parola manca?',card(big(t)+`<div class="mean">${esc(x.it)}</div>`)+O);choose(s,o.map(z=>no(z.k)),o.findIndex(z=>z.k===a),sol(x),x.no)},
    wset(s){const g=s.g.map(k=>IT[k]);g.forEach(x=>seen.add(x.id));
      head('Parole nuove',`<ul class="list big3">${g.map(li).join('')}</ul>`);tell('Tocca l\'altoparlante e leggile ad alta voce.','Fatto')},
    wread(s,x){head('Che cosa vuol dire?',card(big(x.no))+O);mc(s,x,WO,y=>y.it,it,sol(x),x.no)},
    whear(s,x){listen(s,x,WO,y=>y.it,it,sol(x))},
    wrev(s,x){head('Riconosci la parola norvegese',`<p class="big">${esc(x.it)}</p>${O}`);mc(s,x,WO,y=>y.no,nn,sol(x),x.no)},
    lintro(s){const l=SO[s.i];seen.add(s.id);
      head(`Dal testo al suono: ${esc(l.t)}`,`<p>${esc(l.tip)}</p><div class="three">${l.l.map(letter).join('')}</div><ul class="list">${l.w.map((_,k)=>li(IT[`l_${s.i}_${k}`])).join('')}</ul>`);
      tell('Ascolta ogni parola e guarda com\'è scritta.','Fatto')},
    pair(s){const p=SO[s.i].p[s.j];if(!has(p[0])||S.mute){seen.add(s.id);return next()}const n=Math.random()*2|0;head('Quale delle due senti?',card(both(p[n]))+O);
      choose(s,p.map(no),n,`Era <b>${no(p[n])}</b>. ${spk(p[0])} ${no(p[0])} ${spk(p[1])} ${no(p[1])}`);play(p[n])},
    lhear(s,x){if(S.mute)return E.lmean(s,x);const o=shuf([x,...wrong(x,SW,y=>y.no)]);head('Quale parola senti?',card(both(x.no))+O);choose(s,o.map(nn),o.indexOf(x),sol(x,x.n?` · ${esc(x.n)}`:''));play(x.no)},
    lmean(s,x){head('Leggi: che cosa vuol dire?',card(big(x.no))+O);mc(s,x,SW,y=>y.it,it,sol(x,x.n?` · ${esc(x.n)}`:''),x.no)},
    lsent(s){const [a,b,g]=SO[s.i].s[s.j];seen.add(s.id);head('Leggi la frase',card(big(a)+`<div class="mean">${esc(b)}</div>${both(a)}`)+gloss(a,g.split(';')));tell('Leggila tu, poi ascolta e confronta.','Fatto')},
    gintro(s,x){seen.add(x.id);head('Come funziona',`<h2>${esc(x.g.t)}</h2><p class="note">${esc(x.g.x)}</p>`);tell('Adesso qualche esempio.','Avanti')},
    gcl(s,x){const k=s.j??S.c[x.id][2]%x.g.e.length,[f,a,w,t]=x.g.e[k],o=shuf([a,...w]),f2=f.replace('___',a),say=has(f2)?f2:'';
      head(esc(x.g.t),card(big(f.replace('___','_____'))+`<div class="mean">${esc(t)}</div>`)+O);choose(s,o.map(no),o.indexOf(a),`<b>${no(f2)}</b> · ${esc(t)}`,say)},
    nintro(s,x){seen.add(x.id);head(x.num?'Numero nuovo':'Mese nuovo',card((x.num?`<div class="digit">${x.it}</div>`:'')+big(x.no)+(x.num?'':`<div class="mean">${esc(x.it)}</div>`)+both(x.no)));tell('Ripetilo ad alta voce.','Fatto');auto(x.no)},
    nhear(s,x){if(S.mute)return E.nread(s,x);head('Che cosa senti?',card(both(x.no))+O);mc(s,x,NU.filter(y=>!y.num===!x.num),y=>y.it,it,sol(x));play(x.no)},
    nread(s,x){head('Che cosa c\'è scritto?',card(big(x.no))+O);mc(s,x,NU.filter(y=>!y.num===!x.num),y=>y.it,it,sol(x),x.no)},
    cread(s,c){seen.add(c.id);head(esc(c.k),`<h2>${esc(c.t)}</h2>${cul(c)}`);tell('Leggi ogni riga ad alta voce.','Letto');auto(c.ln[0][0])},
    cgap(s,c){const w=l=>words(l[0]).filter(z=>z.length>3),n=shuf(c.ln.map((_,j)=>j).filter(j=>w(c.ln[j]).length))[0],l=c.ln[n],a=shuf(w(l))[0];
      const up=z=>/^[A-ZÅÆØ]/.test(z),far=z=>Math.abs(z.length-a.length)+(up(z)===up(a)?0:9);
      const o=shuf([a,...shuf([...new Set(KU.flatMap(k=>k.ln).flatMap(w))].filter(z=>!words(l[0]).includes(z))).sort((y,z)=>far(y)-far(z)).slice(0,2)]);let hit=0;
      const g=l[0].split(' ').map(z=>!hit&&bare(z)===a?(hit=1,z.replace(a,'_____')):z).join(' ');
      head('Quale parola manca?',card(`<h3>${esc(c.t)}</h3>${big(g)}<div class="mean">${esc(l[1])}</div>`)+O);choose(s,o.map(no),o.indexOf(a),`<b>${no(l[0])}</b> · ${esc(l[1])}`,l[0])},
    bexp(s){seen.add(s.id);BI.filter(x=>x.b===s.i).forEach(x=>seen.add(x.id));head('Parole nel quadro',`<h2>${no(B[s.i][2])}</h2>${pict(s.i)}`);tell(HOV?'Passa sui cerchi per leggere e ascoltare le parole.':'Tocca i cerchi per leggere e ascoltare le parole.','Provo io')},
    btap(s,x){head('Leggi e trova nel quadro',`<div class="big mid2">${no(x.no)}</div>${pict(x.b,1)}`);auto(x.no);
      const bs=[...st.querySelectorAll('.pin')],al=BI.filter(y=>y.b===x.b);let end=0;foot('<span class="soft">Tocca il cerchio giusto</span>');
      bs.forEach((b,n)=>b.onclick=()=>{if(end)return;end=1;const ok=al[n]===x;bs[al.indexOf(x)].classList.add('ok');if(!ok)b.classList.add('no');result(s,ok,sol(x)+(ok?'':`<br>Hai toccato ${no(al[n].no)}, ${esc(al[n].it)}`))})},
    dlg(s){const d=U[s.u].d.map(r=>r.map(k=>IT[k]));let k=0;
      head('Dialogo: scegli la risposta',`<div id="ch" class="chat"></div>${O}`);
      const ch=$('#ch'),bub=(x,me)=>ch.insertAdjacentHTML('beforeend',`<div class="bub ${me?'me':''}">${spk(x.no)}<div><b>${no(x.no)}</b><small>${esc(x.it)}</small></div></div>`);
      const line=()=>{const [a,b,...w]=d[k];ch.insertAdjacentHTML('beforeend',`<p class="soft">Scambio ${k+1} di ${d.length}</p>`);bub(a);auto(a.no);const o=shuf([b,...w]),el=$('.opts',st);
        el.innerHTML=o.map(y=>`<button>${nn(y)}</button>`).join('');
        const pick=n=>{const bt=el.children[n];if(!bt||bt.disabled)return;if(o[n]!==b){bt.classList.add('no');bt.disabled=true;foot(`<div class="msg"><h3>Qui non c'entra</h3>${nn(o[n])} vuol dire «${esc(o[n].it)}»</div>`,'no');return}
          el.innerHTML='';bub(b,1);k++;foot('<span class="msg soft">Leggi la tua battuta ad alta voce.</span><button class="go" id="go">Continua</button>','ok');auto(b.no);
          const nx=()=>{if(k<d.length)line();else{S.done[s.id]=1;seen.add(s.id);save();next()}};$('#go').onclick=nx;$('#go').focus({preventScroll:true});key=enter(nx)};
        [...el.children].forEach((b,n)=>b.onclick=()=>pick(n));key=e=>{const n=+e.key-1;if(n>=0)pick(n)};
        foot('<span class="soft">Che cosa rispondi?</span>');ch.lastElementChild.scrollIntoView({block:'center'})};
      line()},
    text(s){const r=U[s.u].r;let k=0;
      head('Lettura',`<h1 class="tt">${no(r.t)}</h1><p class="soft">${HOV?'Passa sopra':'Tocca'} una parola per sapere che cosa vuol dire. IT traduce tutta la frase.</p>${story(r)}`);
      foot('<span class="msg soft">Leggi tutto, poi rispondi alle domande.</span><button class="go" id="go">Domande</button>');
      const ask=()=>{if(k>=r.q.length){S.done[s.id]=1;save();return next()}
        const [d,a,...w]=r.q[k],o=shuf([a,...w]);k++;
        st.innerHTML=`<p class="ask">Domanda ${k} di ${r.q.length}</p><p class="big">${esc(d)}</p>${O}<details><summary>Rileggi il testo</summary>${story(r)}</details>`;scrollTo(0,0);
        const el=$('.opts',st);el.innerHTML=o.map(y=>`<button>${esc(y)}</button>`).join('');const bs=[...el.children];
        const pick=n=>{if(!bs[n]||bs[0].disabled)return;bs.forEach(b=>b.disabled=true);bs[o.indexOf(a)].classList.add('ok');const ok=o[n]===a;if(!ok)bs[n].classList.add('no');seen.add(s.id);
          foot(`<div class="msg"><h3>${ok?'Giusto':'Non proprio'}</h3>${ok?'':esc(a)}</div><button class="go" id="go">Continua</button>`,ok?'ok':'no');$('#go').onclick=ask;$('#go').focus({preventScroll:true});key=enter(ask)};
        bs.forEach((b,n)=>b.onclick=()=>pick(n));key=e=>pick(+e.key-1);foot('<span class="soft">Scegli una risposta</span>')};
      $('#go').onclick=ask;key=null}
  };
  const step=()=>{const s=q[i];key=null;$('.top .bar i').style.width=100*i/q.length+'%';scrollTo(0,0);E[s.k](s,IT[s.id])};
  const end=()=>{const t=Math.max(1,Math.round(spent/60));quit();document.body.classList.add('busy');
    const bad=[...miss].map(k=>IT[k]).filter(x=>x.no),cn=(ty,a,b)=>{const n=[...fresh].filter(k=>IT[k].ty===ty).length;return n?pl(n,a,b):''},got=[cn('p','frase nuova','frasi nuove'),cn('w','parola nuova','parole nuove'),cn('v','frase con voce vera','frasi con voce vera'),cn('b','parola dai quadri','parole dai quadri'),cn('l','suono','suoni')].filter(Boolean).join(', ')||'Ripasso fatto';
    const more=todo().length>0;
    app.innerHTML=`<div class="ses fin"><div class="stage end"><img class="fine" src="${im('end')}" alt="La valle di Hallingdal al tramonto, particolare del quadro"><h1>${no('Bra jobba!')}</h1><p>Ben fatto. ${got} in ${pl(t,'minuto','minuti')}. ${cut?'Tempo finito: il resto ti aspetta domani.':'Domani rivedi le cose di oggi, prima di dimenticarle.'}</p>${bad.length?`<div class="again"><h3>Da rivedere</h3><ul class="list">${bad.map(li).join('')}</ul></div>`:''}<button class="go" id="hm">Torna all'inizio</button>${more&&!cut?'<button class="txt" id="mr">Ancora cose nuove</button>':''}</div></div>`;
    scrollTo(0,0);const out=f=>()=>{document.body.classList.remove('busy');f()};$('#hm').onclick=out(home);const m=$('#mr');if(m)m.onclick=out(()=>run(plan(1)))};
  step()};

/* ---------- pagine ---------- */
const im=n=>window.IMG?IMG[n]:`${n}.jpg`;
const ALF=[...'ABCDEFGHIJKLMNOPQRSTUVWXYZÆØÅ'];
const letter=l=>`<div><span class="ltr">${esc(l[0])}</span>${ALF.includes(l[0].toUpperCase())?spk('#'+l[0].toUpperCase()):''}<b>${esc(l[1])}</b><small>${esc(l[2])}</small></div>`;
const who=x=>`Voce ${{F:'di donna',M:'di uomo'}[x.who[0]]||'vera'}, ${esc(x.who.slice(1))}`;
const li=x=>`<li>${spk(x.no)}<div><b>${no(x.no)}</b><span class="soft">${esc(x.it)}${x.ty==='l'&&x.n?` · ${esc(x.n)}`:''}${x.ty==='v'?`<br>${who(x)}`:''}</span></div>${human(x.no)}</li>`;
const cul=c=>`<ul class="list">${c.ln.map(l=>`<li>${spk(l[0])}<div><b>${no(l[0])}</b><span class="soft">${esc(l[1])}</span></div></li>`).join('')}</ul><p class="note">${esc(c.n)}</p>`;
const wd=t=>t.split(' ').map(z=>{const g=G[bare(z).toLowerCase()];return g?`<span class="wd" data-g="${esc(g)}">${esc(z)}</span>`:esc(z)}).join(' ');
const story=r=>`<div class="story">${r.p.map(l=>`<div class="sent">${spk(l[0])}<div class="tx"><p lang="nb">${wd(l[0])}</p><i hidden>${esc(l[1])}</i></div><button class="tr" aria-expanded="false" aria-label="Traduzione della frase">IT</button></div>`).join('')}</div>`;
document.addEventListener('click',e=>{const b=e.target.closest('.tr');if(b){const i=$('i',b.parentNode);i.hidden=!i.hidden;b.setAttribute('aria-expanded',!i.hidden)}});
// significato della parola toccata, o sotto il mouse
const tip=document.createElement('div');tip.className='tip';tip.hidden=true;tip.setAttribute('role','status');document.body.append(tip);let onw=null;
const hint=w=>{if(onw)onw.classList.remove('on');onw=w;tip.hidden=!w;if(!w)return;w.classList.add('on');tip.textContent=w.dataset.g;const r=w.getClientRects()[0],m=tip.offsetWidth;tip.style.left=Math.max(8,Math.min(innerWidth-m-8,r.left+r.width/2-m/2))+'px';tip.style.top=(r.top>tip.offsetHeight+14?r.top-tip.offsetHeight-6:r.bottom+6)+'px'};
document.addEventListener('click',e=>{const w=e.target.closest('.wd');hint(w);if(w&&real(bare(w.textContent)))play(bare(w.textContent))});
if(HOV)document.addEventListener('mouseover',e=>{const w=e.target.closest('.wd');if(w!==onw)hint(w)});
addEventListener('scroll',()=>onw&&hint(null),{passive:true});
// quadri con le parole: si esplorano toccando i cerchi, o passandoci sopra col mouse
const CAP=`<figcaption class="cap" role="status"><span class="soft">${HOV?'Passa sopra un cerchio':'Tocca un cerchio'}</span></figcaption>`;
const pict=(i,quiz)=>{const b=B[i];return`<figure class="pic" style="--r:${b[8]}">${quiz?'':CAP}<div class="pw"><img src="${im(b[1])}" alt="${esc(b[4])}">${BI.filter(x=>x.b===i).map((x,k)=>`<button class="pin" style="left:${x.x}%;top:${x.y}%" ${quiz?`aria-label="Punto ${k+1}"`:`data-b="${x.id}" aria-label="${esc(x.no)}: ${esc(x.it)}"`}></button>`).join('')}</div></figure>`};
const look=p=>{const x=IT[p.dataset.b],f=p.closest('.pic');if(p.classList.contains('on'))return;f.querySelectorAll('.pin').forEach(q=>q.classList.toggle('on',q===p));$('.cap',f).innerHTML=`${spk(x.no)}<div><b>${no(x.no)}</b><span class="soft">${esc(x.it)}</span></div>`;play(x.no)};
document.addEventListener('click',e=>{const p=e.target.closest('.pin[data-b]');if(p){p.classList.remove('on');look(p)}});
if(HOV)document.addEventListener('mouseover',e=>{const p=e.target.closest('.pin[data-b]');if(p)look(p)});
const lev=k=>Math.min(4,(S.c[k]||[0])[0])/4;
const uk=u=>[...u.f.map((_,k)=>`${u.id}_${k}`),...u.w.map((_,k)=>`w_${u.id}_${k}`),'g_'+u.id];
const pct=ks=>Math.round(100*ks.reduce((a,k)=>a+lev(k),0)/ks.length);
const bk=u=>'Nei tuoi libri: '+u.bk.map(b=>`${b[0].replace(/!$/,'')}, ${/^\d/.test(b[1])?'cap. '+b[1]:b[1]}`).join('; ').replace('cap. introduzione, ','introduzione, cap. ');
const home=()=>{location.hash!=='#oggi'?location.hash='#oggi':route()};
const tile=(h,t,s,p,x='')=>`<a href="#${h}"><h3>${t}</h3><span class="soft">${p}%</span><span class="soft">${s}</span>${x}<div class="bar"><i style="width:${p}%"></i></div></a>`;
const RW=DATA.R;
const LV={A1:['Livello A1','Le basi: presentarsi, mangiare, comprare, darsi appuntamento'],A2:['Livello A2','Raccontare, viaggiare, lavorare, dire la propria'],B1:['Livello B1','I temi di Stein på stein e testi più lunghi'],B2:['Livello B2','Società, lavoro e dibattito, sui temi di Her på berget e Det går bra!'],C1:['Livello C1','Racconti, sottintesi e stile, nel solco di I samme båt!']};
const V={
  oggi(){const p=plan(),n=size(p),kn=PH.filter(x=>known(x.id)).length,kw=WO.filter(x=>known(x.id)).length,dd=Object.keys(S.days).length;
    const bits=[p.due.length&&pl(p.due.length,'ripasso','ripassi'),p.snd>=0&&`i suoni ${SO[p.snd].t}`,p.nP.length&&pl(p.nP.length,'frase nuova','frasi nuove'),p.nW.length&&pl(p.nW.length,'parola nuova','parole nuove'),p.nG.length&&'un po\' di grammatica',p.nC.length&&'un pezzetto di cultura',p.dl>=0&&'un dialogo',p.tx>=0&&'una lettura',p.nV.length&&pl(p.nV.length,'frase con voce vera','frasi con voce vera'),p.pi>=0&&'le parole di un quadro'].filter(Boolean);
    const more=todo().length>0;
    app.innerHTML=`<section class="hero"><img class="wall" src="${im('hero')}" alt="Veduta della valle di Hallingdal: un abete, montagne e cielo al tramonto"><div class="in"><div class="t"><h1>${n?(dd?'Il norvegese di oggi':'Impara a leggere il norvegese'):'Per oggi hai finito'}</h1><p>${n?`${bits.join(', ').replace(/^./,c=>c.toUpperCase())}. Circa ${pl(mins(p),'minuto','minuti')}.`:'Le cose di oggi tornano quando serve ripassarle.'}</p>${n?`<button class="go" id="s">${p.done?'Continua':'Comincia'}</button>`:more?'<button class="go" id="m">Ancora cose nuove</button>':''}<a class="leggi" href="#quadro">Leggi il quadro in norvegese</a></div></div></section>
    <div class="in"><p class="soft">${kn} frasi su ${PH.length} e ${kw} parole su ${WO.length} già viste${dd?`, ${pl(dd,'giorno','giorni')} di studio`:''}.${canSave?'':' Attenzione: questo browser non salva i progressi.'}</p>
    <h2 class="gap">Il tuo livello</h2><p class="soft">Le cose nuove di ogni giorno partono da qui. Da B1 in su si saltano suoni e numeri. Puoi cambiare quando vuoi, i progressi restano.</p><div class="row lvs" id="lv">${Object.keys(LV).map(l=>`<button data-l="${l}" aria-pressed="${(S.from||'A1')===l}">${l}</button>`).join('')}</div>
    <h2 class="gap">Voci vere</h2><p class="soft">Registrazioni di norvegesi veri: l'alfabeto, le parole e le frasi.</p><div class="units small">${tile('voci','Alfabeto, parole e frasi',`29 lettere, ${RW.length} parole, ${VO.length} frasi`,pct(VO.map(x=>x.id)))}</div>
    <h2 class="gap">Dal testo al suono</h2><p class="soft">Undici lezioni brevi per leggere ad alta voce quello che vedi scritto.</p><div class="units small">${SO.map((s,i)=>tile('s'+(i+1),`${i+1}. ${esc(s.t)}`,esc(s.w.slice(0,3).map(w=>w[0]).join(', ')),pct(s.w.map((_,k)=>`l_${i}_${k}`)))).join('')}</div>
    <h2 class="gap">Parole nei quadri</h2><p class="soft">Quattro quadri veri da esplorare. ${HOV?'Passa sopra':'Tocca'} le cose, leggi e ascolta come si chiamano.</p><div class="units small pics">${B.map((b,i)=>`<a href="#q-${b[0]}"><img src="${im(b[1])}" alt=""><h3>${no(b[2])}</h3><span class="soft">${pct(BI.filter(x=>x.b===i).map(x=>x.id))}%</span><span class="soft">${esc(b[6])}</span></a>`).join('')}</div>
    ${Object.keys(LV).map(l=>`<h2 class="gap" id="liv-${l}">${LV[l][0]}</h2><p class="soft">${LV[l][1]}</p><div class="units">${U.map((u,i)=>u.lv===l?tile(u.id,`${i+1}. ${no(u.t)}`,`${dot(u.i)} ${esc(u.s)}`,pct(uk(u))):'').join('')}</div>`).join('')}</div>`;
    const s=$('#s'),m=$('#m');if(s)s.onclick=()=>run(plan());if(m)m.onclick=()=>run(plan(1));
    $('#lv').onclick=e=>{const b=e.target.closest('button');if(!b)return;const y=scrollY,l=b.dataset.l;l==='A1'?delete S.from:S.from=l;save();V.oggi();scrollTo(0,y);$(`#lv [data-l="${l}"]`).focus({preventScroll:true})}},
  unit(i){const u=U[i];load(u.id);
    app.innerHTML=`<div class="in"><a href="#oggi">Torna a Oggi</a><h1 class="up">${no(u.t)}</h1><p class="soft">${dot(u.i)} ${esc(u.s)}.</p><p class="soft">${bk(u)}</p><div class="row up"><button class="go" id="st1">Allenati su questa unità</button>${u.d.length?'<button id="dl">Dialogo</button>':''}<a class="btn" href="#t-${u.id}">Lettura</a></div>
    <h2 class="gap">Frasi</h2><ul class="list two">${PH.filter(x=>x.u===i).map(li).join('')}</ul><h2 class="gap">Parole</h2><ul class="list two">${WO.filter(x=>x.u===i).map(li).join('')}</ul><h2 class="gap">${esc(u.g.t)}</h2><p class="note">${esc(u.g.x)}</p></div>`;
    $('#st1').onclick=()=>{const t=day(),ok=x=>x.u===i,nP=PH.filter(x=>ok(x)&&!known(x.id)).slice(0,4),nW=WO.filter(x=>ok(x)&&!known(x.id)).slice(0,6),rev=shuf([...PH,...WO,...GR].filter(x=>ok(x)&&known(x.id))).slice(0,nP.length+nW.length?6:16).map(x=>x.id);run({...none,nP,nW,due:rev})};
    const d=$('#dl');if(d)d.onclick=()=>run({...none,dl:i})},
  voci(){load('ekte');app.innerHTML=`<div class="in"><a href="#oggi">Torna a Oggi</a><h1 class="up">Voci vere</h1><p class="soft lim">Persone di tutta la Norvegia che leggono ad alta voce, registrate in studio tra il 1999 e il 2000. Gli accenti cambiano da una regione all'altra.</p>
    <h2 class="gap">L'alfabeto</h2><div class="alf">${ALF.map(l=>`<button data-play="#${l}" aria-label="Lettera ${l}"><span lang="nb">${l} ${l.toLowerCase()}</span></button>`).join('')}</div><div class="row up"><button class="go" id="al">Quale lettera senti?</button></div>
    <h2 class="gap">Frasi</h2>${LL.map((l,i)=>`<h3 class="gap">${LV[l][0]}</h3><ul class="list two">${VO.filter(x=>x.lv===i).map(li).join('')}</ul>`).join('')}
    <h2 class="gap">Parole</h2><ul class="list two">${RW.map(w=>li({no:w[0],it:w[1]})).join('')}</ul></div>`;
    $('#al').onclick=()=>run({...none,al:1})},
  suono(i){const l=SO[i];load('lyd');load('ekte');app.innerHTML=`<div class="in"><a href="#oggi">Torna a Oggi</a><h1 class="up">${esc(l.t)}</h1><p class="note up">${esc(l.tip)}</p><div class="row up"><button class="go" id="ls">Fai la lezione</button></div><div class="three up">${l.l.map(letter).join('')}</div><h2 class="gap">Parole</h2><ul class="list two">${l.w.map((_,k)=>li(IT[`l_${i}_${k}`])).join('')}</ul>${l.p.length?`<h2 class="gap">Parole che si assomigliano</h2><ul class="list">${l.p.map(p=>`<li><div class="row">${p.map(x=>`${spk(x)}<b>${no(x)}</b>`).join('')}</div></li>`).join('')}</ul>`:''}<h2 class="gap">Frasi</h2><ul class="list">${l.s.map(x=>li({no:x[0],it:x[1]})).join('')}</ul></div>`;
    $('#ls').onclick=()=>run({...none,snd:i})},
  bilde(i){const b=B[i],n=B[(i+1)%B.length];load('bilder');app.innerHTML=`<div class="in"><a href="#oggi">Torna a Oggi</a><h1 class="up">${no(b[2])}</h1><p class="soft">${esc(b[3])}</p><div class="mini up">${pict(i)}<div><div class="row"><button class="go" id="tr">Mettiti alla prova</button><a class="btn" href="#q-${n[0]}">Prossimo quadro</a></div><ul class="list">${BI.filter(x=>x.b===i).map(li).join('')}</ul><p class="soft up fine2">${esc(b[4])}. The Metropolitan Museum of Art, New York. Pubblico dominio, immagine <a href="https://www.metmuseum.org/art/collection/search/${b[5]}" target="_blank" rel="noopener">Open Access</a>, ritagliata.</p></div></div></div>`;
    $('#tr').onclick=()=>run({...none,pi:i})},
  letture(){app.innerHTML=`<div class="in"><h1>Letture</h1><p class="soft lim">Un testo per ogni unità, dal più facile al più lungo. Nelle sessioni arrivano quando ne conosci le frasi, ma puoi leggerli quando vuoi.</p>${Object.keys(LV).map(l=>`<h2 class="gap">${LV[l][0]}</h2><div class="units">${U.map(u=>u.lv===l?`<a href="#t-${u.id}"><h3>${no(u.r.t)}</h3><span class="soft">${S.done['t_'+u.id]?'letto':''}</span><span class="soft">${esc(u.r.i)}</span></a>`:'').join('')}</div>`).join('')}</div>`},
  testo(i){const u=U[i],n=U[i+1];load(u.id);app.innerHTML=`<div class="in book"><a href="#letture">Tutte le letture</a><h1 class="up">${no(u.r.t)}</h1><p class="soft">Livello ${u.lv}. ${HOV?'Passa sopra':'Tocca'} una parola per sapere che cosa vuol dire. IT traduce tutta la frase.</p>${story(u.r)}<div class="row up"><button class="go" id="qz">Rispondi alle domande</button><button id="al">Mostra tutte le traduzioni</button>${n?`<a class="btn" href="#t-${n.id}">Prossima lettura</a>`:''}</div></div>`;
    $('#qz').onclick=()=>run({...none,tx:i});$('#al').onclick=e=>{const h=$('.story i:not([hidden])');document.querySelectorAll('.story .tr').forEach(b=>{$('i',b.parentNode).hidden=!!h;b.setAttribute('aria-expanded',!h)});e.target.textContent=h?'Mostra tutte le traduzioni':'Nascondi le traduzioni'}},
  frasi(){app.innerHTML=`<div class="in"><h1>Frasi e parole</h1><p class="soft lim">Cerca in italiano o in norvegese. Vanno bene anche a, o, ae al posto di å, ø, æ.</p><input type="search" id="q" aria-label="Cerca una frase o una parola" placeholder="per esempio: quanto costa"><div id="r"></div></div>`;
    const f=$('#q'),d=()=>{const t=fold(f.value.trim()),h=U.map((u,i)=>{const m=[...PH,...WO].filter(x=>x.u===i&&(!t||fold(x.it).includes(t)||fold(x.no).includes(t)));return m.length?`<h2 class="gap">${no(u.t)}</h2><ul class="list two">${m.map(li).join('')}</ul>`:''}).join('');$('#r').innerHTML=h||'<p class="up">Non trovo niente. Prova con una parola sola.</p>'};f.oninput=d;d()},
  quadro(){load('lyd');app.innerHTML=`<div class="in"><a href="#oggi">Torna a Oggi</a><h1 class="up">${no('Utsikt over Hallingdal')}</h1><p class="soft">Veduta di Hallingdal, 1844</p><div class="mini up"><img src="${im('hero')}" alt="Quadro: una valle norvegese al tramonto, con un grande abete in primo piano"><div><h2>Leggi il quadro</h2><ul class="list">${M.lines.map(l=>li({no:l[0],it:l[1]})).join('')}</ul><p class="note up">Johan Christian Dahl (1788-1857), nato a Bergen, è considerato il padre della pittura di paesaggio norvegese. Ha vissuto quasi sempre a Dresda e ha dipinto molte montagne di casa a memoria e dai suoi schizzi.</p><p class="soft up fine2">J.C. Dahl, <i>View over Hallingdal</i>, 1844. The Metropolitan Museum of Art, New York. Opera di pubblico dominio, immagine <a href="https://www.metmuseum.org/art/collection/search/441967" target="_blank" rel="noopener">Open Access del museo</a>, ritagliata.</p></div></div></div>`},
  cultura(){load('kultur0');const ks=[...new Set(KU.map(c=>c.k))];app.innerHTML=`<div class="in"><h1>Cultura in norvegese</h1><p class="soft lim">Tradizioni, modi di dire, miti e libri, letti in lingua. Ogni sessione ne porta uno nuovo.</p><div class="row up" id="fk"><button aria-pressed="true" data-k="">Tutto</button>${ks.map(k=>`<button aria-pressed="false" data-k="${esc(k)}">${esc(k)}</button>`).join('')}</div><div id="cu"></div></div>`;
    const d=k=>$('#cu').innerHTML=KU.filter(c=>!k||c.k===k).map(c=>`<div class="sec"><span class="soft">${esc(c.k)}</span><h2>${esc(c.t)}</h2>${cul(c)}</div>`).join('');d('');
    $('#fk').onclick=e=>{const b=e.target.closest('button');if(!b)return;document.querySelectorAll('#fk button').forEach(x=>x.setAttribute('aria-pressed',x===b));d(b.dataset.k)}},
  altro(msg=''){app.innerHTML=`<div class="in"><h1>Altro</h1>
    <div class="sec first"><h2>Ritmo</h2><label class="lab">Minuti al giorno<select id="mn">${MINS.map(m=>`<option ${m===S.min?'selected':''}>${m}</option>`).join('')}</select></label><label class="chk"><input type="checkbox" id="mt" ${S.mute?'checked':''}> Senza audio: solo lettura, comodo in treno</label></div>
    <div class="sec"><h2>Porta i progressi su un altro dispositivo</h2><p class="lim">I progressi restano solo su questo dispositivo. Copia il codice, mandalo all'altro e incollalo nel riquadro. I progressi si uniscono, non si cancellano.</p><button id="cp">Copia il codice</button><label class="lab">Codice dell'altro dispositivo<textarea id="cd" rows="3"></textarea></label><button id="im">Unisci i progressi</button><p id="ms" role="status">${esc(msg)}</p></div>
    <div class="sec"><h2>I tuoi libri</h2><p class="lim">L'ordine delle unità, i temi, il lessico e la grammatica seguono Norsk på 1-2-3, På vei e Stein på stein fino al B1, Her på berget e Det går bra! per il B2, I samme båt! per il C1. Le frasi, le letture e gli esercizi sono scritti apposta per l'app.</p><ul class="books">${U.map((u,i)=>`<li><a href="#${u.id}">${i+1}. ${no(u.t)}</a><span class="soft">${bk(u).replace('Nei tuoi libri: ','')}</span></li>`).join('')}</ul></div>
    <div class="sec"><h2>Le voci</h2><p class="lim">Le lettere, molte parole singole e le frasi della pagina <a href="#voci">Voci vere</a> sono registrazioni di persone norvegesi. Il pulsante con la persona fa sentire la voce vera della parola senza articolo. Vengono dal corpus NST della Biblioteca nazionale norvegese, donato al pubblico dominio (<a href="https://creativecommons.org/publicdomain/zero/1.0/deed.it" target="_blank" rel="noopener">CC0</a>). Tutto il resto è una voce sintetica, NST Talesyntese, che nessun madrelingua ha controllato.</p></div>
    <div class="sec"><h2>Siti che insegnano norvegese</h2><ul class="sites">${SITES.map(s=>`<li><h3><a href="${s[1]}" target="_blank" rel="noopener">${s[0]}</a></h3>${s[2]}</li>`).join('')}</ul></div>
    <div class="sec"><h2>Ricomincia da capo</h2><p>Cancella tutti i progressi su questo dispositivo.</p><div id="rz"><button id="rs">Cancella i progressi</button></div></div></div>`;
    $('#mn').onchange=e=>{S.min=+e.target.value;save()};$('#mt').onchange=e=>{e.target.checked?S.mute=1:delete S.mute;save()};
    $('#cp').onclick=async()=>{const c=btoa(JSON.stringify(S));try{await navigator.clipboard.writeText(c);$('#ms').textContent='Codice copiato.'}catch(e){$('#cd').value=c;$('#cd').select();$('#ms').textContent='Copia il codice dal riquadro qui sopra.'}};
    $('#im').onclick=()=>{try{const o=clean(JSON.parse(atob($('#cd').value.replace(/\s/g,''))));let n=0;
        for(const k in o.c)if(!S.c[k]||o.c[k][2]>S.c[k][2]){S.c[k]=o.c[k];n++}
        for(const k in o.days)S.days[k]=Math.max(S.days[k]||0,o.days[k]);Object.assign(S.done,o.done);save();$('#cd').value='';$('#ms').textContent=n?`Fatto: ${pl(n,'scheda aggiornata','schede aggiornate')}.`:'Era già tutto aggiornato.'}
      catch(e){$('#ms').textContent='Il codice non è completo. Copialo di nuovo per intero.'}};
    $('#rs').onclick=()=>{$('#rz').innerHTML='<div class="row"><button class="go" id="ry">Sì, cancella tutto</button><button id="rn">Annulla</button></div>';$('#rn').onclick=()=>V.altro();$('#ry').onclick=()=>{S={v:1,c:{},days:{},done:{},min:S.min,...(S.from&&{from:S.from})};save();V.altro('Progressi cancellati.')}}}
};
const SITES=[["NTNU, LearnNoW","https://www.ntnu.edu/learnnow","Il corso gratuito dell'università di Trondheim, con testi, grammatica e audio di persone vere. In inglese."],
["Klar Tale","https://www.klartale.no/","Il giornale norvegese scritto in lingua facile. Ottimo dalla fine del livello A2."],
["Ordbøkene","https://ordbokene.no/","Il dizionario ufficiale del bokmål e del nynorsk, gratuito. In norvegese, con tutte le forme delle parole."],
["Bokselskap","https://www.bokselskap.no/","Classici norvegesi gratuiti e completi, comprese le fiabe di Asbjørnsen e Moe. Per dopo il B1."],
["LanguageGuide","https://www.languageguide.org/norwegian/vocabulary","Vocabolario norvegese per immagini: passi sopra le cose e le ascolti. Gratuito, ha ispirato la parte dei quadri."]];
const route=()=>{document.body.classList.remove('busy');const h=location.hash.slice(1)||'oggi',u=U.findIndex(x=>x.id===h),t=U.findIndex(x=>'t-'+x.id===h),s=h.match(/^s(\d+)$/),b=B.findIndex(x=>'q-'+x[0]===h);hint(null);
  const pg=['oggi','letture','frasi','cultura','altro','quadro','voci'].includes(h)?h:'oggi',nav=t>=0?'letture':u>=0||s||b>=0||pg==='quadro'||pg==='voci'?'oggi':pg;
  document.querySelectorAll('#nav a').forEach(a=>a.getAttribute('href')==='#'+nav?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
  b>=0?V.bilde(b):u>=0?V.unit(u):t>=0?V.testo(t):s&&SO[s[1]-1]?V.suono(s[1]-1):V[pg]();scrollTo(0,0)};
addEventListener('hashchange',route);route();
if('serviceWorker'in navigator&&/^http/.test(location.protocol)&&!window.IMG)navigator.serviceWorker.register('sw.js').catch(()=>{});
if(navigator.storage&&navigator.storage.persist&&location.protocol==='https:')navigator.storage.persist().catch(()=>{});
}
