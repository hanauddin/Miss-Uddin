"use strict";
const $=id=>document.getElementById(id);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const storageKey="miss-uddin-code-academy-v1-progress";
const fresh=()=>({levels:{},created:new Date().toISOString()});
let state,storageOk=true;
try{state=JSON.parse(localStorage.getItem(storageKey))||fresh();if(!state.levels)state=fresh()}catch(e){state=fresh();storageOk=false}
const getLevel=i=>state.levels[LEVELS[i].id]??(state.levels[LEVELS[i].id]={tasks:{},started:false,complete:false});
const record=(i,j)=>getLevel(i).tasks[j]??(getLevel(i).tasks[j]={attempts:0,done:false,first:null,hint:false});
function save(){try{localStorage.setItem(storageKey,JSON.stringify(state))}catch(e){storageOk=false}updateNav()}
const unlocked=i=>i===0||getLevel(i-1).complete;
let current=-1,step=-1,answer=-1,worker=null,workSequence=0,busy=false;
function score(){let total=0;LEVELS.forEach((l,i)=>{const r=getLevel(i);Object.values(r.tasks).forEach(t=>{if(t.done)total+=10});if(r.complete)total+=20});return total}
function updateNav(){
  const complete=LEVELS.filter((_,i)=>getLevel(i).complete).length;
  $("xp").textContent=score()+" XP";$("levelCount").textContent=complete+"/7";$("levelBar").style.width=complete/LEVELS.length*100+"%";
  $("levelNav").innerHTML=LEVELS.map((l,i)=>`<button class="nav-level ${current===i?"active":""} ${getLevel(i).complete?"done":""}" data-level="${i}" style="--c:${l.color}" ${unlocked(i)?"":"disabled"} aria-label="Level ${i+1}: ${esc(l.title)}" ${current===i?'aria-current="step"':""}><span class="nav-icon">${l.icon}</span><span class="nav-text"><small>LEVEL ${i+1}</small><b>${esc(l.title)}</b></span><span class="nav-status">${getLevel(i).complete?"✓":unlocked(i)?"•":"🔒"}</span></button>`).join("")+ocrNavButton();
  document.querySelectorAll("[data-level]").forEach(b=>b.onclick=()=>openLevel(Number(b.dataset.level)));
  document.querySelectorAll("[data-ocr]").forEach(b=>b.onclick=openOCRBank);
}
function stopWorker(){if(worker){worker.terminate();worker=null}busy=false;workSequence++}
function show(html,focus=true){$("main").innerHTML=html;updateNav();if(focus){$("main").focus();window.scrollTo({top:0,behavior:"instant"})}}
function home(){
  stopWorker();current=-1;step=-1;let next=LEVELS.findIndex((l,i)=>!getLevel(i).complete);const finished=next<0;if(finished)next=0;
  show(`<section class="hero"><div class="hero-grid"><div><div class="eyebrow"><span class="accent">YOUR PYTHON ADVENTURE</span></div><h1>Learn to code.<br>Think like a programmer.</h1><p class="lead">Master the fundamentals of Python, one mission at a time. Then tackle genuine OCR past-paper questions.</p><button class="primary" id="startBtn">${finished?"Start OCR GCSE Questions":(score()?"Continue learning":"Start learning")+" · Level "+(next+1)}</button></div><div class="hero-art" aria-hidden="true"><div>def</div><div>if</div><div>42</div><div>{ }</div></div></div></section><div class="section-title"><h2>Learning path</h2><small>7 levels · 42 missions</small></div><div class="level-grid">${LEVELS.map((l,i)=>`<button class="level-card" data-level="${i}" style="--c:${l.color}" ${unlocked(i)?"":"disabled"}><span class="nav-icon">${l.icon}</span><span class="card-text"><strong>${i+1}. ${esc(l.title)}</strong><small>${esc(l.sub)}</small></span><span class="status">${getLevel(i).complete?"✓":unlocked(i)?"Start":"🔒"}</span></button>`).join("")}</div>${ocrHomeCard()}`);
  $("startBtn").onclick=finished?openOCRBank:()=>openLevel(next);
}
function openLevel(i,review=false){if(!unlocked(i))return;stopWorker();current=i;const r=getLevel(i);r.started=true;if(!r.startedAt)r.startedAt=new Date().toISOString();save();const next=LEVELS[i].tasks.findIndex((_,j)=>!record(i,j).done);step=review||next<0?-1:!r.learned?-1:next;answer=-1;render()}
function header(){
 const l=LEVELS[current];return `<div style="--accent:${l.color}"><div class="eyebrow"><button class="textbtn no-margin" id="backHome" style="min-height:0;padding:0">Learning path</button><span>/</span><span class="accent">LEVEL ${current+1}</span></div><div class="level-header"><div><h1>${esc(l.title)}</h1><p class="lead">${esc(l.sub)}</p></div><span class="level-badge">OCR ${l.spec}</span></div><div class="steps">${[-1,...l.tasks.map((_,j)=>j)].map(j=>`<div class="step ${j===step?"current":j===-1?getLevel(current).learned?"done":"":record(current,j).done?"done":""}"></div>`).join("")}<span class="step-label">${step<0?"Concept":step>=l.tasks.length?"Complete":`Mission ${step+1}/${l.tasks.length}`}</span></div></div>`
}
function goNext(){const r=getLevel(current);if(step===-1){r.learned=true;const first=LEVELS[current].tasks.findIndex((_,j)=>!record(current,j).done);step=first<0?0:first}else step++;answer=-1;stopWorker();if(step>=LEVELS[current].tasks.length){r.complete=true;r.finishedAt??=new Date().toISOString()}save();render()}
function bindHeader(){$("backHome").onclick=home}
function render(){
 const l=LEVELS[current];$("main").style.setProperty("--accent",l.color);
 if(step===-1)return concept(l);
 if(step>=l.tasks.length)return finish(l);
 const t=l.tasks[step];if(t.kind==="quiz")quizPage(t);if(t.kind==="program")programPage(t);if(t.kind==="exam")examPage(t);
}
function visual(l){
 const v=l.visual;
 if(v==="types")return '<h3>VALUES AND THEIR TYPES</h3><div class="visual-grid"><div class="memory"><b>15</b><span>Integer</span></div><div class="memory"><b>2.50</b><span>Real / float</span></div><div class="memory"><b>"Alex"</b><span>String</span></div><div class="memory"><b>True</b><span>Boolean</span></div></div>';
 if(v==="memory")return `<h3>VARIABLE STORAGE SIMULATOR</h3>
 <figure class="storage-scene">
   <div class="storage-box-art" role="group" aria-label="A labelled storage box representing the variable score">
     <div class="storage-back" aria-hidden="true"></div>
     <div class="storage-value-card" id="memoryCard"><span>VALUE</span><b id="memoryValue">20</b><small>integer</small></div>
     <div class="storage-flap storage-flap-left" aria-hidden="true"></div><div class="storage-flap storage-flap-right" aria-hidden="true"></div>
     <div class="storage-front"><span class="storage-name">score</span><small>VARIABLE NAME</small></div>
   </div>
   <figcaption>The name is the label on the box. The value is what is stored inside.</figcaption>
 </figure>
 <div class="storage-update"><code id="memoryFormula">score = 20</code><p id="memoryChange" aria-live="polite">20 is stored in the box named score.</p></div>
 <div class="visual-row"><button class="outline" id="memoryNext">Add 5</button><button class="textbtn" id="memoryReset">Reset</button></div>`;
 if(v==="ipo")return '<h3>INPUT → PROCESS → OUTPUT</h3><div class="visual-row"><div class="chip"><b>Input</b><br>"15"</div><span>→</span><div class="chip"><b>Process</b><br>15 + 10</div><span>→</span><div class="chip active"><b>Output</b><br>25</div></div><span class="muted">int() converts "15" to 15.</span>';
 if(v==="operators")return '<h3>OCR REFERENCE LANGUAGE → PYTHON</h3><div class="visual-grid"><div class="memory"><b>MOD → %</b><span>Remainder</span></div><div class="memory"><b>DIV → //</b><span>Quotient</span></div><div class="memory"><b>^ → **</b><span>Power</span></div><div class="memory"><b>AND → and</b><span>Boolean</span></div></div>';
 if(v==="selection")return '<h3>DECISION SIMULATOR</h3><div class="memory"><span>age</span><b id="ageValue">15</b></div><label for="ageRange" class="muted">Change the age: <input type="range" id="ageRange" min="10" max="22" value="15"></label><div class="memory"><span>age &gt;= 16 ?</span><b id="decision">False</b></div><div class="visual-row"><div id="yesPath" class="chip">True: Yes</div><div id="noPath" class="chip active">False: No</div></div>';
 return '<h3>STEP THROUGH THE LOOP</h3><div class="visual-row" id="loopChips">'+Array.from({length:v==="for"?5:3},(_,i)=>'<span class="chip">'+(i+1)+'</span>').join("")+'</div><div class="memory"><span id="loopLabel">'+(v==="for"?"Loop variable i":"Variable count")+'</span><b id="loopValue">–</b></div><div class="muted">Output: <span class="vis-out" id="loopOut">—</span></div><div class="visual-row"><button id="loopNext" class="outline">Next step</button><button id="loopReset" class="textbtn">Reset</button></div>';
}
function concept(l){
 show(header()+`<section class="panel"><div class="eyebrow" style="color:${l.color}">LEARN THE CONCEPT</div><h2>${esc(l.concept)}</h2><p>${esc(l.intro)}</p><div class="lesson-grid"><div><div class="code-title">PYTHON EXAMPLE</div><pre class="code">${esc(l.example)}</pre></div><div class="visual">${visual(l)}</div></div><div class="note"><b>Exam tip:</b> ${esc(l.note)}</div><div class="actions"><button id="conceptStart" class="primary">Start missions</button>${getLevel(current).complete?'<button id="finishAgain" class="outline">View completion</button>':""}</div></section>`);
 bindHeader();$("conceptStart").onclick=goNext;if($("finishAgain"))$("finishAgain").onclick=()=>{step=l.tasks.length;render()};
 if($("memoryNext")){
   let count=20;
   const drawValue=(next,previous)=>{count=next;$("memoryValue").textContent=count;const card=$("memoryCard");card.classList.remove("storage-updated");void card.offsetWidth;card.classList.add("storage-updated");$("memoryFormula").textContent=previous===null?"score = 20":"score = score + 5";$("memoryChange").textContent=previous===null?"20 is stored in the box named score.":previous+" + 5 = "+count+". The new value "+count+" replaces "+previous+" in the same box.";};
   $("memoryNext").onclick=()=>{const previous=count;drawValue(previous+5,previous)};
   $("memoryReset").onclick=()=>drawValue(20,null);
 }
 if($("ageRange")){$("ageRange").oninput=e=>{const a=+e.target.value;$("ageValue").textContent=a;$("decision").textContent=a>=16?"True":"False";$("yesPath").classList.toggle("active",a>=16);$("noPath").classList.toggle("active",a<16)}}
 if($("loopNext")){let n=0,max=l.visual==="for"?5:3;const change=()=>{$("loopValue").textContent=n===0?"–":Math.min(n,max+(l.visual==="while"?1:0));$("loopOut").textContent=n?Array.from({length:Math.min(n,max)},(_,i)=>i+1).join(", "):"—";[...$("loopChips").children].forEach((c,i)=>c.classList.toggle("active",i===n-1));$("loopNext").disabled=n>max;$("loopNext").textContent=n>max?"Loop finished":"Next step"};$("loopNext").onclick=()=>{n++;change()};$("loopReset").onclick=()=>{n=0;change()}}
}
function quizPage(t){
 const r=record(current,step);
 show(header()+`<section class="panel"><div class="eyebrow">MISSION · ${esc(t.title.toUpperCase())}</div><h2>${esc(t.prompt)}</h2>${t.code?`<pre class="code">${esc(t.code)}</pre>`:""}<div class="options">${t.options.map((o,i)=>`<button class="opt" data-option="${i}"><span class="letter">${"ABCD"[i]}</span><span>${esc(o)}</span></button>`).join("")}</div><div id="feedback" aria-live="polite"></div><div class="actions"><button class="textbtn" id="reviewConcept">Review concept</button><button class="primary" id="next" disabled>Continue</button></div></section>`);
 bindHeader();$("reviewConcept").onclick=()=>{step=-1;render()};$("next").onclick=goNext;
 const opts=[...document.querySelectorAll("[data-option]")];opts.forEach(b=>b.onclick=()=>{let i=+b.dataset.option;if(i===t.correct){if(r.first===null)r.first=r.attempts===0;r.attempts++;r.done=true;opts.forEach(x=>x.disabled=true);b.classList.add("right");$("feedback").innerHTML=`<div class="feedback good"><b>Correct!</b> ${esc(t.explain)}</div>`;$("next").disabled=false;save()}else{if(r.first===null)r.first=false;r.attempts++;b.classList.add("wrong");b.disabled=true;$("feedback").innerHTML='<div class="feedback bad"><b>Not quite.</b> Think about the definition or trace the code, then try again.</div>';save()}});
}
let activeTimer;
function pythonRun(payload,cb,status){
 if(busy)return;busy=true;const seq=++workSequence;if(!worker)worker=new Worker("worker.js?v=case-insensitive-1");
 const arm=(ms,msg)=>{clearTimeout(activeTimer);activeTimer=setTimeout(()=>{if(seq!==workSequence)return;stopWorker();cb({error:msg,runtimeError:true})},ms)};
 arm(90000,"Python took too long to load. Check that all website files are present and reload.");
 worker.onmessage=e=>{if(seq!==workSequence)return;if(e.data.kind==="ready"){status("Running Python…");arm(4000,"The program took too long. Does a loop have a way to stop?");return}clearTimeout(activeTimer);busy=false;cb(e.data.value)};
 worker.onerror=e=>{if(seq!==workSequence)return;clearTimeout(activeTimer);stopWorker();cb({error:"Python engine could not start. Open the site over HTTP(S), not as a local file.",runtimeError:true})};
 worker.postMessage(payload);
}
function programPage(t){
 const r=record(current,step);
 show(header()+`<section class="panel"><div class="eyebrow">MISSION · ${esc(t.title.toUpperCase())}</div><h2>${esc(t.prompt)}</h2><div class="samples"><div class="sample"><b>Sample test</b> &nbsp; Inputs: <code>${esc(t.tests[0].inputs.join(", ")||"(none)")}</code> &nbsp; Output: <code>${esc(t.tests[0].out)}</code></div><p class="muted">Uppercase and lowercase letters in printed answers are both accepted. Python code and input comparisons still follow normal Python rules.</p></div><div class="code-layout"><div class="editor"><label for="editor">PYTHON EDITOR</label><textarea id="editor" spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="Python code">${esc(t.starter)}</textarea></div><div><div class="console-label">CONSOLE / TEST RESULTS</div><pre class="console" id="console" role="status">Run your program to see output. Check all tests when you're ready.</pre></div></div><div class="actions"><button class="outline" id="run">Run sample</button><button class="primary" id="check">Check all tests</button><button class="textbtn" id="hint">Hint</button><button class="textbtn" id="resetCode">Reset code</button></div><div id="codeFeedback" aria-live="polite"></div><div class="actions"><button class="textbtn" id="reviewConcept">Review concept</button><button class="primary" id="next" disabled>Continue</button></div></section>`);
 bindHeader();let editor=$("editor");editor.addEventListener("keydown",e=>{if(e.key==="Tab"){e.preventDefault();let s=editor.selectionStart,end=editor.selectionEnd;editor.setRangeText("    ",s,end,"end")}if(e.key==="Enter"&&!e.shiftKey){let s=editor.selectionStart,line=editor.value.slice(0,s).split("\n").pop(),indent=(line.match(/^\s*/)||[""])[0]+(line.trimEnd().endsWith(":")?"    ":"");if(indent){e.preventDefault();editor.setRangeText("\n"+indent,s,editor.selectionEnd,"end")}}});
 $("reviewConcept").onclick=()=>{stopWorker();step=-1;render()};$("next").onclick=goNext;$("resetCode").onclick=()=>{editor.value=t.starter;editor.focus()};
 $("hint").onclick=()=>{r.hint=true;save();$("codeFeedback").innerHTML=`<div class="feedback"><b>Hint:</b> ${esc(t.hint)}</div>`};
 const run=all=>{if(busy)return;const source=editor.value;
  if(!source.trim()){$("console").textContent="Write some Python first.";return}const consoleEl=$("console");$("run").disabled=$("check").disabled=true;consoleEl.textContent="Loading / preparing Python…";
  pythonRun({source,tests:all?t.tests:[t.tests[0]],need:all?t.need:[]},res=>{
    $("run").disabled=$("check").disabled=false;
    if(res.error){consoleEl.textContent=res.error;if(all&&!res.runtimeError){if(r.first===null)r.first=false;r.attempts++;save()}return}
    consoleEl.textContent=res.results.map((x,i)=>`Test ${i+1}: ${x.passed?"PASS":"TRY AGAIN"}\nInputs: ${x.inputs.join(", ")||"(none)"}\nYour output:\n${x.actual||"(nothing)"}\nExpected:\n${x.expected}\n${x.reason||""}`).join("\n────────────────\n");
    if(res.missing.length)consoleEl.textContent+="\nUse the required technique: "+res.missing.map(n=>({Assign:"assignment",If:"selection (if)",For:"a FOR loop",While:"a WHILE loop",FloorDiv:"//",Mod:"%"}[n]||n)).join(", ");
    if(all){const pass=res.results.every(x=>x.passed)&&!res.missing.length;if(r.first===null)r.first=pass;r.attempts++;if(pass){r.done=true;$("next").disabled=false;$("codeFeedback").innerHTML='<div class="feedback good"><b>Mission complete!</b> Your code passed every supplied test and uses the required technique.</div>'}else{$("codeFeedback").innerHTML='<div class="feedback bad"><b>Not quite yet.</b> Read the results and try another solution.</div>'}save()}
  },msg=>consoleEl.textContent=msg);
 };
 $("run").onclick=()=>run(false);$("check").onclick=()=>run(true);
}
function examPage(t){
 const r=record(current,step);
 show(header()+`<section class="panel"><span class="tag">PAPER MODE · ${t.marks} MARKS</span><h2 style="margin-top:16px">${esc(t.prompt)}</h2><p>Write your answer on paper first, then enter it below if you wish. No code execution or hints are available in this mission. Submit before viewing the marking points.</p>${t.fields?`<table class="exam-table"><thead><tr><th scope="col">Data item</th><th scope="col">Data type (1 mark each)</th></tr></thead><tbody>${t.fields.map((f,i)=>`<tr><th scope="row"><label for="examField${i}">${esc(f.label)}</label>${f.example?`<span class="exam-example">${esc(f.example)}</span>`:""}</th><td><input id="examField${i}" data-exam-field type="text" aria-label="${esc(f.label)} — data type" placeholder="Data type" autocomplete="off" spellcheck="false"></td></tr>`).join("")}</tbody></table><p class="muted">You may leave boxes blank if your answers are on paper.</p>`:`<label for="examAnswer" class="muted">Your answer (optional if written on paper)</label><textarea id="examAnswer" class="paper-input" aria-label="Exam answer" placeholder="Write your answer here…"></textarea>`}<div class="actions"><button id="reveal" class="primary">I have attempted it · reveal marking points</button></div><div id="marking"></div></section>`);
 bindHeader();$("reveal").onclick=()=>{$("reveal").disabled=true;if($("examAnswer"))$("examAnswer").readOnly=true;document.querySelectorAll("[data-exam-field]").forEach(field=>field.readOnly=true);$("marking").innerHTML=`<div class="feedback"><b>Self-assessment</b><p class="no-margin">Compare your answer with the example. Tick one box for each marking point earned. Other valid solutions may also earn marks.</p></div><pre class="code">${esc(t.solution)}</pre><ul class="marklist">${t.criteria.map((c,i)=>`<li><label><input type="checkbox" data-mark="${i}"><span>${esc(c)}</span></label></li>`).join("")}</ul><p id="selfScore" class="muted">0 / ${t.marks} self-assessed marks</p><div class="actions"><button class="primary" id="submitExam">Save self-assessment & finish level</button></div>`;const marks=()=>document.querySelectorAll("[data-mark]:checked").length;document.querySelectorAll("[data-mark]").forEach(b=>b.onchange=()=>{$("selfScore").textContent=marks()+" / "+t.marks+" self-assessed marks"});$("submitExam").onclick=()=>{r.attempts++;r.done=true;if(r.selfMarks===undefined)r.selfMarks=marks();r.latestSelfMarks=marks();save();goNext()}};
}
function finish(l){
 const r=getLevel(current);const exam=r.tasks[l.tasks.length-1];const next=current+1;
 show(header()+`<section class="panel finish"><span class="finish-icon">✦</span><div class="eyebrow" style="justify-content:center;color:var(--mint)">LEVEL COMPLETE</div><h2>${esc(l.title)} complete</h2><p>You've completed the visual lesson, coding missions and paper practice. Keep practising without hints to strengthen recall.</p><div class="stat-grid"><div class="stat"><b>6/6</b><span>Missions complete</span></div><div class="stat"><b>+80</b><span>Level XP</span></div><div class="stat"><b>${exam?.latestSelfMarks??0}/${l.tasks.at(-1).marks}</b><span>Self-assessed marks</span></div></div><div class="actions"><button class="outline" id="endHome">Learning path</button>${next<LEVELS.length?'<button class="primary" id="nextLevel">Next level</button>':'<button class="primary" id="endOCR">Start OCR GCSE Questions</button><button class="outline" id="endProgress">View my progress</button>'}</div></section>`);
 bindHeader();$("endHome").onclick=home;if($("nextLevel"))$("nextLevel").onclick=()=>openLevel(next);if($("endProgress"))$("endProgress").onclick=progress;if($("endOCR"))$("endOCR").onclick=openOCRBank;
}
const csvCell=x=>'"'+String(x??"").replace(/"/g,'""')+'"';
function exportProgress(){
 const id=$("studyId").value.trim();
 if(id&&!/^[A-Za-z0-9_-]{1,24}$/.test(id)){$("exportError").textContent="Use an anonymous code containing only letters, numbers, underscores or hyphens (max 24).";return}
 let rows=[["study_id","version","level","complete","missions_completed","quiz_code_attempts","first_attempt_passes","hint_used_tasks","first_self_mark","self_mark_max","started_at","finished_at"]];
 LEVELS.forEach((l,i)=>{const r=getLevel(i),items=Object.entries(r.tasks).filter(([j])=>l.tasks[+j].kind!=="exam").map(([,v])=>v),exam=r.tasks[l.tasks.length-1];rows.push([id,"1.0",l.id,r.complete,Object.values(r.tasks).filter(x=>x.done).length,items.reduce((a,x)=>a+x.attempts,0),items.filter(x=>x.first===true).length,items.filter(x=>x.hint).length,exam?.selfMarks??"",l.tasks.at(-1).marks,r.startedAt??"",r.finishedAt??""])});
 const blob=new Blob([rows.map(r=>r.map(csvCell).join(",")).join("\r\n")],{type:"text/csv;charset=utf-8"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="miss-uddin-"+(id||"progress")+".csv";a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);
}
function progress(){
 const rows=LEVELS.map((l,i)=>{const r=getLevel(i);const count=Object.values(r.tasks).filter(x=>x.done).length;return `<tr><td>${esc(l.title)}</td><td>${count}/6</td><td>${r.complete?"Complete":unlocked(i)?"Available":"Locked"}</td><td>${r.tasks[5]?.selfMarks??"—"}/${l.tasks[5].marks}</td></tr>`}).join("");
 $("progressContent").innerHTML=`<h2>My progress</h2><p>${storageOk?"Progress is saved in this browser only.":"Browser storage is unavailable; progress may disappear when you close this page."} No login, names or central tracking. Export a CSV to share with your teacher if asked.</p><table><thead><tr><th>Level</th><th>Tasks</th><th>Status</th><th>Self-mark</th></tr></thead><tbody>${rows}</tbody></table>${ocrUnlocked()?`<div class="feedback"><b>OCR GCSE Questions</b><p class="no-margin">${ocrStats().done}/${OCR_QUESTIONS.length} completed · ${ocrStats().marks}/${OCR_TOTAL} latest self-assessed marks</p></div>`:""}<label for="studyId">Anonymous study code (optional, supplied by teacher)</label><input id="studyId" maxlength="24" placeholder="e.g. Y10-017" style="width:100%;padding:10px;border:1px solid var(--line);border-radius:8px;margin:8px 0;background:var(--bg);color:var(--ink)"><p id="exportError" class="danger" aria-live="polite"></p><div class="actions"><button class="primary" id="export">Export progress CSV</button>${ocrUnlocked()?'<button class="outline" id="exportOCR">Export OCR practice CSV</button>':""}<button class="textbtn danger" id="resetProgress">Reset this browser's progress</button></div><p class="muted">Do not enter names or other personal details. Self-marked answers are not formal exam scores. A shared computer may contain another learner's progress; export before resetting.</p>`;
 $("export").onclick=exportProgress;if($("exportOCR"))$("exportOCR").onclick=exportOCRPractice;$("resetProgress").onclick=()=>{if(confirm("Delete all saved progress from this browser? Export it first if needed.")){state=fresh();save();$("progressDialog").close();home()}};$("progressDialog").showModal();
}
$("homeBtn").onclick=home;$("progressBtn").onclick=progress;$("closeProgress").onclick=()=>$("progressDialog").close();
home();
