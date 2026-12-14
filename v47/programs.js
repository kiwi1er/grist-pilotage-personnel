// One settings record per programme. Project and task IDs remain unchanged.
const programKey='pm_program_v45_', demoKey='pm-programs-v47'
let programs=[], currentProgram='', programView='board', referee='', expandedGroups=new Set()
function readPrograms(rows){
  programs=state.demo?JSON.parse(localStorage.getItem(demoKey)||'[]'):rows.filter(r=>String(r.Key).startsWith(programKey)).flatMap(r=>{
    try{return [{...JSON.parse(r.Value),id:r.Key,row:r.id,original:r.Value}]}catch(e){console.warn('Programme illisible',r.id);return []}
  })
  if(currentProgram&&!selectedProgram())resetProgram()
}
function selectedProgram(){return programs.find(p=>p.id===currentProgram&&!p.archived)}
function resetProgram(){currentProgram='';referee='';programView='board';expandedGroups.clear()}
function pickProgram(id){
  resetProgram();currentProgram=id;state.project='';state.kanbanClosedLimit={};refresh()
}
function programProjects(){
  const p=state.view==='kanban'&&selectedProgram()
  return state.projects.filter(x=>!p||p.members[x.id]&&(!referee||p.members[x.id].ref===referee))
}
function programOptions(list,value){
  return list.map(([k,label])=>'<option value="'+esc(k)+'" '+(k===value?'selected':'')+'>'+esc(label)+'</option>').join('')
}
function programEditor(id){
  const old=programs.find(p=>p.id===id),p=old||{name:'',mode:'group',members:{}}
  const dialog=$('program-dialog'),form=$('program-form')
  const rows=state.projects.map(x=>{
    const m=p.members[x.id],owner=programs.find(y=>y!==old&&!y.archived&&y.members[x.id])
    return '<div class="member" data-project="'+x.id+'"><label><input type="checkbox" '+(m?'checked ':'')+(owner?'disabled':'')+'> '+esc(x.Name)+(owner?' · '+esc(owner.name):'')+'</label>'+
      ['ref','team'].map((k,i)=>'<input aria-label="'+(i?'Contributeurs':'Référent')+' · '+esc(x.Name)+'" value="'+esc(m&&m[k])+'">').join('')+'</div>'
  }).join('')
  form.innerHTML='<h2>'+(old?'Fiche du programme':'Nouveau programme')+'</h2><label>Nom du programme<input name="titleField" required maxlength="100" value="'+esc(p.name)+'"></label>'+
    '<label>Affichage dans le Kanban général<select name="mode">'+programOptions([['group','Regrouper par colonne'],['all','Afficher tous les tickets'],['hide','Masquer les tickets']],p.mode)+'</select></label>'+
    '<p>La sélection du programme affiche toujours ses tickets individuels.</p>'+
    (old?'<label><input type="checkbox" name="archived" '+(p.archived?'checked':'')+'> Archiver le programme uniquement · Les projets et tickets restent accessibles individuellement.</label>':'')+
    '<div class="member"><b>Projets à inclure</b><b>Référent</b><b>Contributeurs</b></div>'+rows+
    '<p role="alert"></p><button class="btn primary">Enregistrer</button> <button type="button" class="btn" onclick="this.closest(\'dialog\').close()">Annuler</button>'
  form.onsubmit=async e=>{
    e.preventDefault()
    const submit=form.querySelector('button')
    if(submit.disabled)return
    submit.disabled=true
    try{
      const data={name:form.elements.titleField.value.trim(),mode:form.elements.mode.value,archived:!!form.elements.archived?.checked,members:{...p.members}}
      if(!data.name||programs.some(x=>x!==old&&normKey(x.name)===normKey(data.name)))throw Error('Choisissez un nom distinct.')
      for(const row of form.querySelectorAll('.member[data-project]')){
        const [check,ref,team]=row.querySelectorAll('input'),key=row.dataset.project
        if(check.checked&&!check.disabled)data.members[key]={ref:ref.value.trim(),team:team.value.trim()}
        else if(check.disabled&&check.checked&&!data.archived)throw Error('Un projet appartient déjà à un autre programme actif.')
        else if(!check.checked)delete data.members[key]
      }
      const key=id||programKey+Date.now()
      if(state.demo){
        localStorage.setItem(demoKey,JSON.stringify([...programs.filter(x=>x.id!==key),{...data,id:key}]))
      }else{
        const rows=records(await grist.docApi.fetchTable(TABLES.settings),settingMap()).filter(x=>String(x.Key).startsWith(programKey))
        if(rows.length!==programs.length||rows.some(r=>!programs.some(x=>x.id===r.Key&&x.original===r.Value)))throw Error('Les programmes ont changé. Rechargez avant de modifier.')
        await grist.docApi.applyUserActions([[old?'UpdateRecord':'AddRecord',TABLES.settings,old?Number(old.row):null,{Key:key,Value:JSON.stringify(data)}]])
      }
      dialog.close();resetProgram();currentProgram=data.archived?'':key;state.project=''
      await loadData();toast('Programme enregistré')
    }catch(error){if(dialog.open)form.querySelector('[role=alert]').textContent=error.message;else toast(error.message)}
    finally{submit.disabled=false}
  }
  dialog.showModal()
}
function programLate(t){return !isDone(t.Status)&&t.Due_Date&&day(t.Due_Date)<new Date().setHours(0,0,0,0)}
function ownerOf(t){return programs.find(p=>!p.archived&&p.members[t.Project_Id])}
function programBoard(ts){
  let p=selectedProgram()
  if(p&&state.project&&!p.members[state.project]){resetProgram();p=null}
  const active=programs.filter(x=>!x.archived),archived=programs.filter(x=>x.archived)
  let html='<label class="field-inline">Programme <select id="program-filter" onchange="pickProgram(this.value)">'+programOptions([['','Tous les programmes'],...active.map(x=>[x.id,x.name])],currentProgram)+'</select></label>'+
    '<button class="btn small" onclick="programEditor()">+ Programme</button>'
  if(archived.length)html+='<select aria-label="Programmes archivés" onchange="if(this.value)programEditor(this.value);this.value=\'\'">'+programOptions([['','Programmes archivés'],...archived.map(x=>[x.id,x.name])],'')+'</select>'
  if(p){
    const refs=[...new Set(Object.values(p.members).map(m=>m.ref).filter(Boolean))]
    html+='<button class="btn small" onclick="programEditor(currentProgram)">Fiche du programme</button>'
    if(refs.length)html+='<select aria-label="Référent" onchange="referee=this.value;state.project=\'\';refresh()">'+programOptions([['','Tous les référents'],...refs.map(r=>[r,r])],referee)+'</select>'
    html+='<select aria-label="Vue du programme" onchange="programView=this.value;renderKanban()">'+programOptions([['board','Tickets'],['matrix','Matrice'],['summary','Synthèse']],programView)+'</select>'
    const ids=new Set(programProjects().map(x=>String(x.id)))
    ts=ts.filter(t=>ids.has(String(t.Project_Id)))
  }else if(!state.project){
    for(const x of active.filter(x=>x.mode==='hide')){
      const hidden=ts.filter(t=>x.members[t.Project_Id]&&!isDone(t.Status))
      if(hidden.length)html+='<button class="btn small" onclick="pickProgram(programs['+programs.indexOf(x)+'].id)">'+esc(x.name)+' · '+hidden.length+' masqués · <span class="late">'+hidden.filter(t=>focusEnabled(t)&&programLate(t)).length+' en retard</span></button>'
    }
    ts=ts.filter(t=>ownerOf(t)?.mode!=='hide')
  }
  const report=p&&programView!=='board'
  if(report)html+='<button class="btn small" onclick="printProgram()">Imprimer / PDF</button>'
  renderFocusBoard(report?[]:(!p&&!state.project?filteredTasks():ts))
  $('program-bar').innerHTML=html
  $('kanban').classList.toggle('hidden',!!report)
  $('kanban-closed-controls').classList.toggle('hidden',!!report||!state.showDone)
  $('program-output').innerHTML=report?programReport(p):''
  return ts
}
function programCards(list,status){
  if(currentProgram||state.project)return list.map(taskCard).join('')
  const groups=new Map(),rest=[]
  for(const t of list){
    const p=ownerOf(t)
    if(p?.mode!=='group'){rest.push(t);continue}
    if(!groups.has(p))groups.set(p,[])
    groups.get(p).push(t)
  }
  return [...groups].map(([p,items])=>{
    const key=p.id+status,open=expandedGroups.has(key)
    items.sort((a,b)=>(a.Due_Date||Infinity)-(b.Due_Date||Infinity))
    const t=items[0]
    return '<button class="bundle" aria-expanded="'+open+'" onclick="toggleBundle(programs['+programs.indexOf(p)+'].id+\''+status+'\')"><b>'+esc(p.name)+' · '+items.length+' ticket'+(items.length>1?'s':'')+' '+(open?'▴':'▾')+'</b>'+
      focusCard(items,true)+
      '<span>'+esc(projectName(t.Project_Id))+' · '+esc(t.Title)+(t.Due_Date?' · '+fmtDate(t.Due_Date):'')+'</span></button>'+(open?items.map(taskCard).join(''):'')
  }).join('')+rest.map(taskCard).join('')
}
function toggleBundle(key){if(!expandedGroups.delete(key))expandedGroups.add(key);renderKanban()}
function programReport(p){
  const projects=programProjects().filter(x=>!state.project||String(x.id)===String(state.project))
  const ids=new Set(projects.map(x=>String(x.id)))
  const tasks=state.tasks.filter(t=>ids.has(String(t.Project_Id))&&t.Status!=='cancelled')
  const labels=new Map(),cells=new Map()
  for(const t of tasks){
    const match=t.Title.match(/^\s*(\d{1,3})\s*[·.\-–—:]\s*(.+)$/)
    if(!match)continue
    const n=Number(match[1]),key=t.Project_Id+'-'+n
    if(!labels.has(n))labels.set(n,match[2])
    if(labels.get(n)!==match[2])labels.set(n,'Étape '+n)
    if(!cells.has(key))cells.set(key,[])
    cells.get(key).push(t)
  }
  const numbers=[...labels.keys()].sort((a,b)=>a-b)
  let html='<h2>'+esc(p.name)+' · '+(programView==='matrix'?'Matrice':'Synthèse')+'</h2><p>'+new Date().toLocaleDateString('fr-FR')+' · '+projects.length+' projet(s) · '+tasks.filter(t=>t.Status==='done').length+' / '+tasks.length+' tickets terminés · '+tasks.filter(programLate).length+' en retard (hors annulations)</p>'
  if(!numbers.length)return html+'<p>Numérotez les tâches communes, par exemple « 01 · Diagnostic », pour comparer les projets.</p>'
  if(programView==='summary'){
    html+='<table><tr><th>Étape</th><th>Projets ayant terminé cette étape</th></tr>'
    for(const n of numbers){
      const defined=projects.map(x=>cells.get(x.id+'-'+n)).filter(Boolean)
      const done=defined.filter(group=>group.every(t=>t.Status==='done')).length
      html+='<tr><th>'+n+' · '+esc(labels.get(n))+'</th><td><progress value="'+done+'" max="'+defined.length+'"></progress> '+done+' / '+defined.length+'</td></tr>'
    }
    return html+'</table><p>Chaque ligne compte uniquement les projets comportant cette étape numérotée.</p>'
  }
  return html+'<table><tr><th>Projet</th>'+numbers.map(n=>'<th>'+n+' · '+esc(labels.get(n))+'</th>').join('')+'</tr>'+projects.map(x=>'<tr><th>'+esc(x.Name)+'</th>'+numbers.map(n=>{
    const group=cells.get(x.id+'-'+n)
    return '<td>'+(group?group.map(t=>'<button class="btn small '+esc(t.Status)+(programLate(t)?' late':'')+'" title="'+esc(t.Title)+'" onclick="openTask('+Number(t.id)+')">'+(programLate(t)?'! ':'')+esc(statusLabel(t.Status))+'</button>').join(' '):'—')+'</td>'
  }).join('')+'</tr>').join('')+'</table><p>! Échéance dépassée · — Étape absente ou annulée · Cliquez sur un statut pour ouvrir le ticket.</p>'
}
function printProgram(){
  const copy=$('program-output').cloneNode(true)
  document.body.append(copy);document.body.classList.add('program-print')
  try{window.print()}finally{copy.remove();document.body.classList.remove('program-print')}
}
