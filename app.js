{
const $=s=>document.querySelector(s),h=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const M='Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' '),ML='January February March April May June July August September October November December'.split(' ');
const mon=()=>new Date().getMonth()+1,uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1),pick=a=>a[Math.floor(Math.random()*a.length)];
const strs=v=>(Array.isArray(v)?v:[]).filter(x=>typeof x==='string'&&x.trim());
const safeUrl=u=>{try{const x=new URL(u);return x.protocol==='https:'?x.href:''}catch{return''}};
const clone=o=>JSON.parse(JSON.stringify(o));

/* ---------- profile and view state ---------- */
const PDEF={region:'UK',who:'all',top:'',bottom:'',shoe:'',kid:'',max:0,colours:[],styles:[],shapes:[],avoid:''};
const P=()=>({...PDEF,...S.prefs.me});
const setP=x=>save('prefs','me',{...P(),...x});
const FDEF={cat:'',max:0,cond:'any',size:'',fit:'',brand:'',colour:'',style:'',wear:'',good:false,sort:'best'};
const ui={seg:'all',q:'',f:{...FDEF},desc:'',about:'',board:'',group:'mixed',slot:'top',studio:null,picks:null,...LS.get('ui',{})};
ui.f={...FDEF,...ui.f};if(ui.seg==='live')ui.seg='all';
const keep=()=>LS.set('ui',ui);
const CUR={UK:['£',1],US:['$',1.3],EU:['€',1.17]};
const money=n=>{const [s,r]=CUR[P().region];return s+Math.round(n*r)};
const local=n=>n*CUR[P().region][1];
const cash=(n,c)=>{try{return new Intl.NumberFormat(undefined,{style:'currency',currency:c||'GBP',minimumFractionDigits:n%1?2:0}).format(n)}catch{return n+' '+c}};

/* ---------- items ---------- */
const BY={};CAT.forEach(i=>BY[i.id]=i);
const all=()=>[...Object.values(S.finds).sort((a,b)=>b.ts-a.ts),...CAT];
const get=id=>S.finds[id]||BY[id];
const state=(i,m=mon())=>{const s=SEASONS[i.season];return s.b.includes(m)?'b':s.o.includes(m)?'o':s.p.includes(m)?'p':'n'};
const nextBest=i=>{let m=mon();for(let k=0;k<12;k++){if(SEASONS[i.season].b.includes((m-1+k)%12+1))return[(m-1+k)%12+1,k]}return[m,0]};
const seasonLine=i=>{const s=state(i),[m]=nextBest(i);return s==='b'?'Usually cheapest now':s==='o'?`Fair now, cheapest in ${M[m-1]}`:s==='p'?`Full price season, wait for ${M[m-1]}`:`Cheapest in ${M[m-1]}`};
const forWho=(i,w)=>w==='all'||i.aud.includes({women:'w',men:'m',kids:'k'}[w]);
const isSaved=id=>!!S.marks[id]?.saved;
const colOf=i=>{const c=P().colours,f=ui.f.colour;return i.colours.includes(f)?f:i.colours.find(x=>c.includes(x)&&photoOf(i.id,x))||i.colours[0]};
// a real photo when there is one in this colour and pattern, else the drawing
const art=(id,shape,c,p)=>{const f=photoOf(id,c);return f&&(p||'')===(BY[id]?.pattern||'')?`<img class="cut" src="${f}" alt="" loading="lazy" draggable="false">`:garment(shape,c,p)};
const sizeFor=i=>{const p=P();return i.shape==='scarf'||i.cat==='Accessories'?'':i.cat==='Kids'||p.who==='kids'?p.kid:i.cat==='Shoes'?p.shoe:i.cat==='Bottoms'?p.bottom||p.top:p.top};
const price=(i,c)=>i.live?i.price:local(c==='new'?i.neu[0]:i.used[0]);
const likes=()=>{const w={};Object.keys(S.marks).forEach(id=>{const i=get(id);if(i&&S.marks[id].saved)[...i.styles,i.cat].forEach(k=>w[k]=(w[k]||0)+1)});return w};
function score(i,L=likes()){
  const p=P();let s={b:5,o:2.5,n:0,p:-2.5}[state(i)]+(i.live||photoOf(i.id,colOf(i))?0:-6);
  s+=i.styles.filter(x=>p.styles.includes(x)).length*3+(i.colours.some(c=>p.colours.includes(c))?2:0)+(p.shapes.includes(i.fit)?2:0);
  s+=Math.min(4,[...i.styles,i.cat].reduce((a,k)=>a+(L[k]||0),0)*.6);
  if(p.max&&price(i,'used')>p.max)s-=5;if(i.live)s+=2;if(S.marks[i.id]?.seen)s-=.5;return s;
}
const SYN={sweater:'jumper',sneakers:'trainers',sneaker:'trainers',trainer:'trainers',pants:'trousers',trouser:'trousers',tshirt:'t-shirt',tee:'t-shirt',handbag:'bag',purse:'bag',sweatpants:'joggers',vest:'vest',purple:'purple',boots:'boot',jackets:'jacket',coats:'coat',dresses:'dress',shirts:'shirt',skirts:'skirt',jean:'jeans',shoes:'shoes',gym:'sport',running:'sport',office:'work',wedding:'party',beach:'holiday',hiking:'outdoor',winter:'winter',warm:'winter',cosy:'winter',cold:'winter',smart:'work',formal:'party',baby:'kids',child:'kids',children:'kids',girls:'kids',boys:'kids',womens:'women',mens:'men',"women's":'women',"men's":'men'};
const STOP=new Set('a an the for to of and or in on with my i me need want something some that is it can wear under below less than looking new clothes clothing outfit around about up'.split(' '));
const hay=i=>i._h||(i._h=[i.name,i.cat,i.shape,i.season,i.fit,...i.colours,...i.styles,...i.occ,...i.brands,...i.wear,i.wear[0]==='all'?'':'',i.aud.includes('w')?'women':'',i.aud.includes('m')?'men':'',i.aud.includes('k')?'kids':'',i.retailer||''].join(' ').toLowerCase());
const words=q=>q.toLowerCase().replace(/[£$€]?\d+/g,' ').split(/[^a-zé'-]+/).filter(w=>w&&!STOP.has(w)).map(w=>SYN[w]||w);
const hit=(i,w)=>w==='men'?i.aud.includes('m'):hay(i).includes(w)||(w.endsWith('s')&&hay(i).includes(w.slice(0,-1)));
const under=q=>+(q.match(/(?:under|below|less than|max|up to)\s*[£$€]?\s*(\d+)/i)?.[1]||0);
function results(){
  const f=ui.f,who=P().who,ws=words(ui.q),cap2=under(ui.q),L=likes();
  let r=all().filter(i=>{
    const m=S.marks[i.id]||{};
    if(ui.seg==='saved')return m.saved;if(ui.seg==='seen')return m.seen;
    if(!forWho(i,who))return false;
    if(f.cat&&i.cat!==f.cat||f.fit&&i.fit!==f.fit||f.brand&&!i.brands.includes(f.brand)||f.colour&&!i.colours.includes(f.colour)||f.style&&!i.styles.includes(f.style))return false;
    if(f.wear&&!i.wear.includes('all')&&!i.wear.includes(f.wear))return false;
    if(f.good&&!['b','o'].includes(state(i)))return false;
    if(i.live){if(f.cond!=='any'&&(f.cond==='new')!==['new','outlet'].includes(i.cond))return false;if(f.size&&i.sizes?.length&&!i.sizes.some(s=>s.toLowerCase().split(/[^a-z0-9-]+/).includes(f.size.toLowerCase())))return false}
    const max=Math.min(f.max||1e9,cap2||1e9);if(price(i,f.cond)>max)return false;
    return ws.every(w=>hit(i,w));
  });
  if(ui.seg==='seen')return r.sort((a,b)=>S.marks[b.id].seen-S.marks[a.id].seen);
  if(ui.seg==='saved')return r.sort((a,b)=>S.marks[b.id].saved-S.marks[a.id].saved);
  if(f.sort==='low')r.sort((a,b)=>price(a,f.cond)-price(b,f.cond));
  else if(f.sort==='high')r.sort((a,b)=>price(b,f.cond)-price(a,f.cond));
  else if(f.sort==='season')r.sort((a,b)=>nextBest(a)[1]-nextBest(b)[1]);
  else{const sc=new Map(r.map(i=>[i,score(i,L)]));r.sort((a,b)=>sc.get(b)-sc.get(a))}
  return ui.seg==='you'?r.slice(0,24):r;
}
const HEART='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5C5 15.5 2.5 12 2.5 8.4 2.5 5.4 4.8 3.5 7.3 3.5c2 0 3.7 1.1 4.7 3 1-1.9 2.7-3 4.7-3 2.5 0 4.8 1.9 4.8 4.9 0 3.6-2.5 7.1-9.5 12.100Z"/></svg>';
const heart=i=>`<button class="heart" data-a="save" data-id="${h(i.id)}" aria-pressed="${isSaved(i.id)}" aria-label="Save ${h(i.name)}">${HEART}</button>`;
const priceLine=i=>i.live?`${h(cash(i.price,i.cur))} at ${h(i.retailer)}`:`<span class="pr"><strong>${money(i.neu[0])}–${money(i.neu[1])}</strong> new</span><span class="pr"><strong>${money(i.used[0])}–${money(i.used[1])}</strong> second-hand</span>`;
const pics=i=>(S.marks[i.id]?.pics||[]).filter(x=>/^[\w-]+$/.test(x));
// a tile shows the person's own photo first, then a catalogue photo, then the drawing
const face=(i,c)=>{const own=pics(i)[0];return own?`<span class="tile ph"><img src="${picUrl(own)}" alt="" loading="lazy"></span>`:`<span class="tile">${art(i.id,i.shape,c||colOf(i),i.pattern)}</span>`};
const cdots=i=>PHOTOS[i.id]?.length>1?`<span class="cds" aria-hidden="true">${PHOTOS[i.id].map(c=>`<i style="background:${COLOURS[c]}"></i>`).join('')}</span>`:'';
const card=(i,o={})=>`<div class="item"><button class="o" data-a="open" data-id="${h(i.id)}" data-c="${h(o.colour||'')}">${face(i,o.colour)}${cdots(i)}<b>${h(i.name)}</b><span class="sm">${priceLine(i)}</span><span class="sm ${state(i)==='b'?'now':'soft'}">${o.why?h(o.why):seasonLine(i)}</span></button>${i.live?`<span class="badge">${{new:'New',outlet:'Outlet',preloved:'Second-hand',vintage:'Vintage'}[i.cond]}</span>`:''}${heart(i)}</div>`;

/* ---------- pages ---------- */
const TABS=[['shop','Shop','M4 8h16l-1.5 12h-13ZM8.5 8c0-6 7-6 7 0'],['style','Style','M12 3l2.2 6.300L21 11.500l-6.8 2.200L12 20.500l-2.2-6.800L3 11.500l6.8-2.200Z'],['studio','Try on','M12 8c0-2 2-1.5 2-3.500A2 2 0 0 0 10 4.500M12 8l9 7.500c1 1 .5 2.5-1 2.500H4c-1.5 0-2-1.5-1-2.500Z'],['boards','Boards','M4 4h7v9H4ZM13.5 4H20v5h-6.500ZM13.5 11.500H20V20h-6.500ZM4 15.500h7V20H4Z'],['calendar','Sales','M4 6h16v14H4ZM4 10h16M8 3.500V7M16 3.500V7']];
const tab=()=>{const t=location.hash.slice(1);return TABS.some(x=>x[0]===t)?t:'shop'};
function nav(){$('#nav').innerHTML=TABS.map(([k,n,d])=>`<a href="#${k}" ${tab()===k?'aria-current="true"':''}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>${n}</a>`).join('')}
const VIEWS={shop,style,studio,boards,calendar};
let lookAng;
function draw(){const px=$('#pills')?.scrollLeft||0,cx=$('.cats')?.scrollLeft||0,a=document.activeElement,id=a?.id,pos=a?.selectionStart;applyWho(P().who);lookAng=$('#look')?.angle?.()??lookAng;if($('#look'))turnStop?.();nav();$('#main').innerHTML=VIEWS[tab()]();if($('#look'))mountLook();if($('#pills'))$('#pills').scrollLeft=nf()?0:px;if($('.cats'))$('.cats').scrollLeft=cx;if(id&&$('#main').querySelector('#'+CSS.escape(id))){const n=$('#'+CSS.escape(id));n.focus({preventScroll:true});try{n.setSelectionRange(pos,pos)}catch{}}}
const seg=(name,opts,cur)=>opts.map(([v,t])=>`<button data-a="${name}" data-v="${h(v)}" aria-pressed="${v===cur}">${h(t)}</button>`).join('');

const railHtml=()=>{
  const m=mon(),who=P().who,hang=CAT.filter(i=>!['Shoes','Accessories','Swim','Active'].includes(i.cat)&&forWho(i,who)&&(who==='kids'||i.cat!=='Kids'));
  const rank={b:0,o:1,n:2,p:3},seen=new Set();let rail=hang.filter(i=>rank[state(i)]<2).sort((a,b)=>rank[state(a)]-rank[state(b)]||score(b)-score(a)).filter(i=>!seen.has(i.shape)&&seen.add(i.shape));
  // one of each category in turn, so the rail is a mix; outer layers lead
  const turn={},ord=['Outerwear','Knitwear','Dresses','Tailoring','Bottoms','Tops','Kids'];rail=rail.map(i=>[i,(turn[i.cat]=(turn[i.cat]||0)+1)*10+ord.indexOf(i.cat)]).sort((a,b)=>a[1]-b[1]).slice(0,10).map(x=>x[0]);
  return `<div class="rail"><ul>${rail.map(i=>`<li><button data-a="open" data-id="${i.id}"><svg class="hg" viewBox="0 0 60 44" aria-hidden="true"><path d="M30 44V29C30 23 42 23 42 14C42 4 24 3 23 14" fill="none" stroke="#7d7190" stroke-width="4" stroke-linecap="round"/></svg><span class="hang">${art(i.id,i.shape,colOf(i),i.pattern)}</span><strong>${h(i.name)}</strong><small>${seasonLine(i)}</small></button></li>`).join('')}</ul></div>`;
};
const whoSeg=()=>`<div class="who" role="group" aria-label="Shopping for">${seg('who',[['women','Women'],['men','Men'],['kids','Kids'],['all','All']],P().who)}</div>`;
const nowCheap=()=>Object.values(SEASONS).filter(s=>s.b.includes(mon())).map(s=>s.n.split(/ and |,/)[0].toLowerCase());
function shop(){
  const cats=[...new Set(pool().map(i=>i.cat))].map(c=>[c,pool().find(i=>i.cat===c&&PHOTOS[i.id])||pool().find(i=>i.cat===c)]),now=nowCheap(),who=P().who;
  return `<div class="hero slim"><div class="w"><h1>${{women:'Women’s clothes',men:'Men’s clothes',kids:'Kids’ clothes',all:'Find clothes'}[who]}</h1>${whoSeg()}
   <form class="search" data-a="find"><input id="q" type="search" enterkeyhint="search" placeholder="Green coat" aria-label="Search clothing" value="${h(ui.q)}"><button class="hot" type="submit">Compare shops</button></form>
   <p class="sm">${now.length?`Cheapest in ${ML[mon()-1]}: ${now.slice(0,3).join(', ')}. `:''}<a href="#calendar">See when to buy</a></p></div></div>
  <section class="v"><div class="w stack">
   <div id="livebox"></div>
   <div class="scroll cats" role="group" aria-label="Type of clothing">${cats.map(([c,i])=>`<button data-a="cat" data-v="${h(c)}" aria-pressed="${ui.f.cat===c}"><span>${art(i.id,i.shape,i.colours[0],i.pattern)}</span>${h(c)}</button>`).join('')}</div>
   <div class="bar" id="bar">${pills()}</div>
   <div class="scroll tabs">${seg('seg',[['all','All pieces'],['you','For you'],['saved',`Saved (${Object.values(S.marks).filter(x=>x.saved).length})`],['seen','Seen']],ui.seg)}</div>
   <div id="res">${resHtml()}</div><p class="soft sm">Photos: <a href="${PHOTO_SRC}" target="_blank" rel="noopener">Clothing Dataset</a> by Alexey Grigorev and contributors, public domain (CC0).</p></div></section>`;
}
const nf=()=>Object.keys(FDEF).filter(k=>k!=='sort'&&ui.f[k]!==FDEF[k]).length;
const uniq=k=>[...new Set(CAT.flatMap(k))].sort(),any=(l,t)=>[['',t],...l.map(x=>[x,cap(x)])];
const sizeList=()=>{const p=P(),g=p.who==='kids'?'kids':p.who==='men'?'men':'women';return[...new Set([...SIZES[g][p.region],...(p.who==='all'?SIZES.men[p.region]:[])])]};
const filterOpts=()=>{const c=CUR[P().region][0],steps=[...new Set([15,30,50,75,100,150,200,ui.f.max].filter(Boolean))].sort((a,b)=>a-b);return{
 cat:any([...new Set(CAT.map(i=>i.cat))],'Type'),max:[[0,'Price'],...steps.map(n=>[n,`Under ${c}${n}`])],size:[['','Size'],...sizeList().map(x=>[x,'Size '+x])],colour:any(Object.keys(COLOURS),'Colour'),fit:any(uniq(i=>i.fit),'Shape'),brand:any(uniq(i=>i.brands),'Brand'),
 cond:[['any','Condition'],['new','New'],['used','Second-hand']],style:any(uniq(i=>i.styles),'Style'),wear:any(['spring','summer','autumn','winter'],'Season')}};
// One slim row: each pill is a native picker showing its own value. Active ones move to the front.
function pills(){
  const o=filterOpts(),f=ui.f,on=k=>f[k]!==FDEF[k],keys=Object.keys(o).sort((a,b)=>on(b)-on(a)),n=nf();
  const pill=(id,attr,list,v,act,lab)=>`<select class="pill${act?' on':''}" id="${id}" ${attr} aria-label="${lab}">${list.map(([a,b])=>`<option value="${h(a)}" ${String(a)===String(v)?'selected':''}>${h(b)}</option>`).join('')}</select>`;
  return `<button class="ico" data-a="filters" aria-label="All filters${n?`, ${n} on`:''}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7h10M19 7h2M3 17h2M11 17h10"/><circle cx="16" cy="7" r="2.6"/><circle cx="8" cy="17" r="2.6"/></svg>${n?`<b>${n}</b>`:''}</button><div class="pills" id="pills">${n?'<button class="pill" data-a="resetf">Clear</button>':''}${keys.map(k=>pill('q-'+k,`data-f="${k}"`,o[k],f[k],on(k),o[k][0][1]==='Season'?'Season to wear':o[k][0][1])).join('')}${pill('q-sort','data-f="sort"',[['best','Best for me'],['low','Lowest price'],['high','Highest price'],['season','Soonest sale']],f.sort,f.sort!=='best','Sort by')}</div>`;
}
function resHtml(){
  const r=results(),E={saved:['Nothing saved yet','Tap the heart on anything you like. Saved pieces also show up in your buying plan.'],seen:['Nothing seen yet','Pieces you open are listed here, newest first.']}[ui.seg];
  const head=`<div class="row sp"><h2>${{all:ui.f.cat||'All pieces',you:'Picked for you',saved:'Saved',seen:'Seen'}[ui.seg]}</h2><span class="row">${ui.seg==='seen'&&r.length?`<button data-a="clear${ui.seg}">Clear</button>`:''}<span class="soft sm">${r.length} ${r.length===1?'piece':'pieces'}</span></span></div>`;
  if(!r.length)return head+`<div class="empty"><h3>${E?E[0]:'No matches in the catalogue'}</h3><p>${E?E[1]:'Loosen a filter, or press Compare shops to look for exactly this.'}</p>${E?'':'<button data-a="resetf">Clear search and filters</button>'}</div>`;
  return head+(ui.seg==='you'&&!P().styles.length&&!P().colours.length?'<p class="soft" style="margin-top:8px">Based on the season and what you save. Set up Style for sharper picks.</p>':'')+(ui.seg==='all'?'<p class="soft sm" style="margin-top:6px">Photos are real examples of each kind of garment. Prices are typical ranges, not live.</p>':'')+`<div class="grid">${r.map(i=>card(i)).join('')}</div>`;
}
const refresh=()=>{if($('#res'))$('#res').innerHTML=resHtml()};

const say=t=>{if($('#livebox'))$('#livebox').innerHTML=t?`<p class="err">${h(t)}</p>`:''};
/* ---------- dialogs ---------- */
const D=$('#dlg');let cur=null;
function sheet(title,html,keepPos){const y=keepPos?$('#db').scrollTop:0;$('#db').innerHTML=`<div class="dh"><h2>${h(title)}</h2><button data-a="close">Close</button></div>${html}`;if(!D.open)D.showModal();$('#db').scrollTop=y}
D.addEventListener('click',e=>{if(e.target===D)D.close()});D.addEventListener('close',()=>{if(D.open)return;turnStop?.();cur=null;document.body.append($('#toast'));if(tab()==='shop')refresh();if(tab()==='studio')draw()});
let tt;function toast(msg,undo){const t=$('#toast');(D.open?D:document.body).append(t);t.innerHTML=`<span>${h(msg)}</span>${undo?'<button>Undo</button>':''}`;t.hidden=false;clearTimeout(tt);tt=setTimeout(()=>t.hidden=true,undo?7000:3200);if(undo)t.querySelector('button').onclick=()=>{undo();t.hidden=true;draw()}}
const monthsHtml=s=>`<div class="months">${M.map((n,k)=>{const c=s.b.includes(k+1)?'b':s.o.includes(k+1)?'o':'',t={b:'usually cheapest',o:'fair',p:'full price'}[s.b.includes(k+1)?'b':s.o.includes(k+1)?'o':'p'];return`<i class="${c}${k+1===mon()?' t':''}" title="${ML[k]}: ${s.p.includes(k+1)||c?t:'ordinary prices'}" aria-label="${ML[k]}: ${s.p.includes(k+1)||c?t:'ordinary prices'}">${n[0]}</i>`}).join('')}</div>`;
const KEY='<p class="key soft"><span><i class="b"></i>Usually cheapest</span><span><i class="o"></i>Fair</span><span><i></i>Ordinary or full price</span><span>Outlined: this month</span></p>';
const dotsHtml=(list,sel,a)=>`<div class="dots">${list.map(c=>`<button class="dot" data-a="${a}" data-v="${h(c)}" aria-pressed="${Array.isArray(sel)?sel.includes(c):sel===c}" aria-label="${h(c)}" title="${h(c)}"><i style="background:${COLOURS[c]||'#999'}"></i></button>`).join('')}</div>`;
const queryFor=()=>{const i=cur.item,p=P();return[i.live?i.brands[0]:cur.brand,cur.colour,cur.pattern&&!/stripe|check/i.test(i.name)&&{stripe:'striped',check:'checked',dots:'polka dot',floral:'floral'}[cur.pattern],i.live?i.name:i.name.toLowerCase(),!i.live&&i.cat!=='Kids'&&p.who!=='all'?{women:"women's",men:"men's",kids:'kids'}[p.who]:''].filter(Boolean).join(' ')};
const sizeText=i=>{const s=sizeFor(i);return s?`${P().region} size ${s}`:''};
function openItem(id,colour,pattern){
  const i=get(id);if(!i)return;const m=S.marks[id]||{};save('marks',id,{...m,seen:Date.now()});
  cur={item:i,colour:colour||colOf(i),pattern:pattern??i.pattern,brand:'',view:pics(i).length?'mine':'photo',shot:0};itemSheet();
}
/* the 3D model */
const srcOf=(id,shape,c,p)=>photoOf(id,c)&&(p||'')===(BY[id]?.pattern||'')?photoOf(id,c):'data:image/svg+xml,'+encodeURIComponent(garment(shape,c,p).replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" width="400" height="480" '));
const part=(id,shape,c,p,x)=>({shape,src:srcOf(id,shape,c,p),pattern:p,hex:COLOURS[c],fit:BY[id]?.fit,...x});
const basic=(id,c)=>part(id,BY[id].shape,BY[id].colours.includes(c)?c:BY[id].colours[0],BY[id].pattern);
const bodyOf=i=>i&&(i.cat==='Kids'||i.aud==='k')||P().who==='kids'?'k':i&&!i.aud.includes('m')?'w':i&&!i.aud.includes('w')?'m':P().who==='men'?'m':P().who==='women'?'w':ui.body||'w';
const canSwap=i=>P().who==='all'&&bodyOf(i)!=='k'&&(!i||i.aud.includes('w')&&i.aud.includes('m'));
const isDress=g=>g.k==='top'&&g.len<.7&&!g.out;
// one piece, worn with plain basics so it reads as an outfit
function wearOne(i,c,p){
  const g=WEAR[i.shape],me=part(i.id,i.shape,c,p),shoes=basic('shoe-white','white'),tee=basic('tee-classic','white'),jeans=basic('jean-straight','navy');
  if(g.k==='swim')return[me];if(i.shape==='dungarees'||i.shape==='pinafore')return[tee,me,shoes];if(g.k==='suit'||isDress(g))return[me,shoes];
  if(g.k==='legs'||g.k==='skirt')return[me,tee,shoes];
  if(g.out||g.open)return[jeans,{...tee,under:!!g.sl,within:i.shape},{...me,over:!!g.open},shoes];
  return[jeans,me,shoes];
}
const turnBar=(swap,body)=>`<div class="row turns"><button data-a="face" data-v="0">Front</button><button data-a="face" data-v="1.5708">Side</button><button data-a="face" data-v="3.1416">Back</button>${swap?`<span class="who two2" role="group" aria-label="Model">${seg('body',[['w','Woman'],['m','Man']],body)}</span>`:''}</div>`;
function mountLook(){
  const L=lookParts(ui.studio),outer=ui.studio.outer&&get(ui.studio.outer.id),og=outer&&WEAR[outer.shape],o={bottom:0,top:1,outer:2,shoes:3,extra:4};
  modelView($('#look'),L.sort((a,b)=>o[a[0]]-o[b[0]]).map(([k,v,i])=>part(v.id,i.shape,v.colour,v.pattern,k==='outer'?{over:!!og.open}:k==='top'||k==='bottom'?{under:!!og?.sl,within:og&&outer.shape}:{})),{body:bodyOf(),label:'Your look',start:lookAng});lookAng??=0;
}
let hunt={};
function itemSheet(keepPos){
  const {item:i,colour,pattern}=cur,p=P(),s=SEASONS[i.season],st=state(i),[nb]=nextBest(i),H=S.hunts[i.id],m=S.marks[i.id]||{},max=i.live?0:local(i.neu[1]);
  const bar=(n,a,cls)=>`<div class="${cls}"><div class="row sp"><strong>${n}</strong><span>${money(a[0])} to ${money(a[1])}</span></div><div class="tr"><i style="left:${local(a[0])/max*100}%;width:${(local(a[1])-local(a[0]))/max*100}%"></i></div></div>`;
  const advice=st==='b'?'Good month to buy.':st==='o'?`Fair month. ${ML[nb-1]} is usually cheaper.`:st==='p'?`Shops charge full price now. Go second-hand, or wait for ${ML[nb-1]}.`:`No strong pattern this month. ${ML[nb-1]} is usually cheapest.`;
  const like=all().filter(x=>x.id!==i.id&&x.aud.split('').some(a=>i.aud.includes(a))).map(x=>[x,(x.cat===i.cat?3:0)+x.styles.filter(z=>i.styles.includes(z)).length*2+(x.colours.includes(colour)?1:0)]).sort((a,b)=>b[1]-a[1]).slice(0,4).map(x=>x[0]);
  const q=queryFor(),mx=p.max;
  const cols=[...new Set([...(PHOTOS[i.id]||[]),...i.colours,...Object.keys(COLOURS)])];
  cmp={more:keepPos&&cmp.id===i.id&&cmp.more,q,max:mx,size:sizeFor(i),ref:i.live?i.price:local(i.used[0]),id:i.id};
  sheet(i.name,`<div class="stack"><div class="two"><div><div class="scroll" style="margin:0 0 10px;padding:0">${seg('view',[['photo','Photo'],...(canWear(i.shape)?(bodyOf(i)==='k'&&i.cat==='Swim'?[]:[['model','On a model']]):[['turn','Turn in 3D']]),['mine',`My photos${pics(i).length?` (${pics(i).length})`:''}`]],cur.view)}</div><div id="view">${viewHtml()}</div>${i.live||cur.view==='mine'?'':`<div class="strip" id="cstrip" style="margin-top:12px"><div class="dots">${cols.map(c=>photoOf(i.id,c)?`<button class="th" data-a="icol" data-v="${c}" aria-pressed="${c===colour}" aria-label="${c}, photo"><img class="cut" src="${photoOf(i.id,c)}" alt=""></button>`:`<button class="dot" data-a="icol" data-v="${c}" aria-pressed="${c===colour}" aria-label="${c}, drawing"><i style="background:${COLOURS[c]}"></i></button>`).join('')}</div></div>`}</div>
  <div class="stack">
  ${i.live?`<div><p class="p" style="font-size:30px;font-weight:800">${h(cash(i.price,i.cur))}</p><p>${h(i.retailer)}, found ${new Date(i.ts).toLocaleDateString()}. Check the price before you buy.</p>${i.sizes?.length?`<p class="soft">Sizes seen: ${h(i.sizes.join(', '))}</p>`:''}<p style="margin-top:12px"><a class="btn hot" href="${h(i.url)}" target="_blank" rel="noopener">See it at ${h(i.retailer)}</a></p></div>`:
  `<div class="bars">${bar('New',i.neu,'')}${bar('Second-hand',i.used,'used')}<p class="soft sm">Typical prices, to judge an offer by.</p></div>`}
  <p class="adv ${st}"><strong>${advice}</strong></p>
  ${i.live?'':'<button class="hot wide" data-a="tocmp">Compare shops</button>'}<div class="acts"><button data-a="save" data-id="${h(i.id)}" aria-pressed="${isSaved(i.id)}">${isSaved(i.id)?'Saved':'Save'}</button><button data-a="pinitem">Pin</button><button data-a="tostudio">Try on</button></div>
  ${i.live?'':`<div class="two pairs"><label><span>Brand</span><select id="ibrand"><option value="">Any brand</option>${i.brands.map(b=>`<option ${b===cur.brand?'selected':''}>${h(b)}</option>`).join('')}</select></label><label><span>Pattern</span><select id="ipat">${['','stripe','check','dots','floral'].map(x=>`<option value="${x}" ${x===pattern?'selected':''}>${x?cap(x):'Plain'}</option>`).join('')}</select></label></div>`}
  </div></div>
  <div id="cmp">${cmpHtml()}</div>
  <div class="panel stack" id="hunt">${huntHtml(i,H,m)}</div>
  <div class="stack"><h3>When to buy</h3>${monthsHtml(s)}${KEY}<p>${s.w}</p></div>
  <div><h3>Outfit ideas</h3><div class="links" style="margin-top:10px"><a class="btn" target="_blank" rel="noopener" href="https://www.pinterest.com/search/pins/?q=${enc(q+' outfit')}">Pinterest</a><a class="btn" target="_blank" rel="noopener" href="https://www.google.com/search?udm=2&q=${enc(q)}">Google Images</a></div></div>
  <div><h3>Similar pieces</h3><div class="grid">${like.map(x=>card(x)).join('')}</div></div></div>`,keepPos);mountView();
}
/* compare shops: one row each, with what returns and fees really cost */
let cmp={q:''};
const KIND={compare:'Compares shops',used:'Second-hand',vintage:'Vintage',new:'New',deals:'Codes and deals'};
function cmpHtml(){
  const p=P(),F=FACTS[p.region]||{},k=ui.kind||'all',sy=CUR[p.region][0],off=S.hunts[cmp.id]?.r?.offers||[],plain=x=>x.toLowerCase().replace(/[^a-z&]/g,'');
  const l=SHOPS[p.region].filter(([n,t])=>k==='all'||(k==='used'?['used','vintage'].includes(t):k==='free'?F[n]?.free:t==='new'));
  const n5=k==='all'&&!cmp.more?[...l.filter(x=>x[1]==='compare').slice(0,1),...l.filter(x=>x[1]==='used').slice(0,2),...l.filter(x=>x[1]==='new').slice(0,2)]:l;
  const rows=n5.map(([n,t,u])=>{const f=F[n],o=off.find(o=>plain(o.retailer).includes(plain(n))),used=['used','vintage'].includes(t),extra=f?.add&&cmp.ref?f.add(cmp.ref):0;
    return `<li><div class="sn"><strong>${n}</strong><span class="tag ${t}">${KIND[t]}</span>${o?`<span class="now">From ${h(cash(o.price,o.cur))}</span>`:''}</div>
    ${f?`<dl><div><dt>Returns</dt><dd>${f.ret}</dd></div><div><dt>${used?'Buyer fee':'Cost to return'}</dt><dd>${f.fee}${extra?`. Up to ${sy}${extra.toFixed(2)} on a ${sy}${Math.round(cmp.ref)} find`:''} <a href="${f.src}" target="_blank" rel="noopener" aria-label="Source for ${n}">Source</a></dd></div></dl>`:`<p class="soft sm">${t==='compare'?'Prices from many shops on one page.':t==='deals'?'Voucher codes and price drops.':'Returns and fees not checked. See the shop’s page.'}</p>`}
    <a class="btn" target="_blank" rel="noopener" href="${h(u(cmp.q+(['eBay','Google Shopping'].includes(n)&&cmp.size?' size '+cmp.size:''),cmp.max))}" aria-label="Search ${n}">Search</a></li>`}).join('');
  return `<h3 style="font-size:22px">Compare shops</h3><p class="sm" style="margin:4px 0 10px">Each button opens that shop looking for “${h(cmp.q)}”${cmp.size?`. Your size: ${h(p.region+' '+cmp.size)}`:''}${cmp.max?`, budget ${sy}${cmp.max} where the shop allows it`:''}.</p>
  <div class="scroll" style="margin:0;padding:2px 0 8px">${seg('kind',[['all','All'],['new','New'],['used','Second-hand'],...(FACTS[p.region]?[['free','Free returns']]:[])],k)}</div>
  <ul class="shops">${rows}</ul>${n5.length<l.length?`<button class="wide" style="margin-top:12px" data-a="moreshops">Show all ${l.length} shops</button>`:''}${FACTS[p.region]?`<p class="soft sm" style="margin-top:10px">Returns and fees checked ${CHECKED}. Postage is extra, and policies change, so check before you buy.</p>`:''}`;
}
function cmpSheet(){
  const p=P(),f=ui.f,q=[f.colour,f.brand,ui.q.replace(/(?:under|below|less than|max|up to)\s*[£$€]?\s*\d+/i,'').trim()||(f.cat||'').toLowerCase(),!ui.q&&f.fit].filter(Boolean).join(' ');
  if(!ui.q.trim()&&!f.cat&&!f.brand){$('#q')?.focus();return say('Type what you are looking for first.')}
  cur=null;cmp={q,max:f.max||under(ui.q)||p.max,size:f.size||'',ref:0};
  sheet(cap(q),`<div class="stack"><div id="cmp">${cmpHtml()}</div></div>`);
}
// the back photo is the one the person chose, else the last of several
const backOf=i=>{const own=pics(i),b=S.marks[i.id]?.back;return b===''?'':own.slice(1).includes(b)?b:own.length>1?own.at(-1):''};
async function addPics(files){
  const i=cur?.item,fs=[...files].filter(f=>f.type.startsWith('image/')).slice(0,12);if(!i||!fs.length)return;
  if(!assets)return toast('This browser is not letting the page store photos. Private browsing can cause that');
  let n=0;toast(`Adding ${fs.length} ${fs.length===1?'photo':'photos'}`);
  try{for(const f of fs){const a=await assets.upload(await shrink(f));save('marks',i.id,{...S.marks[i.id],pics:[...(S.marks[i.id]?.pics||[]),a.id]});n++}toast(`${n} added`)}catch(err){toast(err?.message||'That photo could not be added')}
  if(cur?.item.id===i.id){cur.view='mine';cur.solid=false;cur.shot=pics(i).length-1;itemSheet(true)}
}
function viewHtml(){
  const i=cur.item,own=pics(i),v=cur.view,real=art(i.id,i.shape,cur.colour,cur.pattern).startsWith('<img');
  if(v==='photo')return `<div class="big">${art(i.id,i.shape,cur.colour,cur.pattern).replace('alt=""',`alt="${h(cap(cur.colour)+' '+i.name.toLowerCase())}"`)}</div><p class="cap">${real?'A real example of this kind of garment, not the exact item for sale.':i.live?'A drawing. Open the listing for its real photos.':'No photo in this version yet, so this is a drawing.'}</p>`;
  if(v==='mine'){
    cur.shot=Math.min(cur.shot,Math.max(0,own.length-1));
    const bk=backOf(i),shop=i.live?i.url:SHOPS[P().region][0][2](queryFor(),P().max);
    return (own.length?`${cur.solid?`<div class="big" id="turn3"><p>Making the 3D view</p></div><p class="cap" id="cap3">${bk?'Drag to turn it round. Made from your front and back photos, so the sides are a guess.':'Drag to turn it round. The back is plain until you add a photo of it.'}</p>`:`<div class="big ph" id="spin"><img class="shot" src="${picUrl(own[cur.shot])}" alt="Your photo ${cur.shot+1} of ${own.length}" draggable="false"></div>`}
     <div class="row" style="margin-top:10px"><button class="hot" data-a="solid">${cur.solid?'Back to photos':'Make it 3D'}</button>${cur.solid?'':`${own.length>1?`<button data-a="shot" data-v="-1">Previous</button><span class="sm" id="shotn">${cur.shot+1} of ${own.length}</span><button data-a="shot" data-v="1">Next</button>`:''}<button data-a="unshot">Remove</button>`}</div>
     ${cur.solid||own.length<2?'':`<label style="display:block;margin-top:12px"><span>Which photo shows the back?</span><select id="backpic"><option value="">None of them</option>${own.map((x,k)=>k?`<option value="${x}" ${x===bk?'selected':''}>Photo ${k+1}</option>`:'').join('')}</select></label>`}`:'')+
     (cur.solid?'':assets?`<div class="paste" id="paste" contenteditable="true" role="textbox" aria-label="Paste a copied photo here">Tap and hold here, then Paste</div>
     <ol class="plain sm" style="margin-top:10px;padding-left:20px"><li><a href="${h(shop)}" target="_blank" rel="noopener">${i.live?`Open it at ${h(i.retailer)}`:'Find a real one in the shops'}</a>.</li><li>Press and hold its photo and choose Copy.</li><li>Come back and paste. Front first, then the back.</li></ol>
     <label style="display:block;margin-top:12px"><span>Or add saved photos</span><input type="file" id="addshots" accept="image/jpeg,image/png,image/webp" multiple></label><p class="cap">For 3D, choose pictures of the item on its own against a plain background. <a href="https://commons.wikimedia.org/w/index.php?title=Special:MediaSearch&type=image&search=${enc(i.name.toLowerCase())}" target="_blank" rel="noopener">Free photos on Wikimedia</a></p>`:'<p class="cap">This browser is not letting the page store photos. Private browsing can cause that.</p>');
  }
  if(v==='model')return `<div class="big model" id="model"></div>${turnBar(canSwap(i),bodyOf(i))}<p class="cap">Drag to turn. Made from the ${real?'photo':'drawing'}, so the back and the fit are a guess. ${['legs','skirt'].includes(WEAR[i.shape].k)?'Shown with a plain T-shirt.':WEAR[i.shape].out||WEAR[i.shape].open?'Shown over a plain T-shirt and jeans.':isDress(WEAR[i.shape])||['suit','swim'].includes(WEAR[i.shape].k)?'':'Shown with plain jeans.'}</p>`;
  return `<div class="big" id="turn"></div><p class="cap">Drag to turn it round. ${real?'Shaped from the real photo. The back is a plain guess.':'A 3D sketch, not a real item.'}</p>`;
}
function mountView(){
  const t=$('#turn'),s=$('#spin'),i=cur.item,q=$('#turn3');
  if(q){const b=backOf(i);photoSides(picUrl(pics(i)[0]),b&&picUrl(b)).then(([f,g])=>{if(q.isConnected){q.replaceChildren();turnaround(q,f,g,i.name)}}).catch(e=>{if(!q.isConnected)return;q.innerHTML=`<p><strong>${h(e?.message&&e.name!=='SecurityError'?e.message:'These photos cannot be made 3D here. You can still drag through them.')}</strong></p>`;$('#cap3').textContent=b?'Both the front and back photo need a plain background.':''})}
  const mo=$('#model');if(mo){const k=WEAR[i.shape].k;modelView(mo,wearOne(i,cur.colour,cur.pattern),{body:bodyOf(i),label:`${cur.colour} ${i.name} on a model`,start:cur.ang});cur.ang=cur.ang??0}
  if(t){const f=photoOf(i.id,cur.colour),sk=()=>turnaround(t,garment(i.shape,cur.colour,cur.pattern),garmentBack(i.shape,cur.colour,cur.pattern),`${cur.colour} ${i.name}`,cur.ang);
    if(f&&(cur.pattern||'')===(i.pattern||''))photoSidesReady(f).then(([a,b])=>{if(t.isConnected){turnaround(t,a,b,`${cur.colour} ${i.name}`,cur.ang);cur.ang=cur.ang??0}}).catch(()=>{if(t.isConnected)sk()});
    else{sk();cur.ang=cur.ang??0}}
  if(s){const own=pics(i);let x0=null,k0=0;
    s.onpointerdown=e=>{x0=e.clientX;k0=cur.shot;s.setPointerCapture(e.pointerId)};
    s.onpointermove=e=>{if(x0===null||own.length<2)return;const n=own.length,k=((k0+Math.round((e.clientX-x0)/(s.clientWidth/n)))%n+n)%n;if(k!==cur.shot)showShot(k)};
    s.onpointerup=s.onpointercancel=()=>x0=null}
}
function showShot(k){const own=pics(cur.item);cur.shot=(k+own.length)%own.length;$('#spin img').src=picUrl(own[cur.shot]);$('#spin img').alt=`Your photo ${cur.shot+1} of ${own.length}`;if($('#shotn'))$('#shotn').textContent=`${cur.shot+1} of ${own.length}`}
const COND={new:'New',outlet:'Outlet',preloved:'Second-hand',vintage:'Vintage'};
function huntHtml(i,H,m){
  const p=P(),q=queryFor(),g=x=>'https://www.google.com/search?q='+enc(x),log=[...(H?.log||[])].sort((a,b)=>a.p-b.p),best=log[0],nm=`${cur.brand&&cur.brand!=='Any brand'?cur.brand+' ':''}${i.name.toLowerCase()}`;
  return `<h3>Prices I found</h3><p>Note a price when you see one. The cheapest stays on top.</p>
  <form data-a="addprice" class="two pairs"><label><span>Shop</span><input id="pshop" maxlength="40" placeholder="Vinted" autocomplete="off"></label><label><span>Price (${CUR[p.region][0]})</span><input id="pprice" type="number" inputmode="decimal" min="0" step="0.01"></label><button class="wide" style="grid-column:1/-1">Add price</button></form>
  ${log.length?`<div>${log.slice(0,8).map((l,k)=>`<div class="offer"><span class="p">${h(cash(l.p,l.c))}</span><span><strong>${h(l.s||'Shop')}</strong>${k===0?' <span class="sm">cheapest</span>':''}<br><span class="sm">${new Date(l.t).toLocaleDateString([],{day:'numeric',month:'short'})}</span></span><button data-a="delprice" data-v="${l.t}" aria-label="Remove ${h(l.s||'price')}">Remove</button></div>`).join('')}</div>`:''}
  <label><span>My target price (${CUR[p.region][0]})</span><input id="target" type="number" inputmode="decimal" min="0" value="${h(m.target||'')}" placeholder="What you would happily pay"></label>${m.target&&best?`<p><strong>${best.p<=m.target?'The cheapest price meets your target.':`The cheapest price is ${h(cash(best.p-m.target,best.c))} over your target.`}</strong></p>`:''}
  <h3>Reviews and codes</h3><div class="row"><a class="btn" target="_blank" rel="noopener" href="${h(g(nm+' review fit sizing'))}">Find reviews</a><a class="btn" target="_blank" rel="noopener" href="${h(g((cur.brand&&cur.brand!=='Any brand'?cur.brand:nm)+' discount code '+new Date().getFullYear()))}">Find discount codes</a></div>`;
}
const redrawHunt=i=>{if(cur?.item.id===i.id&&$('#hunt'))$('#hunt').innerHTML=huntHtml(i,S.hunts[i.id],S.marks[i.id]||{})};
function filterSheet(){
  const f=ui.f,p=P(),o=filterOpts(),n=nf(),opt=(k,lab,first)=>`<label><span>${lab}</span><select id="f-${k}" data-f="${k}">${o[k].map(([a,b],i)=>`<option value="${h(a)}" ${String(a)===String(f[k])?'selected':''}>${h(i?b:first)}</option>`).join('')}</select></label>`;
  sheet('Filters',`<div class="tight"><label><span>Most I want to pay: <b id="maxv">${f.max?CUR[p.region][0]+f.max:'any price'}</b></span><input type="range" id="f-max" data-f="max" min="0" max="300" step="5" value="${f.max}"></label>
  <div class="pair">${opt('cat','Type','Any type')}${opt('size','Size','Any size')}${opt('fit','Shape','Any shape')}${opt('brand','Brand','Any brand')}${opt('style','Style','Any style')}${opt('cond','Condition','New or used')}${opt('wear','To wear in','Any season')}<label><span>Sort by</span><select id="f-sort" data-f="sort">${[['best','Best for me'],['low','Lowest price'],['high','Highest price'],['season','Soonest sale']].map(([a,b])=>`<option value="${a}" ${a===f.sort?'selected':''}>${b}</option>`).join('')}</select></label></div>
  <fieldset><legend>Colour${f.colour?`: ${f.colour}`:''}</legend><div class="strip" id="fstrip">${dotsHtml(Object.keys(COLOURS),f.colour,'fcol')}</div></fieldset>
  <label class="row" style="flex-wrap:nowrap"><input type="checkbox" id="f-good" data-f="good" ${f.good?'checked':''} style="flex:none;width:24px;height:24px;accent-color:var(--hot)"><span style="margin:0">Only what is good to buy this month</span></label>
  <p class="soft sm">Size narrows live finds and goes into shop searches.</p>
  <div class="foot"><button data-a="resetf" ${n?'':'disabled'} id="fclear">Clear</button><button class="hot" data-a="close" id="fshow">Show ${results().length} pieces</button></div></div>`,true);
}
const chips=(a,list,sel)=>`<div class="row" style="gap:8px">${list.map(x=>`<button data-a="${a}" data-v="${h(x)}" aria-pressed="${sel.includes(x)}">${cap(x)}</button>`).join('')}</div>`;
const STY=['minimal','casual','classic','preppy','street','vintage','romantic','boho','outdoor','sporty'],FIT=['slim','straight','relaxed','oversized','wide','a-line'];
function profileSheet(msg){
  const p=P(),g=p.who==='men'?'men':'women',sel=(id,lab,l,v)=>`<label><span>${lab}</span><select id="p-${id}" data-p="${id}"><option value="">Not set</option>${l.map(x=>`<option ${x===v?'selected':''}>${x}</option>`).join('')}</select></label>`;
  sheet('My sizes and budget',`<div class="stack"><div class="two even"><label><span>Shop in</span><select id="p-region" data-p="region">${[['UK','United Kingdom'],['US','United States'],['EU','Europe']].map(([v,t])=>`<option value="${v}" ${v===p.region?'selected':''}>${t}</option>`).join('')}</select></label><label><span>Shopping for</span><select id="p-who" data-p="who">${[['all','Everyone'],['women','Women'],['men','Men'],['kids','Kids']].map(([v,t])=>`<option value="${v}" ${v===p.who?'selected':''}>${t}</option>`).join('')}</select></label>
  ${sel('top',`Top and dress size (${p.region})`,p.who==='all'?[...new Set([...SIZES.women[p.region],...SIZES.men[p.region]])]:SIZES[g][p.region],p.top)}${sel('bottom','Trouser size or waist',[...new Set([...(p.who==='men'?[]:SIZES.women[p.region]),...SIZES.waist])],p.bottom)}${sel('shoe',`Shoe size (${p.region})`,SIZES.shoe[p.region],p.shoe)}${sel('kid','Kids’ size',SIZES.kids[p.region],p.kid)}
  <label><span>Usual budget per piece (${CUR[p.region][0]})</span><input id="p-max" data-p="max" type="number" inputmode="numeric" min="0" value="${p.max||''}" placeholder="No limit"></label><label><span>Things I avoid</span><input id="p-avoid" data-p="avoid" value="${h(p.avoid)}" placeholder="Wool, high necks, dry-clean only"></label></div>
  <details class="panel"><summary style="cursor:pointer;font-weight:800;min-height:32px">Work out my size from a tape measure</summary><div class="stack" style="margin-top:14px"><div class="two even"><label><span>Sizing</span><select id="mg"><option value="women">Women’s</option><option value="men" ${g==='men'?'selected':''}>Men’s</option></select></label><label><span>Chest or bust (cm)</span><input id="m0" type="number" inputmode="decimal"></label><label><span>Waist (cm)</span><input id="m1" type="number" inputmode="decimal"></label><label><span>Hips (cm)</span><input id="m2" type="number" inputmode="decimal"></label></div><button data-a="measure">Estimate my size</button><p id="mout" role="status"></p></div></details>
  <p class="soft sm">Everything is saved in this browser only. Your size and budget go to a shop when you open its link.</p><div class="panel stack"><h3>Back up or move to another device</h3><p>Safari can clear saved data from sites you have not opened for a while. Adding this page to your Home Screen helps, and a backup file is safest.</p><button data-a="backup">Save a backup file</button><label><span>Restore from a backup</span><input type="file" id="restore" accept=".json,application/json"></label></div></div>`,true);
}

/* ---------- style ---------- */
let think={pick:{},read:{}},photos=[];
const profileText=()=>{const p=P();return[`shops for ${p.who}`,p.styles.length&&`likes ${p.styles.join(', ')}`,p.colours.length&&`colours ${p.colours.join(', ')}`,p.shapes.length&&`shapes ${p.shapes.join(', ')}`,p.max&&`budget ${p.max} ${ {UK:'GBP',US:'USD',EU:'EUR'}[p.region]} a piece`,p.avoid&&`avoids ${p.avoid}`].filter(Boolean).join('; ')};
const pool=()=>CAT.filter(i=>forWho(i,P().who));
function quick(desc){const ws=words(desc),mx=under(desc)||P().max,L=likes();return pool().map(i=>[i,ws.reduce((a,w)=>a+(hit(i,w)?(i.name.toLowerCase().includes(w)?6:3):0),0)]).filter(x=>x[1]&&(!mx||price(x[0],'used')<=mx)).map(([i,s])=>[i,s+score(i,L)*.4]).sort((a,b)=>b[1]-a[1]).slice(0,8).map(x=>({id:x[0].id,colour:ws.find(w=>x[0].colours.includes(w))||colOf(x[0]),why:''}))}
const picksHtml=l=>`<div class="grid">${(l||[]).filter(x=>get(x.id)).map(x=>card(get(x.id),x)).join('')}</div>`;
function style(){
  const p=P(),R=S.prefs.style,k=ui.picks;
  return `<div class="hero" style="padding-bottom:28px"><div class="w two even"><div class="stack"><h1>Describe what you need</h1><form data-a="recommend" class="stack"><label><span>Describe the clothes, the occasion or the feeling</span><textarea id="desc" placeholder="Warm smart-casual outfit for a winter birthday dinner, dark green and gold, under 80">${h(ui.desc)}</textarea></label><div class="row"><button class="hot" type="submit" >Recommend pieces</button></div></form>${think.pick.err?`<p class="err">${h(think.pick.err)}</p>`:''}</div>
  <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px;align-items:end">${(k?.list?.length?k.list.slice(0,3):[{id:'coat-wool',colour:'camel'},{id:'knit-roll',colour:'green'},{id:'heel',colour:'burgundy'}]).map(x=>get(x.id)?`<span class="trio">${art(x.id,get(x.id).shape,x.colour,get(x.id).pattern)}</span>`:'').join('')}</div></div></div>
  <section class="v"><div class="w stack">${k?`<div class="row sp"><h2>For “${h(k.desc.slice(0,60))}”</h2><button data-a="pinpicks">Pin all to a board</button></div>${k.summary?`<p>${h(k.summary)}</p>`:'<p class="soft">Quick matches from your words and the season.</p>'}${picksHtml(k.list)}${k.missing?`<p>Not in the catalogue: ${h(k.missing)}. <button data-a="findmissing">Search shops for it</button></p>`:''}`:''}
  <h2>Analyse my style</h2><div class="two even"><div class="stack"><fieldset><legend>I like</legend>${chips('psty',STY,p.styles)}</fieldset><fieldset><legend>Shapes I reach for</legend>${chips('pfit',FIT,p.shapes)}</fieldset><fieldset><legend>Colours I wear</legend>${dotsHtml(Object.keys(COLOURS),p.colours,'pcol')}</fieldset></div>
  <div class="stack"><label><span>What do you wear most, and what never works?</span><textarea id="about" placeholder="I live in black jeans and big jumpers. I want more colour but bright tops sit unworn.">${h(ui.about)}</textarea></label>
  ${`<div><label><span>Photos of your outfits or inspiration (up to 4)</span><input type="file" id="photos" accept="image/jpeg,image/png,image/webp" multiple></label><div class="row" id="thumbs" style="margin-top:8px">${thumbs()}</div><p class="soft sm" style="margin-top:6px">Your photos stay on this device. The page only reads their main colours.</p></div>`}
  <button class="hot" data-a="analyse">Analyse my style</button><p class="soft sm">Worked out on this device from your choices, saved pieces and simple style rules. Want a fuller opinion? <a href="${h(askUrl(`Act as a stylist. Describe my style, suggest outfit formulas and say what to buy next, second-hand where possible. About me: ${profileText()}. ${ui.about}`.slice(0,1500)))}" target="_blank" rel="noopener">Ask Claude in a new tab</a></p>${think.read.err?`<p class="err">${h(think.read.err)}</p>`:''}</div></div>
  ${R?readingHtml(R):''}</div></section>`;
}
const thumbs=()=>photos.map((f,n)=>`<button data-a="unphoto" data-v="${n}" style="padding:0;overflow:hidden" aria-label="Remove photo ${n+1}"><img src="${f.u}" alt="" style="width:64px;height:64px;object-fit:cover"></button>`).join('');
const readingHtml=R=>`<div class="panel stack" id="reading"><div class="row sp"><h2>${h(R.name)}</h2><button data-a="applystyle">Use this for my picks</button></div>${R.palette?.length?`<div class="sw" role="img" aria-label="Suggested palette">${R.palette.map(c=>`<i style="background:${c}"></i>`).join('')}</div>`:''}<p>${h(R.summary)}</p><div class="two even">${[['Outfit formulas','formula'],['What already works','strengths'],['Worth adding','gaps'],['Skip buying','avoid']].map(([t,k])=>R[k]?.length?`<div><h3>${t}</h3><ul class="plain" style="margin-top:6px">${R[k].map(x=>`<li>${h(x)}</li>`).join('')}</ul></div>`:'').join('')}</div></div>${R.picks?.length?`<h2>Pieces for ${h(R.name)}</h2>${picksHtml(R.picks)}`:''}`;
const cleanPicks=l=>(Array.isArray(l)?l:[]).filter(x=>BY[x?.id]).map(x=>({id:x.id,colour:COLOURS[x.colour]?x.colour:BY[x.id].colours[0],why:String(x.why||'').slice(0,160)}));
const askUrl=t=>'https://claude.ai/new?q='+enc(t);
const whyPick=(i,ws)=>{const m=ws.filter(w=>hit(i,w)&&!COLOURS[w]&&!i.name.toLowerCase().includes(w)&&!['men','women','kids'].includes(w)).slice(0,2),st=i.styles.filter(k=>P().styles.includes(k))[0];return m.length?`Matches ${m.join(' and ')}`:st?`Fits your ${st} side`:''};
function recommend(){
  const d=ui.desc.trim();if(!d){think.pick.err='Write a few words first.';return draw()}
  const ws=words(d);let l=quick(d);const few=!l.length;if(few){const L=likes(),mx=under(d)||P().max;l=pool().filter(i=>!mx||price(i,'used')<=mx).map(i=>[i,score(i,L)]).sort((a,b)=>b[1]-a[1]).slice(0,8).map(([i])=>({id:i.id,colour:colOf(i)}))}
  ui.picks={desc:d,list:l.map(x=>({...x,why:whyPick(BY[x.id],ws)})),summary:few?'No direct match for those words, so these fit the season and your tastes. Try naming a garment, colour or occasion.':''};think.pick={};keep();draw();
}
async function analyse(pins,name){
  const L=likes();let found=[];
  if(photos.length)found=(await Promise.all(photos.map(f=>photoColours(f.u).catch(()=>[])))).flat();
  if(!pins)pins=Object.keys(S.marks).filter(id=>S.marks[id].saved&&get(id)).map(id=>({item:get(id),colour:colOf(get(id))}));
  const R=readStyle({text:name?'':ui.about,p:name?{...P(),styles:[],colours:[],shapes:[]}:P(),pins,found,items:pool(),score:i=>score(i,L)});
  if(!R){think.read={err:'Choose a style, colour or shape, or write a line about what you wear.'};return draw()}
  if(found.length)R.summary+=` Main colours in your photos: ${andList([...new Set(found)].slice(0,5))}.`;if(name)R.summary=`From your board ${name}. `+R.summary;
  think.read={};save('prefs','style',R);if(tab()==='style'){draw();$('#reading')?.scrollIntoView({behavior:'smooth',block:'start'})}
}

/* ---------- studio ---------- */
const SLOTS={outer:['Layer',i=>['Outerwear','Tailoring'].includes(i.cat)||i.shape==='cardigan'],top:['Top or dress',i=>['Tops','Dresses','Swim'].includes(i.cat)||i.cat==='Knitwear'||i.shape==='sportsbra'||(i.cat==='Kids'&&['romper','pinafore','shirt','wrapdress','pyjamas'].includes(i.shape))],bottom:['Bottoms',i=>i.cat==='Bottoms'||['leggings'].includes(i.shape)||i.id==='kid-trouser'||i.id==='sport-shorts'],shoes:['Shoes',i=>i.cat==='Shoes'||i.id==='kid-wellies'],extra:['Extra',i=>i.cat==='Accessories']};
const FULL=['Dresses','Swim'],isFull=i=>i&&(FULL.includes(i.cat)||['romper','pinafore','wrapdress','pyjamas'].includes(i.shape));
const slotItems=k=>{const l=CAT.filter(i=>SLOTS[k][1](i)&&forWho(i,P().who)&&(P().who!=='all'||i.cat!=='Kids'));return l.length?l:CAT.filter(SLOTS[k][1])};
const NEU=['black','white','navy','grey','beige','cream','denim','brown'];
function shuffleLook(){
  const o=ui.studio||{},p=P(),accent=p.colours.length?pick(p.colours):pick(Object.keys(COLOURS)),st=p.styles.length?pick(p.styles):'';
  const m=mon(),wear=m<3||m>11?'winter':m<6?'spring':m<9?'summer':'autumn',n={};
  for(const k in SLOTS){if(o[k]?.lock){n[k]=o[k];continue}let l=slotItems(k);const w=l.filter(i=>(i.wear.includes('all')||i.wear.includes(wear))&&i.cat!=='Swim'&&i.cat!=='Active'&&i.shape!=='pyjamas');if(w.length)l=w;const s=l.filter(i=>i.styles.includes(st));if(s.length>1)l=s;const i=pick(l),c=photoOf(i.id,accent)?accent:(PHOTOS[i.id]||i.colours).find(x=>NEU.includes(x)&&Math.random()<.7)||i.colours[0];n[k]={id:i.id,colour:c,pattern:i.pattern}}
  ui.studio=n;keep();
}
const lookParts=L=>{const full=isFull(get(L.top?.id));return Object.keys(SLOTS).filter(k=>L[k]&&get(L[k].id)&&!(k==='bottom'&&full)).map(k=>[k,L[k],get(L[k].id)])};
const POS={outer:'left:2%;top:5%;width:47%;height:56%',top:'left:49%;top:3%;width:41%;height:43%',bottom:'left:46%;top:43%;width:43%;height:54%',shoes:'left:7%;top:66%;width:32%;height:33%',extra:'left:32%;top:59%;width:21%;height:24%'};
const mini=L=>`<span class="mini" style="display:block">${lookParts(L).map(([k,x,i])=>`<span style="${k==='top'&&isFull(i)?'left:46%;top:6%;width:51%;height:80%':POS[k]}">${art(x.id,i.shape,x.colour,x.pattern)}</span>`).join('')}</span>`;
let rate={};
function studio(){
  if(!ui.studio||!Object.values(ui.studio).some(x=>x&&get(x.id)))shuffleLook();
  const L=ui.studio,parts=lookParts(L),k=ui.slot,x=L[k],i=x&&get(x.id),full=isFull(get(L.top?.id)),sum=c=>parts.reduce((a,[,,i])=>a+(c==='new'?i.neu[0]:i.used[0]),0);
  const kid=bodyOf()==='k',flat=ui.flat||kid&&parts.some(x=>x[2].cat==='Swim');
  return `<section class="v"><div class="w stack"><div class="row sp"><h1>Try on a look</h1>${whoSeg()}</div>
  <div class="two even"><div>${flat?`<div class="stage ${full?'solo':''}">${parts.map(([s,v,it])=>`<button class="${s==='top'?'topp':s}" data-a="slot" data-v="${s}" aria-pressed="${s===k}" aria-label="Edit ${h(it.name)}">${art(v.id,it.shape,v.colour,v.pattern)}</button>`).join('')}</div>`:`<div class="big model look" id="look"></div>`}${flat?'':turnBar(canSwap(),bodyOf())}<div class="acts" style="margin-top:10px"><button class="hot" data-a="shuffle">Shuffle</button><button data-a="savelook">Pin look</button><button data-a="flat">${ui.flat?'Show on model':'Lay flat'}</button></div></div>
  <div class="stack"><div class="scroll">${seg('slot',Object.entries(SLOTS).map(([s,v])=>[s,v[0]]),k)}</div>
  ${k==='bottom'&&full?'<p>This look uses a one-piece, so there are no separate bottoms. Change the top to add them.</p>':`<div class="row" style="flex-wrap:nowrap"><button data-a="prev" aria-label="Previous piece">Previous</button><h3 style="flex:1;text-align:center">${i?h(i.name):'Nothing here'}</h3><button data-a="next" aria-label="Next piece">Next</button></div>
  ${i?`${dotsHtml([...new Set([...i.colours,...Object.keys(COLOURS)])],x.colour,'scol')}<label><span>Pattern</span><select id="spat">${['','stripe','check','dots','floral'].map(y=>`<option value="${y}" ${y===(x.pattern||'')?'selected':''}>${y?cap(y):'Plain'}</option>`).join('')}</select></label><div class="row"><button data-a="lock" aria-pressed="${!!x.lock}">${x.lock?'Kept in shuffles':'Keep when shuffling'}</button><button data-a="unslot">Remove</button><button data-a="shopslot">Find this piece</button></div>`:''}`}</div></div>
  <div class="panel stack"><div class="row sp"><h2>From ${money(sum('used'))} second-hand, ${money(sum('new'))} new</h2><button data-a="rate">Does this work?</button></div>${rate.text?`<p style="white-space:pre-line">${h(rate.text)}</p>`:''}
  <ul class="plain">${parts.map(([,v,i])=>`<li><strong>${h(cap(v.colour))} ${h(i.name.toLowerCase())}:</strong> ${seasonLine(i).toLowerCase()}</li>`).join('')}</ul><p class="soft sm">Totals use the low end of typical prices.</p></div></div></section>`;
}
function rateLook(){rate={text:readLook(lookParts(ui.studio),mon())};draw()}

/* ---------- boards ---------- */
const blist=()=>Object.entries(S.boards).map(([id,b])=>({id,...b})).sort((a,b)=>b.ts-a.ts);
const putBoard=b=>{const{id,...r}=b;save('boards',id,r)};
const board=()=>{const l=blist();return clone(l.find(b=>b.id===ui.board)||l[0]||null)};
const newBoard=n=>{const id=uid();putBoard({id,name:n,ts:Date.now(),pins:[]});ui.board=id;keep();return id};
const pinItem=n=>n.type==='item'?get(n.ref):null;
const pinName=n=>n.type==='item'?`${cap(n.colour)} ${(pinItem(n)?.name||n.title||'piece').toLowerCase()}`:n.title||(n.type==='look'?'Outfit':'Pin');
function pinHtml(n){
  const i=pinItem(n),r=[1.15,.95,1.35,1.05][(n.pid.charCodeAt(n.pid.length-1)+(n.v||0))%4];
  const pic=n.type==='photo'?(picUrl(n.asset)?`<img src="${picUrl(n.asset)}" alt="${h(n.title||'Pinned photo')}" loading="lazy">`:''):n.type==='look'?`<span class="a">${mini(n.look)}</span>`:n.type==='item'?`<span class="a" style="aspect-ratio:1/${r}">${art(n.ref,i?.shape||n.shape,n.colour,n.pattern)}</span>`:'';
  const c=n.type==='item'?COLOURS[n.colour]:'';
  return `<button class="pin" data-a="pin" data-id="${h(n.pid)}" style="${c?`background:color-mix(in srgb,${c} 24%,#f4effb)`:''}">${pic}<span class="t">${h(pinName(n))}${n.note?`<small>${h(n.note)}</small>`:n.type==='link'?`<small>${h(safeUrl(n.url)?new URL(n.url).hostname:'')}</small>`:''}</span></button>`;
}
function groups(b){
  const g={},add=(k,n)=>(g[k]=g[k]||[]).push(n);
  if(ui.group==='mixed')return[['',b.pins]];
  if(ui.group==='outfits'){
    const by={outer:[],top:[],bottom:[],shoes:[],extra:[]},rest=[];
    b.pins.forEach(n=>{const i=pinItem(n),k=i&&Object.keys(SLOTS).find(s=>SLOTS[s][1](i));k?by[k].push(n):rest.push(n)});
    const n=Math.max(1,by.top.length,by.bottom.length,by.outer.length,by.shoes.length),out=[];
    for(let k=0;k<n;k++){const set=[];for(const s in by){const x=by[s][k];if(x)set.push(x)}if(set.length)out.push([`Collection ${out.length+1}`,set])}
    for(let k=n;k<by.extra.length;k++)rest.push(by.extra[k]);if(rest.length)out.push(['Ideas',rest]);return out;
  }
  b.pins.forEach(n=>{const i=pinItem(n);add(ui.group==='colour'?(n.colour?cap(n.colour):'Photos, links and looks'):ui.group==='type'?(i?i.cat:'Photos, links and looks'):i?`Buy in ${ML[nextBest(i)[0]-1]}`:'Any time',n)});
  return Object.entries(g);
}
function boards(){
  const l=blist(),b=board();
  if(!b)return `<section class="v"><div class="w stack"><h1>Plan it on a board</h1><div class="panel two even"><div class="stack"><p>Pin pieces, outfits, photos and links, then shuffle them into new collections.</p><form data-a="mkboard" class="stack"><label><span>Board name</span><input id="bname" placeholder="Spring wardrobe" maxlength="60"></label><button class="hot">Create board</button></form><div class="row">${['Winter sale list','Holiday packing','Work outfits'].map(x=>`<button data-a="quickboard" data-v="${x}">${x}</button>`).join('')}</div></div><div>${mini({outer:{id:'jacket-denim',colour:'denim'},top:{id:'tee-stripe',colour:'burgundy',pattern:'stripe'},bottom:{id:'jean-wide',colour:'navy'},shoes:{id:'shoe-white',colour:'white'},extra:{id:'crossbody',colour:'camel'}})}</div></div></div></section>`;
  const near=b.pins.length?(()=>{const w={};b.pins.forEach(n=>{const i=pinItem(n);if(i)[...i.styles,...i.occ].forEach(k=>w[k]=(w[k]||0)+1)});const has=new Set(b.pins.map(n=>n.ref)),cs=b.pins.map(n=>n.colour).filter(Boolean);return pool().filter(i=>!has.has(i.id)&&(P().who!=='all'||i.cat!=='Kids')).map(i=>[i,[...i.styles,...i.occ].reduce((a,k)=>a+(w[k]||0),0)+(i.colours.some(c=>cs.includes(c))?1:0)]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]).slice(0,6).map(([i])=>card(i,{colour:i.colours.find(c=>cs.includes(c)&&photoOf(i.id,c))}))})():[];
  return `<section class="v"><div class="w stack"><div class="row sp"><h1>${h(b.name)}</h1><button data-a="bmenu">Edit board</button></div>
  <div class="scroll">${l.map(x=>`<button data-a="board" data-v="${h(x.id)}" aria-pressed="${x.id===b.id}">${h(x.name)} (${x.pins.length})</button>`).join('')}<button data-a="newboard">New board</button></div>
  <div class="row"><button class="hot" data-a="mix" ${b.pins.length<2?'disabled':''}>Shuffle</button><label style="flex:1 1 170px;max-width:260px"><select id="group" aria-label="Arrange by">${[['mixed','All mixed together'],['outfits','Shuffled collections'],['colour','By colour'],['type','By type'],['season','By month to buy']].map(([v,t])=>`<option value="${v}" ${v===ui.group?'selected':''}>${t}</option>`).join('')}</select></label><button data-a="addpin">Add photo or link</button></div>
  ${b.pins.length?groups(b).map(([t,p])=>`${t?`<div class="row sp"><h2>${h(t)}</h2>${/^Collection/.test(t)?`<button data-a="wear" data-v="${p.map(n=>n.pid).join(',')}">Try it on</button>`:''}</div>`:''}<div class="pins">${p.map(pinHtml).join('')}</div>`).join('')+`<div class="panel row sp"><div><h3>What does this board say about your style?</h3><p>See the style and colours you keep choosing, and what is missing.</p></div><button data-a="readboard">Analyse this board</button></div>`:'<div class="empty"><h3>This board is empty</h3><p>Open any piece and choose Pin to a board, or pin a whole look from Try on.</p><a class="btn hot" href="#shop">Find pieces</a></div>'}
  ${near.length?`<h2>More like this board</h2><div class="grid">${near.join('')}</div>`:''}</div></section>`;
}
let toPin=[];
function choose(pins){toPin=pins;const l=blist();cur=null;sheet(pins.length>1?`Pin ${pins.length} pieces`:'Pin to a board',`<div class="stack">${l.map(b=>`<button style="width:100%;justify-content:space-between" data-a="dopin" data-v="${h(b.id)}"><span>${h(b.name)}</span><span class="soft">${b.pins.length} pins</span></button>`).join('')}<form data-a="mkpin" class="stack"><label><span>${l.length?'Or make a new board':'Name your first board'}</span><input id="pname" maxlength="60" placeholder="Spring wardrobe"></label><button class="hot">Create and pin</button></form></div>`)}
function doPin(id){const b=clone({id,...S.boards[id]});b.pins.unshift(...toPin.map(p=>({pid:uid(),...p})));b.ts=Date.now();putBoard(b);ui.board=id;keep();D.close();toast(`Pinned to ${b.name}`);if(tab()==='boards')draw()}
const itemPin=(id,colour,pattern)=>{const i=get(id);return{type:'item',ref:id,colour,pattern:pattern||'',title:i.name,shape:i.shape}};
function pinSheet(pid){
  const b=board(),n=b.pins.find(x=>x.pid===pid);if(!n)return;cur=null;const o=blist().filter(x=>x.id!==b.id);
  sheet(pinName(n),`<div class="stack" data-pid="${h(pid)}"><div class="row">${n.type==='item'&&pinItem(n)?`<button class="hot" data-a="pinopen" data-v="${h(pid)}">Prices and shops</button>`:''}${n.type==='look'?`<button class="hot" data-a="pinlook" data-v="${h(pid)}">Try it on</button>`:''}${safeUrl(n.url)?`<a class="btn hot" target="_blank" rel="noopener" href="${h(safeUrl(n.url))}">Open link</a>`:''}<button data-a="front" data-v="${h(pid)}">Move to front</button><button data-a="unpin" data-v="${h(pid)}">Remove pin</button></div><label><span>Note</span><input id="pnote" data-pid="${h(pid)}" value="${h(n.note||'')}" maxlength="140" placeholder="Try with the brown boots"></label>${o.length?`<label><span>Move to another board</span><select id="pmove" data-pid="${h(pid)}"><option value="">Choose a board</option>${o.map(x=>`<option value="${h(x.id)}">${h(x.name)}</option>`).join('')}</select></label>`:''}</div>`);
}
const shuf=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};

/* ---------- calendar ---------- */
function calendar(){
  const saved=Object.keys(S.marks).filter(id=>S.marks[id].saved&&get(id)).map(get).sort((a,b)=>nextBest(a)[1]-nextBest(b)[1]),g={};
  saved.forEach(i=>{const[m,k]=nextBest(i);(g[k===0?'Buy now':`Wait for ${ML[m-1]}`]??=[]).push(i)});
  const rows=Object.entries(SEASONS).sort((a,b)=>nextBest({season:a[0]})[1]-nextBest({season:b[0]})[1]);
  return `<div class="hero"><div class="w"><h1>${nowCheap().length?`On sale in ${ML[mon()-1]}`:'When to buy'}</h1>${whoSeg()}</div>${railHtml()}</div><section class="v"><div class="w stack"><h2>Sale months by type</h2><p style="max-width:64ch">Soonest sale first, starting from ${ML[mon()-1]}. These are usual patterns in the northern hemisphere. Individual shops differ.</p>${KEY}
  <div class="two even" style="row-gap:26px">${rows.map(([k,s])=>`<div><div class="row sp" style="margin-bottom:8px"><h3>${s.n}</h3><button data-a="seasonshop" data-v="${k}" aria-label="Show ${s.n}">Show</button></div>${monthsHtml(s)}<p class="sm" style="margin-top:8px">${s.w}</p></div>`).join('')}</div>
  <div class="panel stack"><h2>Your buying plan</h2>${saved.length?Object.entries(g).map(([t,l])=>`<div><h3>${t}</h3><div class="grid">${l.map(i=>card(i)).join('')}</div></div>`).join(''):'<p>Save pieces with the heart and they line up here by the month to buy them.</p><a class="btn" href="#shop">Browse the catalogue</a>'}</div></div></section>`;
}

/* ---------- actions ---------- */
const flip=(k,v)=>{const l=P()[k];setP({[k]:l.includes(v)?l.filter(x=>x!==v):[...l,v]})};
const slotSet=x=>{ui.studio[ui.slot]={...ui.studio[ui.slot],...x};rate={};keep();draw()};
const step=d=>{const l=slotItems(ui.slot),k=l.findIndex(i=>i.id===ui.studio[ui.slot]?.id),i=l[(k+d+l.length)%l.length];ui.studio[ui.slot]={id:i.id,colour:i.colours[0],pattern:i.pattern};rate={};keep();draw()};
const go=t=>{if(tab()===t){draw();scrollTo(0,0)}else location.hash=t};
const A={
 close:()=>D.close(),profile:()=>profileSheet(),filters:()=>filterSheet(),
 open:d=>openItem(d.id,d.c||undefined),
 save(d,el){const m=S.marks[d.id]||{},on=!m.saved;save('marks',d.id,{...m,saved:on?Date.now():0});
   document.querySelectorAll('.heart').forEach(x=>{if(x.dataset.id===d.id)x.setAttribute('aria-pressed',on)});
   if(cur?.item.id===d.id&&!el.classList.contains('heart'))itemSheet(true);toast(on?'Saved':'Removed from saved',on?null:()=>save('marks',d.id,{...S.marks[d.id],saved:m.saved}));
   if(!D.open){if(ui.seg==='saved'&&tab()==='shop')refresh();if(tab()==='calendar')draw()}},
 seg:d=>{ui.seg=d.v;keep();draw()},
 resetf:()=>{ui.f={...FDEF};ui.q='';keep();if(D.open)filterSheet();draw()},
 fcol:d=>{const x=$('#fstrip').scrollLeft;ui.f.colour=ui.f.colour===d.v?'':d.v;keep();filterSheet();$('#fstrip').scrollLeft=x;draw()},
 clearseen:()=>{const o=clone(S.marks);for(const id in o){if(!o[id].seen)continue;const x={...o[id],seen:0};save('marks',id,x.saved||x.target||x.pics?.length?x:null)}refresh();toast('Seen list cleared',()=>{for(const id in o)save('marks',id,o[id])})},
 delprice:d=>{const i=cur.item,H=S.hunts[i.id];save('hunts',i.id,{...H,log:H.log.filter(l=>l.t!==+d.v)});redrawHunt(i)},
 backup:async()=>{const u=URL.createObjectURL(await backupBlob()),a=document.createElement('a');a.href=u;a.download='clothes-rail-backup.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),6e4)},
 cat:d=>{ui.f.cat=ui.f.cat===d.v?'':d.v;if(!['all','you'].includes(ui.seg))ui.seg='all';keep();draw()},
 kind:d=>{ui.kind=d.v;keep();$('#cmp').innerHTML=cmpHtml()},tocmp:()=>$('#cmp').scrollIntoView({behavior:'smooth',block:'start'}),
 solid:()=>{cur.solid=!cur.solid;itemSheet(true)},
 who:d=>{setP({who:d.v});applyWho(d.v);ui.f.size='';ui.f.cat='';if(ui.studio&&Object.values(ui.studio).some(x=>x&&!forWho(get(x.id)||{aud:'wmk'},d.v)))ui.studio=null;keep();draw()},
 body:d=>{ui.body=d.v;keep();if(D.open){cur.ang=$('#model')?.angle?.()??0;itemSheet(true)}else draw()},
 face:d=>(D.open?$('#model'):$('#look'))?.turnTo?.(+d.v),flat:()=>{ui.flat=!ui.flat;keep();draw()},moreshops:()=>{cmp.more=1;$('#cmp').innerHTML=cmpHtml()},
 view:d=>{cur.ang=undefined;cur.view=d.v;cur.solid=false;itemSheet(true)},shot:d=>showShot(cur.shot+ +d.v),
 unshot:()=>{const id=cur.item.id,old=pics(cur.item),n=old.filter((_,k)=>k!==cur.shot);save('marks',id,{...S.marks[id],pics:n});itemSheet(true);toast('Photo removed',()=>{save('marks',id,{...S.marks[id],pics:old});if(cur?.item.id===id)itemSheet(true)})},
 icol:d=>{cur.ang=($('#model')||$('#turn'))?.angle?.()??cur.ang;const sx=$('#cstrip')?.scrollLeft||0;cur.colour=d.v;itemSheet(true);if($('#cstrip'))$('#cstrip').scrollLeft=sx},
 pinitem:()=>choose([itemPin(cur.item.id,cur.colour,cur.pattern)]),
 tostudio:()=>{const i=cur.item;if(!ui.studio)shuffleLook();const src=i.live?CAT.find(c=>c.shape===i.shape)||i:i,s=Object.keys(SLOTS).find(k=>SLOTS[k][1](src));if(!s)return toast('This piece has no place in Try on yet');ui.studio[s]={id:src.id,colour:cur.colour,pattern:cur.pattern,lock:true};ui.slot=s;keep();D.close();go('studio')},
 measure:()=>{const g=$('#mg').value,v=[0,1,2].map(k=>+$('#m'+k).value),o=$('#mout');if(!v.some(x=>x>0))return o.textContent='Enter at least one measurement.';const at=v.map((x,k)=>{if(!(x>0))return-1;const n=CHART[g].findIndex(r=>r[k]>=x-1.5);return n<0?CHART[g].length-1:n}),sz=SIZES[g][P().region],top=Math.max(at[0],at[1]),bot=Math.max(at[1],at[2]);const a=top<0?bot:top,b=bot<0?top:bot;setP({top:sz[a],...(g==='women'?{bottom:sz[b]}:v[1]?{bottom:String(SIZES.waist.map(Number).find(w=>w*2.54>=v[1]-1.5)||42)}:{})});profileSheet();$('#db details').open=true;$('#mout').textContent=`Set to ${P().region} ${sz[a]} on top${P().bottom?` and ${P().bottom} for trousers`:''}. A first estimate: check each shop’s own chart.`},
 psty:d=>{flip('styles',d.v);draw()},pfit:d=>{flip('shapes',d.v);draw()},pcol:d=>{flip('colours',d.v);draw()},
 analyse:()=>analyse(),
 unphoto:d=>{URL.revokeObjectURL(photos[d.v].u);photos.splice(d.v,1);$('#thumbs').innerHTML=thumbs()},
 applystyle:()=>{const R=S.prefs.style;setP({styles:R.styles,colours:R.colours});ui.seg='you';keep();toast('For you now follows this style');go('shop')},
 pinpicks:()=>choose(ui.picks.list.filter(x=>get(x.id)).map(x=>itemPin(x.id,x.colour,get(x.id).pattern))),
 findmissing:()=>{ui.q=ui.picks.missing.slice(0,100);ui.f={...FDEF};keep();go('shop');liveSearch()},
 shuffle:()=>{shuffleLook();rate={};draw()},slot:d=>{ui.slot=d.v;keep();draw()},prev:()=>step(-1),next:()=>step(1),
 scol:d=>slotSet({colour:d.v}),lock:()=>slotSet({lock:!ui.studio[ui.slot].lock}),unslot:()=>{ui.studio[ui.slot]=null;rate={};keep();draw()},
 shopslot:()=>{const x=ui.studio[ui.slot];openItem(x.id,x.colour,x.pattern)},rate:rateLook,
 savelook:()=>{const L={};lookParts(ui.studio).forEach(([k,v])=>L[k]={id:v.id,colour:v.colour,pattern:v.pattern||''});if(!Object.keys(L).length)return toast('Add a piece first');choose([{type:'look',look:L,title:'Outfit: '+lookParts(L).slice(0,2).map(([,v,i])=>v.colour+' '+i.name.toLowerCase()).join(', ')}])},
 board:d=>{ui.board=d.v;keep();draw()},quickboard:d=>{newBoard(d.v);draw()},
 newboard:()=>{cur=null;sheet('New board','<form data-a="mkboard" class="stack"><label><span>Board name</span><input id="bname" maxlength="60" placeholder="Holiday packing"></label><button class="hot">Create board</button></form>');$('#bname').focus()},
 bmenu:()=>{const b=board();cur=null;sheet('Edit board',`<div class="stack"><form data-a="rename" class="stack"><label><span>Name</span><input id="rname" maxlength="60" value="${h(b.name)}"></label><button class="hot">Save name</button></form><button data-a="delboard">Delete this board</button></div>`)},
 delboard:()=>{const b=board();save('boards',b.id,null);ui.board='';keep();D.close();draw();toast(`${b.name} deleted`,()=>{putBoard(b);ui.board=b.id})},
 mix:()=>{const b=board();shuf(b.pins).forEach(p=>p.v=Math.floor(Math.random()*4));putBoard(b);draw()},
 addpin:()=>{cur=null;sheet('Add photo or link',`<div class="stack">${assets?'<label><span>Photo or screenshot</span><input type="file" id="pinphoto" accept="image/jpeg,image/png,image/webp"></label><p class="soft sm">Save product pictures or Pinterest pins to your phone, then add them here.</p>':'<p class="soft">This browser is not letting the page store photos. Private browsing can cause that.</p>'}<form data-a="mklink" class="stack"><label><span>Link</span><input id="lurl" type="url" placeholder="https://"></label><label><span>Name</span><input id="lname" maxlength="80" placeholder="Green wool coat"></label><button class="hot">Pin link</button><p id="lerr" class="err" role="status"></p></form></div>`)},
 dopin:d=>doPin(d.v),pin:d=>pinSheet(d.id),
 pinopen:d=>{const n=board().pins.find(x=>x.pid===d.v);openItem(n.ref,n.colour,n.pattern)},
 pinlook:d=>{ui.studio=clone(board().pins.find(x=>x.pid===d.v).look);keep();D.close();go('studio')},
 front:d=>{const b=board(),k=b.pins.findIndex(x=>x.pid===d.v);b.pins.unshift(...b.pins.splice(k,1));putBoard(b);D.close();draw()},
 unpin:d=>{const o=board(),b=clone(o);b.pins=b.pins.filter(x=>x.pid!==d.v);putBoard(b);D.close();draw();toast('Pin removed',()=>putBoard(o))},
 wear:d=>{const b=board(),ids=d.v.split(','),L={};b.pins.filter(n=>ids.includes(n.pid)).forEach(n=>{const i=pinItem(n),src=i?.live?CAT.find(c=>c.shape===i.shape):i,s=src&&Object.keys(SLOTS).find(k=>SLOTS[k][1](src));if(s)L[s]={id:src.id,colour:n.colour,pattern:n.pattern}});ui.studio=L;keep();go('studio')},
 readboard:()=>{const b=board(),l=[];b.pins.forEach(n=>{if(n.type==='look')lookParts(n.look).forEach(([,v,i])=>l.push({item:i,colour:v.colour}));else{const i=pinItem(n);if(i)l.push({item:i,colour:n.colour})}});if(!l.length)return toast('Pin some pieces or outfits first');photos=[];go('style');analyse(l,b.name)},
 seasonshop:d=>{ui.f={...FDEF};ui.q='';ui.seg='all';keep();const l=pool().filter(i=>i.season===d.v);cur=null;sheet(SEASONS[d.v].n,l.length?`<div class="grid">${l.map(i=>card(i)).join('')}</div>`:'<p>Nothing here for who you are shopping for.</p>')}
};
const F={
 addprice:()=>{const i=cur.item,v=+$('#pprice').value;if(!(v>0))return $('#pprice').focus();const H=S.hunts[i.id]||{};save('hunts',i.id,{log:[...(H.log||[]),{t:Date.now(),p:v,c:{UK:'GBP',US:'USD',EU:'EUR'}[P().region],s:$('#pshop').value.trim()}].slice(-20)});redrawHunt(i)},
 find:()=>{document.activeElement?.blur();cmpSheet()},recommend,
 mkboard:()=>{const n=$('#bname').value.trim();if(!n)return $('#bname').focus();newBoard(n);if(D.open)D.close();draw()},
 mkpin:()=>{const n=$('#pname').value.trim();if(!n)return $('#pname').focus();doPin(newBoard(n))},
 rename:()=>{const n=$('#rname').value.trim();if(!n)return;putBoard({...board(),name:n});D.close();draw()},
 mklink:()=>{const u=safeUrl($('#lurl').value.trim());if(!u)return $('#lerr').textContent='Paste a full link that starts with https://';toPin=[{type:'link',url:u,title:$('#lname').value.trim()||new URL(u).hostname}];doPin(board().id)}
};
document.addEventListener('click',e=>{const t=e.target.closest('button[data-a]');if(t&&!t.disabled)A[t.dataset.a]?.(t.dataset,t)});
document.addEventListener('submit',e=>{e.preventDefault();F[e.target.dataset.a]?.()});
// a picture copied from a shop page can be pasted while an item is open
document.addEventListener('paste',e=>{
  if(!cur||cur.view!=='mine'||/INPUT|TEXTAREA/.test(e.target.tagName))return;e.preventDefault();
  const f=[...(e.clipboardData?.files||[])].filter(x=>x.type.startsWith('image/'));
  f.length?addPics(f):toast('That was a link or text. Hold the picture itself, choose Copy, or save it and add it below');
});
document.addEventListener('beforeinput',e=>{if(e.target.id==='paste'&&!/paste/i.test(e.inputType))e.preventDefault()});
let qt;
document.addEventListener('input',e=>{const t=e.target;
  if(t.id==='q'){ui.q=t.value;clearTimeout(qt);qt=setTimeout(()=>{keep();refresh()},180)}
  if(t.id==='desc'){ui.desc=t.value;keep()}if(t.id==='about'){ui.about=t.value;keep()}
  if(t.id==='f-max'){ui.f.max=+t.value;$('#maxv').textContent=ui.f.max?CUR[P().region][0]+ui.f.max:'any price';$('#fshow').textContent=`Show ${results().length} pieces`}
});
document.addEventListener('change',async e=>{const t=e.target,d=t.dataset;
  if(d.f){ui.f[d.f]=t.type==='checkbox'?t.checked:d.f==='max'?+t.value:t.value;keep();if($('#fshow')){$('#fshow').textContent=`Show ${results().length} pieces`;$('#fclear').disabled=!nf()}draw()}
  if(d.p){const x={[d.p]:d.p==='max'?Math.max(0,+t.value||0):t.value};if(d.p==='region'){const p=P(),mv=(v,l)=>{const k=l(p.region).indexOf(v);return k<0?v:l(t.value)[k]||''};for(const k of['top','bottom'])x[k]=SIZES.women[p.region].includes(p[k])?mv(p[k],r=>SIZES.women[r]):p[k];x.kid=mv(p.kid,r=>SIZES.kids[r]);x.shoe=''}setP(x);if(['region','who'].includes(d.p)){ui.f.size='';keep();if(D.open)profileSheet()}draw()}
  if(t.id==='ipat'){cur.ang=($('#model')||$('#turn'))?.angle?.()??cur.ang;cur.pattern=t.value;itemSheet(true)}if(t.id==='ibrand'){cur.brand=t.value;itemSheet(true)}
  if(t.id==='target'){const id=cur.item.id;save('marks',id,{...S.marks[id],target:Math.max(0,+t.value||0)});redrawHunt(cur.item)}
  if(t.id==='spat')slotSet({pattern:t.value});
  if(t.id==='group'){ui.group=t.value;keep();draw()}
  if(t.id==='pnote'){const b=board(),n=b.pins.find(x=>x.pid===d.pid);if(n){n.note=t.value.trim();putBoard(b);draw()}}
  if(t.id==='pmove'&&t.value){const b=board(),k=b.pins.findIndex(x=>x.pid===d.pid),[n]=b.pins.splice(k,1),to=clone({id:t.value,...S.boards[t.value]});to.pins.unshift(n);putBoard(to);putBoard(b);D.close();draw();toast(`Moved to ${to.name}`)}
  if(t.id==='photos'){for(const f of[...t.files].slice(0,4-photos.length))photos.push({f,u:URL.createObjectURL(f)});t.value='';$('#thumbs').innerHTML=thumbs()}
  if(t.id==='restore'&&t.files[0]){try{await restore(t.files[0]);applyWho(P().who);D.close();draw();toast('Backup restored')}catch{toast('That file is not a Clothes rail backup')}}
  if(t.id==='addshots'&&t.files.length)addPics(t.files);
  if(t.id==='backpic')save('marks',cur.item.id,{...S.marks[cur.item.id],back:t.value});
  if(t.id==='pinphoto'&&t.files[0]){const b=board();toast('Adding your photo');try{const a=await assets.upload(await shrink(t.files[0]));toPin=[{type:'photo',asset:a.id,title:$('#lname')?.value.trim()||'Photo'}];doPin(b.id)}catch(err){toast(err?.message||'That photo could not be added')}}
});
async function shrink(f){try{const b=await createImageBitmap(f),k=Math.min(1,1200/Math.max(b.width,b.height)),c=document.createElement('canvas');c.width=b.width*k;c.height=b.height*k;c.getContext('2d').drawImage(b,0,0,c.width,c.height);return await new Promise(r=>c.toBlob(x=>r(x||f),'image/jpeg',.85))}catch{return f}}
addEventListener('hashchange',()=>{if(D.open)D.close();draw();scrollTo(0,0)});
const typing=()=>/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName||'');
onSync=k=>{if(k==='assets'){if(cur&&cur.view==='mine'&&D.open&&!typing())itemSheet(true);return}if(!typing())draw()};
draw();
connect().catch(()=>{});
onFull=()=>toast('This browser is out of space, so that change was not saved');
}
