"use strict";
// Public OCR paper references only. Questions and mark schemes stay on OCR's website.
const OCR_PAPERS = {
  "2022": {
    "paper": "677831",
    "mark": "677962"
  },
  "2023": {
    "paper": "704761",
    "mark": "704883"
  },
  "2024": {
    "paper": "727535",
    "mark": "727653"
  },
  "2025": {
    "paper": "753280",
    "mark": "753395"
  }
};
const OCR_QUESTIONS = [
  {
    "id": "2024-9ai",
    "year": 2024,
    "question": "9(a)(i)",
    "topic": "Data types",
    "marks": 3,
    "page": 11,
    "markPage": 20
  },
  {
    "id": "2023-1b",
    "year": 2023,
    "question": "1(b)",
    "topic": "Variable assignment",
    "marks": 1,
    "page": 2,
    "markPage": 8
  },
  {
    "id": "2025-1bii",
    "year": 2025,
    "question": "1(b)(ii)",
    "topic": "Variable identifiers",
    "marks": 1,
    "page": 2,
    "markPage": 14
  },
  {
    "id": "2024-4a",
    "year": 2024,
    "question": "4(a)",
    "topic": "Input and output",
    "marks": 2,
    "page": 4,
    "markPage": 12
  },
  {
    "id": "2022-2di",
    "year": 2022,
    "question": "2(d)(i)",
    "topic": "Casting",
    "marks": 2,
    "page": 6,
    "markPage": 10
  },
  {
    "id": "2023-1c",
    "year": 2023,
    "question": "1(c)(i)–(iii)",
    "topic": "Arithmetic operators",
    "marks": 3,
    "page": 2,
    "endPage": 3,
    "markPage": 9
  },
  {
    "id": "2024-9ci",
    "year": 2024,
    "question": "9(c)(i)",
    "topic": "Selection and input validation",
    "marks": 4,
    "page": 14,
    "markPage": 22
  },
  {
    "id": "2024-9b",
    "year": 2024,
    "question": "9(b)",
    "topic": "Tracing selection",
    "marks": 4,
    "page": 13,
    "markPage": 21
  },
  {
    "id": "2024-3b",
    "year": 2024,
    "question": "3(b)",
    "topic": "Debugging calculations and conditions",
    "marks": 4,
    "page": 3,
    "markPage": 11
  },
  {
    "id": "2025-2bi",
    "year": 2025,
    "question": "2(b)(i)",
    "topic": "Types of iteration",
    "marks": 4,
    "page": 3,
    "markPage": 15
  },
  {
    "id": "2022-4c",
    "year": 2022,
    "question": "4(c)",
    "topic": "Count-controlled iteration",
    "marks": 6,
    "page": 11,
    "markPage": 13
  },
  {
    "id": "2024-9f",
    "year": 2024,
    "question": "9(f)",
    "topic": "Condition-controlled iteration",
    "marks": 6,
    "page": 16,
    "markPage": 25
  }
];
const OCR_TOTAL = OCR_QUESTIONS.reduce((sum,q)=>sum+q.marks,0);
const ocrUnlocked=()=>LEVELS.every((_,i)=>getLevel(i).complete);
const ocrRecord=q=>state.ocrPractice?.[q.id];
const ocrStats=()=>({done:OCR_QUESTIONS.filter(q=>ocrRecord(q)!=null).length,marks:OCR_QUESTIONS.reduce((sum,q)=>sum+(ocrRecord(q)?.latestSelfMarks??0),0),firstMarks:OCR_QUESTIONS.reduce((sum,q)=>sum+(ocrRecord(q)?.firstSelfMarks??0),0)});
const ocrLink=(q,mark=false)=>{
 const p=OCR_PAPERS[q.year];
 return "https://www.ocr.org.uk/Images/"+(mark?p.mark+"-mark-scheme-":p.paper+"-question-paper-")+"computational-thinking-algorithms-and-programming.pdf#page="+(mark?q.markPage:q.page);
};
function ocrNavButton(){
 const available=ocrUnlocked(),stats=ocrStats();
 return `<button class="nav-level ocr-nav ${current===-2?"active":""}" data-ocr style="--c:var(--accent)" ${available?"":"disabled"} aria-label="OCR GCSE Questions${available?"":", locked until all seven levels are complete"}" ${current===-2?'aria-current="page"':""}><span class="nav-icon ocr-nav-icon">OCR</span><span class="nav-text"><small>EXAM PRACTICE</small><b>OCR GCSE Questions</b></span><span class="nav-status">${available?(stats.done===OCR_QUESTIONS.length?"✓":"•"):"🔒"}</span></button>`;
}
function ocrHomeCard(){
 const available=ocrUnlocked(),stats=ocrStats();
 return `<section class="panel ocr-home-card"><div class="ocr-home-copy"><h2>OCR GCSE Questions</h2><p>12 genuine J277/02 Paper 2 questions · 40 marks. ${available?"Practise on paper and use the official mark schemes.":"Complete all seven levels to unlock exam practice."}</p></div><button class="${available?"primary":"outline"}" data-ocr ${available?"":"disabled"}>${available?(stats.done?"Continue exam practice":"Start exam practice"):"🔒 Locked"}</button></section>`;
}
function ocrHeader(subtitle){
 return `<div class="eyebrow"><button class="textbtn no-margin" id="ocrBackHome" style="min-height:0;padding:0">Learning path</button><span>/</span><span class="accent">EXAM PRACTICE</span></div><div class="level-header"><div><h1>OCR GCSE Questions</h1><p class="lead">${esc(subtitle)}</p></div><span class="level-badge">J277/02 · Paper 2</span></div>`;
}
function openOCRBank(){
 if(!ocrUnlocked())return;
 stopWorker();current=-2;step=-1;const stats=ocrStats();
 show(ocrHeader("Apply what you've learnt to genuine published past-paper questions.")+`<section class="panel ocr-summary"><div class="ocr-summary-top"><div><h2>Your exam practice</h2><p class="no-margin">Attempt each question without running code or using hints. Mark your work using the official OCR mark scheme afterwards.</p></div><div class="ocr-tally"><b>${stats.marks} / ${OCR_TOTAL}</b><span>Self-assessed marks</span></div></div><progress class="ocr-progress" value="${stats.done}" max="${OCR_QUESTIONS.length}" aria-label="OCR questions attempted"></progress><p class="muted no-margin">${stats.done} / ${OCR_QUESTIONS.length} questions completed${stats.done===OCR_QUESTIONS.length?" · Exam practice complete!":""}</p></section><div class="section-title"><h2>Past-paper questions</h2><small>June 2022–2025</small></div><div class="ocr-question-grid">${OCR_QUESTIONS.map((q,i)=>{const r=ocrRecord(q);return `<button class="level-card ocr-question-card" data-ocr-q="${i}"><span class="nav-icon" aria-hidden="true">Q${i+1}</span><span class="card-text"><strong>${esc(q.topic)}</strong><small>June ${q.year} · Q${esc(q.question)} · ${q.marks} ${q.marks===1?"mark":"marks"}</small></span><span class="ocr-question-status">${r?esc(r.latestSelfMarks)+"/"+q.marks:"Start ›"}</span></button>`}).join("")}</div><p class="muted ocr-source">Original exams and mark schemes © OCR. We link to the official documents rather than republishing them. <a href="https://www.ocr.org.uk/qualifications/gcse/computer-science-j277-from-2020/assessment/" target="_blank" rel="noopener noreferrer">All official assessment materials</a>.</p>`);
 $("ocrBackHome").onclick=home;
 document.querySelectorAll("[data-ocr-q]").forEach(b=>b.onclick=()=>openOCRQuestion(Number(b.dataset.ocrQ)));
}
function openOCRQuestion(i){
 const q=OCR_QUESTIONS[i];if(!q||!ocrUnlocked())return;
 stopWorker();current=-2;step=-1;const r=ocrRecord(q);
 const page=q.endPage?"pages "+q.page+"–"+q.endPage:"page "+q.page;
 show(ocrHeader("Read the original question and attempt it independently.")+`<section class="panel"><div class="eyebrow"><button class="textbtn no-margin" id="ocrBackBank" style="min-height:0;padding:0">← All OCR questions</button><span>·</span><span>QUESTION ${i+1} OF ${OCR_QUESTIONS.length}</span></div><span class="tag">JUNE ${q.year} · QUESTION ${esc(q.question)} · ${q.marks} ${q.marks===1?"MARK":"MARKS"}</span><h2 class="ocr-question-title">${esc(q.topic)}</h2><div class="ocr-paper-link"><div><b>OCR J277/02 · June ${q.year}</b><p class="no-margin">Open PDF ${page}; answer question ${esc(q.question)} only.</p></div><a class="primary ocr-link-button" href="${esc(ocrLink(q))}" target="_blank" rel="noopener noreferrer">Open official question ↗</a></div><p>Write your answer on paper, just as you would in the exam. You may also type it below. There is no code runner or hint.</p><label for="ocrAnswer" class="muted">Your answer (optional)</label><textarea id="ocrAnswer" aria-label="OCR question answer" class="paper-input" autocomplete="off" spellcheck="false" placeholder="Write your answer here…"></textarea><p class="muted">Typed answers are not saved after you leave this question. Only self-assessed marks are recorded in this browser.</p>${r?`<p class="muted">Last self-assessed mark: ${r.latestSelfMarks}/${q.marks}. You can try again.</p>`:""}<div class="actions"><button class="primary" id="ocrReveal">I have attempted the question</button></div><div id="ocrMarking" aria-live="polite"></div></section>`);
 $("ocrBackHome").onclick=home;$("ocrBackBank").onclick=openOCRBank;
 $("ocrReveal").onclick=()=>{
  $("ocrReveal").disabled=true;$("ocrAnswer").readOnly=true;
  $("ocrMarking").innerHTML=`<div class="feedback"><b>Self-assessment</b><p class="no-margin">Open the official OCR mark scheme at PDF page ${q.markPage} and check the marking guidance for Q${esc(q.question)}. Award only the marks you earned.</p></div><a class="outline ocr-link-button" href="${esc(ocrLink(q,true))}" target="_blank" rel="noopener noreferrer">Open official mark scheme ↗</a><div class="ocr-mark-entry"><label for="ocrMark">Your self-assessed mark</label><select id="ocrMark" aria-label="Self-assessed mark"><option value="" disabled selected>Select your mark</option>${Array.from({length:q.marks+1},(_,m)=>`<option value="${m}">${m} / ${q.marks}</option>`).join("")}</select></div><div class="actions"><button class="primary" id="ocrSaveMark" disabled>Save mark</button></div>`;
  $("ocrMark").onchange=()=>{$("ocrSaveMark").disabled=$("ocrMark").value===""};
  $("ocrSaveMark").onclick=()=>{
   const raw=$("ocrMark").value,m=Number(raw);if(raw===""||!Number.isInteger(m)||m<0||m>q.marks)return;
   const now=new Date().toISOString();state.ocrPractice??={};
   const previous=state.ocrPractice[q.id];state.ocrPractice[q.id]={firstSelfMarks:previous?.firstSelfMarks??m,latestSelfMarks:m,attempts:(previous?.attempts??0)+1,firstAttemptAt:previous?.firstAttemptAt??now,lastAttemptAt:now};save();
   $("ocrMarking").innerHTML=`<div class="feedback good"><b>Mark saved: ${m} / ${q.marks}</b><p class="no-margin">This is your self-assessment, not an official exam result.</p></div><div class="actions"><button class="outline" id="ocrDoneBank">All OCR questions</button>${i+1<OCR_QUESTIONS.length?'<button class="primary" id="ocrNextQuestion">Next question</button>':'<button class="primary" id="ocrDoneProgress">View my progress</button>'}</div>`;
   $("ocrDoneBank").onclick=openOCRBank;if($("ocrNextQuestion"))$("ocrNextQuestion").onclick=()=>openOCRQuestion(i+1);if($("ocrDoneProgress"))$("ocrDoneProgress").onclick=progress;
  };
 };
}
function exportOCRPractice(){
 const id=$("studyId").value.trim();
 if(id&&!/^[A-Za-z0-9_-]{1,24}$/.test(id)){$("exportError").textContent="Use an anonymous code containing only letters, numbers, underscores or hyphens (max 24).";return}
 $("exportError").textContent="";
 const rows=[["study_id","paper","year","question","topic","attempts","first_self_mark","latest_self_mark","max_mark","first_attempt_at","last_attempt_at"]];
 OCR_QUESTIONS.forEach(q=>{const r=ocrRecord(q);rows.push([id,"J277/02",q.year,q.question,q.topic,r?.attempts??0,r?.firstSelfMarks??"",r?.latestSelfMarks??"",q.marks,r?.firstAttemptAt??"",r?.lastAttemptAt??""])});
 const blob=new Blob([rows.map(row=>row.map(csvCell).join(",")).join("\r\n")],{type:"text/csv;charset=utf-8"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="miss-uddin-ocr-practice-"+(id||"progress")+".csv";a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);
}
