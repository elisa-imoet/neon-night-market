// audio.js — tiny WebAudio synth, no files
let ctx=null,muted=false;
export function toggleMute(){muted=!muted;return muted}
export function beep(freq=880,dur=.12,type="sine"){
 if(muted)return;try{ctx=ctx||new(window.AudioContext||window.webkitAudioContext)();
 const o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.value=freq;
 g.gain.setValueAtTime(.16,ctx.currentTime);g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+dur);
 o.connect(g).connect(ctx.destination);o.start();o.stop(ctx.currentTime+dur);}catch(e){}
}
export const sfx={find:()=>{beep(880,.1);setTimeout(()=>beep(1320,.14),70)},
 miss:()=>beep(180,.18,"sawtooth"),win:()=>[660,880,1100,1320].forEach((f,i)=>setTimeout(()=>beep(f,.16),i*110))};
