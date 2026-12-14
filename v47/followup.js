// The same rules feed the dashboard, grouped cards and individual tickets.
const focusKey='pm_followup_v47',focusLabels=['Relances à faire','Échéances dépassées','Démarrages','Échéances proches']
let focusSelection=new Set(),focusFilter=-1,focusExpanded=false,focusVersion=null,checkSaving=false
function readFocus(rows){
 const row=rows.find(x=>x.Key===focusKey)
 focusVersion=state.demo?localStorage.getItem(focusKey):row?.Value??null
 try{focusSelection=new Set(JSON.parse(focusVersion||'[]'))}
 catch{focusSelection=new Set();console.warn('Réglage de suivi illisible')}
}
function focusEnabled(t){
 const p=ownerOf(t)
 return focusSelection.has('project:'+t.Project_Id)||!!(p&&focusSelection.has('program:'+p.id))
}
function focusSettings(){
 const dialog=$('focus-dialog')
 const entries=(pairs)=>pairs.map(([key,label])=>'<label><input type="checkbox" value="'+esc(key)+'" '+(focusSelection.has(key)?'checked':'')+'> '+esc(label)+'</label>').join('')
 const groups=programs.filter(p=>!p.archived).map(p=>['program:'+p.id,p.name])
 const projects=state.projects.slice().sort((a,b)=>a.Name.localeCompare(b.Name)).map(p=>['project:'+p.id,p.Name])
 dialog.innerHTML='<form><h2>Suivi renforcé</h2><p>Anticipation à 7 jours et suivi des retards. Un programme coché couvre tous ses projets. Les rappels datés restent actifs partout.</p><h3>Programmes</h3>'+ (entries(groups)||'Aucun programme actif')+'<h3>Projets individuels</h3>'+entries(projects)+'<p role="alert"></p><div class="focus-top"><button class="btn primary">Enregistrer</button><button type="button" class="btn" onclick="this.closest(\'dialog\').close()">Annuler</button></div></form>'
 const initial=focusVersion
 dialog.querySelector('form').onsubmit=async e=>{
  e.preventDefault()
  const button=dialog.querySelector('button')
  if(button.disabled)return
  button.disabled=true
  try{
   const next=new Set(JSON.parse(initial||'[]'))
   for(const box of dialog.querySelectorAll('input'))box.checked?next.add(box.value):next.delete(box.value)
   const Value=JSON.stringify([...next])
   if(state.demo)localStorage.setItem(focusKey,Value)
   else{
    const rows=records(await grist.docApi.fetchTable(TABLES.settings),settingMap()).filter(x=>x.Key===focusKey)
    if(rows.length>1||(rows[0]?.Value??null)!==initial)throw Error('Réglages modifiés ailleurs. Rechargez la page.')
    await grist.docApi.applyUserActions([[rows.length?'UpdateRecord':'AddRecord',TABLES.settings,rows[0]?.id??null,{Key:focusKey,Value}]])
   }
   await loadData();dialog.close();toast('Suivi enregistré')
  }catch(err){dialog.querySelector('[role=alert]').textContent=err.message}
  finally{button.disabled=false}
 }
 dialog.showModal()
}
function focusPoints(tasks){
 const today=Date.parse(localDateKey(new Date()))/86400000
 const gap=v=>v?Date.parse(dateValue(v))/86400000-today:Infinity
 const points=[]
 for(const t of tasks){
  if(isDone(t.Status))continue
  const add=(kind,date,text)=>points.push({kind,date,text,t,days:gap(date)})
  for(const c of state.checklist){
   if(String(c.Task_Id)===String(t.id)&&!c.Done&&gap(c.Reminder_Date)<=0)add(0,c.Reminder_Date,c.Text)
  }
  if(!focusEnabled(t))continue
  const due=gap(t.Due_Date),start=gap(t.Start_Date)
  if(due<0)add(1,t.Due_Date,t.Title)
  else if(due===0)add(3,t.Due_Date,t.Title)
  else if(['todo','backlog'].includes(t.Status)&&start<=7)add(2,t.Start_Date,t.Title)
  else if(due<=7)add(3,t.Due_Date,t.Title)
 }
 return points.sort((a,b)=>a.days-b.days||a.kind-b.kind||a.t.id-b.t.id)
}
function focusWhen(x){
 return x.days===0?'Aujourd’hui':x.days===1?'Demain':x.days>0?'Dans '+x.days+' jours':fmtDate(x.date)
}
function focusTag(x){return ['Rappel','En retard','À démarrer','À finaliser'][x.kind]+' · '+focusWhen(x)}
function focusCard(tasks,group=false){
 const all=focusPoints(tasks),x=all.find(p=>p.kind===0)||all[0]
 if(!x)return ''
 return '<span class="focus-flag f'+x.kind+'"><b>'+focusTag(x)+'</b>'+
 (group||!x.kind?'<br>'+esc(x.text):'')+(group?'<br>'+esc(projectName(x.t.Project_Id)):'')+
 (all.length>1?'<br>+ '+(all.length-1)+' autre(s) point(s)':'')+'</span>'
}
function focusList(points){
 return points.map(x=>'<button class="focus-line" onclick="openTask('+Number(x.t.id)+')"><span class="f'+x.kind+'">'+focusTag(x)+'</span><span><b>'+esc(x.text)+'</b><br><small>'+esc(projectName(x.t.Project_Id))+(!x.kind?' · '+esc(x.t.Title):'')+'</small></span><span>Ouvrir ›</span></button>').join('')||'<p class="sub">Aucun point à traiter dans cette sélection.</p>'
}
function renderFocusHome(tasks){
 const points=focusPoints(tasks)
 const waiting=tasks.filter(t=>t.Status==='waiting'&&focusEnabled(t)&&!state.checklist.some(c=>String(c.Task_Id)===String(t.id)&&!c.Done&&c.Reminder_Date))
 $('focus-home').innerHTML='<p class="sub">Rappels datés dans tous les projets · Alertes à 7 jours en suivi renforcé · Une relance et une échéance sont comptées séparément.</p><div class="focus-counts">'+focusLabels.map((s,k)=>'<button class="btn '+(focusFilter===k?'primary':'')+'" aria-pressed="'+(focusFilter===k)+'" onclick="focusFilter=focusFilter==='+k+'?-1:'+k+';renderDashboard()">'+s+'<strong>'+points.filter(x=>x.kind===k).length+'</strong></button>').join('')+'</div><div class="focus-list">'+focusList(points.filter(x=>focusFilter<0||x.kind===focusFilter))+'</div>'+
 (waiting.length?'<details><summary>En attente sans relance datée · '+waiting.length+'</summary>'+waiting.map(t=>'<button class="btn small" onclick="openTask('+Number(t.id)+')">'+esc(projectName(t.Project_Id))+' · '+esc(t.Title)+'</button>').join('')+'</details>':'')
}
function renderFocusBoard(tasks){
 const points=focusPoints(tasks)
 $('focus-board').innerHTML=points.length?'<details '+(focusExpanded?'open':'')+' ontoggle="if(this.isConnected)focusExpanded=this.open"><summary>Points d’attention · '+points.length+'　<span class="sub">'+points.filter(x=>!x.kind).length+' relance(s) · '+points.filter(x=>x.kind===1).length+' retard(s)</span></summary><div class="focus-list">'+focusList(points)+'</div></details>':''
}
function reminderField(c){
 if(c.Done)return ''
 return '<label class="remind-field">Rappel <input type="date" aria-label="Rappel de '+esc(c.Text)+'" value="'+dateValue(c.Reminder_Date)+'" onchange="saveReminder('+Number(c.id)+',this)"></label>'
}
// Create the optional Date column only with the first explicit dated write.
async function writeCheck(id,fields){
 if(state.demo){toast('Disponible dans Grist.');return false}
 if(checkSaving)return false
 checkSaving=true
 try{
  const actions=[]
  if('Reminder_Date' in fields){
   const data=await grist.docApi.fetchTable(TABLES.checklist)
   if(!Object.prototype.hasOwnProperty.call(data,'Reminder_Date')){
    if(fields.Reminder_Date==null)return false
    actions.push(['AddColumn',TABLES.checklist,'Reminder_Date',{type:'Date'}])
   }
  }
  actions.push([id?'UpdateRecord':'AddRecord',TABLES.checklist,id,fields])
  await grist.docApi.applyUserActions(actions)
  await loadData()
  const parent=relatedId('task')
  if(parent)renderRelated('task',parent)
  return true
 }catch(err){toast('Mini-action à vérifier · '+err.message);return false}
 finally{checkSaving=false}
}
function reminderTime(value){return value?Date.parse(value+'T00:00:00Z')/1000:null}
async function saveReminder(id,input){
 const previous=state.checklist.find(c=>c.id===id)
 if(!previous||!input.validity.valid)return
 input.disabled=true
 if(!await writeCheck(id,{Reminder_Date:reminderTime(input.value)}))input.value=dateValue(previous.Reminder_Date)
 input.disabled=false
}
async function addChecklistItem(){
 const id=relatedId('task'),text=$('task-check-text'),date=$('check-date')
 if(!id||!text.value.trim()||!date.reportValidity()||checkSaving)return
 const fields={Task_Id:Number(id),Text:text.value.trim(),Done:false,Created_At:now(),Completed_At:null}
 if(date.value)fields.Reminder_Date=reminderTime(date.value)
 const oldText=text.value,oldDate=date.value
 if(await writeCheck(null,fields)&&String(relatedId('task'))===String(id)&&text.value===oldText&&date.value===oldDate){
  text.value='';date.value=''
 }
}
let focusDay
document.addEventListener('DOMContentLoaded',()=>{focusDay=localDateKey(new Date())})
function focusDayCheck(){
 const key=localDateKey(new Date())
 if(key!==focusDay&&state.lastSync!==undefined){
  focusDay=key;renderDashboard();renderKanban()
 }
}
setInterval(focusDayCheck,60000)
document.addEventListener('visibilitychange',()=>{if(!document.hidden)focusDayCheck()})
