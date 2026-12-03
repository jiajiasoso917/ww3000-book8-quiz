// ---- Supabase (optional): fill these in when the teacher project is ready.
// Leave blank and the quiz still works; the student copies the score to send it.
const SUPABASE_URL = "";
const SUPABASE_ANON_KEY = "";
const TEACHER_PASSWORD = "m2teacher"; // teacher page password, change this



function shuffle(arr){for(let i=arr.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[arr[i],arr[j]]=[arr[j],arr[i]];}return arr;}
let order=[], attempts=0, lastResult=null;

function startQuiz(){
  const name=document.getElementById('studentName').value.trim();
  const cls=document.getElementById('studentClass').value.trim();
  if(!name||!cls){alert('Please fill in your name and class. 请先填姓名和班级。');return;}
  // Fisher-Yates shuffle of options, fresh on every start/retry.
  // Questions are shuffled too, unless the page sets NO_SHUFFLE (review tests
  // follow the passage in order, so they must not be shuffled).
  const build = (qq,i)=>({q:qq, idx:i, opts: shuffle(qq.o.map((t,oi)=>({t, oi}))) });
  order = (typeof NO_SHUFFLE !== 'undefined' && NO_SHUFFLE) ? QUESTIONS.map(build) : shuffle(QUESTIONS.map(build));
  const box=document.getElementById('questions'); box.innerHTML='';
  order.forEach((item,n)=>{
    const d=document.createElement('div'); d.className='q';
    d.innerHTML='<p>'+(n+1)+'. '+item.q.q+'</p>';
    item.opts.forEach((opt,oi)=>{
      const lab=document.createElement('label');
      lab.innerHTML='<input type="radio" name="q'+n+'" value="'+oi+'"> '+String.fromCharCode(65+oi)+'. '+opt.t;
      d.appendChild(lab);
    });
    box.appendChild(d);
  });
  document.getElementById('start').classList.add('hidden');
  document.getElementById('result').classList.add('hidden');
  document.getElementById('quiz').classList.remove('hidden');
  window.scrollTo(0,0);
}

function submitQuiz(){
  let correct=0; const review=[];
  order.forEach((item,n)=>{
    const sel=document.querySelector('input[name="q'+n+'"]:checked');
    const chosen = sel ? item.opts[parseInt(sel.value)] : null;
    const isRight = chosen && chosen.oi===item.q.a;
    if(isRight) correct++;
    review.push({n:n+1, q:item.q.q, opts:item.opts, chosen, correctOpt:item.q.o[item.q.a], isRight});
  });
  attempts++;
  const name=document.getElementById('studentName').value.trim();
  const cls=document.getElementById('studentClass').value.trim();
  lastResult={name, class:cls, lesson: LESSON_ID, score:correct, total:QUESTIONS.length, correct, attempts};
  document.getElementById('scoreLine').textContent = name+' — Score: '+correct+' / '+QUESTIONS.length;
  document.getElementById('copyLine').textContent = 'Score: '+correct+'/'+QUESTIONS.length+', correct: '+correct+'. Copy it and send it to your teacher.';
  const rev=document.getElementById('review'); rev.innerHTML='';
  review.forEach(r=>{
    const d=document.createElement('div'); d.className='review';
    d.innerHTML='<p>'+r.n+'. '+r.q+' — '+(r.isRight?'<span class="correct">✓ Correct</span>':'<span class="wrong">✗ Wrong</span>')+'</p>'
      +'<p>Your answer: '+(r.chosen?r.chosen.t:'Not answered')+'</p>'
      +'<p>Correct answer: '+r.correctOpt+'</p>';
    rev.appendChild(d);
  });
  const ra=document.getElementById('retryArea');
  if(attempts<2){ ra.innerHTML='<button class="secondary" onclick="startQuiz()">Retry once 再做一次</button>'; }
  else { ra.innerHTML='<span>You have already retried once. 你已经重做过一次了。</span>'; }
  document.getElementById('quiz').classList.add('hidden');
  document.getElementById('result').classList.remove('hidden');
  window.scrollTo(0,0);
  saveScore(lastResult);
}

function copyScore(){
  if(!lastResult) return;
  const label = (typeof RESULT_LABEL !== 'undefined') ? RESULT_LABEL : ('Lesson ' + LESSON_NUM);
  const text = lastResult.name+' '+lastResult.class+' Book 8 ' + label + ': '+lastResult.score+'/'+lastResult.total+', correct '+lastResult.correct;
  navigator.clipboard.writeText(text).then(()=>alert('Copied! 已复制。'));
}

async function saveScore(r){
  if(!SUPABASE_URL || !SUPABASE_ANON_KEY) return; // not configured yet: copy-score fallback
  try{
    await fetch(SUPABASE_URL+'/rest/v1/results',{method:'POST',headers:{'apikey':SUPABASE_ANON_KEY,'Authorization':'Bearer '+SUPABASE_ANON_KEY,'Content-Type':'application/json','Prefer':'return=minimal'},body:JSON.stringify({name:r.name,class:r.class,lesson:LESSON_NUM,score:r.score,correct_count:r.correct,submitted_at:new Date().toISOString()})});
  }catch(e){ /* keep the quiz working even if saving fails */ }
}
