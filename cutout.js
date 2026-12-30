// Turns product photos into front and back textures for the 3D viewer.
// Works on a plain background: fills inward from the edges, keeps the largest shape left.
const loadPic=src=>new Promise((r,j)=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>j({message:'That photo could not be opened.'});i.src=src});
async function cutout(src){
  const im=await loadPic(src),k=Math.min(1,900/Math.max(im.width,im.height)),w=Math.round(im.width*k),h=Math.round(im.height*k),c=document.createElement('canvas');c.width=w;c.height=h;
  const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0,w,h);const d=x.getImageData(0,0,w,h),p=d.data,n=w*h,edge=[];
  for(let i=0;i<w;i++)edge.push(i,n-w+i);for(let y=0;y<h;y++)edge.push(y*w,y*w+w-1);
  const med=o=>{const v=edge.map(i=>p[i*4+o]).sort((a,b)=>a-b);return v[v.length>>1]},bg=[med(0),med(1),med(2)];
  const far=i=>Math.max(Math.abs(p[i*4]-bg[0]),Math.abs(p[i*4+1]-bg[1]),Math.abs(p[i*4+2]-bg[2])),clear=i=>p[i*4+3]<40||far(i)<20;
  if(edge.filter(clear).length/edge.length<.72)throw{message:'This works on photos with a plain background, like most shop pictures of the item on its own.'};
  const out=new Uint8Array(n),q=new Int32Array(n);let a=0,b=0;
  for(const i of edge)if(!out[i]&&clear(i)){out[i]=1;q[b++]=i}
  const near=(i,f)=>{const X=i%w;if(X)f(i-1);if(X<w-1)f(i+1);if(i>=w)f(i-w);if(i<n-w)f(i+w)};
  while(a<b)near(q[a++],j=>{if(!out[j]&&clear(j)){out[j]=1;q[b++]=j}});
  const id=new Int32Array(n);let best=0,size=0,label=0;
  for(let s=0;s<n;s++)if(!out[s]&&!id[s]){label++;a=0;b=0;q[b++]=s;id[s]=label;while(a<b)near(q[a++],j=>{if(!out[j]&&!id[j]){id[j]=label;q[b++]=j}});if(b>size){size=b;best=label}}
  if(size<n*.03)throw{message:'The item blends into the background, so its outline could not be found. Try another photo.'};
  // trim the rim, where the item's edge is blended with the background
  for(let t=0;t<3;t++){const rim=[];for(let i=0;i<n;i++)if(id[i]===best){let e=false;near(i,j=>{if(id[j]!==best)e=true});if(e)rim.push(i)}for(const i of rim)id[i]=-1}
  let x0=w,x1=0,y0=h,y1=0;
  for(let i=0;i<n;i++){if(id[i]!==best){p[i*4+3]=0;continue}p[i*4+3]=255;const X=i%w,Y=i/w|0;if(X<x0)x0=X;if(X>x1)x1=X;if(Y<y0)y0=Y;if(Y>y1)y1=Y}
  x.putImageData(d,0,0);return{c,x:x0,y:y0,w:x1-x0+1,h:y1-y0+1};
}
const sheetCanvas=()=>{const c=document.createElement('canvas');c.width=800;c.height=960;return c};
async function photoSides(front,back){
  const f=await cutout(front),F=sheetCanvas(),k=Math.min(740/f.w,900/f.h),W=f.w*k,H=f.h*k,X=(800-W)/2,Y=(960-H)/2;
  F.getContext('2d').drawImage(f.c,f.x,f.y,f.w,f.h,X,Y,W,H);
  const B=sheetCanvas(),g=B.getContext('2d');
  // a plain back in the item's own average colour, used where no back photo covers it
  const t=document.createElement('canvas');t.width=t.height=1;const tx=t.getContext('2d');tx.drawImage(F,0,0,1,1);const[r,gg,b]=tx.getImageData(0,0,1,1).data;
  g.drawImage(F,0,0);g.globalCompositeOperation='source-in';g.fillStyle=`rgb(${r},${gg},${b})`;g.fillRect(0,0,800,960);
  if(back){const s=await cutout(back);g.globalCompositeOperation='source-atop';g.translate(800,0);g.scale(-1,1);g.drawImage(s.c,s.x,s.y,s.w,s.h,X-4,Y-4,W+8,H+8)}
  return[F,B];
}

// Catalogue photos are already cut out, so only the plain back has to be made.
async function photoSidesReady(src){
  const im=await loadPic(src),F=sheetCanvas(),k=Math.min(740/im.width,900/im.height),W=im.width*k,H=im.height*k;
  F.getContext('2d').drawImage(im,(800-W)/2,(960-H)/2,W,H);
  const B=sheetCanvas(),g=B.getContext('2d'),t=document.createElement('canvas');t.width=t.height=1;const x=t.getContext('2d');x.drawImage(F,0,0,1,1);const[r,gg,b]=x.getImageData(0,0,1,1).data;
  g.drawImage(F,0,0);g.globalCompositeOperation='source-in';g.fillStyle=`rgb(${r},${gg},${b})`;g.fillRect(0,0,800,960);
  return[F,B];
}
