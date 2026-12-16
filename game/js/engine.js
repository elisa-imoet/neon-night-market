// engine.js — game loop: click/keyboard hunt, markers, hint, timer, levels
import {LEVELS,buildScene,differencesFor,renderScene} from "./scenes.js";
import {sfx,toggleMute} from "./audio.js";
const $=id=>document.getElementById(id);
let levelIdx=0,items=[],diffs=[],found=new Set(),hearts=3,score=0,streak=0,timeLeft=180,timer=null;
let cursor={panel:0,x:.5,y:.5,show:false};
function startLevel(i){
 levelIdx=i;const level=LEVELS[i];items=buildScene(level);diffs=differencesFor(level,items);
 found=new Set();hearts=3;streak=0;timeLeft=180;
 $("leftPanel").innerHTML=renderScene(level,items,diffs,false);
 $("rightPanel").innerHTML=renderScene(level,items,diffs,true);
 $("banner").hidden=true;updateHud();
 clearInterval(timer);timer=setInterval(()=>{timeLeft=Math.max(0,timeLeft-1);updateHud();
   if(timeLeft===0)banner("⏰ Time up!<br>Press R to retry");},1000);
}
function updateHud(){
 const left=diffs.length-found.size;
 $("counter").textContent=`Found ${found.size}/${diffs.length} • ${left} left`;
 $("meta").textContent=`${"❤️".repeat(hearts)}${"🖤".repeat(3-hearts)} ⭐${score} 🔥x${streak} ⏱${timeLeft}s L${levelIdx+1}/3`;
 $("timer").style.width=(timeLeft/180*100)+"%";
}
function banner(html){const b=$("banner");b.innerHTML=html;b.hidden=false}
function addMarker(panel,x,y,hint=false){
 const m=document.createElement("div");m.className="marker"+(hint?" hintRing":"");
 m.style.left=(x/600*100)+"%";m.style.top=(y/700*100)+"%";panel.appendChild(m);
 if(hint)setTimeout(()=>m.remove(),1400);
}
function guess(panelEl,fx,fy){
 const x=fx*600,y=fy*700;
 const hit=diffs.find(d=>!found.has(d.id)&&Math.hypot(d.x-x,d.y-y)<46);
 if(hit){found.add(hit.id);streak++;score+=100+streak*10;sfx.find();
   addMarker($("leftPanel"),hit.x,hit.y);addMarker($("rightPanel"),hit.x,hit.y);
   if(found.size===diffs.length){sfx.win();clearInterval(timer);
     if(levelIdx<2)banner(`🎉 ${LEVELS[levelIdx].name} cleared!<br><button onclick="window.__next()">Next market ▶</button>`);
     else banner(`🏆 Night Market Master!<br>Score ${score} ⭐⭐⭐<br>Press R to play again`);}
 }else{hearts--;streak=0;sfx.miss();panelEl.classList.remove("shake");void panelEl.offsetWidth;panelEl.classList.add("shake");
   if(hearts<=0){clearInterval(timer);banner("💔 Out of hearts!<br>Press R to retry");}}
 updateHud();
}
window.__next=()=>startLevel(levelIdx+1);
for(const id of["leftPanel","rightPanel"]){
 $(id).addEventListener("click",e=>{const r=$(id).getBoundingClientRect();
   guess($(id),(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height);});
}
$("hint").onclick=()=>{const d=diffs.find(d=>!found.has(d.id));if(!d)return;score=Math.max(0,score-30);
 addMarker($("leftPanel"),d.x,d.y,true);addMarker($("rightPanel"),d.x,d.y,true);updateHud();};
$("restart").onclick=()=>startLevel(levelIdx);
$("mute").onclick=e=>{e.target.textContent=toggleMute()?"🔇":"🔊"};
function drawCursor(){const c=$("cursor"),stage=$("stage").getBoundingClientRect();
 const panel=[$("leftPanel"),$("rightPanel")][cursor.panel].getBoundingClientRect();
 c.style.display=cursor.show?"block":"none";
 c.style.left=(panel.left-stage.left+cursor.x*panel.width)+"px";
 c.style.top=(panel.top-stage.top+cursor.y*panel.height)+"px";}
addEventListener("keydown",e=>{
 const step=e.shiftKey?.12:.04;cursor.show=true;
 if(e.key==="ArrowLeft")cursor.x=Math.max(0,cursor.x-step);
 else if(e.key==="ArrowRight")cursor.x=Math.min(1,cursor.x+step);
 else if(e.key==="ArrowUp")cursor.y=Math.max(0,cursor.y-step);
 else if(e.key==="ArrowDown")cursor.y=Math.min(1,cursor.y+step);
 else if(e.key==="Tab"){e.preventDefault();cursor.panel=1-cursor.panel;}
 else if(e.key==="Enter"||e.key===" "){guess([$("leftPanel"),$("rightPanel")][cursor.panel],cursor.x,cursor.y);}
 else if(e.key.toLowerCase()==="h")$("hint").click();
 else if(e.key.toLowerCase()==="r")startLevel(levelIdx);
 drawCursor();
});
// demo state for screenshots: ?demo=4 pre-finds first differences
startLevel(0);
const demo=new URLSearchParams(location.search).get("demo");
if(demo){const n=Math.min(+demo,diffs.length-1);
 for(let i=0;i<n;i++){found.add(diffs[i].id);score+=110;
   addMarker($("leftPanel"),diffs[i].x,diffs[i].y);addMarker($("rightPanel"),diffs[i].x,diffs[i].y);}
 streak=n;updateHud();}
const lvl=new URLSearchParams(location.search).get("level");
if(lvl)startLevel(Math.min(2,+lvl));
