// Style advice worked out in the page from simple rules. Nothing is sent anywhere.
const QUIET=['black','white','navy','grey','beige','cream','denim','brown','camel','olive','light blue','metallic'];
const SAY={minimal:['Quiet essentials','clean shapes, few colours and pieces that repeat well'],casual:['Easy everyday','comfortable basics you can wear without planning'],classic:['Modern classic','tailoring, good knits and shapes that do not date'],preppy:['Smart prep','shirts, knits and neat layers with a sporty edge'],street:['Relaxed street','bigger shapes, trainers and one strong piece'],vintage:['Lived-in vintage','older shapes, worn texture and denim'],romantic:['Soft romantic','movement, drape and gentle colour'],boho:['Free and textured','loose layers, long shapes and earthy colour'],outdoor:['Ready for weather','practical layers that handle rain and cold'],sporty:['Off-duty sport','stretch, trainers and easy layers']};
const FORM={minimal:'Plain T-shirt, straight trousers and one sharp coat',casual:'T-shirt or sweatshirt, straight jeans and white trainers',classic:'Roll-neck, tailored trousers and a wool coat',preppy:'Oxford shirt under a knit, chinos and loafers',street:'Boxy T-shirt, cargo trousers and a bomber',vintage:'Flannel shirt, straight denim and lace-up boots',romantic:'Slip dress, cardigan and heeled shoes',boho:'Maxi dress, denim jacket and flat sandals',outdoor:'Fleece, parka and lace-up boots',sporty:'Hoodie, joggers and retro trainers'};
const Cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
const top3=(o,n=3)=>Object.entries(o).sort((a,b)=>b[1]-a[1]).slice(0,n).map(x=>x[0]);
const andList=l=>l.length<2?l.join(''):l.slice(0,-1).join(', ')+' and '+l.at(-1);
// the main garment colours in a photo, leaving out whatever colour runs round the edge
async function photoColours(url){
  const im=await loadPic(url),R=48,c=document.createElement('canvas');c.width=c.height=R;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0,R,R);const d=x.getImageData(0,0,R,R).data;
  const rgb=Object.entries(COLOURS).filter(([k])=>k!=='metallic').map(([k,v])=>[k,[1,3,5].map(i=>parseInt(v.slice(i,i+2),16))]),near=i=>{let b='',m=1e9;for(const[k,v]of rgb){const e=(v[0]-d[i])**2*.3+(v[1]-d[i+1])**2*.59+(v[2]-d[i+2])**2*.11;if(e<m){m=e;b=k}}return b};
  const edge={},mid={};for(let Y=0;Y<R;Y++)for(let X=0;X<R;X++){const k=near((Y*R+X)*4),o=X<3||Y<3||X>R-4||Y>R-4?edge:X>R*.2&&X<R*.8&&Y>R*.12&&Y<R*.92?mid:null;if(o)o[k]=(o[k]||0)+1}
  const bg=top3(edge,1)[0];if(Object.keys(mid).length>1&&edge[bg]>180*.45)delete mid[bg];const n=Object.values(mid).reduce((a,b)=>a+b,0);return top3(mid,2).filter(k=>mid[k]>n*.15);
}
// pins: [{item,colour}] taken from a board or from saved pieces
function readStyle({text='',p,pins=[],found=[],items,score}){
  const st={},col={},fit={},cats={},bump=(o,k,n)=>{if(k)o[k]=(o[k]||0)+n};
  p.styles.forEach(k=>bump(st,k,3));p.shapes.forEach(k=>bump(fit,k,3));p.colours.forEach(k=>bump(col,k,3));found.forEach(k=>bump(col,k,2));
  const t=' '+text.toLowerCase().replace(/[^a-z\s-]/g,' ')+' ',never=t.split(/\b(?:never|avoid|hate|dislike|not|unworn|without)\b/).slice(1).map(s=>s.split(/\b(?:but|and i|i love|i like|i want)\b/)[0]).join(' ');
  const has=(s,w)=>new RegExp(`\\b${w}s?\\b`).test(s);
  Object.keys(SAY).forEach(k=>has(t,k)&&!has(never,k)&&bump(st,k,3));Object.keys(COLOURS).forEach(k=>has(t,k)&&!has(never,k)&&bump(col,k,2));['slim','straight','relaxed','oversized','wide'].forEach(k=>has(t,k)&&!has(never,k)&&bump(fit,k,2));if(/\b(big|baggy|loose)\b/.test(t)&&!/\b(big|baggy|loose)\b/.test(never))bump(fit,'relaxed',2);
  items.forEach(i=>i.name.toLowerCase().split(/[\s-]+/).filter(w=>w.length>3&&!COLOURS[w]).some(w=>has(t,w.replace(/s$/,''))&&!has(never,w.replace(/s$/,'')))&&(i.styles.forEach(k=>bump(st,k,.4)),bump(cats,i.cat,1)));
  pins.forEach(({item:i,colour:c})=>{i.styles.forEach(k=>bump(st,k,1));bump(col,c,1);bump(fit,i.fit,1);bump(cats,i.cat,2)});
  if(!Object.keys(st).length&&!Object.keys(col).length&&!Object.keys(fit).length)return null;
  const styles=top3(st,3),s=styles[0]||'casual',cs=top3(col,5),loud=cs.filter(c=>!QUIET.includes(c)),quiet=cs.filter(c=>QUIET.includes(c)),fits=top3(fit,2).filter(f=>['slim','straight','relaxed','oversized','wide','a-line'].includes(f));
  const pal=[...new Set([...cs,...(loud.length?['navy','cream','grey']:['burgundy','olive','cream']),'white','black'])].slice(0,5);
  const need=[['Outerwear','a coat or jacket that goes over everything'],['Knitwear','a plain knit to layer'],['Bottoms','a second pair of trousers or jeans in a quiet colour'],['Shoes','one smart and one everyday pair of shoes'],['Tops','two or three plain tops']].filter(([c])=>!cats[c]).slice(0,3).map(x=>Cap(x[1]));
  return{ts:Date.now(),name:SAY[s][0],summary:`You lean ${andList(styles.slice(0,2))||s}: ${SAY[s][1]}. ${cs.length?`Your colours are ${andList(cs.slice(0,3))}${loud.length&&quiet.length?`, with ${loud[0]} as the accent`:''}.`:''} ${fits.length?`You reach for ${andList(fits)} shapes, so change one thing at a time when you try something new.`:''}`.trim(),
    palette:pal.map(c=>COLOURS[c]),formula:[...new Set([s,...styles,'casual','classic'])].slice(0,3).map(k=>FORM[k]),
    strengths:[quiet.length>1?`${Cap(andList(quiet.slice(0,2)))} mix with nearly anything`:'A small set of colours keeps outfits easy',fits.length?`You know the shape you like: ${fits[0]}`:'You are open on shape, so try a few on the model'],
    gaps:need.length?need:['One piece in a new colour near your face, such as a scarf or knit'],
    avoid:[loud.length>2?'More than one bright piece per outfit':'Copies of something you already wear',...(never.trim()?['Anything on the list of things that never worked for you']:[])],
    styles,colours:cs,picks:items.filter(i=>i.cat!=='Kids'||p.who==='kids').map(i=>[i,score(i)+i.styles.filter(k=>styles.includes(k)).length*2+(fits.includes(i.fit)?1.5:0)+(i.colours.some(c=>cs.includes(c))?1:0)]).sort((a,b)=>b[1]-a[1]).filter((x,n,l)=>l.slice(0,n).filter(y=>y[0].cat===x[0].cat).length<2).slice(0,6).map(([i])=>{const c=(PHOTOS[i.id]||i.colours).find(c=>cs.includes(c))||i.colours[0],m=i.styles.filter(k=>styles.includes(k));return{id:i.id,colour:c,why:m.length?`Fits your ${andList(m.slice(0,2))} side${cs.includes(c)?`, in ${c}`:''}`:cs.includes(c)?`In ${c}, one of your colours`:'A useful everyday piece'}})};
}
function readLook(parts,month){ // parts: [[slot,{colour,pattern},item]]
  const loud=[...new Set(parts.map(x=>x[1].colour).filter(c=>!QUIET.includes(c)))],pats=parts.filter(x=>x[1].pattern),big=parts.filter(x=>['oversized','wide','relaxed'].includes(x[2].fit)),o=[],season=month<3||month>11?'winter':month<6?'spring':month<9?'summer':'autumn',off=parts.filter(x=>!x[2].wear.includes('all')&&!x[2].wear.includes(season));
  o.push(!loud.length?'All quiet colours, so it will be easy to wear. Add one accent if it feels flat.':loud.length===1?`One accent, ${loud[0]}, against quiet colours. That usually works well.`:`${Cap(andList(loud))} compete a little. Swap one for black, navy, cream or grey.`);
  if(pats.length>1)o.push('More than one pattern. Make one of them plain.');
  if(big.length>2)o.push('Most pieces are loose. A slimmer top or trouser would give it shape.');else if(big.length)o.push('Good balance of loose and neat shapes.');
  if(off.length)o.push(`${Cap(off[0][2].name.toLowerCase())} is not really for ${season}.`);
  const occ={};parts.forEach(x=>x[2].occ.forEach(k=>occ[k]=(occ[k]||0)+1));const best=top3(occ,1)[0];if(best)o.push(`Best for: ${best}.`);return o.join('\n');
}
