// Sale-season patterns by kind of garment. b: usually cheapest, o: fair, p: full price / best choice (months 1-12).
const SEASONS={
 coat:{n:'Coats and winter jackets',b:[1,2],o:[3,12],p:[9,10,11],w:'Shops clear winter stock for spring. February is cheaper still, with fewer sizes left.'},
 knit:{n:'Knitwear and hoodies',b:[1,2],o:[3,12],p:[9,10,11],w:'Heavy knits follow coats into the January sales.'},
 boots:{n:'Boots',b:[2,3],o:[1,12],p:[9,10,11],w:'The last boot sizes go when spring shoes arrive.'},
 jacket:{n:'Light jackets',b:[6,7],o:[1,12],p:[3,4,9],w:'Marked down once it is too warm to wear them.'},
 denim:{n:'Jeans and denim',b:[9,10],o:[1,7,11],p:[8],w:'Leftover back-to-school stock is reduced in early autumn.'},
 tailor:{n:'Suits, blazers and smart shoes',b:[1,7],o:[6,12],p:[3,4,5,9],w:'Smarter brands run their two big sales in January and July.'},
 dress:{n:'Dresses and skirts',b:[7,8],o:[1,9,12],p:[3,4,5],w:'Wedding-season prices fall in the summer sales.'},
 summer:{n:'Shorts, linen and summer tops',b:[8,9],o:[7],p:[4,5,6],w:'Cleared to make space for autumn.'},
 swim:{n:'Swimwear',b:[8,9],o:[7,10],p:[4,5,6],w:'July has more choice, late August has deeper cuts.'},
 sandals:{n:'Sandals',b:[8,9],o:[7],p:[4,5,6],w:'Reduced as soon as boots come in.'},
 trainers:{n:'Trainers and activewear',b:[1,7,11],o:[6,12],p:[8,9],w:'Old colourways are discounted when new ones launch.'},
 basics:{n:'Everyday basics',b:[1,7,11],o:[6,12],p:[3,4,9],w:'Rarely worth waiting for. Stock up in the big sales.'},
 bags:{n:'Bags and accessories',b:[1,7],o:[6,11,12],p:[3,4,5,9,10],w:'Follow the January and summer sales.'},
 school:{n:'School and kidswear',b:[9,10],o:[1,7],p:[8],w:'Uniform is reduced after term starts. Buy a size up.'}};
const RAW=`tee-classic|Classic cotton T-shirt|tee|Tops|basics|wmk|straight|white black grey navy red green|minimal casual|everyday|8-30|3-12|Uniqlo, M&S, H&M, Arket|all
tee-boxy|Boxy heavyweight T-shirt|tee|Tops|basics|wm|oversized|cream black olive brown blue|street casual|everyday|20-50|8-22|Carhartt WIP, COS, Weekday|all
tee-stripe|Breton stripe top|sweatshirt|Tops|basics|wmk|straight|navy red black white|classic minimal|everyday work|20-75|8-30|Saint James, Seasalt, Joules, Boden|all|stripe
tank-rib|Ribbed vest top|tank|Tops|summer|w|slim|white black beige pink olive|minimal casual|everyday holiday|8-28|3-10|Uniqlo, Weekday, H&M|spring summer
shirt-oxford|Oxford shirt|shirt|Tops|basics|m|straight|light blue white pink navy|classic preppy|work everyday|25-90|10-35|Uniqlo, Gant, Ralph Lauren, M&S|all
shirt-oversized|Oversized poplin shirt|shirt|Tops|basics|w|oversized|white light blue pink black|minimal classic|work everyday|25-95|10-35|COS, Arket, Zara, & Other Stories|all
shirt-linen|Linen shirt|shirt|Tops|summer|wm|relaxed|white beige light blue olive|minimal boho|holiday everyday|30-90|10-32|Uniqlo, M&S, Mango, Seasalt|spring summer
shirt-flannel|Checked flannel shirt|shirt|Tops|knit|wm|relaxed|red green navy brown|outdoor vintage|everyday outdoor|25-85|8-28|Levi's, L.L.Bean, Barbour|autumn winter|check
blouse-bow|Pussy-bow blouse|blouse|Tops|basics|w|relaxed|cream burgundy black pink|vintage romantic|work party|25-110|8-35|Reiss, Zara, Hobbs, Monsoon|all
polo-pique|Piqué polo shirt|polo|Tops|summer|wmk|straight|navy white green burgundy|preppy classic|everyday work|20-95|8-35|Lacoste, Fred Perry, Uniqlo|spring summer
knit-cable|Cable-knit jumper|knit|Knitwear|knit|wm|relaxed|cream navy green burgundy|classic preppy|everyday outdoor|40-150|12-50|Aran Sweater Market, M&S, Ralph Lauren|autumn winter
knit-merino|Fine merino crew jumper|sweatshirt|Knitwear|knit|wm|slim|navy grey burgundy camel black|minimal classic|work everyday|35-110|12-40|Uniqlo, John Smedley, COS|autumn winter
knit-roll|Roll-neck jumper|rollneck|Knitwear|knit|wm|slim|black cream camel brown|minimal classic|work everyday|25-120|10-40|Uniqlo, COS, Reiss, M&S|autumn winter
cardi-chunky|Chunky cardigan|cardigan|Knitwear|knit|w|oversized|cream camel pink green|romantic vintage|everyday|35-130|12-45|Toast, & Other Stories, Mango|autumn winter
cardi-grandad|Grandad cardigan|cardigan|Knitwear|knit|m|relaxed|brown olive navy grey|vintage classic|everyday work|40-130|10-40|M&S, Percival, Uniqlo|autumn winter
sweat-crew|Loopback sweatshirt|sweatshirt|Knitwear|knit|wmk|relaxed|grey navy green cream|casual sporty|everyday|20-85|8-30|Uniqlo, Champion, Arket|all
hoodie|Heavyweight hoodie|hoodie|Knitwear|knit|wmk|oversized|black grey purple cream olive|street sporty|everyday|25-110|10-45|Nike, Carhartt WIP, Champion|all
fleece|Zip-up fleece|fleece|Knitwear|coat|wmk|relaxed|cream green blue orange|outdoor street|outdoor everyday|30-160|12-70|Patagonia, The North Face, Berghaus|autumn winter
jean-straight|Straight-leg jeans|jeans|Bottoms|denim|wm|straight|denim black light blue white|classic casual|everyday|35-110|12-45|Levi's, Arket, Weekday, M&S|all
jean-slim|Slim jeans|slim|Bottoms|denim|wm|slim|navy black grey denim|classic casual|everyday|25-100|8-35|Levi's, Nudie Jeans, Next|all
jean-wide|Wide-leg jeans|wide|Bottoms|denim|w|wide|light blue denim cream black|vintage street|everyday|30-120|12-45|Weekday, Zara, Levi's, COS|all
chinos|Tapered chinos|chinos|Bottoms|basics|m|straight|beige navy olive brown|classic preppy|work everyday|25-95|8-30|Uniqlo, Dockers, M&S|all
trouser-tailored|High-waist wide trousers|wide|Bottoms|tailor|w|wide|black beige grey brown navy|minimal classic|work party|35-140|12-50|COS, Reiss, Mango, Arket|all
trouser-suit|Pleated suit trousers|chinos|Bottoms|tailor|m|relaxed|grey navy black brown|classic minimal|work party|45-180|15-55|SuitSupply, M&S, Reiss|all
cargo|Cargo trousers|cargo|Bottoms|basics|wm|relaxed|olive beige black grey|street outdoor|everyday outdoor|30-110|12-45|Carhartt WIP, Dickies, Zara|all
joggers|Cuffed joggers|joggers|Bottoms|trainers|wmk|relaxed|grey black navy green|sporty casual|sport everyday|18-80|6-28|Nike, Adidas, Uniqlo|all
leggings|High-waist sports leggings|leggings|Active|trainers|w|slim|black purple navy green|sporty|sport|20-100|8-40|Lululemon, Sweaty Betty, Gymshark|all
shorts-chino|Chino shorts|shorts|Bottoms|summer|m|straight|beige navy olive pink|classic preppy|holiday everyday|18-65|6-22|Uniqlo, M&S, Gant|spring summer
shorts-denim|Denim shorts|shorts|Bottoms|summer|w|relaxed|light blue denim white black|casual vintage|holiday everyday|20-65|6-22|Levi's, Weekday, Zara|spring summer
skirt-mini|A-line mini skirt|miniskirt|Bottoms|dress|w|a-line|burgundy black denim camel|vintage street|party everyday|20-80|8-28|Zara, Urban Outfitters, Mango|all
skirt-satin|Flared midi skirt|midiskirt|Bottoms|dress|w|a-line|metallic green pink black camel|minimal romantic|party work|25-120|10-40|M&S, & Other Stories, Reiss|all
skirt-pleat|Pleated midi skirt|pleated|Bottoms|dress|w|a-line|navy green burgundy metallic|preppy romantic|work party|28-130|10-42|COS, Uniqlo, Toast|all
dress-slip|Slip dress|slip|Dresses|dress|w|slim|black green pink metallic|minimal romantic|party holiday|30-160|12-55|& Other Stories, Reformation, Zara|all
dress-wrap|Wrap dress|wrapdress|Dresses|dress|w|a-line|green red navy pink|romantic classic|work party|40-250|15-85|Diane von Furstenberg, Boden, Monsoon|all
dress-shirt|Belted shirt dress|shirtdress|Dresses|summer|w|a-line|light blue white beige olive|classic minimal|work holiday|35-140|12-45|Seasalt, M&S, Arket|spring summer
dress-maxi|Tiered maxi dress|maxi|Dresses|summer|w|a-line|yellow white blue orange|boho romantic|holiday party|35-180|12-60|Monsoon, Free People, Mango|spring summer
jumpsuit|Wide-leg jumpsuit|jumpsuit|Dresses|dress|w|wide|black green navy pink|minimal street|party work|40-180|14-55|Whistles, Reiss, Lucy & Yak|all
dungarees|Relaxed dungarees|dungarees|Dresses|denim|wk|relaxed|denim green orange pink|vintage casual|everyday|30-90|12-40|Lucy & Yak, Dickies, Joules|all
coat-wool|Tailored wool coat|coat|Outerwear|coat|wm|straight|camel black navy grey|classic minimal|work party|80-350|25-120|M&S, COS, Reiss, Arket|autumn winter
coat-trench|Trench coat|trench|Outerwear|jacket|wm|straight|beige navy olive black|classic minimal|work everyday|70-400|25-180|Burberry, Mango, Aquascutum, M&S|spring autumn
coat-puffer|Down puffer jacket|puffer|Outerwear|coat|wmk|oversized|black red blue olive|street outdoor|outdoor everyday|50-320|20-140|The North Face, Uniqlo, Rab|autumn winter
coat-parka|Waterproof parka|parka|Outerwear|coat|wmk|relaxed|olive navy yellow black|outdoor casual|outdoor everyday|60-350|20-120|Seasalt, Barbour, Fjällräven|autumn winter
gilet|Quilted gilet|gilet|Outerwear|coat|wm|straight|navy olive black burgundy|preppy outdoor|outdoor work|30-160|10-55|Barbour, Uniqlo, Patagonia|autumn winter spring
jacket-denim|Denim jacket|denimjacket|Outerwear|jacket|wmk|straight|denim light blue black white|classic vintage|everyday|35-120|14-50|Levi's, Lee, Wrangler|spring summer autumn
jacket-biker|Leather biker jacket|biker|Outerwear|jacket|wm|slim|black brown burgundy|street vintage|party everyday|120-450|35-150|AllSaints, Schott, Belstaff|spring autumn
jacket-bomber|Bomber jacket|bomber|Outerwear|jacket|wmk|relaxed|olive black navy metallic|street vintage|everyday|35-180|14-65|Alpha Industries, Zara, Uniqlo|spring autumn
blazer|Single-breasted blazer|blazer|Tailoring|tailor|wm|straight|black navy grey beige|classic minimal|work party|50-260|15-80|Reiss, Mango, SuitSupply, M&S|all
blazer-big|Oversized blazer|blazer|Tailoring|tailor|w|oversized|grey brown black cream|minimal street|work party|50-220|15-70|Frankie Shop, Zara, COS|all
waistcoat|Tailored waistcoat|waistcoat|Tailoring|tailor|wm|slim|grey beige black navy|vintage classic|party work|25-110|8-35|Reiss, Next, Mango|all
sport-bra|Sports bra|sportsbra|Active|trainers|w|slim|black purple blue pink|sporty|sport|15-60|6-20|Sweaty Betty, Nike, Shock Absorber|all
sport-shorts|Running shorts|trunks|Active|trainers|wm|relaxed|black blue orange green|sporty|sport|15-60|5-20|Nike, Adidas, On|spring summer
swim-one|Swimsuit|swimsuit|Swim|swim|wk|slim|navy red black green|classic sporty|holiday sport|18-110|6-30|Speedo, Seafolly, M&S|summer
swim-bikini|Bikini|bikini|Swim|swim|w|slim|orange black pink blue|boho casual|holiday|15-120|6-30|Hunza G, Seafolly, H&M|summer
swim-trunks|Swim shorts|trunks|Swim|swim|mk|straight|blue yellow green navy|casual preppy|holiday sport|15-130|5-40|Speedo, Vilebrequin, Next|summer
shoe-white|White leather trainers|sneaker|Shoes|trainers|wmk|low|white cream|minimal casual|everyday work|35-130|12-50|Adidas, Veja, Common Projects|all
shoe-retro|Retro running trainers|sneaker|Shoes|trainers|wm|low|grey blue green burgundy|street sporty|everyday sport|60-150|22-75|New Balance, Asics, Saucony|all
shoe-high|Canvas high-tops|hightop|Shoes|trainers|wmk|high|black white red navy|casual vintage|everyday|30-75|10-30|Converse, Vans|all
boot-lace|Lace-up leather boots|boot|Shoes|boots|wm|high|black brown burgundy|street vintage|everyday outdoor|70-200|28-95|Dr. Martens, Red Wing, Solovair|autumn winter
boot-chelsea|Chelsea boots|chelsea|Shoes|boots|wmk|high|black brown camel|classic minimal|work everyday|50-220|18-90|R.M. Williams, Blundstone, Clarks|autumn winter
loafer|Penny loafers|loafer|Shoes|tailor|wm|low|burgundy black brown|preppy classic|work party|40-190|15-75|G.H. Bass, Clarks, M&S|all
heel|Block and court heels|heel|Shoes|dress|w|heeled|black red metallic beige|classic romantic|party work|30-160|10-55|Kurt Geiger, Dune, L.K.Bennett|all
sandal|Two-strap sandals|sandal|Shoes|sandals|wmk|low|brown black white metallic|boho casual|holiday everyday|25-110|12-50|Birkenstock, Clarks, Teva|spring summer
tote|Leather tote bag|tote|Accessories|bags|w|structured|brown black camel green|classic minimal|work everyday|40-250|15-95|Radley, Mulberry, Cuyana|all
crossbody|Crossbody bag|crossbody|Accessories|bags|wm|structured|black camel red green|minimal casual|everyday party|20-160|8-60|Uniqlo, Coach, Radley|all
beanie|Ribbed beanie|beanie|Accessories|knit|wmk|one size|orange navy grey black|street outdoor|outdoor everyday|8-35|4-14|Carhartt WIP, Finisterre, Uniqlo|autumn winter
cap|Baseball cap|cap|Accessories|bags|wmk|one size|navy green beige black|sporty street|everyday sport|10-35|4-15|New Era, Nike, '47|all
scarf|Wool scarf|scarf|Accessories|knit|wmk|one size|camel red grey green|classic outdoor|everyday work|15-120|6-40|Johnstons of Elgin, M&S, Acne Studios|autumn winter|check
belt|Leather belt|belt|Accessories|bags|wm|one size|brown black camel|classic|work everyday|12-60|4-18|Levi's, Anderson's, M&S|all
kid-romper|Baby romper|romper|Kids|school|k|relaxed|yellow light blue green cream|casual|everyday|8-32|2-10|Mori, JoJo Maman Bébé, Next|all
kid-pinafore|School pinafore|pinafore|Kids|school|k|a-line|grey navy green|classic|school|8-24|2-8|M&S, John Lewis, Next|all
kid-trouser|School trousers|chinos|Kids|school|k|straight|grey black navy|classic|school|7-22|2-8|M&S, Next, Trutex|all
kid-shirt|School shirts|shirt|Kids|school|k|straight|white light blue|classic|school|6-18|2-7|M&S, Next, John Lewis|all
kid-wellies|Kids' wellies|wellies|Kids|boots|k|high|yellow red navy green|outdoor|outdoor|10-45|4-16|Hunter, Joules, Muddy Puddles|autumn winter spring
kid-pyjamas|Cotton pyjamas|pyjamas|Kids|basics|wmk|relaxed|light blue pink green red|casual|sleep|10-60|4-15|M&S, The White Company, Next|all|stripe
kid-dress|Kids' party dress|wrapdress|Kids|dress|k|a-line|pink yellow blue purple|romantic|party|15-55|5-18|Monsoon, Boden, Next|all`;
const CAT=RAW.split('\n').map(r=>{const f=r.split('|'),n=s=>s.split('-').map(Number);
 // two-word colours need care when splitting
 const cols=(f[7].match(/light blue|\S+/g));
 return{id:f[0],name:f[1],shape:f[2],cat:f[3],season:f[4],aud:f[5],fit:f[6],colours:cols,styles:f[8].split(' '),occ:f[9].split(' '),neu:n(f[10]),used:n(f[11]),brands:f[12].split(', '),wear:f[13].split(' '),pattern:f[14]||''}});
const enc=encodeURIComponent;
// region -> [shop, kind, url builder(q, max price)]
const SHOPS={UK:[
 ['Google Shopping','compare',(q,m)=>`https://www.google.co.uk/search?udm=28&q=${enc(q+(m?` under £${m}`:''))}`],
 ['eBay','used',(q,m)=>`https://www.ebay.co.uk/sch/i.html?_nkw=${enc(q)}&LH_ItemCondition=3000${m?`&_udhi=${m}`:''}&_sop=15`],
 ['Vinted','used',(q,m)=>`https://www.vinted.co.uk/catalog?search_text=${enc(q)}${m?`&price_to=${m}`:''}`],
 ['Depop','used',(q,m)=>`https://www.depop.com/search/?q=${enc(q)}${m?`&priceMax=${m}`:''}`],
 ['Vestiaire Collective','used',q=>`https://www.vestiairecollective.com/search/?q=${enc(q)}`],
 ['Etsy vintage','vintage',q=>`https://www.etsy.com/uk/search?q=${enc('vintage '+q)}`],
 ['ASOS','new',q=>`https://www.asos.com/search/?q=${enc(q)}`],
 ['Zalando','new',q=>`https://www.zalando.co.uk/catalog/?q=${enc(q)}`],
 ['M&S','new',q=>`https://www.marksandspencer.com/search?q=${enc(q)}`],
 ['Next','new',q=>`https://www.next.co.uk/search?w=${enc(q)}`],
 ['John Lewis','new',q=>`https://www.johnlewis.com/search?search-term=${enc(q)}`],
 ['H&M','new',q=>`https://www2.hm.com/en_gb/search-results.html?q=${enc(q)}`],
 ['Uniqlo','new',q=>`https://www.uniqlo.com/uk/en/search?q=${enc(q)}`],
 ['HotUKDeals','deals',q=>`https://www.hotukdeals.com/search?q=${enc(q)}`]],
US:[
 ['Google Shopping','compare',(q,m)=>`https://www.google.com/search?udm=28&q=${enc(q+(m?` under $${m}`:''))}`],
 ['eBay','used',(q,m)=>`https://www.ebay.com/sch/i.html?_nkw=${enc(q)}&LH_ItemCondition=3000${m?`&_udhi=${m}`:''}&_sop=15`],
 ['Poshmark','used',q=>`https://poshmark.com/search?query=${enc(q)}`],
 ['Depop','used',(q,m)=>`https://www.depop.com/search/?q=${enc(q)}${m?`&priceMax=${m}`:''}`],
 ['The RealReal','used',q=>`https://www.therealreal.com/products?keywords=${enc(q)}`],
 ['Etsy vintage','vintage',q=>`https://www.etsy.com/search?q=${enc('vintage '+q)}`],
 ['Nordstrom','new',q=>`https://www.nordstrom.com/sr?keyword=${enc(q)}`],
 ['Target','new',q=>`https://www.target.com/s?searchTerm=${enc(q)}`],
 ['Zappos','new',q=>`https://www.zappos.com/search?term=${enc(q)}`],
 ['ASOS','new',q=>`https://www.asos.com/us/search/?q=${enc(q)}`],
 ['Uniqlo','new',q=>`https://www.uniqlo.com/us/en/search?q=${enc(q)}`],
 ['Slickdeals','deals',q=>`https://slickdeals.net/newsearch.php?q=${enc(q)}`]],
EU:[
 ['Google Shopping','compare',(q,m)=>`https://www.google.com/search?udm=28&q=${enc(q+(m?` under €${m}`:''))}`],
 ['eBay','used',(q,m)=>`https://www.ebay.de/sch/i.html?_nkw=${enc(q)}&LH_ItemCondition=3000${m?`&_udhi=${m}`:''}&_sop=15`],
 ['Vinted','used',(q,m)=>`https://www.vinted.fr/catalog?search_text=${enc(q)}${m?`&price_to=${m}`:''}`],
 ['Vestiaire Collective','used',q=>`https://www.vestiairecollective.com/search/?q=${enc(q)}`],
 ['Etsy vintage','vintage',q=>`https://www.etsy.com/search?q=${enc('vintage '+q)}`],
 ['ASOS','new',q=>`https://www.asos.com/search/?q=${enc(q)}`],
 ['Zalando','new',q=>`https://en.zalando.de/catalog/?q=${enc(q)}`],
 ['H&M','new',q=>`https://www2.hm.com/en_ie/search-results.html?q=${enc(q)}`]]};
const SIZES={women:{UK:['4','6','8','10','12','14','16','18','20','22','24'],US:['0','2','4','6','8','10','12','14','16','18','20'],EU:['32','34','36','38','40','42','44','46','48','50','52']},
 men:{UK:['XS','S','M','L','XL','XXL','3XL'],US:['XS','S','M','L','XL','XXL','3XL'],EU:['XS','S','M','L','XL','XXL','3XL']},
 kids:{UK:['0-3m','3-6m','6-12m','1-2y','2-3y','3-4y','5-6y','7-8y','9-10y','11-12y','13-14y'],US:['0-3m','3-6m','6-12m','18m','2T','3T','5-6','7-8','10','12','14'],EU:['56','62','74','86','92','98','110','122','134','146','158']},
 waist:['28','30','32','34','36','38','40','42'],
 shoe:{UK:['3','4','5','6','7','8','9','10','11','12'],US:['5','6','7','8','9','10','11','12','13'],EU:['36','37','38','39','40','41','42','43','44','45','46']}};
// Typical high-street body measurements in cm, used only for a first estimate.
const CHART={women:[[78,60,85],[80,62,87],[83,65,90],[88,70,95],[93,75,100],[98,80,105],[103,85,110],[110,92,117],[116,98,123],[122,104,129],[128,110,135]],
 men:[[86,71,86],[94,79,94],[101,86,101],[109,94,109],[117,102,117],[125,110,125],[133,118,133]]};

// Returns and buyer fees, from each shop's own page or the source named. Checked December 2026.
// add: the most the fee could put on top of a price p. free: true when returning can cost nothing.
const CHECKED='December 2026',FACTS={UK:{
 'eBay':{ret:'Depends on the seller',fee:'Buyer fee is already in the price',src:'https://pages.ebay.co.uk/buyerprotection/'},
 'Vinted':{ret:'Depends on the seller',fee:'Adds 3–8% plus 30–80p',add:p=>p*.08+.8,src:'https://www.vinted.co.uk/help/342-buyer-protection-fee-on-vinted'},
 'Depop':{ret:'Depends on the seller',fee:'Adds up to 5% plus up to £1',add:p=>p*.05+1,src:'https://news.depop.com/evolving-our-fee-structure-with-zero-selling-fees-on-depop/'},
 'Vestiaire Collective':{ret:'Depends on the seller',fee:'Adds about 15–28%, at least £5',add:p=>Math.max(5,p*.28),src:'https://faq.vestiairecollective.com/hc/en-us/articles/18378951869585-What-is-the-buyer-service-fee'},
 'ASOS':{ret:'28 days',fee:'Free for most accounts, £3.95 as a guest',free:1,src:'https://asos.com/customer-care/returns-refunds/what-is-your-returns-policy'},
 'Zalando':{ret:'30 days',fee:'Free',free:1,src:'https://www.zalando.co.uk/legal-notice/'},
 'M&S':{ret:'28 days, 14 for online sale items',fee:'Free',free:1,src:'https://www.marksandspencer.com/help-and-support/returns-and-refunds'},
 'Next':{ret:'28 days',fee:'Free in store, about £2.50 otherwise',free:1,src:'https://nshift.com/blog/uk-ecommerce-returns-policy-guide'},
 'John Lewis':{ret:'30 days',fee:'Free',free:1,src:'https://nshift.com/blog/uk-ecommerce-returns-policy-guide'},
 'H&M':{ret:'30 days, 14 for sale items',fee:'Free in store, £2.99 by post',free:1,src:'https://www2.hm.com/en_gb/customer-service/returns.html'},
 'Uniqlo':{ret:'30 days',fee:'£2.95 a parcel by post',src:'https://faq-uk.uniqlo.com/articles/en_US/Knowledge/Online-Orders-How-to-return'}}};
