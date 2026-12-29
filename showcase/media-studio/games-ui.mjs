import{createSnakeState,setSnakeDirection,stepSnake,createMemoryDeck,evaluateMemoryPair,reactionScore}from"./games.mjs";
const q=s=>document.querySelector(s),tabs=[...document.querySelectorAll("[data-game]")];
const canvas=q("#snakeCanvas"),ctx=canvas.getContext("2d"),w=20,h=14,c=16;
let snake=createSnakeState(w,h),timer=null,paused=false;
function panelVisible(){return !q("#panel-games").hidden&&!q("#game-snake").hidden&&document.visibilityState==="visible";}
function setSnakeStatus(text){q("#snakeStatus").textContent=text;}
function updateSnakeControls(){q("#snakePause").disabled=!["running"].includes(snake.status);q("#snakePause").textContent=paused||!timer?"Lanjut":"Jeda";}
function draw(){
  ctx.fillStyle="#0a1020";ctx.fillRect(0,0,canvas.width,canvas.height);ctx.strokeStyle="#1b2840";
  for(let x=0;x<=w;x++){ctx.beginPath();ctx.moveTo(x*c,0);ctx.lineTo(x*c,h*c);ctx.stroke();}
  for(let y=0;y<=h;y++){ctx.beginPath();ctx.moveTo(0,y*c);ctx.lineTo(w*c,y*c);ctx.stroke();}
  if(snake.food){ctx.fillStyle="#ff9ab5";ctx.beginPath();ctx.arc(snake.food.x*c+8,snake.food.y*c+8,6,0,Math.PI*2);ctx.fill();}
  snake.body.forEach((p,i)=>{ctx.fillStyle=i?"#6caeae":"#a8f0df";ctx.fillRect(p.x*c+1,p.y*c+1,14,14);});
  q("#snakeScore").textContent=snake.score;
}
function stopTimer(){if(timer){clearInterval(timer);timer=null;}}
function tick(){
  snake=stepSnake(snake,w,h);draw();
  if(["over","won"].includes(snake.status)){
    stopTimer();paused=false;setSnakeStatus(snake.status==="won"?"Kamu menang!":"Game over. Ulangi untuk bermain.");updateSnakeControls();
  }
}
function runTimer(){
  if(timer||snake.status!=="running"||!panelVisible())return;
  paused=false;timer=setInterval(tick,145);updateSnakeControls();
}
function pauseSnake(reason="Game dijeda."){
  stopTimer();
  if(snake.status==="running"){paused=true;setSnakeStatus(reason);updateSnakeControls();}
}
function resumeSnake(){
  if(snake.status!=="running")return;
  if(!panelVisible()){pauseSnake("Game dijeda saat panel tidak aktif.");return;}
  runTimer();setSnakeStatus("Permainan dilanjutkan.");
}
function startSnake(){
  stopTimer();snake=createSnakeState(w,h);snake.status="running";paused=false;draw();
  setSnakeStatus("Gunakan panah, WASD, atau kontrol sentuh.");runTimer();updateSnakeControls();
}
function changeDirection(direction){if(snake.status!=="running")return;snake=setSnakeDirection(snake,direction);}
function show(name){
  document.querySelectorAll(".game").forEach(panel=>panel.hidden=panel.id!=="game-"+name);
  tabs.forEach(button=>button.classList.toggle("active",button.dataset.game===name));
  if(name!=="snake")pauseSnake("Game dijeda saat tab game lain dibuka.");
  else if(paused&&panelVisible())resumeSnake();
}
tabs.forEach(button=>button.addEventListener("click",()=>show(button.dataset.game)));
q("#snakeStart").addEventListener("click",startSnake);
q("#snakePause").addEventListener("click",()=>{if(timer)pauseSnake("Dijeda. Tekan Lanjut untuk bermain.");else resumeSnake();});
document.querySelectorAll("[data-snake-direction]").forEach(button=>{
  button.addEventListener("click",event=>{event.preventDefault();changeDirection(button.dataset.snakeDirection);});
});
document.addEventListener("keydown",event=>{
  if(["INPUT","TEXTAREA","SELECT"].includes(event.target?.tagName)||event.target?.isContentEditable)return;
  const map={ArrowUp:"up",w:"up",ArrowDown:"down",s:"down",ArrowLeft:"left",a:"left",ArrowRight:"right",d:"right"};
  if(map[event.key]&&panelVisible()){event.preventDefault();changeDirection(map[event.key]);}
});
document.addEventListener("ruang:panelchange",event=>{
  if(event.detail?.panel!=="games")pauseSnake("Game dijeda saat Arcade tidak aktif.");
  else if(paused&&panelVisible())resumeSnake();
});
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="hidden")pauseSnake("Game dijeda saat halaman tidak aktif.");});
window.addEventListener("pagehide",()=>pauseSnake("Game dijeda."));
draw();updateSnakeControls();
let deck=[],first=null,lock=false,matches=0;function memoryStart(){deck=createMemoryDeck(6);first=null;lock=false;matches=0;q("#memoryScore").textContent="0 / 6";q("#memoryStatus").textContent="Cari semua pasangan.";const board=q("#memoryBoard");board.replaceChildren();deck.forEach((card,i)=>{const b=document.createElement("button");b.className="memory-card";b.type="button";b.textContent="?";b.setAttribute("aria-pressed","false");b.setAttribute("aria-label","Kartu tertutup");b.addEventListener("click",()=>flip(i,b));board.append(b);});}function flip(i,b){if(lock||b.disabled||b.getAttribute("aria-pressed")==="true")return;b.textContent=deck[i].symbol;b.setAttribute("aria-pressed","true");if(first===null){first=i;return;}const result=evaluateMemoryPair(deck,first,i);if(result.match){b.disabled=true;q("#memoryBoard").children[first].disabled=true;matches++;q("#memoryScore").textContent=matches+" / 6";first=null;if(matches===6)q("#memoryStatus").textContent="Semua pasangan ditemukan!";return;}lock=true;const prev=first;first=null;setTimeout(()=>{[prev,i].forEach(k=>{const el=q("#memoryBoard").children[k];el.textContent="?";el.setAttribute("aria-pressed","false");});lock=false;},700);}q("#memoryStart").addEventListener("click",memoryStart);memoryStart();
let state="idle",wait=null,started=0;const pad=q("#reactionPad");pad.addEventListener("click",()=>{if(state==="idle"){state="waiting";pad.className="reaction waiting";pad.textContent="Tunggu…";wait=setTimeout(()=>{state="go";started=performance.now();pad.className="reaction go";pad.textContent="KLIK SEKARANG";},1200+Math.random()*2300);q("#reactionStatus").textContent="Jangan klik dulu.";return;}if(state==="waiting"){clearTimeout(wait);state="idle";pad.className="reaction";pad.textContent="Terlalu cepat — coba lagi";q("#reactionStatus").textContent="Klik hanya setelah hijau.";return;}const score=reactionScore(started,performance.now());state="idle";pad.className="reaction";pad.textContent="Mulai tes lagi";q("#reactionStatus").textContent="Waktu reaksi: "+score+" ms.";});show("snake");
