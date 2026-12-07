/* ================= STATE ================= */
const LS_KEY='socpsy-hkmu-rev-v1';
const S=(()=>{let d={};try{d=JSON.parse(localStorage.getItem(LS_KEY))||{}}catch(e){}
  return Object.assign({got:{},star:{},notes:{},hl:[],stats:{},mistakes:[],mode:'deep',examOnly:false,theme:'light',examHist:[],quizHist:[],visited:{}},d)})();
function save(){try{localStorage.setItem(LS_KEY,JSON.stringify(S))}catch(e){toast('⚠️ Storage full or blocked')}}
const $=(s,r=document)=>r.querySelector(s);const $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const strip=h=>{const d=document.createElement('div');d.innerHTML=h;return d.textContent||''};
const slug=s=>s.toLowerCase().replace(/<[^>]+>/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,48);
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(t._t);t._t=setTimeout(()=>t.classList.remove('on'),1800)}
const LEC={};LECTURES.forEach(L=>{LEC[L.id]=L;L.cards.forEach(c=>{c.id=L.id+'-'+slug(c.t);c.lec=L.id})});
const ALLCARDS=LECTURES.flatMap(L=>L.cards);const CARD={};ALLCARDS.forEach(c=>CARD[c.id]=c);
const QBYID={};MCQS.forEach((q,i)=>{q.id=q.id||('q'+i);q.lec='L'+q.l;QBYID[q.id]=q});

/* ================= METRICS ================= */
function lecCardPct(L){const n=L.cards.length;const g=L.cards.filter(c=>S.got[c.id]).length;return n?g/n:0}
function qStats(filter){let r=0,w=0,seen=0,tot=0;MCQS.filter(filter).forEach(q=>{tot++;const s=S.stats[q.id];if(s){r+=s.r;w+=s.w;seen++}});return{r,w,att:r+w,acc:(r+w)?r/(r+w):null,seen,tot}}
function lecMastery(L){const c=lecCardPct(L);const q=qStats(x=>x.lec===L.id);return q.acc===null?c*0.5:(c*0.5+q.acc*0.5)}
function pct(x){return x===null||x===undefined?'—':Math.round(x*100)+'%'}
function colorFor(a){if(a===null)return'var(--line)';return a<.5?'var(--bad)':a<.75?'var(--warn)':'var(--good)'}

/* ================= LAYOUT ================= */
function renderNav(){
  const cur=location.hash.slice(1)||'home';
  const item=(h,em,lbl,sub,bar)=>`<button class="navitem ${cur===h||cur.startsWith(h+'/')?'active':''}" data-go="${h}"><span class="em">${em}</span><span class="lbl">${sub?`<b>${sub}</b>`:''}${lbl}${bar!==undefined?`<div class="minibar"><i style="width:${Math.round(bar*100)}%"></i></div>`:''}</span></button>`;
  let h=item('home','🏠','Home & Progress');
  h+=`<div class="navsec">Lectures</div>`;
  LECTURES.forEach(L=>h+=item(L.id,L.em,L.short,'Lecture '+L.n,lecMastery(L)));
  h+=`<div class="navsec">Practice & Tools</div>`;
  h+=item('quiz','🎯','MCQ Practice Engine')+item('dash','📉','Weakness Analysis')+item('exam','📝','Exam Simulator')+item('cheat','⭐','My Cheat Sheet');
  $('#sidebar').innerHTML=h;
  $$('#sidebar [data-go]').forEach(b=>b.onclick=()=>{location.hash=b.dataset.go;document.body.classList.remove('navopen')});
}
function applyPrefs(){
  document.body.classList.toggle('cram',S.mode==='cram');
  document.body.classList.toggle('examonly',!!S.examOnly);
  document.documentElement.dataset.theme=S.theme;
  $$('#modeSeg button').forEach(b=>b.classList.toggle('on',b.dataset.mode===S.mode));
  $('#examBtn').classList.toggle('on',!!S.examOnly);
  $('#themeBtn').textContent=S.theme==='dark'?'☀️':'🌙';
}
function route(){
  const h=decodeURIComponent(location.hash.slice(1)||'home');const _i=h.indexOf('/');const p=_i<0?h:h.slice(0,_i),arg=_i<0?'':h.slice(_i+1);
  hideHlTool();
  const m=$('#main');
  if(LEC[p]){renderLecture(LEC[p],arg)}
  else if(p==='quiz')renderQuizSetup();
  else if(p==='dash')renderDash();
  else if(p==='exam')renderExamHome();
  else if(p==='cheat')renderCheat();
  else if(p==='search')renderSearch(arg||'');
  else renderHome();
  renderNav();
  if(!arg)window.scrollTo(0,0);
}

/* ================= HOME ================= */
function renderHome(){
  const tot=ALLCARDS.length,got=ALLCARDS.filter(c=>S.got[c.id]).length;const q=qStats(()=>true);
  let h=`<div class="panel hero"><h1>🧠 Social Psychology Revision Hub</h1>
  <div class="muted">HKMU · Lecturer: Vivian Tsang · Lectures 1–6, 8, 10–12 → concept cards, interactive models, MCQ engine & exam simulator</div>
  <div class="statbox" style="margin-top:14px">
   <div style="background:rgba(255,255,255,.15)"><span class="small">Concepts mastered</span><b>${got}/${tot}</b></div>
   <div style="background:rgba(255,255,255,.15)"><span class="small">MCQ accuracy</span><b>${pct(q.acc)}</b></div>
   <div style="background:rgba(255,255,255,.15)"><span class="small">MCQs attempted</span><b>${q.seen}/${q.tot}</b></div>
   <div style="background:rgba(255,255,255,.15)"><span class="small">Highlights · Notes</span><b>${S.hl.length} · ${Object.keys(S.notes).filter(k=>S.notes[k]).length}</b></div>
  </div></div>
  <div class="panel"><h2>📋 Your exam paper (from Lecture 10)</h2>
  <div class="grid g3">
   <div class="panel" style="margin:0;border-top:4px solid var(--accent)"><h3>Part A · 40 marks</h3><div>20 MCQs × 2 marks → <b>answer ALL</b> (CME form)</div></div>
   <div class="panel" style="margin:0;border-top:4px solid var(--warn)"><h3>Part B · 30 marks</h3><div>6 short questions → <b>answer 3</b> × 10 marks. Only the first 3 are scored!</div></div>
   <div class="panel" style="margin:0;border-top:4px solid var(--exam)"><h3>Part C · 30 marks</h3><div>2 long questions → <b>answer 1</b> × 30 marks. Only the first is scored!</div></div>
  </div><div class="row" style="margin-top:12px"><button class="btn exam" data-go="exam">📝 Open Exam Simulator</button><button class="btn pri" data-go="quiz">🎯 Practise MCQs</button><button class="btn" data-go="dash">📉 See my weaknesses</button></div></div>
  <h2>📚 Lectures</h2><div class="grid g3">`;
  LECTURES.forEach(L=>{const m=lecMastery(L);const qs=qStats(x=>x.lec===L.id);
    h+=`<div class="panel lcard" data-go="${L.id}" style="border-top-color:${L.col}"><div class="row"><span style="font-size:1.6rem">${L.em}</span><span class="pill">Lecture ${L.n}</span><span class="spacer"></span><span class="pill acc">${pct(m)}</span></div>
    <h3 style="margin-top:8px">${L.title}</h3><div class="small muted">${L.cards.length} concepts · ${L.cards.filter(c=>c.x).length} exam-focus · ${MCQS.filter(x=>x.lec===L.id).length} MCQs</div>
    <div class="minibar" style="margin-top:8px"><i style="width:${Math.round(m*100)}%"></i></div>
    <div class="small muted" style="margin-top:4px">Cards ✓ ${pct(lecCardPct(L))} · Quiz ${pct(qs.acc)}</div></div>`});
  h+=`</div><div class="panel"><h2>💡 How to use this app</h2><ul>
  <li><b>⚡ Quick Cram</b> shows only takeaways + tables → use the night before. <b>🔬 Deep-Dive</b> shows full explanations + 4-step drawers (Intuition → Mechanism → Evidence → Exam Trap).</li>
  <li><b>🎯 Exam Focus</b> (top bar) filters every lecture to the high-yield cards only.</li>
  <li>Select any text inside a concept card → pick a colour: <mark class="hl hl-y">Key Definition</mark> · <mark class="hl hl-r">Exam Focus</mark> · <mark class="hl hl-b">Review Again</mark>. Tap a highlight to remove it.</li>
  <li>✓ marks a card as mastered, ⭐ stars it, 📝 adds a note → all collected in <b>My Cheat Sheet</b>.</li>
  <li>Everything saves automatically in this browser (localStorage). Works offline once saved as a file → on iPhone/iPad: Safari → Share → <b>Add to Home Screen</b>.</li></ul>
  <div class="row"><button class="btn sm" id="exportBtn">💾 Export my data</button><label class="btn sm" style="display:inline-flex;align-items:center">📂 Import data<input type="file" id="importIn" accept=".json" hidden></label><button class="btn sm" id="resetAll">🗑️ Reset everything</button></div></div>`;
  $('#main').innerHTML=h;bindGo();
  $('#exportBtn').onclick=()=>{const b=new Blob([JSON.stringify(S)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='socpsy-revision-data.json';a.click()};
  $('#importIn').onchange=e=>{const f=e.target.files[0];if(!f)return;f.text().then(t=>{try{Object.assign(S,JSON.parse(t));save();toast('✅ Imported');route()}catch(err){toast('⚠️ Invalid file')}})};
  $('#resetAll').onclick=()=>{if(confirm('Erase ALL progress, highlights, notes and quiz stats?')){localStorage.removeItem(LS_KEY);location.reload()}};
}
function bindGo(root=document){$$('[data-go]',root).forEach(b=>{if(!b._g){b._g=1;b.addEventListener('click',()=>location.hash=b.dataset.go)}})}

/* ================= LECTURE ================= */
function renderLecture(L,focus){
  S.visited[L.id]=1;save();
  const ex=L.cards.filter(c=>c.x).length;
  let h=`<div class="panel" style="border-top:5px solid ${L.col}"><div class="lechead"><div class="big">${L.em}</div><div style="flex:1;min-width:0">
   <div class="row"><span class="pill">Lecture ${L.n}</span><span class="pill exam">🎯 ${ex} exam-focus concepts</span><span class="pill acc">Mastery ${pct(lecMastery(L))}</span></div>
   <h1 style="margin-top:6px">${L.title}</h1>
   <div><b>🪝 Big picture:</b> ${L.hook}</div>
   <details style="margin-top:6px"><summary><b>🎓 Learning goals</b></summary><ul class="goals">${L.goals.map(g=>`<li>${g}</li>`).join('')}</ul></details></div></div></div>
  <div class="tabs">
   <button data-jump="sec-cards">🗂 Concepts</button>${L.tables.length?'<button data-jump="sec-tables">📊 Compare</button>':''}
   ${L.diagrams.length?'<button data-jump="sec-diag">🧩 Interactive models</button>':''}${L.acts.length?'<button data-jump="sec-acts">🎮 Activities</button>':''}
   <button data-jump="sec-exam">📝 Exam prompts</button><button data-q="${L.id}">✍️ Quiz this lecture</button>
   <button id="expandAll">🔬 Open all deep-dives</button></div>`;
  if(L.diagrams.length){h+=`<section id="sec-diag"><h2>🧩 Interactive models</h2>`;L.diagrams.forEach((d,i)=>h+=`<div class="diag" id="diag-${d}"><h3>${(DIAGRAMS[d]||{}).title||d}</h3><div class="dbody"></div></div>`);h+=`</section>`}
  h+=`<section id="sec-cards"><h2>🗂 Concept cards</h2>`;
  L.cards.forEach(c=>h+=cardHTML(c));
  h+=`</section>`;
  if(L.tables.length){h+=`<section id="sec-tables"><h2>📊 Side-by-side comparisons</h2>`;L.tables.forEach(t=>h+=tableHTML(t));h+=`</section>`}
  if(L.acts.length){h+=`<section id="sec-acts"><h2>🎮 Let's try / Game time</h2>`;L.acts.forEach((a,i)=>h+=`<div class="act" id="act-${L.id}-${i}"></div>`);h+=`</section>`}
  h+=`<section id="sec-exam"><div class="panel" style="border-left:5px solid var(--exam)"><h2>📝 Likely exam prompts (Part B / C)</h2><ol>${L.essays.map(e=>`<li style="margin:.35em 0">${e}</li>`).join('')}</ol>
  <div class="row"><button class="btn pri" data-q="${L.id}">✍️ 10-question quiz on Lecture ${L.n}</button><button class="btn" data-go="exam">📝 Full exam simulator</button></div></div></section>`;
  const i=LECTURES.indexOf(L);
  h+=`<div class="row">${i>0?`<button class="btn" data-go="${LECTURES[i-1].id}">← ${LECTURES[i-1].short}</button>`:''}<span class="spacer"></span>${i<LECTURES.length-1?`<button class="btn" data-go="${LECTURES[i+1].id}">${LECTURES[i+1].short} →</button>`:''}</div>`;
  $('#main').innerHTML=h;bindGo();
  L.diagrams.forEach(d=>{const D=DIAGRAMS[d];if(D)try{D.render($('#diag-'+d+' .dbody'))}catch(e){console.error(d,e)}});
  L.acts.forEach((a,i)=>renderAct(a,$('#act-'+L.id+'-'+i)));
  L.cards.forEach(c=>{bindCard(c);applyHighlights(c.id)});
  $$('[data-jump]').forEach(b=>b.onclick=()=>{const t=document.getElementById(b.dataset.jump);if(t)window.scrollTo({top:t.getBoundingClientRect().top+scrollY-130,behavior:'smooth'})});
  $$('[data-q]').forEach(b=>b.onclick=()=>startQuiz(shuffle(MCQS.filter(q=>q.lec===b.dataset.q).map(q=>q.id)).slice(0,10),'Lecture '+L.n+' quiz'));
  $('#expandAll').onclick=()=>{if(S.mode==='cram'){S.mode='deep';save();applyPrefs()}const open=!$('.deep.open');$$('.deep').forEach(d=>d.classList.toggle('open',open));$$('.deepbtn').forEach(b=>b.textContent=open?'🔽 Hide Deep-Dive Explanation':'🔬 Deep-Dive Explanation')};
  if(focus){const el=document.getElementById(focus);if(el){setTimeout(()=>{window.scrollTo({top:el.getBoundingClientRect().top+scrollY-130});el.classList.add('flash');const d=$('.deep',el);if(d&&S.mode==='deep'&&el.dataset.open)d.classList.add('open')},60)}}
}
function cardHTML(c){
  return `<article class="ccard ${c.x?'isexam':''}" id="${c.id}">
   <div class="chead"><h3>${c.t}</h3>${c.x?'<span class="pill exam">🎯 Exam Focus</span>':''}
    <div class="ctools"><button class="got ${S.got[c.id]?'on':''}" data-a="got" title="Mark as mastered">✓</button><button class="${S.star[c.id]?'on':''}" data-a="star" title="Star for cheat sheet">⭐</button><button data-a="note" title="Personal note">📝</button></div></div>
   <div class="hl-root" data-card="${c.id}">
    <div class="take">${c.k}</div>
    ${c.b?`<div class="cbody">${c.b}</div>`:''}
    ${c.d?`<div class="deep"><div class="di"><h5>🧸 Plain-English intuition</h5>${c.d.i}</div><div class="dm"><h5>⚙️ Step-by-step mechanism</h5>${c.d.m}</div><div class="de"><h5>🔬 Classic study evidence</h5>${c.d.e}</div><div class="dt"><h5>🚨 Common exam trap</h5>${c.d.t}</div></div>`:''}
   </div>
   ${c.d?'<button class="deepbtn">🔬 Deep-Dive Explanation</button>':''}
   <div class="notebox"><textarea placeholder="My note for this concept… (auto-saves)">${esc(S.notes[c.id]||'')}</textarea></div>
   ${S.notes[c.id]?`<div class="notepreview">📝 ${esc(S.notes[c.id])}</div>`:''}
  </article>`;
}
function bindCard(c){
  const el=document.getElementById(c.id);if(!el)return;
  $$('.ctools button',el).forEach(b=>b.onclick=()=>{const a=b.dataset.a;
    if(a==='got'){S.got[c.id]=!S.got[c.id];if(!S.got[c.id])delete S.got[c.id];b.classList.toggle('on');save();renderNav();toast(S.got[c.id]?'✅ Marked as mastered':'Unmarked')}
    if(a==='star'){S.star[c.id]=!S.star[c.id];if(!S.star[c.id])delete S.star[c.id];b.classList.toggle('on');save();toast(S.star[c.id]?'⭐ Added to cheat sheet':'Removed star')}
    if(a==='note'){const nb=$('.notebox',el);nb.classList.toggle('open');if(nb.classList.contains('open'))$('textarea',nb).focus()}});
  const db=$('.deepbtn',el);if(db)db.onclick=()=>{const d=$('.deep',el);d.classList.toggle('open');db.textContent=d.classList.contains('open')?'🔽 Hide Deep-Dive Explanation':'🔬 Deep-Dive Explanation'};
  const ta=$('.notebox textarea',el);ta.oninput=()=>{const v=ta.value.trim();if(v)S.notes[c.id]=ta.value;else delete S.notes[c.id];save();let p=$('.notepreview',el);if(v){if(!p){p=document.createElement('div');p.className='notepreview';el.appendChild(p)}p.textContent='📝 '+ta.value}else if(p)p.remove()};
}
function tableHTML(t){return `<div class="panel"><h3>${t.t}</h3><div class="tblwrap"><table class="cmp"><thead><tr>${t.h.map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${t.r.map(r=>`<tr>${r.map(x=>`<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>${t.n?`<div class="small muted" style="margin-top:6px">💡 ${t.n}</div>`:''}</div>`}

/* ================= ACTIVITIES ================= */
function renderAct(a,el){
  let h=`<h3>${a.t}</h3>${a.p?`<div>${a.p}</div>`:''}`;
  if(a.type==='reveal'){h+=`${a.input?`<input class="txt" placeholder="${esc(a.input)}" style="margin-top:8px">`:''}<div class="row" style="margin-top:8px"><button class="btn sm pri rv">👀 Reveal answer</button></div><div class="reveal">${a.r}</div>`;el.innerHTML=h;$('.rv',el).onclick=()=>$('.reveal',el).classList.add('open');return}
  if(a.type==='choice'){h+=a.o.map((o,i)=>`<button class="choice" data-i="${i}">${o}</button>`).join('')+`<div class="reveal"></div>`;el.innerHTML=h;
    $$('.choice',el).forEach(b=>b.onclick=()=>{const i=+b.dataset.i;$$('.choice',el).forEach((x,j)=>{x.classList.remove('right','wrong');if(a.a>=0){if(j===a.a)x.classList.add('right');else if(j===i)x.classList.add('wrong')}else if(j===i)x.classList.add('right')});
      const r=$('.reveal',el);r.innerHTML=(a.fb&&a.fb[i]?`<p><b>${a.fb[i]}</b></p>`:'')+(a.r||'');r.classList.add('open')});return}
  if(a.type==='classify'){h+=a.items.map((it,k)=>`<div class="clsitem" data-k="${k}"><div>${k+1}. ${it.q}</div><div class="opts">${a.opts.map((o,i)=>`<button data-i="${i}">${o}</button>`).join('')}</div><div class="fb"></div></div>`).join('')+`<div class="small muted score"></div>`;el.innerHTML=h;
    let right=0,done=0;
    $$('.clsitem',el).forEach(ci=>{const it=a.items[+ci.dataset.k];$$('.opts button',ci).forEach(b=>b.onclick=()=>{if(ci.dataset.done)return;ci.dataset.done=1;done++;const i=+b.dataset.i;const ok=i===it.a;if(ok)right++;
      $$('.opts button',ci).forEach((x,j)=>{if(j===it.a)x.classList.add('right');else if(j===i)x.classList.add('wrong')});
      $('.fb',ci).innerHTML=(ok?'✅ ':'❌ ')+it.e;$('.score',el).textContent=`Score: ${right}/${done} of ${a.items.length}`})});return}
  if(a.type==='custom'){el.innerHTML=h+'<div class="cbx"></div>';ACT_CUSTOM[a.fn]($('.cbx',el));return}
}

/* ================= HIGHLIGHTER ================= */
let pendingSel=null;
function textOffset(root,node,off){const r=document.createRange();r.setStart(root,0);r.setEnd(node,off);return r.toString().length}
function onSelect(){
  const sel=window.getSelection();if(!sel||sel.isCollapsed||!sel.rangeCount){return}
  const rg=sel.getRangeAt(0);const root=(rg.commonAncestorContainer.nodeType===1?rg.commonAncestorContainer:rg.commonAncestorContainer.parentElement).closest('.hl-root');
  if(!root){return}
  const s=textOffset(root,rg.startContainer,rg.startOffset),e=textOffset(root,rg.endContainer,rg.endOffset);
  const text=rg.toString();if(!text.trim()||e<=s)return;
  pendingSel={card:root.dataset.card,s,e,text};
  const rect=rg.getBoundingClientRect();const t=$('#hltool');t.style.display='flex';
  const top=rect.bottom+scrollY+8,left=Math.max(8,Math.min(rect.left+scrollX,document.documentElement.clientWidth-300));
  t.style.top=top+'px';t.style.left=left+'px';t.dataset.mode='new';
}
function hideHlTool(){const t=$('#hltool');if(t)t.style.display='none';pendingSel=null}
function addHighlight(color){
  if(!pendingSel)return;const p=pendingSel;const c=CARD[p.card];
  S.hl.push({id:'h'+Date.now().toString(36),card:p.card,lec:c.lec,s:p.s,e:p.e,text:p.text,c:color,ts:Date.now()});save();
  window.getSelection().removeAllRanges();hideHlTool();applyHighlights(p.card);toast('🖍️ Highlight saved to cheat sheet');
}
function wrapRange(root,s,e,cls,id){
  const tw=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);const nodes=[];let n;while(n=tw.nextNode())nodes.push(n);
  let pos=0;nodes.forEach(node=>{const len=node.nodeValue.length;const ns=Math.max(s,pos),ne=Math.min(e,pos+len);
    if(ns<ne){let a=ns-pos,b=ne-pos;let mid=node;if(a>0)mid=node.splitText(a);if(b-a<mid.nodeValue.length)mid.splitText(b-a);
      if(mid.nodeValue.trim()||mid.nodeValue.length){const m=document.createElement('mark');m.className='hl '+cls;m.dataset.h=id;mid.parentNode.insertBefore(m,mid);m.appendChild(mid)}}
    pos+=len});
}
function applyHighlights(cardId){
  const root=document.querySelector(`.hl-root[data-card="${cardId}"]`);if(!root)return;
  $$('mark.hl',root).forEach(m=>{m.replaceWith(...m.childNodes)});root.normalize();
  const full=root.textContent;
  S.hl.filter(h=>h.card===cardId).forEach(h=>{let s=h.s,e=h.e;if(full.slice(s,e)!==h.text){const i=full.indexOf(h.text);if(i<0)return;s=i;e=i+h.text.length}wrapRange(root,s,e,'hl-'+h.c,h.id)});
  $$('mark.hl',root).forEach(m=>m.onclick=ev=>{ev.stopPropagation();const t=$('#hltool');const r=m.getBoundingClientRect();t.style.display='flex';t.style.top=(r.bottom+scrollY+6)+'px';t.style.left=Math.max(8,r.left+scrollX)+'px';t.dataset.mode='del';t.dataset.h=m.dataset.h;t.dataset.card=cardId});
}
function setupHl(){
  const t=$('#hltool');
  t.innerHTML=`<button class="y" data-c="y">Key Definition</button><button class="r" data-c="r">Exam Focus</button><button class="b" data-c="b">Review Again</button><button class="x" data-c="x">✕</button>`;
  $$('button',t).forEach(b=>{b.addEventListener('mousedown',e=>e.preventDefault());b.onclick=()=>{const c=b.dataset.c;
    if(t.dataset.mode==='del'){if(c==='x'){S.hl=S.hl.filter(h=>h.id!==t.dataset.h);save();applyHighlights(t.dataset.card);toast('Highlight removed')}else{const h=S.hl.find(h=>h.id===t.dataset.h);if(h){h.c=c;save();applyHighlights(h.card)}}hideHlTool();return}
    if(c==='x'){window.getSelection().removeAllRanges();hideHlTool();return}addHighlight(c)}});
  document.addEventListener('mouseup',e=>{const tg=e.target&&e.target.nodeType===1?e.target:(e.target&&e.target.parentElement);if(tg&&tg.closest('#hltool'))return;setTimeout(()=>{const sel=getSelection();if(sel.isCollapsed){if(!(tg&&tg.closest('mark.hl')))hideHlTool()}else onSelect()},10)});
  let st;document.addEventListener('selectionchange',()=>{clearTimeout(st);st=setTimeout(()=>{const sel=getSelection();if(sel&&!sel.isCollapsed)onSelect()},450)});
}

/* ================= SEARCH ================= */
let SIDX=null;
function buildIndex(){SIDX=[];
  ALLCARDS.forEach(c=>SIDX.push({kind:'card',lec:c.lec,title:c.t,text:strip(c.t+' '+c.k+' '+(c.b||'')+' '+(c.d?Object.values(c.d).join(' '):'')),go:c.lec+'/'+c.id}));
  LECTURES.forEach(L=>{L.tables.forEach(t=>SIDX.push({kind:'table',lec:L.id,title:'📊 '+t.t,text:strip(t.t+' '+t.h.join(' ')+' '+t.r.flat().join(' ')),go:L.id+'/sec-tables'}));
    L.acts.forEach((a,i)=>SIDX.push({kind:'activity',lec:L.id,title:'🎮 '+a.t,text:strip(a.t+' '+(a.p||'')+' '+(a.r||'')),go:L.id+'/act-'+L.id+'-'+i}))});
  MCQS.forEach(q=>SIDX.push({kind:'mcq',lec:q.lec,title:'🎯 MCQ: '+strip(q.q).slice(0,90),text:strip(q.q+' '+q.o.join(' ')),qid:q.id}));
}
function renderSearch(term){
  if(!SIDX)buildIndex();const t=term.trim().toLowerCase();
  let h=`<div class="panel"><h1>🔍 Search: “${esc(term)}”</h1>`;
  if(t.length<2){$('#main').innerHTML=h+'<div class="muted">Type at least 2 characters.</div></div>';return}
  const words=t.split(/\s+/).filter(Boolean);
  const res=SIDX.map(r=>{const tx=r.text.toLowerCase(),ti=r.title.toLowerCase();let sc=0;for(const w of words){if(!tx.includes(w)&&!ti.includes(w))return null;sc+=(ti.includes(w)?5:0)+(tx.split(w).length-1)}return{r,sc}}).filter(Boolean).sort((a,b)=>b.sc-a.sc);
  h+=`<div class="muted">${res.length} results across concept cards, tables, activities and MCQs</div></div>`;
  res.slice(0,80).forEach(({r})=>{const tx=r.text;const i=tx.toLowerCase().indexOf(words[0]);const sn=tx.slice(Math.max(0,i-70),i+150);
    let snh=esc(sn);words.forEach(w=>{snh=snh.replace(new RegExp('('+w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+')','gi'),'<em>$1</em>')});
    h+=`<div class="searchres" ${r.go?`data-go="${r.go}"`:`data-qid="${r.qid}"`}><div class="row"><span class="pill">${LEC[r.lec].em} L${LEC[r.lec].n}</span><span class="pill">${r.kind}</span></div><b>${r.title}</b><div class="small muted">…${snh}…</div></div>`});
  $('#main').innerHTML=h;bindGo();$$('[data-qid]').forEach(b=>b.onclick=()=>startQuiz([b.dataset.qid],'Search result'));
}

/* ================= QUIZ ENGINE ================= */
let QZ=null;
function renderQuizSetup(){
  let h=`<div class="panel"><h1>🎯 MCQ Practice Engine</h1><div class="muted">${MCQS.length} scenario & concept questions · every answer explains why the right option works AND why each distractor fails.</div></div>
  <div class="panel"><h3>1️⃣ Lectures</h3><div>${LECTURES.map(L=>`<label class="chk"><input type="checkbox" name="ql" value="${L.id}" checked>${L.em} L${L.n} <span class="muted small">(${MCQS.filter(q=>q.lec===L.id).length})</span></label>`).join('')}</div>
  <div class="row" style="margin-top:6px"><button class="btn sm" id="lall">All</button><button class="btn sm" id="lnone">None</button></div>
  <h3 style="margin-top:14px">2️⃣ Skills / themes</h3><div>${Object.entries(SKILLS).map(([k,v])=>`<label class="chk"><input type="checkbox" name="qs" value="${k}" checked>${v} <span class="muted small">(${MCQS.filter(q=>q.s===k).length})</span></label>`).join('')}</div>
  <div class="row" style="margin-top:6px"><button class="btn sm" id="sall">All</button><button class="btn sm" id="snone">None</button></div>
  <h3 style="margin-top:14px">3️⃣ Options</h3><div class="row"><label class="chk">Questions: <select id="qn" style="border:0;background:transparent;font-weight:700"><option>10</option><option selected>20</option><option>40</option><option value="999">All</option></select></label>
  <label class="chk"><input type="checkbox" id="qunseen"> Only unseen</label><label class="chk"><input type="checkbox" id="qmiss"> Only ones I missed</label><label class="chk"><input type="checkbox" id="qpuz"> 🧩 Lecture puzzles only</label></div>
  <div class="row" style="margin-top:14px"><button class="btn pri" id="qgo">▶️ Start quiz</button><button class="btn exam" id="qdrill">🎯 Drill My Weaknesses</button></div></div>`;
  if(S.quizHist.length){h+=`<div class="panel"><h3>🕘 Recent quizzes</h3>${S.quizHist.slice(-8).reverse().map(x=>`<div class="small">${new Date(x.ts).toLocaleString()} · ${esc(x.name)} → <b>${x.r}/${x.n}</b> (${pct(x.r/x.n)})</div>`).join('')}</div>`}
  $('#main').innerHTML=h;
  const setAll=(n,v)=>$$(`input[name=${n}]`).forEach(i=>i.checked=v);
  $('#lall').onclick=()=>setAll('ql',true);$('#lnone').onclick=()=>setAll('ql',false);$('#sall').onclick=()=>setAll('qs',true);$('#snone').onclick=()=>setAll('qs',false);
  $('#qgo').onclick=()=>{const ls=$$('input[name=ql]:checked').map(i=>i.value),ss=$$('input[name=qs]:checked').map(i=>i.value);
    let pool=MCQS.filter(q=>ls.includes(q.lec)&&ss.includes(q.s));
    if($('#qunseen').checked)pool=pool.filter(q=>!S.stats[q.id]);
    if($('#qmiss').checked)pool=pool.filter(q=>S.mistakes.includes(q.id));
    if($('#qpuz').checked)pool=pool.filter(q=>q.pz);
    if(!pool.length){toast('No questions match those filters');return}
    startQuiz(shuffle(pool.map(q=>q.id)).slice(0,+$('#qn').value),'Custom quiz')};
  $('#qdrill').onclick=drill;
}
function startQuiz(ids,name){QZ={ids,i:0,r:0,name,log:[]};location.hash='quiz';setTimeout(renderQ,0)}
function renderQ(){
  if(!QZ)return renderQuizSetup();
  if(QZ.i>=QZ.ids.length)return renderQEnd();
  const q=QBYID[QZ.ids[QZ.i]];const L=LEC[q.lec];
  const order=q._ord=shuffle([0,1,2,3].slice(0,q.o.length));
  let h=`<div class="panel qcard"><div class="row"><span class="pill">${L.em} Lecture ${L.n}</span><span class="pill acc">${SKILLS[q.s]}</span>${q.pz?'<span class="pill exam">🧩 Lecture puzzle</span>':''}<span class="spacer"></span><span class="small muted">${QZ.i+1}/${QZ.ids.length} · ✅ ${QZ.r}</span></div>
  <div class="progressline" style="margin-top:8px"><i style="width:${QZ.i/QZ.ids.length*100}%"></i></div>
  <div class="qtext">${q.q}</div><div id="opts">${order.map((oi,k)=>`<button class="opt" data-oi="${oi}"><span class="lt">${'ABCD'[k]}</span><span><span>${q.o[oi]}</span><div class="why">${q.e[oi]}</div></span></button>`).join('')}</div>
  <div class="row" style="margin-top:10px"><button class="btn" id="qquit">⏹ End quiz</button><span class="spacer"></span><button class="btn pri" id="qnext" style="display:none">Next →</button></div></div>`;
  $('#main').innerHTML=h;
  $$('.opt').forEach(b=>b.onclick=()=>{const oi=+b.dataset.oi;const ok=oi===q.a;recordAnswer(q.id,ok);if(ok)QZ.r++;QZ.log.push({id:q.id,pick:oi,ok});
    $('#opts').classList.add('answered');$$('.opt').forEach(x=>{x.disabled=true;const xi=+x.dataset.oi;if(xi===q.a){x.classList.add('right');$('.why',x).innerHTML='✅ <b>Why this is correct:</b> '+q.e[xi]}else{if(xi===oi)x.classList.add('wrong');$('.why',x).innerHTML='❌ <b>Why it\'s wrong:</b> '+q.e[xi]}});
    $('#qnext').style.display='';$('#qnext').focus()});
  $('#qnext').onclick=()=>{QZ.i++;renderQ();window.scrollTo(0,0)};
  $('#qquit').onclick=()=>{QZ.ids=QZ.ids.slice(0,QZ.i+($('#opts').classList.contains('answered')?1:0));renderQEnd()};
}
function recordAnswer(id,ok){const s=S.stats[id]||(S.stats[id]={r:0,w:0});ok?s.r++:s.w++;s.last=ok;s.ts=Date.now();
  if(!ok&&!S.mistakes.includes(id))S.mistakes.push(id);if(ok&&s.r>=2&&s.last)S.mistakes=S.mistakes.filter(x=>x!==id);save()}
function renderQEnd(){
  const n=QZ.log.length;if(n)S.quizHist.push({ts:Date.now(),name:QZ.name,r:QZ.r,n});save();
  const bySkill={};QZ.log.forEach(l=>{const s=QBYID[l.id].s;bySkill[s]=bySkill[s]||{r:0,n:0};bySkill[s].n++;if(l.ok)bySkill[s].r++});
  let h=`<div class="panel"><h1>🏁 ${esc(QZ.name)} complete</h1><div class="scorebig">${QZ.r}/${n} <span class="muted" style="font-size:1rem">${n?pct(QZ.r/n):''}</span></div>
  ${Object.entries(bySkill).map(([s,v])=>barHTML(SKILLS[s],v.r/v.n,`${v.r}/${v.n}`)).join('')}
  <div class="row" style="margin-top:12px"><button class="btn pri" data-go="dash">📉 Weakness Analysis</button><button class="btn exam" id="dr">🎯 Drill My Weaknesses</button><button class="btn" id="again">🔁 New quiz</button></div></div>`;
  const wrong=QZ.log.filter(l=>!l.ok);
  if(wrong.length){h+=`<div class="panel"><h3>❌ Review your misses</h3>${wrong.map(l=>mistakeHTML(QBYID[l.id],l.pick)).join('')}</div>`}
  $('#main').innerHTML=h;bindGo();$('#dr').onclick=drill;$('#again').onclick=()=>{QZ=null;renderQuizSetup()};QZ=null;renderNav();
}
function mistakeHTML(q,pick){return `<div class="mistake"><div class="row"><span class="pill">${LEC[q.lec].em} L${LEC[q.lec].n}</span><span class="pill acc">${SKILLS[q.s]}</span></div><div style="margin:6px 0"><b>${q.q}</b></div>
 ${pick!==undefined&&pick!==q.a?`<div>❌ You chose: ${q.o[pick]}<div class="small muted">${q.e[pick]}</div></div>`:''}<div>✅ Correct: <b>${q.o[q.a]}</b><div class="small">${q.e[q.a]}</div></div></div>`}
function barHTML(label,v,txt){return `<div class="bar"><div>${label}</div><div class="track"><i style="width:${v===null?0:Math.max(3,v*100)}%;background:${colorFor(v)}"></i></div><div class="v">${txt}</div></div>`}

/* ================= WEAKNESS DASHBOARD ================= */
function weakAreas(){
  const lecs=LECTURES.map(L=>({k:L.id,label:L.em+' L'+L.n+' '+L.short,st:qStats(q=>q.lec===L.id)}));
  const sk=Object.keys(SKILLS).map(k=>({k,label:SKILLS[k],st:qStats(q=>q.s===k)}));
  const rank=a=>a.filter(x=>x.st.att>=3).sort((a,b)=>a.st.acc-b.st.acc);
  return{lecs,sk,wl:rank(lecs).filter(x=>x.st.acc<.8).slice(0,3),ws:rank(sk).filter(x=>x.st.acc<.8).slice(0,3)};
}
function drill(){
  const W=weakAreas();const wlk=W.wl.map(x=>x.k),wsk=W.ws.map(x=>x.k);
  let pool=new Set(S.mistakes.filter(id=>QBYID[id]));
  MCQS.forEach(q=>{const s=S.stats[q.id];const weakQ=!s||s.r<=s.w;if((wlk.includes(q.lec)||wsk.includes(q.s))&&weakQ)pool.add(q.id)});
  if(!pool.size){toast('🎉 No weak areas detected yet — do a few quizzes first!');return}
  const missed=shuffle(S.mistakes.filter(id=>QBYID[id]));const rest=shuffle([...pool].filter(id=>!missed.includes(id)));
  startQuiz([...missed,...rest].slice(0,15),'🎯 Weakness drill');
}
function renderDash(){
  const W=weakAreas();const all=qStats(()=>true);
  let h=`<div class="panel"><h1>📉 Weakness Analysis</h1><div class="statbox"><div><span class="small muted">Overall accuracy</span><b>${pct(all.acc)}</b></div><div><span class="small muted">Attempts</span><b>${all.att}</b></div><div><span class="small muted">Unique Qs seen</span><b>${all.seen}/${all.tot}</b></div><div><span class="small muted">Open mistakes</span><b>${S.mistakes.length}</b></div></div>
  <div class="row" style="margin-top:12px"><button class="btn exam" id="dr">🎯 Drill My Weaknesses</button><button class="btn" data-go="quiz">🎯 Custom quiz</button><button class="btn sm" id="rst">🗑️ Reset quiz stats</button></div></div>`;
  h+=`<div class="panel" style="border-left:5px solid var(--exam)"><h2>🚨 Auto-detected weak spots</h2>`;
  if(!W.wl.length&&!W.ws.length)h+=`<div class="muted">${all.att<6?'Not enough data yet → answer at least ~3 questions per area to unlock detection.':'🎉 No area below 80% right now. Keep it up!'}</div>`;
  else{h+=`<div class="grid g2"><div><h3>Lowest lectures</h3>${W.wl.map(x=>`<div>🔻 <a href="#${x.k}">${x.label}</a> → <b>${pct(x.st.acc)}</b> <span class="muted small">(${x.st.att} attempts)</span></div>`).join('')||'<span class="muted">—</span>'}</div>
    <div><h3>Lowest skills</h3>${W.ws.map(x=>`<div>🔻 ${x.label} → <b>${pct(x.st.acc)}</b> <span class="muted small">(${x.st.att})</span></div>`).join('')||'<span class="muted">—</span>'}</div></div>`;
    const tip=W.wl.length?LEC[W.wl[0].k]:null;if(tip)h+=`<div class="dinfo" style="margin-top:10px">💡 Suggested action → reopen <a href="#${tip.id}">${tip.em} Lecture ${tip.n}</a>, switch to 🔬 Deep-Dive, then run the drill.</div>`}
  h+=`</div><div class="grid g2"><div class="panel"><h2>📚 Accuracy by lecture</h2>${W.lecs.map(x=>barHTML(x.label,x.st.acc,x.st.att?`${pct(x.st.acc)}`:'—')).join('')}</div>
  <div class="panel"><h2>🧠 Accuracy by skill / theme</h2>${W.sk.map(x=>barHTML(x.label,x.st.acc,x.st.att?`${pct(x.st.acc)}`:'—')).join('')}</div></div>
  <div class="panel"><h2>🗂 Concept-card mastery</h2>${LECTURES.map(L=>barHTML(L.em+' L'+L.n+' '+L.short,lecCardPct(L),pct(lecCardPct(L)))).join('')}</div>
  <div class="panel"><h2>📒 Mistake log (${S.mistakes.length})</h2><div class="small muted">A question leaves the log once you get it right twice.</div>${S.mistakes.slice().reverse().map(id=>QBYID[id]?mistakeHTML(QBYID[id]):'').join('')||'<div class="muted">No mistakes logged 🎉</div>'}</div>`;
  if(S.examHist.length)h+=`<div class="panel"><h2>📝 Exam simulator history</h2>${S.examHist.slice().reverse().map(x=>`<div>${new Date(x.ts).toLocaleString()} · ${x.paper} → A ${x.a??'—'}/40 · B ${x.b??'—'}/30 · C ${x.c??'—'}/30</div>`).join('')}</div>`;
  $('#main').innerHTML=h;bindGo();$('#dr').onclick=drill;
  $('#rst').onclick=()=>{if(confirm('Reset all MCQ stats and the mistake log?')){S.stats={};S.mistakes=[];S.quizHist=[];save();renderDash();renderNav()}};
}

/* ================= EXAM SIMULATOR ================= */
let EX=null;
function renderExamHome(){
  let h=`<div class="panel hero"><h1>📝 Exam Simulator & Essay Planner</h1><div class="muted">Mirrors the HKMU paper format announced in Lecture 10. Pick a mock paper, then work through each part.</div></div>
  <div class="panel"><h3>Choose a paper</h3><div class="row"><button class="btn pri" data-p="1">📄 Mock Paper 1</button><button class="btn pri" data-p="2">📄 Mock Paper 2</button><button class="btn exam" data-p="r">🎲 Random paper</button></div>
  <div class="small muted" style="margin-top:8px">Part A draws 20 fresh MCQs (2 per lecture). Parts B and C come from a bank of ${SQS.length} short and ${LQS.length} long questions with rubrics.</div></div>
  <div class="panel"><h3>✍️ Exam technique cheatsheet</h3><ul>
  <li><b>Part A</b> → 20 × 2 marks, no negative marking stated → never leave blanks. Watch for "NOT/EXCEPT" stems and researcher↔study swaps.</li>
  <li><b>Part B</b> → only the <b>first three</b> answers are marked. Typical 10-mark recipe: define (2–3) → explain mechanism (3) → classic study with name/year/result (2–3) → apply to the scenario (2).</li>
  <li><b>Part C</b> → only the <b>first</b> essay is marked. Use the planner: thesis → 2–3 theories → evidence → evaluation (limits, culture, duplex mind) → real-life application → conclusion.</li>
  <li>🔗 Link back to the course's recurring themes: <b>duplex mind</b>, <b>the long road to social acceptance</b>, <b>nature says go, culture says stop</b>, <b>inner processes serve interpersonal functions</b>.</li></ul></div>`;
  $('#main').innerHTML=h;
  $$('[data-p]').forEach(b=>b.onclick=()=>startExam(b.dataset.p));
}
function startExam(p){
  const lecIds=LECTURES.map(L=>L.id);let mcq=[];lecIds.forEach(l=>mcq.push(...shuffle(MCQS.filter(q=>q.lec===l&&!q.pz)).slice(0,2)));mcq=shuffle(mcq).map(q=>q.id);
  let sq,lq,name;
  if(p==='1'){sq=SQS.slice(0,6);lq=LQS.slice(0,2);name='Mock Paper 1'}else if(p==='2'){sq=SQS.slice(6,12);lq=LQS.slice(2,4);name='Mock Paper 2'}else{sq=shuffle(SQS).slice(0,6);lq=shuffle(LQS).slice(0,2);name='Random Paper'}
  EX={name,mcq,sq,lq,ans:{},a:null,b:null,c:null,bsel:[],csel:null,t0:Date.now()};renderExam('A');
}
function examTabs(cur){return `<div class="tabs">${['A','B','C'].map(p=>`<button class="${cur===p?'on':''}" data-part="${p}">Part ${p} ${EX[p.toLowerCase()]!==null?'✅':''}</button>`).join('')}<button data-part="X">🏁 Finish</button><span class="pill" id="clock" style="align-self:center"></span></div>`}
function tickClock(){const el=$('#clock');if(!el||!EX)return;const s=Math.floor((Date.now()-EX.t0)/1000);el.textContent='⏱ '+Math.floor(s/60)+':'+String(s%60).padStart(2,'0');setTimeout(tickClock,1000)}
function renderExam(part){
  if(!EX)return renderExamHome();let h=`<div class="panel"><h1>📝 ${EX.name}</h1></div>`+examTabs(part);
  if(part==='A'){h+=`<div class="panel"><h2>Part A · 40 marks</h2><div class="muted">20 MCQs × 2 marks. Answer ALL.</div></div>`;
    EX.mcq.forEach((id,i)=>{const q=QBYID[id];h+=`<div class="examq" id="ea${i}"><b>${i+1}.</b> ${q.q}<div class="mini">${q.o.map((o,k)=>`<label><input type="radio" name="a${i}" value="${k}" ${EX.ans[id]===k?'checked':''} ${EX.a!==null?'disabled':''}> ${'ABCD'[k]}. ${o}</label>`).join('')}</div><div class="fb"></div></div>`});
    h+=`<div class="row"><button class="btn pri" id="subA" ${EX.a!==null?'disabled':''}>✅ Submit Part A</button><span id="resA" class="scorebig">${EX.a!==null?EX.a+'/40':''}</span></div>`;}
  if(part==='B'){h+=`<div class="panel"><h2>Part B · 30 marks</h2><div class="muted">Choose <b>THREE</b> of the six questions (10 marks each). Tick to select, write your answer, then self-mark with the rubric.</div></div>`;
    EX.sq.forEach((q,i)=>{const sel=EX.bsel.includes(i);h+=`<div class="examq ${sel?'sel':''}"><label class="row" style="cursor:pointer"><input type="checkbox" class="bpick" data-i="${i}" ${sel?'checked':''} style="width:20px;height:20px"> <b>Q${i+1}.</b> <span class="pill">${LEC[q.l].em} L${LEC[q.l].n}</span> <span class="pill">10 marks</span></label><div style="margin-top:6px">${q.q}</div>
      ${sel?`<textarea class="txt" data-bans="${i}" placeholder="Write your answer…" style="margin-top:8px">${esc(EX.ans['b'+i]||'')}</textarea>
      <button class="btn sm" data-rub="${i}" style="margin-top:6px">📏 Show rubric & self-mark</button><div class="rubric" id="rub${i}" style="display:${EX.ans['rb'+i]?'block':'none'};margin-top:8px">${q.rub.map((r,k)=>`<label><input type="checkbox" data-rk="${i}-${k}" data-m="${r[1]}" ${(EX.ans['rk'+i]||[]).includes(k)?'checked':''}><span>${r[0]} <b class="pill good">${r[1]} mk</b></span></label>`).join('')}
      <div class="small" style="margin-top:8px"><b>🗝 Model key points:</b><ul>${q.key.map(k=>`<li>${k}</li>`).join('')}</ul></div><b>Self-score: <span id="bs${i}">0</span>/10</b></div>`:''}</div>`});
    h+=`<div class="row"><button class="btn pri" id="subB">✅ Save Part B score</button><span class="scorebig">${EX.b!==null?EX.b+'/30':''}</span></div>`;}
  if(part==='C'){h+=`<div class="panel"><h2>Part C · 30 marks</h2><div class="muted">Choose <b>ONE</b> essay. Use the structured planner, then compare with the model outline & marking criteria.</div></div>`;
    EX.lq.forEach((q,i)=>{const sel=EX.csel===i;h+=`<div class="examq ${sel?'sel':''}"><label class="row" style="cursor:pointer"><input type="radio" name="cpick" class="cpick" data-i="${i}" ${sel?'checked':''} style="width:20px;height:20px"> <b>Essay ${i+1}.</b> <span class="pill">30 marks</span></label><div style="margin-top:6px">${q.q}</div>
     ${sel?`<div class="planner">${['🎯 Thesis / direct answer','📘 Theory 1 + definition','📗 Theory 2 + definition','🔬 Classic studies (name, year, finding)','⚖️ Evaluation (limits, culture, duplex mind)','🌏 Real-life application (HK / scenario)','🏁 Conclusion'].map((l,k)=>`<label>${l}</label><textarea class="txt" data-cp="${k}">${esc((EX.ans.cp||[])[k]||'')}</textarea>`).join('')}</div>
     <button class="btn sm" id="showModel" style="margin-top:8px">📏 Show model outline & marking criteria</button>
     <div id="model" style="display:${EX.ans.cm?'block':'none'};margin-top:10px"><div class="panel" style="margin:0 0 10px"><h3>🗺 Model essay outline</h3><ol>${q.outline.map(o=>`<li>${o}</li>`).join('')}</ol><h3>🔗 Theory-linking tips</h3><ul>${q.links.map(o=>`<li>${o}</li>`).join('')}</ul></div>
     <div class="panel" style="margin:0"><h3>🏅 Marking criteria</h3><div class="tblwrap"><table class="cmp"><thead><tr><th>Band</th><th>Marks</th><th>What it looks like</th></tr></thead><tbody>${LQ_BANDS.map(b=>`<tr><td>${b[0]}</td><td>${b[1]}</td><td>${b[2]}</td></tr>`).join('')}</tbody></table></div>
     <div class="ctrl"><label>Self-score</label><input type="range" min="0" max="30" value="${EX.ans.cs||15}" id="cslider"><b id="csv">${EX.ans.cs||15}/30</b></div></div></div>`:''}</div>`});
    h+=`<div class="row"><button class="btn pri" id="subC">✅ Save Part C score</button><span class="scorebig">${EX.c!==null?EX.c+'/30':''}</span></div>`;}
  if(part==='X'){const tot=(EX.a||0)+(EX.b||0)+(EX.c||0);h+=`<div class="panel"><h2>🏁 Result</h2><div class="scorebig">${tot}/100</div><div>Part A: ${EX.a??'—'}/40 · Part B: ${EX.b??'—'}/30 · Part C: ${EX.c??'—'}/30</div>
    <div class="row" style="margin-top:10px"><button class="btn pri" id="saveEx">💾 Save to history</button><button class="btn" data-go="dash">📉 Weakness Analysis</button><button class="btn" id="newEx">🔁 New paper</button></div></div>`}
  $('#main').innerHTML=h;bindGo();tickClock();
  $$('[data-part]').forEach(b=>b.onclick=()=>{renderExam(b.dataset.part);window.scrollTo(0,0)});
  if(part==='A'){$$('.examq input[type=radio]').forEach(r=>r.onchange=()=>{const i=+r.name.slice(1);EX.ans[EX.mcq[i]]=+r.value});
    const sb=$('#subA');if(sb)sb.onclick=()=>{const un=EX.mcq.filter(id=>EX.ans[id]===undefined).length;if(un&&!confirm(un+' unanswered. Submit anyway?'))return;let sc=0;
      EX.mcq.forEach((id,i)=>{const q=QBYID[id];const p=EX.ans[id];const ok=p===q.a;if(ok)sc+=2;if(p!==undefined)recordAnswer(id,ok);});EX.a=sc;renderExam('A');toast('Part A: '+sc+'/40')};
    if(EX.a!==null)EX.mcq.forEach((id,i)=>{const q=QBYID[id];const p=EX.ans[id];const el=$('#ea'+i);$$('.mini label',el).forEach((lb,k)=>{if(k===q.a)lb.style.background='var(--good-soft)';else if(k===p)lb.style.background='var(--bad-soft)'});$('.fb',el).innerHTML=(p===q.a?'✅ ':'❌ ')+q.e[q.a]})}
  if(part==='B'){$$('.bpick').forEach(c=>c.onchange=()=>{const i=+c.dataset.i;if(c.checked){if(EX.bsel.length>=3){c.checked=false;toast('⚠️ Only THREE — only the first three are marked!');return}EX.bsel.push(i)}else EX.bsel=EX.bsel.filter(x=>x!==i);renderExam('B')});
    $$('[data-bans]').forEach(t=>t.oninput=()=>EX.ans['b'+t.dataset.bans]=t.value);
    const upd=i=>{let s=0;const ks=[];$$(`[data-rk^="${i}-"]`).forEach(c=>{if(c.checked){s+=+c.dataset.m;ks.push(+c.dataset.rk.split('-')[1])}});s=Math.min(10,s);EX.ans['rk'+i]=ks;EX.ans['bs'+i]=s;const o=$('#bs'+i);if(o)o.textContent=s};
    $$('[data-rub]').forEach(b=>b.onclick=()=>{const i=b.dataset.rub;EX.ans['rb'+i]=1;$('#rub'+i).style.display='block';upd(i)});
    $$('[data-rk]').forEach(c=>c.onchange=()=>upd(c.dataset.rk.split('-')[0]));EX.bsel.forEach(i=>{if(EX.ans['rb'+i])upd(i)});
    $('#subB').onclick=()=>{if(EX.bsel.length<3)toast('ℹ️ You picked fewer than 3 questions');EX.b=EX.bsel.reduce((a,i)=>a+(EX.ans['bs'+i]||0),0);renderExam('B')}}
  if(part==='C'){$$('.cpick').forEach(c=>c.onchange=()=>{EX.csel=+c.dataset.i;EX.ans.cp=[];EX.ans.cm=0;renderExam('C')});
    $$('[data-cp]').forEach(t=>t.oninput=()=>{EX.ans.cp=EX.ans.cp||[];EX.ans.cp[+t.dataset.cp]=t.value});
    const sm=$('#showModel');if(sm)sm.onclick=()=>{EX.ans.cm=1;$('#model').style.display='block'};
    const sl=$('#cslider');if(sl)sl.oninput=()=>{EX.ans.cs=+sl.value;$('#csv').textContent=sl.value+'/30'};
    $('#subC').onclick=()=>{if(EX.csel===null){toast('Pick one essay first');return}EX.c=EX.ans.cs??15;renderExam('C')}}
  if(part==='X'){$('#saveEx').onclick=()=>{S.examHist.push({ts:Date.now(),paper:EX.name,a:EX.a,b:EX.b,c:EX.c});save();toast('💾 Saved')};$('#newEx').onclick=()=>{EX=null;renderExamHome()}}
}

/* ================= CHEAT SHEET ================= */
function renderCheat(){
  const col={y:'🟨 Key Definition',r:'🟥 Exam Focus',b:'🟦 Review Again'};
  let h=`<div class="panel"><h1>⭐ My Highlighted Cheat Sheet</h1><div class="muted">Everything you highlighted, starred or annotated, grouped by lecture. Print-friendly → use your browser's Print / Save as PDF.</div>
  <div class="row" style="margin-top:10px"><label class="chk"><input type="checkbox" class="cf" value="y" checked>🟨 Key Definition</label><label class="chk"><input type="checkbox" class="cf" value="r" checked>🟥 Exam Focus</label><label class="chk"><input type="checkbox" class="cf" value="b" checked>🟦 Review Again</label><label class="chk"><input type="checkbox" class="cf" value="s" checked>⭐ Starred</label><label class="chk"><input type="checkbox" class="cf" value="n" checked>📝 Notes</label><button class="btn sm" onclick="print()">🖨️ Print</button></div></div><div id="cheatBody"></div>`;
  $('#main').innerHTML=h;
  const draw=()=>{const on=$$('.cf:checked').map(c=>c.value);let b='';let any=false;
    LECTURES.forEach(L=>{let items='';
      L.cards.forEach(c=>{const hs=S.hl.filter(x=>x.card===c.id&&on.includes(x.c));const st=on.includes('s')&&S.star[c.id];const nt=on.includes('n')&&S.notes[c.id];
        if(!hs.length&&!st&&!nt)return;
        items+=`<div style="margin:10px 0"><b><a href="#${L.id}/${c.id}">${c.t}</a></b>${c.x?' <span class="pill exam">🎯</span>':''}`;
        if(st)items+=`<div class="cheatitem s">⭐ ${c.k}</div>`;
        hs.forEach(x=>items+=`<div class="cheatitem ${x.c}"><span class="small muted">${col[x.c]}</span><br>“${esc(x.text)}”</div>`);
        if(nt)items+=`<div class="cheatitem n">📝 ${esc(S.notes[c.id])}</div>`;items+='</div>'});
      if(items){any=true;b+=`<div class="panel cheatgroup" style="border-top:4px solid ${L.col}"><h2>${L.em} Lecture ${L.n} · ${L.title}</h2>${items}</div>`}});
    $('#cheatBody').innerHTML=any?b:`<div class="panel muted">Nothing here yet → open a lecture, select text in a concept card and choose a colour, or tap ⭐ / 📝 on any card.</div>`};
  $$('.cf').forEach(c=>c.onchange=draw);draw();
}

/* ================= INIT ================= */
function setTop(){document.documentElement.style.setProperty('--toph',$('#topbar').offsetHeight+'px')}
function init(){
  setupHl();applyPrefs();setTop();window.addEventListener('resize',setTop);
  $('#burger').onclick=()=>document.body.classList.toggle('navopen');$('#scrim').onclick=()=>document.body.classList.remove('navopen');
  $$('#modeSeg button').forEach(b=>b.onclick=()=>{S.mode=b.dataset.mode;save();applyPrefs();toast(S.mode==='cram'?'⚡ Quick Cram: takeaways + tables only':'🔬 Deep-Dive: full explanations')});
  $('#examBtn').onclick=()=>{S.examOnly=!S.examOnly;save();applyPrefs();toast(S.examOnly?'🎯 Showing exam-focus cards only':'Showing all cards')};
  $('#themeBtn').onclick=()=>{S.theme=S.theme==='dark'?'light':'dark';save();applyPrefs()};
  let st;$('#search').oninput=e=>{clearTimeout(st);const v=e.target.value;st=setTimeout(()=>{if(v.trim().length>=2)location.hash='search/'+encodeURIComponent(v);else if(location.hash.startsWith('#search'))location.hash='home'},250)};
  window.addEventListener('hashchange',()=>{if(location.hash==='#quiz'&&QZ){renderQ();renderNav();return}route()});
  if(location.hash==='#quiz')location.hash='';route();
}
document.addEventListener('DOMContentLoaded',init);
