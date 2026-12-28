/* PASSJAMB question practice and CBT module. Loads after app.js and questions.js. */
(() => {
  const bank = window.PASSJAMB_QUESTIONS || [];
  const baseNavigate = window.navigate;
  let mode = "practice", pool = [], position = 0, answers = {}, flagged = {}, seconds = 0, clock = null;
  const examNames = ["JAMB UTME","WAEC","NECO","GCE","Post-UTME","NABTEB"];
  const esc = value => String(value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const subjects = () => [...new Set(bank.map(q => q.subject))].sort();
  function stopClock(){ if(clock){clearInterval(clock);clock=null;} }
  function selectPool(exam,subject,difficulty,level){
    return bank.filter(q => (!exam || q.exam.includes(exam)) && (!subject || q.subject===subject) && (!difficulty || q.difficulty===difficulty) && (!level || q.level===level));
  }
  function filtersView(isCbt){
    const examOpts=examNames.map(x=>'<option>'+x+'</option>').join('');
    const subjectOpts=subjects().map(x=>'<option>'+esc(x)+'</option>').join('');
    return '<div class="eyebrow">'+(isCbt?'EXAM SIMULATOR':'QUESTION PRACTICE')+'</div>'+
      '<h1>'+(isCbt?'Set up your CBT':'Build your subject confidence')+'</h1>'+
      '<p class="muted">Choose an exam and subject. The current bank contains '+bank.length+' original practice questions across '+subjects().length+' subjects. They are not official past questions.</p>'+
      '<div class="form-grid">'+
      '<div class="field"><label>Exam</label><select id="qbExam"><option value="">All supported exams</option>'+examOpts+'</select></div>'+
      '<div class="field"><label>Subject</label><select id="qbSubject"><option value="">All subjects</option>'+subjectOpts+'</select></div>'+
      '<div class="field"><label>Difficulty</label><select id="qbDifficulty"><option value="">All levels</option><option>Easy</option><option>Medium</option><option>Hard</option></select></div>
      <div class="field"><label>Class level</label><select id="qbLevel"><option value="">All classes</option><option>SS1</option><option>SS2</option><option>SS3</option></select></div>'+
      '<div class="field"><label>Question count</label><select id="qbCount"><option value="10">10 questions</option><option value="20">20 questions</option><option value="all">All matching questions</option></select></div></div>'+
      '<div class="feedback">Content note: These are original PASSJAMB practice items written for learning and product testing. They are not copied from, or represented as, official JAMB, WAEC, NECO or other past papers.</div>'+
      '<button class="primary full" id="qbStart">'+(isCbt?'Start timed CBT':'Start practice')+' →</button>'+
      '<p class="muted" style="margin-top:16px">For a real exam question library, PASSJAMB will need verified, licensed or otherwise authorised question content and editorial review.</p>';
  }
  function renderSetup(isCbt){
    stopClock();mode=isCbt?'cbt':'practice';
    document.getElementById('app').innerHTML='<section class="app-view wrap"><div class="app-panel">'+filtersView(isCbt)+'</div></section>';
    document.getElementById('qbStart').onclick=()=>{
      const exam=document.getElementById('qbExam').value, subject=document.getElementById('qbSubject').value, difficulty=document.getElementById('qbDifficulty').value, level=document.getElementById('qbLevel').value;
      let found=selectPool(exam,subject,difficulty,level);
      if(!found.length){window.notify ? window.notify('No questions match those filters. Try another selection.') : alert('No questions match those filters.');return;}
      found=[...found].sort(()=>Math.random()-.5);
      const count=document.getElementById('qbCount').value;
      pool=count==='all'?found:found.slice(0,Math.min(Number(count),found.length));
      if(mode==='cbt')pool=pool.slice(0,Math.min(20,pool.length));
      position=0;answers={};flagged={};seconds=mode==='cbt'?pool.length*60:0;
      if(mode==='cbt') startClock();
      renderQuestion();
    };
    window.scrollTo(0,0);
  }
  function startClock(){
    stopClock();
    clock=setInterval(()=>{
      if(seconds>0){seconds--;const el=document.getElementById('qbTimer');if(el)el.textContent=formatTime(seconds);}
      else {stopClock();finish(true);}
    },1000);
  }
  function formatTime(n){return String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');}
  function renderQuestion(){
    const q=pool[position], chosen=answers[position], isDone=chosen!==undefined;
    const answered=Object.keys(answers).length;
    const nav=pool.map((item,i)=>'<button class="palette '+(i===position?'current ':'')+(answers[i]!==undefined?'done ':'')+(flagged[i]?'flagged':'')+'" data-jump="'+i+'" aria-label="Go to question '+(i+1)+'">'+(i+1)+'</button>').join('');
    document.getElementById('app').innerHTML='<section class="app-view wrap"><div class="app-panel">'+
      '<div class="eyebrow">'+(mode==='cbt'?'TIMED CBT SIMULATION':'PRACTICE SESSION')+' · ORIGINAL QUESTION BANK</div>'+
      '<div class="qb-head"><h1>'+(mode==='cbt'?'Mock examination':'Practice questions')+'</h1><span class="timer" id="qbTimer">'+(mode==='cbt'?formatTime(seconds):'Untimed')+'</span></div>'+
      '<p class="muted">'+esc(q.exam.join(' · '))+'<br>'+esc(q.subject)+' · '+esc(q.topic)+' · '+esc(q.level)+' · '+esc(q.difficulty)+'</p>'+
      '<div class="progress"><i style="width:'+((position+1)/pool.length*100)+'%"></i></div>'+
      '<div class="qb-layout"><div><p class="muted">Question '+(position+1)+' of '+pool.length+' · '+answered+' answered</p>'+
      '<p class="question">'+esc(q.q)+'</p><div id="qbOptions">'+q.options.map((option,i)=>'<button class="answer '+(chosen===i?'selected':'')+'" data-option="'+i+'" '+(mode==='practice'&&isDone?'disabled':'')+'>'+String.fromCharCode(65+i)+'. '+esc(option)+'</button>').join('')+'</div>'+
      (mode==='practice'&&isDone?'<div class="feedback"><b>'+(chosen===q.answer?'Correct.':'Review this one.')+'</b> '+esc(q.explanation)+'</div>':'')+
      '<div class="qb-controls"><button class="secondary" id="qbPrev" '+(position===0?'disabled':'')+'>← Previous</button><button class="secondary" id="qbFlag">'+(flagged[position]?'Unflag':'Flag for review')+'</button><button class="primary" id="qbNext">'+(position===pool.length-1?'Finish':'Next →')+'</button></div></div>'+
      '<aside class="qb-palette"><b>Question navigator</b><div class="palette-grid">'+nav+'</div><small>Blue = current · Green = answered · Amber = flagged</small><button class="secondary full" id="qbSubmit">Submit session</button></aside></div>'+
      '<p class="muted">Practice questions are original study content, not official examination past questions.</p></div></section>';
    document.querySelectorAll('[data-option]').forEach(button=>button.onclick=()=>{
      if(mode==='practice'&&answers[position]!==undefined)return;
      answers[position]=Number(button.dataset.option);
      if(mode==='practice')renderQuestion();else renderQuestion();
    });
    document.getElementById('qbPrev').onclick=()=>{if(position>0){position--;renderQuestion();}};
    document.getElementById('qbNext').onclick=()=>{if(position<pool.length-1){position++;renderQuestion();}else finish(false);};
    document.getElementById('qbFlag').onclick=()=>{flagged[position]=!flagged[position];renderQuestion();};
    document.getElementById('qbSubmit').onclick=()=>{if(confirm('Submit this session now? Unanswered questions will be marked incorrect.'))finish(false);};
    document.querySelectorAll('[data-jump]').forEach(button=>button.onclick=()=>{position=Number(button.dataset.jump);renderQuestion();});
  }
  function finish(auto){
    stopClock();
    const correct=pool.reduce((sum,q,i)=>sum+(answers[i]===q.answer?1:0),0);
    const pct=Math.round(correct/pool.length*100);
    try{
      const history=JSON.parse(localStorage.getItem('passjamb_demo_results')||'[]');
      history.push({date:new Date().toISOString(),mode,correct,total:pool.length,percent:pct});
      localStorage.setItem('passjamb_demo_results',JSON.stringify(history.slice(-30)));
    }catch(e){}
    const review=pool.map((q,i)=>'<div class="review-item"><b>'+(i+1)+'. '+esc(q.subject)+' — '+(answers[i]===q.answer?'Correct':'Incorrect / unanswered')+'</b><p>'+esc(q.q)+'</p><p class="muted">Correct answer: '+esc(q.options[q.answer])+'</p><div class="feedback">'+esc(q.explanation)+'</div></div>').join('');
    document.getElementById('app').innerHTML='<section class="app-view wrap"><div class="app-panel"><div class="eyebrow">SESSION '+(auto?'ENDED · TIME EXPIRED':'COMPLETE')+'</div><h1>Your result</h1><div class="dashboard-grid"><div class="dash-tile"><strong>'+correct+'/'+pool.length+'</strong><span>Correct answers</span></div><div class="dash-tile"><strong>'+pct+'%</strong><span>Score</span></div><div class="dash-tile"><strong>'+Object.keys(answers).length+'</strong><span>Attempted</span></div></div><p class="muted">'+(pct>=70?'Good work. Review the explanations to strengthen retention.':'Keep practising. Review each explanation, then try another set.')+'</p><div class="qb-controls"><button class="primary" id="qbAgain">Practise again</button><button class="secondary" id="qbHome">Back to dashboard</button></div><h2 style="font:800 21px Manrope;margin-top:28px">Answer review</h2>'+review+'</div></section>';
    document.getElementById('qbAgain').onclick=()=>renderSetup(mode==='cbt');
    document.getElementById('qbHome').onclick=()=>baseNavigate('dashboard');
  }
  window.navigate=function(page){
    if(page==='practice'||page==='cbt'){renderSetup(page==='cbt');return;}
    if(page==='question-bank'){renderSetup(false);return;}
    if(page==='dashboard'){
      baseNavigate(page);
      const panel=document.querySelector('.app-panel');
      if(panel){
        const saved=(()=>{try{return JSON.parse(localStorage.getItem('passjamb_demo_results')||'[]')}catch(e){return []}})();
        const last=saved[saved.length-1];
        if(last){const note=document.createElement('div');note.className='feedback';note.textContent='Last demo session: '+last.percent+'% ('+last.correct+'/'+last.total+'). Results are stored only in this browser.';panel.appendChild(note);}
      }
      return;
    }
    baseNavigate(page);
  };
  document.addEventListener('click',event=>{
    const link=event.target.closest('[data-page]');
    if(!link)return;
    const page=link.dataset.page;
    if(['practice','cbt','question-bank'].includes(page)){event.preventDefault();event.stopImmediatePropagation();window.navigate(page);}
  },true);
  const nav=document.getElementById('nav');
  if(nav&&!nav.querySelector('[data-page="question-bank"]')){
    const link=document.createElement('a');link.href='#';link.dataset.page='question-bank';link.textContent='Question bank';nav.appendChild(link);
  }
})();