// Drag-to-turn viewer. The garment drawing is inflated into a rounded shape with a
// front and a back, then drawn with WebGL. turnaround(el, frontSvg, backSvg) fills el.
let turnStop=null;
function turnaround(host,front,back,label,start){ // start: angle to open at; leave out for one demo turn
  turnStop?.();
  const cv=document.createElement('canvas');cv.width=720;cv.height=864;cv.tabIndex=0;cv.setAttribute('role','slider');cv.setAttribute('aria-label',label+', turn with left and right arrow keys');cv.setAttribute('aria-valuemin',0);cv.setAttribute('aria-valuemax',359);
  const gl=cv.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:true});
  if(!gl){host.replaceChildren(...(typeof front==='string'?[new DOMParser().parseFromString(front.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" '),'image/svg+xml').documentElement]:[front]));return}
  host.replaceChildren(cv);
  let ang=start||0,vel=0,raf=0,drag=null,dead=false,count=0,auto=start===undefined&&!matchMedia('(prefers-reduced-motion:reduce)').matches,t0=0;
  const load=s=>s instanceof HTMLCanvasElement?s:new Promise((r,j)=>{const i=new Image();i.onload=()=>r(i);i.onerror=j;i.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" width="800" height="960" '))});
  const W=120,H=144;
  function heights(img){ // how far each point sits from the edge gives its thickness
    const c=document.createElement('canvas');c.width=W+1;c.height=H+1;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(img,0,0,W+1,H+1);
    const a=x.getImageData(0,0,W+1,H+1).data,n=(W+1)*(H+1),d=new Float32Array(n);
    for(let i=0;i<n;i++)d[i]=a[i*4+3]>110?99:0;
    const at=(X,Y)=>X<0||Y<0||X>W||Y>H?0:d[Y*(W+1)+X];
    for(let y=0;y<=H;y++)for(let X=0;X<=W;X++){const i=y*(W+1)+X;if(d[i])d[i]=Math.min(d[i],at(X-1,y)+1,at(X,y-1)+1,at(X-1,y-1)+1.41,at(X+1,y-1)+1.41)}
    for(let y=H;y>=0;y--)for(let X=W;X>=0;X--){const i=y*(W+1)+X;if(d[i])d[i]=Math.min(d[i],at(X+1,y)+1,at(X,y+1)+1,at(X+1,y+1)+1.41,at(X-1,y+1)+1.41)}
    const R=25;let z=d.map(v=>{const k=Math.min(1,v/R);return Math.sqrt(1-(1-k)*(1-k))*.27});
    for(let p=0;p<5;p++){const o=z.slice();for(let y=1;y<H;y++)for(let X=1;X<W;X++){const i=y*(W+1)+X;if(d[i])z[i]=(o[i]*2+o[i-1]+o[i+1]+o[i-W-1]+o[i+W+1])/6}}
    // the two halves cross just inside the outline, so no gap shows edge-on
    for(let i=0;i<n;i++){if(!d[i])z[i]=-.05;else if(d[i]<1.5)z[i]=Math.min(z[i],.012);else if(d[i]<2.6)z[i]=Math.min(z[i],.075)}
    return z;
  }
  const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o};
  Promise.all([load(front),load(back)]).then(([f,b])=>{
    if(dead)return;
    const z=heights(f),v=[],ix=[];
    for(const s of[1,-1])for(let y=0;y<=H;y++)for(let X=0;X<=W;X++){const i=y*(W+1)+X,g=(p,q)=>z[Math.min(H,Math.max(0,q))*(W+1)+Math.min(W,Math.max(0,p))];
      const nx=(g(X-1,y)-g(X+1,y))*W/4,ny=(g(X,y+1)-g(X,y-1))*H/4.8,l=Math.hypot(nx,ny,1);
      v.push(X/W*2-1,1.2-y/H*2.4,s*z[i],nx/l,ny/l,s/l,X/W,y/H,s)}
    const N=(W+1)*(H+1);for(let k=0;k<2;k++)for(let y=0;y<H;y++)for(let X=0;X<W;X++){const i=k*N+y*(W+1)+X;ix.push(i,i+1,i+W+1,i+1,i+W+2,i+W+1)}
    const p=gl.createProgram();
    gl.attachShader(p,sh(gl.VERTEX_SHADER,'attribute vec3 a,n;attribute vec3 t;uniform float r;varying vec3 N,T;void main(){float c=cos(r),s=sin(r);vec3 q=vec3(a.x*c+a.z*s,a.y,a.z*c-a.x*s);N=vec3(n.x*c+n.z*s,n.y,n.z*c-n.x*s);T=t;float w=1.0-q.z*.16;gl_Position=vec4(q.x*.98,q.y*.816,-q.z*.4,w);}'));
    gl.attachShader(p,sh(gl.FRAGMENT_SHADER,'precision mediump float;varying vec3 N,T;uniform sampler2D F,B;void main(){vec4 c=T.z>0.0?texture2D(F,T.xy):texture2D(B,T.xy);if(c.a<.5)discard;vec3 n=normalize(N);float d=.74+.30*max(0.0,dot(n,normalize(vec3(-.45,.5,.75))));gl_FragColor=vec4(c.rgb*d,1.0);}'));
    gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS)){host.replaceChildren(...(typeof front==='string'?[new DOMParser().parseFromString(front.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" '),'image/svg+xml').documentElement]:[front]));return}gl.useProgram(p);
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(ix),gl.STATIC_DRAW);count=ix.length;
    ['a','n','t'].forEach((k,i)=>{const l=gl.getAttribLocation(p,k);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,3,gl.FLOAT,false,36,i*12)});
    [f,b].forEach((im,i)=>{const c=document.createElement('canvas');c.width=800;c.height=960;c.getContext('2d').drawImage(im,0,0,800,960);
      gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
      gl.uniform1i(gl.getUniformLocation(p,'FB'[i]),i)});
    gl.enable(gl.DEPTH_TEST);const u=gl.getUniformLocation(p,'r');
    const paint=()=>{gl.viewport(0,0,cv.width,cv.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.uniform1f(u,ang);gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_SHORT,0);cv.setAttribute('aria-valuenow',Math.round(((ang*57.2958)%360+360)%360))};
    const tick=t=>{raf=0;if(dead||!cv.isConnected){stop();return}
      if(auto){t0=t0||t;const k=Math.min(1,(t-t0)/2600);ang=Math.PI*2*(k*k*(3-2*k));if(k>=1){auto=false;ang=0}} // one full turn to show it moves
      else if(!drag){ang+=vel;vel*=.93}
      paint();if(auto||Math.abs(vel)>.002)run()};
    const run=()=>{if(!raf)raf=requestAnimationFrame(tick)};
    cv.onpointerdown=e=>{auto=false;drag={x:e.clientX,a:ang};vel=0;cv.setPointerCapture(e.pointerId)};
    cv.onpointermove=e=>{if(!drag)return;const n=drag.a+(e.clientX-drag.x)*.014;vel=n-ang;ang=n;run()};
    cv.onpointerup=cv.onpointercancel=()=>{drag=null;run()};
    cv.onkeydown=e=>{const d={ArrowLeft:-1,ArrowRight:1}[e.key];if(!d)return;e.preventDefault();auto=false;vel=0;ang+=d*.26;run()};
    host.angle=()=>ang;host.turnTo=a=>{auto=false;vel=0;ang=a;run()};run();
  }).catch(()=>{if(!dead)host.replaceChildren(...(typeof front==='string'?[new DOMParser().parseFromString(front.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" '),'image/svg+xml').documentElement]:[front]))});
  const stop=()=>{if(dead)return;dead=true;cancelAnimationFrame(raf);gl.getExtension('WEBGL_lose_context')?.loseContext();if(turnStop===stop)turnStop=null};
  turnStop=stop;
}
// What the back of each kind of garment looks like. Shoes and bags show their other side.
const SAMEBACK=['sneaker','hightop','boot','chelsea','wellies','loafer','heel','sandal','tote','crossbody','beanie','cap','scarf','belt'];
function garmentBack(shape,colour,pattern){
  const g=G[shape];if(SAMEBACK.includes(shape))return garment(shape,colour,pattern);
  const legs='M62 32H138M100 32V88M68 46H90V70L79 76L68 70ZM110 46H132V70L121 76L110 70Z';
  const l={jeans:legs+'M62 32L100 42L138 32',slim:legs+'M62 32L100 42L138 32',wide:legs,chinos:'M62 32H138M100 32V88M70 50H92M108 50H130',cargo:legs+'M50 124H76V162H52M150 124H124V162H148',joggers:'M61 34H139M100 34V90M66 216H90M110 216H134',leggings:'M61 42Q100 54 139 42M100 46V88',shorts:legs+'M42 150H95M105 150H158',trunks:'M57 70H143M100 70V116',miniskirt:'M63 74H137M100 74V110M48 154Q100 162 152 154',midiskirt:'M70 42H130M100 42V96M84 60L72 214M116 60L128 214',pleated:g.l,bikini:g.l,
   shirt:'M58 74Q100 84 142 74M94 80V206M106 80V206M36 176L14 172M164 176L186 172',denimjacket:'M54 84H146M80 84L72 178M120 84L128 178M48 180H152M35 170L14 166M165 170L186 166',trench:'M52 78Q100 100 148 78M48 134H152V146H48ZM100 146V230M36 170L13 166M164 170L187 166',coat:'M100 60V160M100 160V230M72 140H128M36 170L13 166M164 170L187 166',blazer:'M100 50V194M78 194V160M122 194V160M36 170L15 166M164 170L185 166',biker:'M52 80Q100 92 148 80M100 88V176M48 178H152M35 168L14 164M165 168L186 164',waistcoat:'M100 50V176M76 128H124M94 122H106V134H94Z',hoodie:'M70 50Q100 76 130 50M100 14V62M50 194Q100 200 150 194M33 180L12 175M167 180L188 175',parka:'M66 50Q100 74 134 50M100 8V64M44 118H156M100 118V230M36 170L13 166M164 170L187 166',
   slip:'M70 78Q100 92 130 78M62 116Q100 126 138 116M100 90V150M84 126L68 222M116 126L132 222',wrapdress:'M62 118H138M62 128H138M100 40V118M20 92L47 103M180 92L153 103',shirtdress:'M58 74Q100 82 142 74M60 120H140V130H60ZM38 210Q100 222 162 210M20 92L47 103M180 92L153 103',maxi:g.l,jumpsuit:'M64 104H136V114H64ZM100 72V134M72 124H92M108 124H128',dungarees:'M72 74H128M84 24L116 74M116 24L84 74M62 114H138M70 126H90V148H70ZM110 126H130V148H110Z',pinafore:g.l,romper:'M76 38Q100 48 124 38M54 198L88 204M146 198L112 204',swimsuit:'M64 128Q100 138 136 128M66 70Q100 126 134 70',pyjamas:'M52 50Q100 60 148 50M66 142H134M60 220H92M108 220H140M40 102L58 106M160 102L142 106',sportsbra:'M50 142Q100 152 150 142M78 60L100 104L122 60'}[shape]||(['puffer','gilet'].includes(shape)?g.l.replace(/M100 3\dV\d+/,''):'M72 40Q100 48 128 40M50 194Q100 200 150 194M33 180L12 175M167 180L188 175M100 50V60');
  const short=['tee','polo','tank'].includes(shape)?'M72 40Q100 48 128 40M50 198Q100 204 150 198M16 97L46 108M184 97L154 108':l,keep=g;
  // draw with the same tinting, without collars and buttons
  G._back={b:g.b,s:g.s,l:shape==='tank'?'M66 60Q100 96 134 60M48 196Q100 204 152 196':short,...(shape==='bikini'?{x:g.x}:{})};
  const out=garment('_back',colour,pattern);delete G._back;return out;
}
