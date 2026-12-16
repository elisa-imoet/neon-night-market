// scenes.js — three dense neon market scenes, differences hidden by design, fresh angle vs Twin/Lantern field
export const LEVELS=[
 {name:"Lantern Row",sky:["#1b0b4d","#6d0f4d"],signs:["NOODLE","SATE","KOPI","BAKSO","ES TEH","MARTABAK"],diffCount:10,seed:7},
 {name:"Seafood Alley",sky:["#042f4d","#0a6d6d"],signs:["UDANG","CUMI","IKAN","KERANG","SAMBAL","NASI"],diffCount:11,seed:19},
 {name:"Midnight Dessert",sky:["#2d0a4d","#8a1454"],signs:["DONAT","PUDING","KOPI","CAKE","ES KRIM","WAFFLE"],diffCount:12,seed:31},
];
const PALETTE=["#ff2e88","#ffd23f","#00f5d4","#ff7b00","#7b61ff","#00c2ff","#ff4d4d","#a6ff00"];
const GLYPHS=["🏮","⭐","🍜","🐱","🌸","🎈","🍡","🐟","🌙","🍩","☕","🎏","🍓","🦉","🍍","🎐"];
function rng(seed){let s=seed*9973+11;return()=>{s=(s*1103515245+12345)%2147483648;return s/2147483648}}
export function buildScene(level){
 const rand=rng(level.seed),items=[];
 // stall signs row
 level.signs.forEach((t,i)=>items.push({id:"sign"+i,x:52+i*99,y:120,glyph:"",text:t,color:PALETTE[i%8],size:19,sign:true}));
 // dense props grid with jitter
 let id=0;
 for(let row=0;row<5;row++)for(let col=0;col<7;col++){
   items.push({id:"p"+(id++),x:55+col*82+(rand()*26-13),y:205+row*92+(rand()*24-12),
     glyph:GLYPHS[Math.floor(rand()*GLYPHS.length)],color:PALETTE[Math.floor(rand()*8)],size:34+rand()*16});
 }
 // hero cat mascot centre-bottom
 items.push({id:"hero",x:300,y:640,glyph:"🐱",color:"#ffd23f",size:74});
 items.push({id:"moon",x:520,y:62,glyph:"🌙",color:"#ffe66d",size:52});
 return items;
}
export function differencesFor(level,items){
 // pick spread-out items, apply one change type each
 const picks=[0,3,7,11,15,19,23,27,31,35,39,2].slice(0,level.diffCount);
 const types=["recolor","hide","swap","grow","text","flip","move","recolor","hide","swap","grow","text"];
 return picks.map((idx,i)=>{
   const item=items[idx%items.length];
   return {id:"d"+i,itemId:item.id,x:item.x,y:item.y,type:types[i],
     altGlyph:GLYPHS[(GLYPHS.indexOf(item.glyph)+5)%GLYPHS.length]||"⭐",
     altColor:PALETTE[(PALETTE.indexOf(item.color)+3)%8],
     altText:item.text?item.text.replace(/[AEIOU]/,"X"):""};
 });
}
export function renderScene(level,items,diffs,changed){
 const [a,b]=level.sky;let s=`<svg viewBox="0 0 600 700" role="img" aria-label="${level.name}">`;
 s+=`<defs><linearGradient id="sky${changed?'R':'L'}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>`;
 s+=`<rect width="600" height="700" fill="url(#sky${changed?'R':'L'})"/>`;
 // buildings + string lights
 for(let i=0;i<6;i++)s+=`<rect x="${i*102}" y="${40+(i%3)*22}" width="92" height="150" rx="8" fill="#12082e" opacity=".75"/>`;
 for(let i=0;i<24;i++)s+=`<circle cx="${18+i*25}" cy="${26+Math.sin(i)*10}" r="6" fill="${PALETTE[i%8]}"/>`;
 s+=`<rect y="648" width="600" height="52" fill="#0d0524"/>`;
 for(let i=0;i<12;i++)s+=`<rect x="${i*52}" y="660" width="34" height="8" rx="4" fill="${PALETTE[i%8]}" opacity=".7"/>`;
 const byId={};diffs.forEach(d=>byId[d.itemId]=d);
 for(const it of items){
   const d=changed?byId[it.id]:null;
   if(d&&d.type==="hide")continue;
   let {x,y,glyph,color,size,text}=it;
   if(d){if(d.type==="recolor")color=d.altColor;if(d.type==="swap")glyph=d.altGlyph;
     if(d.type==="grow")size*=1.55;if(d.type==="move")x+=34;if(d.type==="text")text=d.altText;}
   const flip=d&&d.type==="flip"?` transform="translate(${2*x} 0) scale(-1 1)"`:"";
   if(it.sign){
     s+=`<g${flip}><rect x="${x-44}" y="${y-30}" width="88" height="52" rx="10" fill="#160b36" stroke="${color}" stroke-width="4"/>`;
     s+=`<text x="${x}" y="${y+4}" text-anchor="middle" font-family="Verdana" font-weight="900" font-size="15" fill="${color}">${text}</text>`;
     s+=`<path d="M${x-44} ${y+22} L${x} ${y+48} L${x+44} ${y+22}" fill="${color}" opacity=".85"/></g>`;
   }else{
     s+=`<circle cx="${x}" cy="${y}" r="${size*.72}" fill="${color}" opacity=".22"/>`;
     s+=`<text x="${x}" y="${y+size*.36}" text-anchor="middle" font-size="${size}"${flip}>${glyph}</text>`;
   }
 }
 s+=`<text x="300" y="692" text-anchor="middle" font-family="Verdana" font-weight="900" font-size="20" fill="#ffe66d">${level.name.toUpperCase()}</text></svg>`;
 return s;
}
