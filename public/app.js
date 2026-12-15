const $=id=>document.getElementById(id);
const KEY='estudio-ia-projects-v1';
let projects=loadProjects(), activeId=null, activeProject=null;
function loadProjects(){try{return JSON.parse(localStorage.getItem(KEY)||'[]')}catch{return[]}}
function persist(){localStorage.setItem(KEY,JSON.stringify(projects));renderProjects()}
function toast(msg){const el=$('toast');el.textContent=msg;el.classList.add('show');setTimeout(()=>el.classList.remove('show'),2400)}
function esc(s=''){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function renderProjects(){
 $('count').textContent=`${projects.length} ${projects.length===1?'projeto':'projetos'}`;
 $('projects').innerHTML=projects.length?projects.slice().reverse().map(p=>`<div class="project-item"><div><strong>${esc(p.topic)}</strong><small>${new Date(p.updatedAt).toLocaleString('pt-BR')} · ${esc(p.formatLabel)} · ${esc(p.status||'Rascunho')}</small></div><button data-open="${p.id}">Abrir</button></div>`).join(''):'<div class="empty">Seus projetos criados aparecerão aqui.</div>';
 document.querySelectorAll('[data-open]').forEach(b=>b.addEventListener('click',()=>openProject(b.dataset.open)));
}
function showWorkspace(p){activeProject=p;activeId=p.id;$('workspace').classList.remove('hidden');$('projectTitle').textContent=p.topic;$('status').textContent=(p.status||'RASCUNHO').toUpperCase();$('statusText').textContent=p.statusText||'Projeto salvo neste aparelho.';$('progress').querySelector('span').style.width=p.script?'35%':'5%';if(p.script){$('result').classList.remove('hidden');renderResult(p)}else{$('result').classList.add('hidden')}}
function openProject(id){const p=projects.find(x=>x.id===id);if(p){showWorkspace(p);$('workspace').scrollIntoView({behavior:'smooth',block:'start'})}}
function renderResult(p){
 $('scriptTab').innerHTML=`<h3>${esc(p.script.title||'Roteiro')}</h3><p><b>ABERTURA</b><br>${esc(p.script.hook||'')}</p><p><b>NARRAÇÃO</b><br>${esc(p.script.narration||'')}</p><p><b>ENCERRAMENTO</b><br>${esc(p.script.ending||'')}</p>`;
 $('scenesTab').innerHTML=(p.script.scenes||[]).map((s,i)=>`<div class="scene"><b>CENA ${i+1} · ${esc(s.duration||'')}</b><h3>${esc(s.title||'')}</h3><p><b>Visual:</b> ${esc(s.visual||'')}</p><p><b>Narração:</b> ${esc(s.voiceover||'')}</p><p><b>Som:</b> ${esc(s.audio||'')}</p></div>`).join('');
}
function formatName(v){return ({youtube:'YouTube tradicional',shorts:'YouTube Shorts',tiktok:'TikTok',reels:'Instagram Reels',facebook:'Facebook'})[v]||v}
$('createBtn').addEventListener('click',async()=>{
 const topic=$('topic').value.trim();if(topic.length<4){toast('Informe um tema com pelo menos 4 caracteres.');return}
 const format=$('format').value,duration=$('duration').value;
 const p={id:crypto.randomUUID(),topic,format,formatLabel:formatName(format),duration,status:'Preparando',statusText:'Projeto criado. Solicitando roteiro à inteligência artificial...',createdAt:new Date().toISOString(),updatedAt:new Date().toISOString(),script:null};
 projects.push(p);persist();showWorkspace(p);$('createBtn').disabled=true;$('createBtn').textContent='PRODUZINDO ROTEIRO...';
 try{
  const r=await fetch('/api/generate',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({topic,format,duration})});
  const data=await r.json();if(!r.ok)throw new Error(data.error||'Não foi possível gerar o roteiro.');
  p.script=data.script;p.status='Roteiro gerado';p.statusText='Roteiro criado pela IA. As próximas etapas serão integradas progressivamente.';p.updatedAt=new Date().toISOString();persist();showWorkspace(p);toast('Roteiro gerado e projeto salvo!');
 }catch(e){
  p.status='Aguardando integração';p.statusText=e.message.includes('Failed to fetch')?'O projeto foi salvo. A geração por IA ainda não está conectada neste endereço.':'O projeto foi salvo, mas a IA ainda não está disponível: '+e.message;
  p.updatedAt=new Date().toISOString();persist();showWorkspace(p);toast('Projeto salvo. Integração de IA pendente.');
 }finally{$('createBtn').disabled=false;$('createBtn').innerHTML='✦ INICIAR PRODUÇÃO <span>→</span>'}
});
document.querySelectorAll('.tab').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('.tab').forEach(x=>x.classList.toggle('active',x===b));$('scriptTab').classList.toggle('hidden',b.dataset.tab!=='script');$('scenesTab').classList.toggle('hidden',b.dataset.tab!=='scenes')}));
$('copyBtn').addEventListener('click',async()=>{if(!activeProject?.script)return;const s=activeProject.script;const text=`${s.title}\n\nABERTURA\n${s.hook}\n\nNARRAÇÃO\n${s.narration}\n\nENCERRAMENTO\n${s.ending}\n\nCENAS\n${(s.scenes||[]).map((x,i)=>`Cena ${i+1}: ${x.title}\nVisual: ${x.visual}\nNarração: ${x.voiceover}`).join('\n\n')}`;try{await navigator.clipboard.writeText(text);toast('Roteiro copiado!')}catch{toast('Não foi possível copiar neste navegador.')}});
$('saveBtn').addEventListener('click',()=>{if(!activeProject)return;activeProject.updatedAt=new Date().toISOString();projects=projects.map(p=>p.id===activeId?activeProject:p);persist();toast('Projeto salvo!')});
renderProjects();
if('serviceWorker'in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('/sw.js').catch(()=>{}));
