// Everything the person saves stays in this browser: lists in localStorage, photos in IndexedDB.
const KINDS=['marks','boards','looks','finds','hunts','prefs'];
const LS={get(k,d){try{return JSON.parse(localStorage.getItem('rail:'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('rail:'+k,JSON.stringify(v));return true}catch{return false}}};
const S={};KINDS.forEach(k=>S[k]=LS.get(k,{}));
let onSync=()=>{},onFull=()=>{};
function save(kind,id,val){if(val===null)delete S[kind][id];else S[kind][id]=val;if(!LS.set(kind,S[kind]))onFull()}

const PICS={};let assets=null;
const picUrl=id=>PICS[id]?.u||'';
const DB=new Promise((ok,no)=>{const r=indexedDB.open('clothes-rail',1);r.onupgradeneeded=()=>r.result.createObjectStore('pics');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
DB.catch(()=>{});
const tx=async(mode,f)=>{const t=(await DB).transaction('pics',mode),q=f(t.objectStore('pics'));return new Promise((ok,no)=>{t.oncomplete=()=>ok(q?.result);t.onerror=t.onabort=()=>no(t.error)})};
const hold=(id,b)=>{PICS[id]={b,u:URL.createObjectURL(b)}};
// stored as bytes, because some iPhone versions lose image files kept as they are
async function addPic(id,blob){const buf=await blob.arrayBuffer();await tx('readwrite',s=>s.put({type:blob.type,data:buf},id));hold(id,blob)}
async function connect(){
  const [keys,vals]=await Promise.all([tx('readonly',s=>s.getAllKeys()),tx('readonly',s=>s.getAll())]);
  keys.forEach((k,n)=>hold(k,new Blob([vals[n].data],{type:vals[n].type})));
  assets={async upload(blob){const id='p'+Date.now().toString(36)+Math.random().toString(36).slice(2,8);await addPic(id,blob);navigator.storage?.persist?.().catch(()=>{});return{id}}};
  onSync('assets');
}
/* backup file: lists and photos together */
const b64=b=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=no;r.readAsDataURL(b)});
async function backupBlob(){const pics={};for(const id in PICS)pics[id]=await b64(PICS[id].b);return new Blob([JSON.stringify({app:'clothes-rail',v:1,lists:S,pics})],{type:'application/json'})}
async function restore(file){
  const d=JSON.parse(await file.text());if(d?.app!=='clothes-rail'||typeof d.lists!=='object')throw Error('not a backup');
  for(const k of KINDS){const l=d.lists[k];if(l&&typeof l==='object'&&!Array.isArray(l)){Object.assign(S[k],l);if(!LS.set(k,S[k]))onFull()}}
  for(const id in d.pics||{})if(/^[\w-]+$/.test(id)&&/^data:image\/(jpeg|png|webp);base64,/.test(d.pics[id]))await addPic(id,await(async([h,b])=>new Blob([Uint8Array.from(atob(b),c=>c.charCodeAt(0))],{type:h.slice(5,-7)}))(d.pics[id].split(',')));
}
