const types = [
  {name:"Tap Rush",icon:"⚡",desc:"Tap the target as fast as you can.",kind:"tap"},
  {name:"Number Guess",icon:"🔢",desc:"Find the hidden number.",kind:"guess"},
  {name:"Memory Flash",icon:"🧠",desc:"Remember the sequence.",kind:"memory"},
  {name:"Quick Math",icon:"➗",desc:"Solve the equation.",kind:"math"},
  {name:"Color Match",icon:"🎨",desc:"Choose the named color.",kind:"color"},
  {name:"Typing Sprint",icon:"⌨️",desc:"Type the displayed word.",kind:"type"},
  {name:"Reaction Test",icon:"⏱️",desc:"Wait for green, then react.",kind:"reaction"},
  {name:"Higher or Lower",icon:"📈",desc:"Guess whether the next number is higher.",kind:"higher"},
  {name:"Odd One Out",icon:"🔍",desc:"Find the different symbol.",kind:"odd"},
  {name:"Target Practice",icon:"🎯",desc:"Hit the moving target.",kind:"target"}
];
const titles = [
"Neon","Turbo","Pixel","Shadow","Quantum","Cosmic","Jungle","Crystal","Rocket","Midnight"
];
const games = [];
types.forEach((type,ti)=>titles.forEach((title,vi)=>{
  const n=ti*10+vi+1;
  games.push({id:n,title:`${title} ${type.name}`,category:type.name,icon:type.icon,desc:type.desc,kind:type.kind,level:vi+1});
}));
const grid=document.getElementById("gameGrid"),filters=document.getElementById("filters");
let activeCategory="All",currentGame=null,score=0,played=0,cleanups=[];
const categories=["All",...types.map(t=>t.name)];
categories.forEach(c=>{const b=document.createElement("button");b.className="filter"+(c==="All"?" active":"");b.textContent=c;b.onclick=()=>{activeCategory=c;document.querySelectorAll(".filter").forEach(x=>x.classList.toggle("active",x===b));render()};filters.appendChild(b)});
function render(){
 const q=document.getElementById("search").value.toLowerCase();
 const list=games.filter(g=>(activeCategory==="All"||g.category===activeCategory)&&(g.title.toLowerCase().includes(q)||g.desc.toLowerCase().includes(q)));
 grid.innerHTML="";
 list.forEach(g=>{const card=document.createElement("article");card.className="game-card";card.innerHTML=`<div><div class="game-icon">${g.icon}</div><h3>${g.id}. ${g.title}</h3><small>${g.category} · Level ${g.level}</small></div><button>PLAY NOW</button>`;card.querySelector("button").onclick=()=>openGame(g);grid.appendChild(card)});
 document.getElementById("gameCount").textContent=games.length;
}
document.getElementById("search").addEventListener("input",render);
function setScore(v){score=v;document.getElementById("gameScore").textContent="Score: "+score}
function message(s){document.getElementById("gameMessage").textContent=s}
function area(html){document.getElementById("playArea").innerHTML=html}
function clearTimers(){cleanups.forEach(f=>f());cleanups=[]}
function later(fn,ms){const id=setTimeout(fn,ms);cleanups.push(()=>clearTimeout(id));return id}
function interval(fn,ms){const id=setInterval(fn,ms);cleanups.push(()=>clearInterval(id));return id}
function openGame(g){currentGame=g;document.getElementById("modalTitle").textContent=g.id+". "+g.title;document.getElementById("gameCategory").textContent=g.category.toUpperCase()+" · LEVEL "+g.level;document.getElementById("gameInstruction").textContent=g.desc;document.getElementById("gameModal").classList.remove("hidden");played++;document.getElementById("playedCount").textContent=played;startGame()}
function closeGame(){clearTimers();document.getElementById("gameModal").classList.add("hidden")}
document.getElementById("closeGame").onclick=closeGame;
document.getElementById("restartGame").onclick=startGame;
function startGame(){
 clearTimers();setScore(0);message("Game started.");const g=currentGame,el=document.getElementById("playArea");
 if(g.kind==="tap"||g.kind==="target"){
   let hits=0;const goal=5+g.level;
   area(`<div><h3>Tap the target ${goal} times!</h3><button class="target" id="tapTarget" aria-label="Tap target"></button><p id="tapProgress">0 / ${goal}</p></div>`);
   document.getElementById("tapTarget").onclick=()=>{hits++;setScore(hits);document.getElementById("tapProgress").textContent=hits+" / "+goal;if(hits>=goal){message("Challenge complete!");area(`<div><div class="big-number">🏆</div><h2>You win!</h2><p>Completed ${goal} taps.</p></div>`)}};
 }else if(g.kind==="guess"){
   const max=10+g.level*5,target=Math.floor(Math.random()*max)+1;
   area(`<div><h3>Guess a number from 1 to ${max}</h3><input id="guessInput" type="number" min="1" max="${max}" placeholder="Your guess"><button id="guessBtn">GUESS</button><p id="guessHint">You have ${5+Math.floor(g.level/2)} tries.</p></div>`);
   let tries=5+Math.floor(g.level/2);document.getElementById("guessBtn").onclick=()=>{const v=Number(document.getElementById("guessInput").value);if(!v)return;tries--;setScore(5+Math.floor(g.level/2)-tries);let hint=v===target?"Correct!":v<target?"Too low!":"Too high!";document.getElementById("guessHint").textContent=hint+" Attempts left: "+tries;if(v===target){message("You guessed it!");document.getElementById("guessBtn").disabled=true}else if(tries<=0){message("Round over.");document.getElementById("guessHint").textContent="The number was "+target}};
 }else if(g.kind==="memory"){
   const seq=Array.from({length:3+Math.floor(g.level/3)},()=>Math.floor(Math.random()*4)+1);let shown=seq.join(" "),idx=0;
   area(`<div><h3>Memorize this sequence</h3><div class="big-number" id="sequence">${shown}</div><p>Then enter the numbers without spaces.</p><input id="memoryInput" placeholder="Sequence"><button id="memoryBtn">CHECK</button></div>`);
   later(()=>{document.getElementById("sequence").textContent="••••"},1800);
   document.getElementById("memoryBtn").onclick=()=>{const ok=document.getElementById("memoryInput").value.replace(/\s/g,"")===seq.join("");setScore(ok?seq.length:0);message(ok?"Perfect memory!":"Not quite. Try again.");if(ok)document.getElementById("memoryBtn").disabled=true};
 }else if(g.kind==="math"){
   const a=2+g.level+Math.floor(Math.random()*8),b=1+Math.floor(Math.random()*9),ans=a+b;
   area(`<div><h3>Solve this!</h3><div class="big-number">${a} + ${b} = ?</div><input id="mathInput" type="number" placeholder="Answer"><button id="mathBtn">SUBMIT</button></div>`);
   document.getElementById("mathBtn").onclick=()=>{const ok=Number(document.getElementById("mathInput").value)===ans;setScore(ok?10:0);message(ok?"Correct answer!":"Try again.");if(ok)document.getElementById("mathBtn").disabled=true};
 }else if(g.kind==="color"){
   const colors=[["RED","#f45b69"],["BLUE","#48a9ff"],["GREEN","#55ff91"],["YELLOW","#ffe66d"]],c=colors[Math.floor(Math.random()*4)];
   area(`<div><h3>Choose this color</h3><div class="big-number" style="color:${c[1]}">${c[0]}</div><div class="choice-row">${colors.map(x=>`<button data-color="${x[0]}">${x[0]}</button>`).join("")}</div></div>`);
   el.querySelectorAll("button[data-color]").forEach(b=>b.onclick=()=>{const ok=b.dataset.color===c[0];setScore(ok?10:0);message(ok?"Correct match!":"Wrong color.");el.querySelectorAll("button").forEach(x=>x.disabled=true)});
 }else if(g.kind==="type"){
   const words=["galaxy","arcade","thunder","pixel","rocket","jungle","crystal","shadow","velocity","cybernetic"],word=words[Math.floor(Math.random()*words.length)];
   area(`<div><h3>Type this word exactly</h3><div class="big-number">${word}</div><input id="typeInput" placeholder="Start typing"><button id="typeBtn">CHECK</button></div>`);
   document.getElementById("typeBtn").onclick=()=>{const ok=document.getElementById("typeInput").value===word;setScore(ok?10:0);message(ok?"Well typed!":"Check spelling and try again.");if(ok)document.getElementById("typeBtn").disabled=true};
 }else if(g.kind==="reaction"){
   area(`<div><h3 id="reactionText">Wait for green...</h3><button id="reactionBtn" disabled>WAIT</button></div>`);
   let ready=false,start=0;const btn=document.getElementById("reactionBtn"),txt=document.getElementById("reactionText");
   later(()=>{ready=true;start=performance.now();btn.disabled=false;btn.textContent="CLICK NOW";btn.style.background="#55ff91";txt.textContent="GO!"},1200+Math.random()*2500);
   btn.onclick=()=>{if(!ready){message("Too early!");return}const ms=Math.round(performance.now()-start);setScore(Math.max(0,1000-ms));message("Reaction time: "+ms+" ms");btn.disabled=true};
 }else if(g.kind==="higher"){
   let n=Math.floor(Math.random()*90)+10,round=0;area(`<div><h3>Will the next number be higher?</h3><div class="big-number" id="higherNum">${n}</div><div class="choice-row"><button id="higherYes">HIGHER</button><button id="higherNo">LOWER</button></div><p id="higherResult">Round 0 / 5</p></div>`);
   const pick=guess=>{const next=Math.floor(Math.random()*100)+1,ok=guess?(next>n):(next<n);round++;setScore(score+(ok?1:0));n=next;document.getElementById("higherNum").textContent=n;document.getElementById("higherResult").textContent=(ok?"Correct! ":"Wrong! ")+"Round "+round+" / 5";if(round>=5){message("Finished! Score: "+score+"/5");el.querySelectorAll("button").forEach(b=>b.disabled=true)}};
   document.getElementById("higherYes").onclick=()=>pick(true);document.getElementById("higherNo").onclick=()=>pick(false);
 }else if(g.kind==="odd"){
   const symbols=["◆","◆","◆","◆","●"],odd=Math.floor(Math.random()*5);symbols[odd]="●";
   area(`<div><h3>Find the odd symbol</h3><div class="choice-row">${symbols.map((s,i)=>`<button data-i="${i}" style="font-size:25px">${s}</button>`).join("")}</div></div>`);
   el.querySelectorAll("button[data-i]").forEach(b=>b.onclick=()=>{const ok=Number(b.dataset.i)===odd;setScore(ok?10:0);message(ok?"Found it!":"Not that one.");el.querySelectorAll("button").forEach(x=>x.disabled=true)});
 }
}
render();

// Ad placeholder: show one notice every 10 minutes. This does not fetch or serve real ads.
let seconds=600;
function updateAdClock(){seconds--;if(seconds<=0){document.getElementById("adToast").classList.remove("hidden");seconds=600}const m=String(Math.floor(seconds/60)).padStart(2,"0"),s=String(seconds%60).padStart(2,"0");document.getElementById("adClock").textContent=`Next ad in ${m}:${s}`}
setInterval(updateAdClock,1000);
document.getElementById("dismissAd").onclick=()=>document.getElementById("adToast").classList.add("hidden");
