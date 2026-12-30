// Real garment photos, cut out from the Clothing Dataset (Alexey Grigorev and contributors, CC0 1.0).
// Catalogue id -> the colours that have a photo, at photos/<id>-<colour>.webp.
const PHOTO_SRC='https://github.com/alexeygrigorev/clothing-dataset';
const PHOTOS={"tee-classic":["white","black","grey","green","red"],
"tee-boxy":["blue","brown"],
"tee-stripe":["navy","burgundy"],
"tank-rib":["white","black","beige"],
"shirt-oxford":["white","light blue","blue"],
"shirt-oversized":["white","light blue","black"],
"shirt-linen":["beige","olive","cream"],
"shirt-flannel":["red","navy","brown","green"],
"blouse-bow":["navy"],
"polo-pique":["white","navy","green","red"],
"knit-cable":["purple","navy","red"],
"knit-merino":["burgundy","grey","blue","cream"],
"knit-roll":["black","brown","green","yellow"],
"cardi-chunky":["cream","burgundy","pink"],
"cardi-grandad":["brown","navy"],
"sweat-crew":["light blue","red","navy","green"],
"hoodie":["cream","grey","purple","navy","pink"],
"fleece":["grey","navy","pink"],
"jean-straight":["light blue","navy","white","denim"],
"jean-slim":["light blue","grey","black","navy"],
"jean-wide":["denim","navy"],
"chinos":["beige","green","burgundy"],
"trouser-tailored":["grey","blue","white","olive"],
"trouser-suit":["grey","navy","black"],
"cargo":["beige","black"],
"joggers":["grey","beige","black"],
"leggings":["black","grey"],
"shorts-chino":["navy","beige","olive","pink"],
"shorts-denim":["light blue","denim","navy"],
"skirt-mini":["light blue","black","red","brown"],
"skirt-satin":["burgundy","navy","denim"],
"skirt-pleat":["metallic","blue","olive","red","navy"],
"dress-slip":["green","beige","brown"],
"dress-wrap":["red","white"],
"dress-shirt":["beige","green","red"],
"dress-maxi":["blue","white","light blue"],
"jumpsuit":["red"],
"dungarees":["light blue","denim"],
"coat-wool":["grey","navy","camel","cream"],
"coat-trench":["grey","black"],
"coat-puffer":["metallic","black","pink"],
"coat-parka":["olive","light blue","green"],
"gilet":["olive","burgundy","navy","red","black"],
"jacket-denim":["denim","light blue","white","black"],
"jacket-biker":["brown","burgundy","black"],
"jacket-bomber":["olive","black","pink","beige"],
"blazer":["black","blue","beige","grey","pink"],
"blazer-big":["grey","purple"],
"waistcoat":["navy"],
"sport-shorts":["green","burgundy","black"],
"swim-trunks":["blue","navy","light blue"],
"shoe-white":["white","cream"],
"shoe-retro":["blue","navy","grey"],
"shoe-high":["pink"],
"boot-lace":["brown"],
"boot-chelsea":["black","brown"],
"loafer":["navy","beige","black"],
"heel":["green","black","cream","burgundy"],
"sandal":["brown","black","white"],
"beanie":["blue","brown","black","grey"],
"cap":["red","grey","navy","pink"],
"kid-romper":["cream","red","pink"],
"kid-pinafore":["beige","grey"],
"kid-trouser":["black","navy"],
"kid-shirt":["white","light blue"],
"kid-wellies":["orange"],
"kid-dress":["light blue","pink","yellow","white"]};
// Menswear photos live at photos/<id>-m-<colour>.webp. KEEP_M lists the shared photos that also suit menswear.
const OWN_M={"blazer":["brown","grey"],"coat-wool":["black"],"shirt-linen":["navy","light blue"],"shirt-flannel":["navy","red"],"jacket-biker":["black"],"gilet":["navy","yellow","grey"],"coat-parka":["navy","grey"],"fleece":["grey","black"],"joggers":["black"],"boot-chelsea":["black"],"sandal":["brown"],"knit-merino":["navy"],"polo-pique":["grey"]},
 KEEP_M={"shoe-high":[],"coat-wool":["navy"],"shirt-linen":["olive"],"coat-parka":["olive"],"fleece":["navy"],"joggers":["grey"],"sandal":["black"],"knit-merino":["burgundy","blue","cream"],"polo-pique":["white","navy","green"],"coat-trench":["black"],"coat-puffer":["black","metallic"],"shirt-oxford":["blue","white"],"loafer":["black","navy"],"tee-boxy":["blue"],"jean-slim":["grey","black","navy"],"jean-straight":["navy","denim","white"],"jacket-denim":["denim","black"],"cap":["navy","grey","red"],"jacket-bomber":["black","olive","beige"],"waistcoat":[],"knit-cable":["navy"],"tee-stripe":["navy"],"blazer":[],"shirt-flannel":[],"jacket-biker":[],"gilet":[],"boot-chelsea":[]};
const PHOTOS_ALL={...PHOTOS},COLOURS_ALL=Object.fromEntries(CAT.map(i=>[i.id,i.colours]));
let WHO='';
const photoOf=(id,c)=>PHOTOS[id]?.includes(c)?`photos/${id}-${WHO==='men'&&OWN_M[id]?.includes(c)?'m-':''}${c.replace(' ','-')}.webp`:'';
// Shows the photos that fit who is being shopped for. A colour that has a photo leads.
function applyWho(w){
  if(w===WHO)return;WHO=w;
  for(const i of CAT){const l=w==='men'&&KEEP_M[i.id]?[...new Set([...(OWN_M[i.id]||[]),...KEEP_M[i.id]])]:PHOTOS_ALL[i.id];
    if(l?.length)PHOTOS[i.id]=l;else delete PHOTOS[i.id];i.colours=[...new Set([...(l||[]),...COLOURS_ALL[i.id]])]}
}
applyWho('all');
