const $ = (s) => document.querySelector(s);
const canvas = $("#universeCanvas");
const ctx = canvas?.getContext("2d");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
let dots = [], paused = false, pointer = {x:-1000,y:-1000}, frame = 0;
function seed() {
  const count = Number($("#particleCount")?.value || 75);
  dots = Array.from({length:count},()=>({x:Math.random()*canvas.clientWidth,y:Math.random()*canvas.clientHeight,vx:(Math.random()-.5)*1.4,vy:(Math.random()-.5)*1.4,r:1+Math.random()*2,h:160+Math.random()*150}));
}
function resize() {
  if (!canvas || !ctx) return;
  const dpr = Math.min(devicePixelRatio || 1,2), w=canvas.clientWidth, h=canvas.clientHeight;
  canvas.width=Math.max(1,Math.floor(w*dpr)); canvas.height=Math.max(1,Math.floor(h*dpr)); ctx.setTransform(dpr,0,0,dpr,0,0); seed();
}
function draw(t) {
  const w=canvas.clientWidth,h=canvas.clientHeight,mode=$("#particleMode").value,speed=Number($("#particleSpeed").value)/4;
  const bg=ctx.createLinearGradient(0,0,w,h); bg.addColorStop(0,"#101a36");bg.addColorStop(1,"#241a42");ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
  dots.forEach((p,i)=>{
    const dx=pointer.x-p.x,dy=pointer.y-p.y,d=Math.hypot(dx,dy);
    if(d<130&&d>0){p.vx-=dx/d*.018;p.vy-=dy/d*.018;}
    if(mode==="orbit"){const a=t*.0002*speed+i*.31,r=35+(i%9)*13;p.x=w/2+Math.cos(a)*r;p.y=h/2+Math.sin(a)*r*.55;}
    else {p.x+=p.vx*speed;p.y+=p.vy*speed;if(p.x<0||p.x>w)p.vx*=-1;if(p.y<0||p.y>h)p.vy*=-1;}
    if(mode==="matrix"){ctx.fillStyle="#65e3ca";ctx.font="12px monospace";ctx.fillText(["0","1","✦","ア"][i%4],p.x,p.y);}
    else {ctx.beginPath();ctx.arc(p.x,p.y,p.r+(mode==="nebula"?Math.sin(t*.002+i)*.8:0),0,Math.PI*2);ctx.fillStyle="hsla("+p.h+",90%,70%,.9)";ctx.shadowBlur=mode==="nebula"?13:4;ctx.shadowColor="hsla("+p.h+",90%,70%,.8)";ctx.fill();ctx.shadowBlur=0;}
  });
  if(mode==="network"||mode==="nebula") for(let i=0;i<dots.length;i++) for(let j=i+1;j<dots.length;j++){const a=dots[i],b=dots[j],d=Math.hypot(a.x-b.x,a.y-b.y),limit=mode==="network"?115:85;if(d<limit){ctx.strokeStyle="rgba(120,210,230,"+((1-d/limit)*.3)+")";ctx.lineWidth=.7;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();}}
  if(pointer.x>-900){ctx.beginPath();ctx.arc(pointer.x,pointer.y,22+Math.sin(t*.008)*4,0,Math.PI*2);ctx.strokeStyle="rgba(101,227,202,.6)";ctx.stroke();}
}
function animate(t){frame=requestAnimationFrame(animate);if(paused||reduced.matches||document.hidden||$("#panel-live").hidden)return;draw(t);}
if(canvas){new ResizeObserver(resize).observe(canvas);resize();canvas.addEventListener("pointermove",e=>{const r=canvas.getBoundingClientRect();pointer={x:e.clientX-r.left,y:e.clientY-r.top};});canvas.addEventListener("pointerleave",()=>pointer={x:-1000,y:-1000});frame=requestAnimationFrame(animate);}
$("#particleCount").addEventListener("change",seed);
$("#particlePause").addEventListener("click",e=>{paused=!paused;e.currentTarget.textContent=paused?"Resume":"Pause";$("#particleStatus").textContent=paused?"Animasi dijeda.":"Animasi berjalan.";});
$("#orbitSpeed").addEventListener("input",e=>document.documentElement.style.setProperty("--orbit-duration",e.target.value+"s"));
$("#orbitToggle").addEventListener("click",e=>{const stop=$("#orbitStage").classList.toggle("paused");e.currentTarget.textContent=stop?"Resume orbit":"Pause orbit";});
const audioCanvas=$("#audioCanvas"),ac=audioCanvas.getContext("2d");let audio=null,osc=null,gain=null,analyser=null,aFrame=0;
function visual(){const w=audioCanvas.clientWidth,h=audioCanvas.clientHeight,dpr=Math.min(devicePixelRatio||1,2);if(audioCanvas.width!==Math.floor(w*dpr)||audioCanvas.height!==Math.floor(h*dpr)){audioCanvas.width=Math.floor(w*dpr);audioCanvas.height=Math.floor(h*dpr);}ac.setTransform(dpr,0,0,dpr,0,0);ac.clearRect(0,0,w,h);if(!analyser)return;const data=new Uint8Array(analyser.frequencyBinCount);analyser.getByteFrequencyData(data);const bar=Math.max(2,w/data.length-3);data.forEach((v,i)=>{const bh=v/255*h*.9;ac.fillStyle="hsl("+(160+i*1.5)+",75%,65%)";ac.fillRect(i*(bar+3),h-bh,bar,bh);});aFrame=requestAnimationFrame(visual);}
$("#audioStart").addEventListener("click",async()=>{try{audio??=new AudioContext();await audio.resume();osc=audio.createOscillator();gain=audio.createGain();analyser=audio.createAnalyser();analyser.fftSize=128;osc.type="sawtooth";osc.frequency.value=Number($("#audioFrequency").value);gain.gain.value=.035;osc.connect(analyser);analyser.connect(gain);gain.connect(audio.destination);osc.start();$("#audioStart").disabled=true;$("#audioStop").disabled=false;$("#audioStatus").textContent="Audio sintetis aktif · tanpa mikrofon.";visual();}catch(e){$("#audioStatus").textContent="Audio tidak tersedia: "+e.message;}});
$("#audioStop").addEventListener("click",()=>{try{osc?.stop();osc?.disconnect();gain?.disconnect();}catch{}osc=null;analyser=null;cancelAnimationFrame(aFrame);$("#audioStart").disabled=false;$("#audioStop").disabled=true;$("#audioStatus").textContent="Audio dihentikan.";});
$("#audioFrequency").addEventListener("input",e=>{if(osc&&audio)osc.frequency.setTargetAtTime(Number(e.target.value),audio.currentTime,.03);});
const started=Date.now(),visitKey="ruang-live-visits-v1";let visits=Number(localStorage.getItem(visitKey)||0)+1;try{localStorage.setItem(visitKey,String(visits));}catch{}$("#localVisits").textContent=String(visits);
let eventCount=0;const feed=$("#motionFeed"),samples=["Universe canvas rendered","Timezone clock synchronized","Profile preview refreshed","Motion Studio is active","Local session heartbeat","Interactive controls ready"];
function addEvent(label){eventCount++;$("#localEvents").textContent=String(eventCount);const row=document.createElement("div"),dot=document.createElement("i"),title=document.createElement("b"),time=document.createElement("time");row.className="motion-event";title.textContent=label;time.textContent=new Date().toLocaleTimeString("id-ID");row.append(dot,title,time);feed.prepend(row);while(feed.children.length>8)feed.lastElementChild.remove();}
$("#feedAdd").addEventListener("click",()=>addEvent("Pengunjung memicu event lokal"));
$("#feedClear").addEventListener("click",()=>{feed.replaceChildren();addEvent("Feed dibersihkan");});
function pulse(){const n=new Date(),s=Math.floor((Date.now()-started)/1000);$("#pulseClock").textContent=n.toLocaleTimeString("id-ID");$("#sessionUptime").textContent=String(Math.floor(s/60)).padStart(2,"0")+":"+String(s%60).padStart(2,"0");}
pulse();setInterval(pulse,1000);addEvent("Motion Studio dimuat");
const ticker=setInterval(()=>{if(!document.hidden&&!$("#panel-live").hidden)addEvent(samples[Math.floor(Math.random()*samples.length)]);},4200);
document.addEventListener("visibilitychange",()=>{if(document.hidden){cancelAnimationFrame(frame);cancelAnimationFrame(aFrame);}else{frame=requestAnimationFrame(animate);if(analyser)visual();}});
window.addEventListener("pagehide",()=>{cancelAnimationFrame(frame);cancelAnimationFrame(aFrame);clearInterval(ticker);try{osc?.stop();audio?.close();}catch{}});
