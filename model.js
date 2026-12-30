// A dress-form model that wears the pieces and turns. The body is built from rings; each
// garment is a shell around it, wrapped in the piece's own photo (or drawing).
const BODIES=(()=>{
  // torso rings: height, half width, half depth, forward shift
  const w={t:[[.80,.15,.098,0],[.88,.172,.116,-.006],[.97,.16,.106,-.004],[1.08,.122,.086,0],[1.18,.132,.096,.004],[1.27,.148,.116,.01],[1.35,.152,.102,.004],[1.41,.164,.082,0],[1.45,.146,.07,-.002],[1.476,.102,.06,-.004],[1.495,.062,.054,-.004]],arm:[[.146,1.412,.042],[.178,1.32,.041],[.222,1.14,.036],[.25,1,.032],[.27,.89,.025]],leg:[[.078,.86,.078,.09],[.082,.72,.075,.083],[.082,.48,.055,.06],[.082,.36,.053,.06],[.08,.1,.034,.04]],neck:.048,head:[1.648,.074,.112,.092],waist:1.08,s:1};
  const m={t:[[.80,.145,.1,0],[.88,.158,.112,-.004],[.97,.153,.108,0],[1.08,.143,.102,.002],[1.18,.156,.112,.004],[1.28,.176,.122,.008],[1.36,.184,.112,.004],[1.42,.194,.092,0],[1.465,.168,.077,-.002],[1.49,.116,.065,-.004],[1.51,.07,.06,-.004]],arm:[[.172,1.418,.05],[.208,1.32,.049],[.25,1.14,.043],[.276,1,.037],[.294,.89,.029]],leg:[[.076,.86,.074,.09],[.083,.72,.077,.085],[.086,.48,.06,.066],[.086,.36,.059,.066],[.085,.1,.037,.043]],neck:.056,head:[1.668,.079,.118,.098],waist:1.04,s:1.05};
  const k=JSON.parse(JSON.stringify(m));k.t.forEach(r=>{r[1]*=.92;if(r[0]>1&&r[0]<1.2)r[1]=.142});k.t[5][1]=.146;k.t[6][1]=.148;k.t[7][1]=.146;k.t[8][1]=.128;k.t[9][1]=.092;k.arm.forEach(r=>r[0]-=.034);k.neck=.052;k.head=[1.69,.098,.135,.115];k.s=.66;
  return{w,m,k};
})();
// len: where it ends; sl: sleeve length; e: room around the body; box: how straight it hangs; fl: flare
const WEAR=(()=>{const T=(len,sl,e,box,x)=>({k:'top',len,sl,e,box,...x}),B=(len,e,x)=>({k:'legs',len,e,...x}),S=(len,fl,x)=>({k:'skirt',len,fl,...x});return{
 tee:T(.84,.3,.02,.6),sweatshirt:T(.86,1,.022,.7),tank:T(.86,0,.01,.3),shirt:T(.82,1,.022,.6,{col:1}),blouse:T(.86,1,.024,.6,{col:1}),polo:T(.84,.3,.02,.55,{col:1}),knit:T(.86,1,.028,.75),rollneck:T(.87,1,.019,.45,{roll:1}),cardigan:T(.80,1,.03,.8,{open:.2}),hoodie:T(.84,1,.034,.85,{hood:1}),fleece:T(.84,1,.034,.85,{roll:.5}),
 coat:T(.46,1,.042,.8,{col:1.3,open:.16,fl:.12,out:1}),trench:T(.44,1,.04,.6,{col:1.3,open:.14,fl:.16,out:1,belt:1}),puffer:T(.82,1,.06,.95,{quilt:1,roll:.6,out:1}),parka:T(.62,1,.05,.95,{hood:1,out:1}),gilet:T(.84,0,.045,.9,{quilt:.6,roll:.5,out:1}),denimjacket:T(.92,1,.032,.75,{col:1.2,open:.2,out:1}),biker:T(.94,1,.028,.6,{col:1.2,open:.2,out:1}),bomber:T(.90,1,.04,.9,{open:.18,out:1}),blazer:T(.78,1,.032,.6,{col:1.1,open:.17,out:1}),waistcoat:T(.92,0,.022,.5,{open:.1}),
 jeans:B(.075,.007,{hem:.026}),slim:B(.09,.005,{hem:.008}),wide:B(.05,.009,{hem:.058}),chinos:B(.09,.008,{hem:.018}),cargo:B(.08,.012,{hem:.03}),joggers:B(.1,.012,{hem:.006,puff:.018}),leggings:B(.1,.003,{hem:.003}),shorts:B(.6,.009,{hem:.022}),trunks:B(.62,.011,{hem:.028}),
 miniskirt:S(.62,.3),midiskirt:S(.34,.42),pleated:S(.38,.62,{pleat:26}),
 slip:T(.34,0,.012,.05,{fl:.5,low:1}),wrapdress:T(.44,.3,.013,.05,{fl:.65}),shirtdress:T(.46,.3,.015,.15,{col:1,fl:.5}),maxi:T(.12,0,.013,.1,{fl:.75,pleat:12}),pinafore:T(.48,0,.018,.2,{fl:.5}),
 jumpsuit:{k:'suit',sl:0,e:.012,len:.06,hem:.05},dungarees:{k:'suit',sl:0,e:.014,len:.08,hem:.03,low:1},romper:{k:'suit',sl:1,e:.02,len:.1,hem:.02},pyjamas:{k:'suit',sl:1,e:.016,len:.08,hem:.03},
 swimsuit:{k:'swim'},bikini:{k:'swim',two:1},sportsbra:{k:'swim',bra:1},
 sneaker:{k:'shoe',h:.09,sole:1},hightop:{k:'shoe',h:.15,sole:1},boot:{k:'shoe',h:.22},chelsea:{k:'shoe',h:.18},loafer:{k:'shoe',h:.07},heel:{k:'shoe',h:.06},sandal:{k:'shoe',h:.045},wellies:{k:'shoe',h:.36},
 beanie:{k:'hat'},cap:{k:'hat',brim:1},scarf:{k:'scarf'},belt:{k:'belt'},tote:{k:'bag'},crossbody:{k:'bag',x:1}}})();
const canWear=s=>WEAR[s]&&!['shoe','hat','scarf','belt','bag'].includes(WEAR[s].k);
let pat=false;
const mix=(a,b,t)=>a+(b-a)*t;
// smooth value from a list of [y,...] rings, high or low order
function ringAt(l,y){
  const a=l[0][0]<l.at(-1)[0]?l:[...l].reverse();if(y<=a[0][0])return a[0];if(y>=a.at(-1)[0])return a.at(-1);
  let i=0;while(a[i+1][0]<y)i++;const t=(y-a[i][0])/(a[i+1][0]-a[i][0]),p=a[Math.max(0,i-1)],q=a[i],r=a[i+1],s=a[Math.min(a.length-1,i+2)];
  return q.map((v,k)=>k?.5*(2*v+(r[k]-p[k])*t+(2*p[k]-5*v+4*r[k]-s[k])*t*t+(3*v-p[k]-3*r[k]+s[k])*t*t*t):y);
}
// reads a photo: tight crop, how wide it is on each row, and its plain fabric colour
async function readCloth(src){
  const im=await loadPic(src),c=document.createElement('canvas'),R=128;c.width=c.height=R;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0,R,R);
  const d=x.getImageData(0,0,R,R).data,on=(X,Y)=>d[(Y*R+X)*4+3]>120;let x0=R,x1=0,y0=R,y1=0,r=0,g=0,b=0,n=0;
  for(let Y=0;Y<R;Y++)for(let X=0;X<R;X++)if(on(X,Y)){x0=Math.min(x0,X);x1=Math.max(x1,X);y0=Math.min(y0,Y);y1=Math.max(y1,Y);const i=(Y*R+X)*4;if(X>R*.25&&X<R*.75){r+=d[i];g+=d[i+1];b+=d[i+2];n++}}
  if(x1<=x0||!n)throw{message:'empty'};
  const W=x1-x0+1,H=y1-y0+1,rows=[];
  for(let k=0;k<64;k++){const Y=Math.min(y1,y0+Math.round(k/63*(H-1))),runs=[];let s=-1;for(let X=x0;X<=x1+1;X++){const o=X<=x1&&on(X,Y);if(o&&s<0)s=X;if(!o&&s>=0){if(X-s>W*.05)runs.push([(s-x0)/W,(X-x0)/W]);s=-1}}rows.push(runs.length?runs:rows.at(-1)||[[.2,.8]])}
  const sm=a=>a.map((_,i)=>{let l=0,q=0,n=0;for(let j=Math.max(0,i-4);j<=Math.min(63,i+4);j++){l+=a[j][0];q+=a[j][1];n++}return[l/n,q/n]});
  const spans=sm(rows.map(q=>[q[0][0],q.at(-1)[1]])),half=s=>sm(rows.map((q,i)=>{const g=q.length>1&&i>16,m=(q[0][0]+q.at(-1)[1])/2;return s>0?[g?q.at(-1)[0]:m,q.at(-1)[1]]:[q[0][0],g?q[0][1]:m]})),lr=[half(-1),half(1)];
  const T=document.createElement('canvas');T.width=T.height=512;const t=T.getContext('2d'),kx=im.width/R,ky=im.height/R;
  t.fillStyle=`rgb(${r/n},${g/n},${b/n})`;t.fillRect(0,0,512,512);t.drawImage(im,x0*kx,y0*ky,W*kx,H*ky,0,0,512,512);
  // body width of a top: the middle run low down, ignoring sleeves
  const low=rows.slice(38,58).map(q=>q.find(([a,b])=>a<.5&&b>.5)||q[0]).sort((a,b)=>(a[1]-a[0])-(b[1]-b[0]))[6];let L=low[0],Q=low[1];
  // sleeves lying against the body hide its edges, so estimate its width from the length
  const all=rows.slice(38,58).map(q=>q.at(-1)[1]-q[0][0]).sort((a,b)=>a-b)[10],ar=W/H;if(ar>.8&&Q-L>.88*all&&Q-L>.56/ar){const m=(L+Q)/2;L=m-.28/ar;Q=m+.28/ar}
  return{spans,lr,tex:T,rgb:[r/n/255,g/n/255,b/n/255],rows,body:[L,Q],ar:W/H};
}
function buildModel(bodyKey,parts){
  const B=BODIES[bodyKey]||BODIES.w,out=[],waist=B.waist,crotch=.8;
  const N=56,PH=[];for(let i=0;i<=N;i++){const f=-Math.PI+i/N*2*Math.PI;if(i===N*.25)PH.push([f,1]);PH.push([f,0]);if(i===N*.75)PH.push([f,1])}
  const shell=(rows,o={})=>{ // rows: [{x,y,z,rx,rz,v,ext}], phi 0 faces front
    const P=[],Nn=[],U=[],I=[],M=PH.length,L=M-1,op=o.open||0;
    rows.forEach((r,j)=>{for(let i=0;i<M;i++){const[f,bk]=PH[i],w=o.wave?o.wave(f,r):0;P.push(r.x+Math.sin(f)*(r.rx+w),r.y+(o.lift?o.lift(f,r):0),r.z+Math.cos(f)*(r.rz+w));
      const [a,b]=r.ext||[0,1],mid=(a+b)/2,hf=(b-a)/2,q=Math.abs(f)/(Math.PI/2),s=-1;U.push(q<=1&&!bk?mid+hf*(.6*Math.sin(f)+.4*f/(Math.PI/2))*.92:2+mid+s*hf*(.92-.5*(q-1)),r.v??.5)}});
    const at=(j,i)=>{const k=(j*M+i)*3;return[P[k],P[k+1],P[k+2]]};
    rows.forEach((r,j)=>{for(let i=0;i<M;i++){const a=at(j,Math.max(0,i-2)),b=at(j,Math.min(L,i+2)),c=at(Math.max(0,j-1),i),d=at(Math.min(rows.length-1,j+1),i),u=b.map((v,k)=>v-a[k]),w=d.map((v,k)=>v-c[k]);let n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];const p=at(j,i);if(i===0||i===L)n=[0,n[1]*Math.sign(-n[2]||1),-Math.abs(n[2])];if(n[0]*(p[0]-r.x)+n[2]*(p[2]-r.z)+(o.cy!==undefined?n[1]*(p[1]-o.cy):0)<0)n=n.map(v=>-v);const l=Math.hypot(...n)||1;Nn.push(n[0]/l,n[1]/l,n[2]/l)}});
    for(let j=0;j<rows.length-1;j++)for(let i=0;i<L;i++){const f=(PH[i][0]+PH[i+1][0])/2;if(op&&Math.abs(f)<op*(o.taper?o.taper(rows[j]):1))continue;const k=j*M+i;I.push(k,k+1,k+M,k+1,k+M+1,k+M)}
    out.push({P,N:Nn,U,I,tex:o.tex,rgb:o.rgb||[.8,.8,.8],soft:o.soft||0,pat:pat});
  };
  const steps=(a,b,n,f)=>Array.from({length:n+1},(_,i)=>f(mix(a,b,i/n),i/n));
  const blob=(x,y,z,rx,ry,rz,o,a=0,b=1)=>shell(steps(a,b,18,t=>{const c=Math.cos(t*Math.PI),s=Math.sqrt(Math.max(0,1-c*c));return{x,y:y+c*ry,z,rx:Math.max(.0005,rx*s),rz:Math.max(.0005,rz*s),v:t}}),{...o,cy:y});
  const path=(pts,r,o)=>{ // tube through points for straps and handles
    const P=[],Q=[],U=[],I=[],K=8;pts.forEach((p,j)=>{const a=pts[Math.max(0,j-1)],b=pts[Math.min(pts.length-1,j+1)];let t=b.map((v,k)=>v-a[k]),l=Math.hypot(...t);t=t.map(v=>v/l);let u=[t[1],-t[0],0];if(Math.hypot(...u)<.2)u=[1,0,0];l=Math.hypot(...u);u=u.map(v=>v/l);const w=[t[1]*u[2]-t[2]*u[1],t[2]*u[0]-t[0]*u[2],t[0]*u[1]-t[1]*u[0]];for(let i=0;i<=K;i++){const f=i/K*6.2832,n=u.map((v,k)=>v*Math.cos(f)+w[k]*Math.sin(f));P.push(...p.map((v,k)=>v+n[k]*r));Q.push(...n);U.push(.5,.5)}});
    for(let j=0;j<pts.length-1;j++)for(let i=0;i<K;i++){const k=j*(K+1)+i;I.push(k,k+1,k+K+1,k+1,k+K+2,k+K+1)}out.push({P,N:Q,U,I,rgb:o.rgb,soft:0})};
  // ---- the form itself
  const skin={rgb:[.80,.74,.79],soft:1};
  shell(steps(.79,1.495,40,y=>{const r=ringAt(B.t,y);return{x:0,y,z:r[3],rx:r[1],rz:r[2]}}),skin);
  const [hy,hx,hh,hz]=B.head,nk=B.t.at(-1)[0];
  shell(steps(nk-.03,hy-hh*.45,10,(y,t)=>({x:0,y,z:mix(-.004,.004,t),rx:mix(B.neck*1.25,B.neck,Math.min(1,t*2)),rz:mix(B.neck*1.15,B.neck,Math.min(1,t*2))})),skin);
  shell(steps(0,1,24,t=>{const c=Math.cos(t*Math.PI),s=Math.sqrt(Math.max(0,1-c*c)),j=1-.8*Math.max(0,t-.4)**2;return{x:0,y:hy+c*hh,z:.01+.02*Math.max(0,t-.4)**2,rx:Math.max(.0005,hx*s*j),rz:Math.max(.0005,hz*s*j)}}),{...skin,cy:hy});
  const arm=[...B.arm].map(([x,y,r])=>[y,x,r]),armAt=y=>ringAt(arm,y),aTop=B.arm[0][1],aEnd=B.arm.at(-1)[1];
  const leg=B.leg.map(([x,y,a,b])=>[y,x,a,b]),legAt=y=>ringAt(leg,y);
  for(const s of[1,-1]){
    shell(steps(aTop,aEnd,26,y=>{const a=armAt(y);return{x:s*a[1],y,z:.004+(aTop-y)*.03,rx:a[2],rz:a[2]*1.08}}),skin);
    blob(s*B.arm[0][0],aTop,.004,B.arm[0][2],B.arm[0][2]*.7,B.arm[0][2]*1.08,skin,0,.55);
    blob(s*(B.arm.at(-1)[0]+.008),aEnd-.06,.026,.02,.08,.034,skin);
    shell(steps(.87,.07,30,y=>{const l=legAt(y);return{x:s*l[1],y,z:-.004,rx:l[2],rz:l[3]}}),skin);
    foot(s,.09,0,skin);
  }
  function foot(s,h,e,o,y0=0){const x=s*B.leg.at(-1)[0],a=[[0,.040,.112,.045],[.022,.043,.118,.045],[.045,.040,.1,.034],[.07,.036,.066,.01],[.1,.034,.045,-.004]];
    shell(steps(y0,h,16,y=>{const r=y<=.1?ringAt(a,y):(l=>[y,l[2],l[3],-.004])(legAt(y));return{x,y,z:r[3],rx:r[1]+e,rz:r[2]+e,v:1-y/h}}),o);if(y0===0)blob(x,.002,.045,.04+e,.004,.112+e,o)}
  // ---- garments
  const hull=(y,box,fl,lo)=>{ // outline of the body, closing over the legs below the hips
    const hip=ringAt(B.t,.88);if(y<.88){const k=1+fl*(.88-y)/.76*1.35;return[hip[1]*k+.004,hip[2]*mix(1,k,.9)+.002,hip[3]]}
    const r=ringAt(B.t,y),ch=ringAt(B.t,1.3),f=box*(y<1.3?1:0),wide=Math.max(r[1],mix(ch[1],hip[1],Math.min(1,Math.max(0,(1.3-y)/.42)))),deep=Math.max(r[2],mix(ch[2],hip[2],Math.min(1,Math.max(0,(1.3-y)/.42))));
    return[mix(r[1],wide,f),mix(r[2],deep,f),r[3]]};
  const at64=(l,v)=>{const f=Math.min(62.99,Math.max(0,v*63)),i=f|0;return[mix(l[i][0],l[i+1][0],f-i),mix(l[i][1],l[i+1][1],f-i)]},span=(c,v)=>at64(c.spans,v);
  const bodyExt=(c,v,skirt)=>{const s=span(c,v);if(skirt&&v>.45)return[s[0]+.02,s[1]-.02];let[a,b]=c.body;if(!skirt&&b-a>.8&&s[1]-s[0]>.8&&c.ar>.95){a=.24;b=.76}const x=Math.max(a,s[0]+.03),y=Math.min(b,s[1]-.03);return y-x>.12?[x,y]:[a,b]};
  const mids=c=>{const[a,b]=c.body,m=(a+b)/2,h=(b-a)/2;return[m-h*.8,m-h*.25]};
  function sleeves(c,sl,e){const end=mix(aTop,aEnd+.005,sl);for(const s of[1,-1]){
    shell(steps(aTop,end,24,(y,t)=>{const a=armAt(y),r=a[2]+e*mix(.62,sl<.6?1.05:.45,t);return{x:s*a[1],y,z:.004+(aTop-y)*.03,rx:r,rz:r*1.08,v:mix(.28,sl<.6?.5:.86,t),ext:mids(c)}}),{tex:c.tex,rgb:c.rgb});
    const r=B.arm[0][2]+e*.62;blob(s*B.arm[0][0],aTop,.004,r,r*.7,r*1.08,{tex:c.uni,rgb:c.rgb},0,.55)}}
  function strap(c,e,y){for(const s of[1,-1]){const f=ringAt(B.t,y),x=s*f[1]*.55,sh=ringAt(B.t,1.45);path(steps(0,1,14,t=>{const a=t*Math.PI,top=1.462+e*.8;return[mix(x,s*.082,Math.sin(a)),y-.012+(top-y+.012)*Math.sin(a)**.8,(f[2]+e+.002)*Math.cos(a)*(.88)+f[3]]}),.007,{rgb:c.rgb})}}
  function top(c,g){
    const e=g.e,neck=B.t.at(-1)[0],up=g.low?1.355:neck-.004,dress=g.len<.7&&!g.out,wave=g.quilt?(f,r)=>r.y<1.4?Math.abs(Math.sin(r.y*42))*.014*g.quilt-.006:0:g.pleat?(f,r)=>r.y<waist-.06?Math.cos(f*g.pleat)*.012*Math.min(1,(waist-r.y)*1.6):0:null;
    shell(steps(g.len,up,56,(y,t)=>{const r=hull(y,g.box,g.fl||0),k=y>1.4?mix(1,.5,Math.min(1,(y-1.4)/.09)):1,b=g.belt&&Math.abs(y-waist)<.05?.6:1,v=mix(.99,.06,t);return{x:0,y,z:r[2],rx:(r[0]+e*k)*(b<1?.96:1),rz:r[1]+e*k*b,v:Math.min(.99,v),ext:bodyExt(c,v,dress)}}),{tex:c.tex,rgb:c.rgb,wave,open:c.over?g.open:0,taper:r=>r.y>1.3?1.5:1});
    if(g.low)strap(c,e,up);
    if(g.sl&&!c.under)sleeves(c,g.sl,e);
    if(g.roll)shell(steps(neck-.03,neck+.075*g.roll,8,(y,t)=>({x:0,y,z:0,rx:B.neck*1.28+e*.4,rz:B.neck*1.2+e*.4,v:.02+.04*t,ext:mids(c)})),{tex:c.uni,rgb:c.rgb,open:c.over&&g.open?.5:0});
    if(g.col)shell(steps(neck-.045,neck+.026*g.col,6,(y,t)=>({x:0,y,z:.004-t*.008,rx:mix(B.neck*1.75+e*.7,B.neck*1.2+e*.35,t),rz:mix(B.neck*1.55+e*.7,B.neck*1.2+e*.35,t),v:.5,ext:mids(c)})),{tex:c.uni,rgb:c.rgb.map(v=>v*.94),open:.3,taper:r=>r.y<neck-.01?1.8:1});
    if(g.hood){blob(0,neck+.005,-.075,.1,.05,.062,{tex:c.uni,rgb:c.rgb});shell(steps(neck-.035,neck+.03,6,(y,t)=>({x:0,y,z:-.006-t*.012,rx:B.neck*1.5+e*.5+t*.012,rz:B.neck*1.3+e*.5+t*.012,v:.5,ext:mids(c)})),{tex:c.uni,rgb:c.rgb,open:.35})}
    if(g.belt)shell(steps(waist-.022,waist+.022,3,y=>{const r=hull(y,g.box,0);return{x:0,y,z:r[2],rx:(r[0]+e)*.96+.006,rz:r[1]+e*.6+.006}}),{rgb:c.rgb.map(v=>v*.82)});
  }
  function legs(c,g,from,v0){
    let vc=.3;for(let k=8;k<50;k++)if(c.rows[k].length>1&&c.rows[k+2]?.length>1){vc=k/63;break}if(g.len>.5)vc=Math.max(.45,Math.min(.7,vc<.31?.6:vc));if(v0)vc=Math.max(vc,.42);
    const e=g.e;shell(steps(from,crotch-.012,20,(y,t)=>{const r=ringAt(B.t,Math.max(.8,y)),v=mix(v0||.01,vc,t),s=span(c,v);return{x:0,y,z:r[3],rx:r[1]+e+.002,rz:r[2]+e+.002,v,ext:[s[0]+.01,s[1]-.01]}}),{tex:c.tex,rgb:c.rgb});
    for(const s of[1,-1])shell(steps(.86,g.len,34,(y,t)=>{const l=legAt(y),k=Math.max(0,(.86-y)/(.86-g.len)),q=e+g.hem*k**1.1+(g.puff||0)*Math.sin(Math.min(1,k*1.05)*Math.PI),v=y>crotch?vc:mix(vc,.99,(crotch-y)/(crotch-g.len)),ex=at64(c.lr[s>0?1:0],v);
      return{x:s*(l[1]+q*.35),y,z:-.004,rx:l[2]+q,rz:l[3]+q,v,ext:[ex[0]+.015,ex[1]-.015]}}),{tex:c.tex,rgb:c.rgb});
  }
  for(const c of parts){const g=WEAR[c.shape];if(!g)continue;pat=!!c.pattern;
    if(g.k==='top'){let e=g.e+(c.fit==='oversized'?.016:0),q={};if(c.within){const w=WEAR[c.within];e=Math.min(e,w.e-.016);q={box:Math.min(g.box,w.box),...(w.len<.7&&g.fl?{fl:Math.min(g.fl,(w.fl||0)*.7)}:{})}}top(c,{...g,...q,e})}
    else if(g.k==='legs')legs(c,g,waist-(g.len>.5?.06:.03));
    else if(g.k==='skirt'){const w=c.within&&WEAR[c.within],fl=w&&w.len<.7?Math.min(g.fl,(w.fl||0)*.5):g.fl;shell(steps(waist-.01,g.len,44,(y,t)=>{const r=hull(y,0,fl*1.5),s=span(c,Math.min(.99,t));return{x:0,y,z:r[2],rx:r[0]+.01,rz:r[1]+.01,v:Math.min(.99,t),ext:[s[0]+.015,s[1]-.015]}}),{tex:c.tex,rgb:c.rgb,wave:g.pleat?(f,r)=>Math.cos(f*g.pleat)*(fl<g.fl?.004:.012)*Math.min(1,(waist-r.y)*2):null})}
    else if(g.k==='suit'){const up=g.low?1.3:B.t.at(-1)[0]-.006;shell(steps(waist-.06,up,34,(y,t)=>{const r=hull(y,.4,0),v=mix(.38,.01,t);return{x:0,y,z:r[2],rx:r[0]+g.e*(y>1.4?.5:1),rz:r[1]+g.e*(y>1.4?.5:1),v,ext:bodyExt(c,v,1)}}),{tex:c.tex,rgb:c.rgb});legs(c,{...g,e:g.e},waist-.05,.38);if(g.sl)sleeves(c,g.sl,g.e);if(g.low)strap(c,g.e,up)}
    else if(g.k==='swim'){const seg=(a,b,v0,v1)=>shell(steps(a,b,20,(y,t)=>{const r=ringAt(B.t,y),v=mix(v0,v1,t);return{x:0,y,z:r[3],rx:r[1]+.006,rz:r[2]+.006,v,ext:bodyExt(c,v,1)}}),{tex:c.uni,rgb:c.rgb});if(g.bra)seg(1.16,1.36,.9,.3);else if(g.two){seg(1.2,1.34,.45,.2);seg(.795,.95,.95,.6)}else seg(.795,1.36,.98,.2);strap(c,.006,g.two?1.33:1.35)}
    else if(g.k==='shoe'){for(const s of[1,-1]){foot(s,g.h,.008,{rgb:c.rgb},g.sole?.022:0);if(g.sole){const a=B.leg.at(-1)[0];shell([0,.024].map(y=>({x:s*a,y,z:.045,rx:.054,rz:.13})),{rgb:[.93,.92,.9]})}}}
    else if(g.k==='hat'){const y=hy+hh*.12;shell(steps(0,1,16,t=>{const a=t*Math.PI/2;return{x:0,y:y+Math.sin(a)*hh*.96,z:.006,rx:Math.max(.0005,(hx+.012)*Math.cos(a)**.7),rz:Math.max(.0005,(hz+.012)*Math.cos(a)**.7),v:.9-t*.8,ext:[.3,.7]}}),{tex:g.brim?null:c.uni,rgb:c.rgb,cy:y});if(g.brim)shell([0,1].map(t=>({x:0,y:y-.004+t*.008,z:.075,rx:hx*.86,rz:.095})),{rgb:c.rgb.map(v=>v*.85)}),blob(0,y,.075,hx*.86,.006,.095,{rgb:c.rgb.map(v=>v*.85)});else shell([0,.045].map(t=>({x:0,y:y-.012+t,z:.006,rx:hx+.019,rz:hz+.019})),{rgb:c.rgb.map(v=>v*.9)})}
    else if(g.k==='scarf'){const thick=Math.max(0,...parts.map(x=>WEAR[x.shape]?.k==='top'?WEAR[x.shape].e+(x.fit==='oversized'?.016:0):0));const n=B.t.at(-1)[0],r=B.neck+.045;path(steps(0,1,28,t=>{const a=t*Math.PI*2;return[Math.sin(a)*r,n+.012+Math.cos(a)*-.022,Math.cos(a)*r]}),.034,{rgb:c.rgb});shell(steps(n-.01,1.02,12,y=>({x:.045,y,z:hull(y,.95,0)[1]+thick+.026,rx:.045,rz:.012})),{rgb:c.rgb.map(v=>v*.93)})}
    else if(g.k==='belt')shell(steps(waist-.045,waist-.01,2,y=>{const r=ringAt(B.t,y);return{x:0,y,z:r[3],rx:r[1]+.024,rz:r[2]+.024}}),{rgb:c.rgb});
    else if(g.k==='bag'){const x=B.arm.at(-1)[0]+(g.x?-.02:.02),y=g.x?.8:.62,o={rgb:c.rgb},w=g.x?.03:.045,dz=g.x?.1:.14,h=g.x?.13:.24;shell(steps(y,y+h,3,q=>({x:-x-(g.x?.02:.0),y:q,z:.03,rx:w,rz:dz})),o);blob(-x-(g.x?.02:0),y+h,.03,w,.004,dz,{rgb:c.rgb.map(v=>v*.8)});g.x?path(steps(0,1,20,t=>{const f=ringAt(B.t,1.42);return[mix(-x-.02,.09,Math.sin(t*Math.PI/2)),mix(y+h,1.475,t),.06+Math.sin(t*Math.PI)*.12]}),.006,o):path(steps(0,1,16,t=>[-x,y+h+Math.sin(t*Math.PI)*.1,.03+Math.cos(t*Math.PI)*.07]),.006,o)}
  }
  return{meshes:out,s:B.s,top:hy+hh};
}
// parts: [{shape,src,over}] ; opts: body, label, start, focus ('top' | 'bottom' | '')
function modelView(host,parts,{body='w',label='Model',start,focus=''}={}){
  turnStop?.();
  const cv=document.createElement('canvas');cv.width=880;cv.height=1056;cv.tabIndex=0;for(const[k,v]of[['role','slider'],['aria-label',label+', turn with left and right arrow keys'],['aria-valuemin',0],['aria-valuemax',359]])cv.setAttribute(k,v);
  const gl=cv.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:true});let dead=false,raf=0,ang=start||0,goal=null,vel=0,drag=null,auto=start===undefined&&!matchMedia('(prefers-reduced-motion:reduce)').matches,t0=0;
  const fail=()=>{host.innerHTML='<p class="cap">The 3D model needs WebGL, which is off in this browser.</p>'};if(!gl)return fail();
  host.replaceChildren(cv);
  const stop=()=>{if(dead)return;dead=true;cancelAnimationFrame(raf);gl.getExtension('WEBGL_lose_context')?.loseContext();if(turnStop===stop)turnStop=null};turnStop=stop;
  Promise.all(parts.map(async p=>{const c=await readCloth(p.src);if(p.hex&&WEAR[p.shape]?.k==='shoe')c.rgb=[1,3,5].map(k=>parseInt(p.hex.slice(k,k+2),16)/255);return{...p,...c}})).then(cs=>{
    if(dead)return;
    cs.forEach(c=>{ // plain patch of the same cloth, for places the photo does not show
      const u=document.createElement('canvas');u.width=u.height=256;const[a,b]=c.body,m=(a+b)/2,w=(b-a)*.22;u.getContext('2d').drawImage(c.tex,(m-(b-a)*.36)*512,230,Math.max(8,w*512),110,0,0,256,256);c.uni=u});
    const M=buildModel(body,cs),sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o},p=gl.createProgram();
    gl.attachShader(p,sh(gl.VERTEX_SHADER,'attribute vec3 a,n;attribute vec2 t;uniform float r,s,cy,k;varying vec3 N;varying vec2 T;void main(){float c=cos(r),q=sin(r);vec3 v=vec3(a.x,a.y-cy,a.z)*s;v=vec3(v.x*c+v.z*q,v.y,v.z*c-v.x*q);N=vec3(n.x*c+n.z*q,n.y,n.z*c-n.x*q);T=t;gl_Position=vec4(v.x*k*1.2,v.y*k,-v.z*.35,1.0-v.z*.12);}'));
    gl.attachShader(p,sh(gl.FRAGMENT_SHADER,'precision mediump float;varying vec3 N;varying vec2 T;uniform sampler2D X;uniform vec3 C;uniform float h,o,w;void main(){vec3 n=normalize(N);if(!gl_FrontFacing&&n.z<0.0)n=-n;vec3 b=h>.5?(T.x>1.5?texture2D(X,vec2(T.x-2.0,T.y),w).rgb:texture2D(X,T).rgb):C;if(n.z<0.0)b*=.55;float d=max(0.0,dot(n,normalize(vec3(-.45,.55,.8)))),e=max(0.0,dot(n,normalize(vec3(.8,.1,.35)))),f=pow(1.0-abs(n.z),3.0);vec3 c=b*(.54+.54*d+.12*e)+vec3(.05)*f*o;gl_FragColor=vec4(c,1.0);}'));
    gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))return fail();gl.useProgram(p);
    const loc=n=>gl.getUniformLocation(p,n),A=['a','n','t'].map(n=>gl.getAttribLocation(p,n)),tx=new Map(),buf=(t,d)=>{const b=gl.createBuffer();gl.bindBuffer(t,b);gl.bufferData(t,d,gl.STATIC_DRAW);return b};A.forEach(i=>gl.enableVertexAttribArray(i));
    const tex=c=>{if(tx.has(c))return tx.get(c);const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,c);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);tx.set(c,t);return t};
    const ms=M.meshes.map(m=>({p:buf(gl.ARRAY_BUFFER,new Float32Array(m.P)),n:buf(gl.ARRAY_BUFFER,new Float32Array(m.N)),u:buf(gl.ARRAY_BUFFER,new Float32Array(m.U)),i:buf(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(m.I)),c:m.I.length,t:m.tex&&tex(m.tex),rgb:m.rgb,o:m.soft,w:m.pat?0:4.5}));
    const v=focus==='top'?[1.24,1.55]:focus==='bottom'?[.6,1.42]:[M.top/2,1.88/M.top/M.s*(M.s<.8?1:1)],k=focus?v[1]/(M.s<.8?M.s:1):1.86/(M.top*M.s);
    gl.enable(gl.DEPTH_TEST);gl.uniform1f(loc('s'),M.s);gl.uniform1f(loc('cy'),v[0]);gl.uniform1f(loc('k'),k);const R=loc('r'),C=loc('C'),Hh=loc('h'),O=loc('o'),Wb=loc('w');
    const paint=()=>{gl.viewport(0,0,cv.width,cv.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.uniform1f(R,ang);for(const m of ms){[['p',3],['n',3],['u',2]].forEach(([b,z],i)=>{gl.bindBuffer(gl.ARRAY_BUFFER,m[b]);gl.vertexAttribPointer(A[i],z,gl.FLOAT,false,0,0)});gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,m.i);gl.uniform3fv(C,m.rgb);gl.uniform1f(Hh,m.t?1:0);gl.uniform1f(O,m.o);gl.uniform1f(Wb,m.w);if(m.t)gl.bindTexture(gl.TEXTURE_2D,m.t);gl.drawElements(gl.TRIANGLES,m.c,gl.UNSIGNED_SHORT,0)}cv.setAttribute('aria-valuenow',Math.round(((ang*57.2958)%360+360)%360))};
    const run=()=>{if(!raf)raf=requestAnimationFrame(tick)},tick=t=>{raf=0;if(dead||!cv.isConnected)return stop();
      if(auto){t0=t0||t;const q=Math.min(1,(t-t0)/4200);ang=Math.PI*2*(q*q*(3-2*q));if(q>=1){auto=false;ang=0}}else if(goal!==null){ang+=(goal-ang)*.16;if(Math.abs(goal-ang)<.004){ang=goal;goal=null}}else if(!drag){ang+=vel;vel*=.93}
      paint();if(auto||goal!==null||Math.abs(vel)>.002)run()};
    cv.onpointerdown=e=>{auto=false;goal=null;drag={x:e.clientX,a:ang};vel=0;cv.setPointerCapture(e.pointerId)};
    cv.onpointermove=e=>{if(!drag)return;const n=drag.a+(e.clientX-drag.x)*.014;vel=n-ang;ang=n;run()};cv.onpointerup=cv.onpointercancel=()=>{drag=null;run()};
    cv.onkeydown=e=>{const d={ArrowLeft:-1,ArrowRight:1}[e.key];if(!d)return;e.preventDefault();auto=false;goal=null;vel=0;ang+=d*.26;run()};
    host.angle=()=>ang;host.turnTo=(a,now)=>{auto=false;vel=0;ang=((ang+Math.PI)%(Math.PI*2)+Math.PI*2)%(Math.PI*2)-Math.PI;if(a-ang>Math.PI)a-=Math.PI*2;if(now){ang=a;goal=null}else goal=a;run()};host.dataset.ready=1;run();
  }).catch(e=>{console.warn(e);if(!dead)fail()});
}
