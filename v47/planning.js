;(()=>{
const view=document.getElementById('view-gantt'),annual=document.createElement('div')
while(view.firstChild)annual.append(view.firstChild)
const menu=document.createElement('div'),host=document.createElement('div')
menu.style.display='contents'
menu.innerHTML='<label class="field-inline">Programme <select id="timeline-program"></select></label><button type="button" class="btn small" id="timeline-open" hidden></button>'
view.append(annual,host)
const toolbar=document.getElementById('project-filter').closest('.filters')
const shortcut=menu.querySelector('button')
function positionMenu(){
 if(view.classList.contains('active'))toolbar.prepend(menu)
 else menu.remove()
}
positionMenu()
document.querySelectorAll('.tab').forEach(tab=>tab.addEventListener('click',positionMenu))
host.hidden=true
const selector=menu.querySelector('select'),root=host.attachShadow({mode:'open'})
root.innerHTML=`<style>
*{box-sizing:border-box}:host{margin:0;background:#f4f6fb;color:#192844;font:14px/1.45 system-ui;--edge:#e1e6ef;--name:clamp(224px,22vw,340px)}header,.row,.tools,footer{display:flex;align-items:center;gap:10px;flex-wrap:wrap}header{background:white;border-bottom:1px solid var(--edge);padding:13px 3%}header strong{font-size:18px}header b{background:#4655d6;color:white;border-radius:10px;padding:6px 12px}.push{margin-left:auto}main{margin:20px 3%}button,select,input{font:inherit;color:inherit;cursor:pointer;background:white;border:1px solid #d5dcea;border-radius:8px;padding:8px 11px;max-width:100%}button:hover,select:hover{border-color:#4957cc;background:#f3f5ff}button:disabled{opacity:.5;cursor:default}.primary,.primary:hover{color:white;background:#4050c9}h1{font-size:25px;margin:0}small,.hint,footer{font-size:12px;color:#52637d}.flag{color:#874400;background:#fff2d6;padding:5px 10px;border-radius:6px}.tools{margin:15px 0}.tools select{max-width:220px}.panel{background:white;border:1px solid var(--edge);border-radius:14px;overflow:hidden}.period{padding:12px 14px}.scroll{overflow:auto;max-height:64vh;scrollbar-gutter:stable}.grid{min-width:calc(var(--name) + var(--width))}.line{display:grid;grid-template-columns:var(--name) 1fr;border-top:1px solid var(--edge)}.name{display:flex;align-items:center;text-align:left;gap:9px;position:sticky;left:0;z-index:3;background:white;border:0;border-right:1px solid var(--edge);border-radius:0;font-size:13px;font-weight:600;min-height:44px;padding:8px 11px}.name span{color:#516185;background:#eef2fa;border-radius:5px;padding:3px 6px;font-size:11px}.name i{font-style:normal;color:#4253c5}.axis{position:sticky;top:0;z-index:5;background:#f4f7fc}.axis .name{background:#f4f7fc}.track{position:relative;overflow:hidden;min-height:40px}.month,.week,.guide{position:absolute;text-align:center;border-left:1px solid var(--edge);font-size:12px;top:0;bottom:0;padding:10px 0}.month{font-weight:650}.week{top:26px;padding:3px;color:#536581;font-size:11px}.guide{pointer-events:none;border-color:#e7ebf3}.guide.s{border-color:#eff2f8}.detail,.detail .name{background:#f8faff}.detail .name{padding-left:24px;font-weight:450;font-size:12px;min-height:38px}.bar{position:absolute;border:0;color:white;background:var(--c);padding:0 2px;height:23px;border-radius:5px;min-width:12px;cursor:grab;font-size:11px;font-weight:600;white-space:nowrap;touch-action:none;user-select:none;z-index:1}.bar:hover,.bar:focus{background:var(--c);outline:2px solid #122443;z-index:2}.bar.pin{border-radius:2px;transform:rotate(45deg);height:13px;width:13px}.dot{background:var(--c);width:10px;height:10px;display:inline-block;border-radius:3px;flex:none}.legend{padding:14px;font-size:12px;border-top:1px solid var(--edge)}.legend span{display:inline-flex;align-items:center;gap:5px}.uns{position:absolute;top:8px;left:6px;padding:3px 8px;font-size:12px;color:#3548b8;border:1px dashed #b6bfdb}.legend button{padding:4px 6px;font-size:12px;border-color:transparent}.legend button.active{border-color:#4957cc}footer{margin-top:12px}dialog{border:none;border-radius:16px;padding:22px;width:min(455px,95vw);color:inherit}dialog::backdrop{background:#14204060}dialog label{display:block;margin:10px 0}dialog input{width:100%}dialog h2{font-size:19px}#tip{position:fixed;bottom:24px;left:50%;transform:translateX(-50%);background:#192844;color:white;border-radius:8px;padding:9px 16px;z-index:8;pointer-events:none}#tip:empty{display:none}.paper{display:none}
@media(max-width:700px){:host{--name:165px}.name{font-size:11px;padding:6px;gap:4px}.tools select{max-width:45%}main{margin:12px 2%}.hint{width:100%}}
@page{size:A4 landscape;margin:10mm}
@media print{:host{zoom:.88;--name:220px;background:white;print-color-adjust:exact;-webkit-print-color-adjust:exact}header,.tools,footer,.noprint,.period button,.period select,#tip{display:none!important}.paper{display:block}.grid{min-width:0}.scroll{max-height:none;overflow:visible}.name,.axis{position:static}.line{break-inside:avoid}.panel{overflow:visible}.name{font-size:11px}.bar{font-size:10px}.legend button{padding:0}main{margin:0}}

:host([hidden]){display:none!important}:host{display:block;--name:clamp(210px,22vw,330px)}[hidden]{display:none!important}.name{overflow-wrap:anywhere}#msg:not(:empty){padding:10px;background:#fff2d6;color:#633500;border-radius:8px}.scroll{max-height:58vh}
</style><div class="row"><h1 id="title"></h1><span id="counts"></span><button class="push" id="undo">↶ Annuler</button><button id="print">Imprimer / PDF</button></div><p class="paper" id="caption"></p><div class="tools"><select id="dept" aria-label="Référent"></select><select id="step" aria-label="Étape"></select><button id="expand">Tout déplier</button><button id="model">Modèle CSV</button><button id="private" class="primary">Aperçu des dates proposées</button><button id="preview">Aperçu CSV</button><input hidden type="file" id="file" accept=".csv"><button id="cancel" hidden>Abandonner</button><button id="apply" class="primary" hidden></button></div><p id="msg" role="status"></p><div class="panel"><div class="row period"><button id="prev" aria-label="Reculer d’un mois">‹</button><strong id="range"></strong><button id="next" aria-label="Avancer d’un mois">›</button><button id="home">Période initiale</button><select class="push" id="zoom" aria-label="Échelle"><option value="8">8 mois · Ensemble</option><option value="6">6 mois</option><option value="3">3 mois · Semaines</option><option value="1">1 mois · Jours</option></select></div>
<div class="scroll" id="scroll"><div class="grid" id="grid"></div></div><div class="row legend" id="legend"></div></div>
<footer>Dépliez un projet pour dater ses tickets. Cliquez ou déplacez une barre pour modifier les dates. L’aperçu accepte un fichier CSV et conserve les tickets déjà datés.</footer><dialog id="dlg"><form id="form"><small id="where"></small><h2 id="what"></h2><p id="note"></p><label id="batch"><input style="width:auto" id="shared" type="checkbox"> <span id="sharedText"></span></label><label>Début<input type="date" id="start" required></label><label id="endLabel">Fin incluse<input type="date" id="end" required></label><div class="row"><button type="button" id="clear">Retirer la date</button><button type="button" class="push" onclick="this.closest('dialog').close()">Fermer</button><button class="primary">Appliquer</button></div></form></dialog><div id="tip"></div>
`
const $=id=>root.getElementById(id),day=86400000,today=new Date(),base=Date.UTC(today.getFullYear(),today.getMonth(),1),dt=(m,d=1)=>Date.UTC(today.getFullYear(),today.getMonth()+m,d)/day,iso=d=>new Date(d*day).toISOString().slice(0,10),fr=(d,opt={day:'numeric',month:'short'})=>new Date(d*day).toLocaleDateString('fr-FR',{...opt,timeZone:'UTC'}),month=d=>fr(d,{month:'long',year:'numeric'}),colors=['#3959b9','#087973','#196986','#7850aa','#b76a05','#287449','#ab4665','#172b4c']
let offset=0,expanded=new Set(),a,b,visible=[],editing,drag,busy=false
let byId=new Map(),names={},groups={},dates={},saved={},draft=false,history=[],program,participants=[],snapshot={},draftSnapshot={}
const plan=()=>dates,stepOf=t=>Number((t.Title||'').match(/^\s*(\d{1,3})\s*[·.\-–—:]/)?.[1]||0)
const color=id=>((stepOf(byId.get(id))||1)-1)%colors.length
const raw=t=>[t.Start_Date||null,t.Due_Date||null]
const same=(x,y)=>JSON.stringify(x)===JSON.stringify(y)
const asDays=t=>raw(t).some(Boolean)?[t.Start_Date||t.Due_Date,t.Due_Date||t.Start_Date].map(v=>Math.floor(v/86400)):null
function message(s){$('msg').textContent=s}
function monthOffset(d){let v=new Date(d*day);return (v.getUTCFullYear()-today.getFullYear())*12+v.getUTCMonth()-today.getMonth()}
function resetPeriod(){let starts=Object.values(dates).filter(Boolean).map(v=>v[0]);offset=starts.length?monthOffset(Math.min(...starts)):0;$('zoom').value=8}
function updateOptions(id,opts,def){let el=$(id),v=el.value;el.innerHTML=programOptions(opts,opts.some(x=>x[0]===v)?v:def)}
function refreshProgram(){
 const value=selector.value
 selector.innerHTML=programOptions([['','Vue annuelle'],...programs.filter(x=>!x.archived).map(x=>[x.id,x.name])],value)
 program=programs.find(x=>x.id===selector.value)
 const linked=programs.find(p=>!p.archived&&p.members[state.project])
 shortcut.hidden=!linked||!!program
 shortcut.style.display=shortcut.hidden?'none':'inline-block'
 shortcut.textContent=linked?'Voir le programme '+linked.name:''
 shortcut.onclick=()=>{if(linked){selector.value=linked.id;selector.onchange()}}
 annual.hidden=!!program;host.hidden=!program
 host.style.display=program?'block':'none'
 if(!program){$('private').hidden=true;draft=false;history=[];return}
 byId=new Map();groups={};names={};saved={};snapshot={}
 for(const p of state.projects){
  if(!program.members[p.id])continue
  names[p.id]=p.Name
  groups[p.id]=[]
 }
 for(const t of state.tasks){
  if(!groups[t.Project_Id]||isDone(t.Status)&&!state.showDone)continue
  byId.set(t.id,t);groups[t.Project_Id].push(t.id);saved[t.id]=asDays(t);snapshot[t.id]=raw(t)
 }
 if(draft&&!same(snapshot,draftSnapshot)){
  draft=false;history=[];message('Les tickets disponibles ont changé. Rechargez votre aperçu.')
 }
 if(!draft)dates={...saved}
 const labels=new Map()
 for(const t of byId.values()){
  const k=stepOf(t)
  if(!labels.has(k))labels.set(k,k?t.Title:'Autres tickets')
  else if(k&&labels.get(k)!==t.Title)labels.set(k,'Étape '+k)
 }
 updateOptions('step',[['-1','Toutes les étapes'],...[...labels].sort((a,b)=>a[0]-b[0]).map(([k,s])=>[String(k),s])],'-1')
 const refs=[...new Set(Object.values(program.members).map(x=>x.ref).filter(Boolean))]
 updateOptions('dept',[['','Tous les référents'],...refs.map(x=>[x,x])],'')
 $('title').textContent=program.name
 render()
}
const previous=window.renderGantt
window.renderGantt=function(){previous();refreshProgram()}
selector.onchange=()=>{
 if(draft&&program&&!confirm('Abandonner les dates en aperçu ?')){selector.value=program.id;return}
 draft=false;history=[];expanded.clear();message('')
 state.project='';document.getElementById('project-filter').value=''
 $('dept').value='';$('step').value='-1';refresh()
 if(program){resetPeriod();render()}
 window.scrollTo(0,0)
}
function changed(){return Object.keys(dates).filter(k=>!same(dates[k],saved[k])).map(Number)}
function info(){
 if(draft)message('Aperçu privé · '+changed().length+' dates de tickets à vérifier dans tout le programme, filtres compris. Aucune écriture avant validation.')
}
async function write(changes,expected,undo=false){
 if(busy||!changes.length)return
 busy=true;selector.disabled=true
 const before=changes.map(([id])=>[id,expected[id]])
 try{
  const fresh=state.demo?state.tasks:records(await grist.docApi.fetchTable(TABLES.tasks),taskMap())
  const actions=changes.map(([id,values])=>{
   const live=fresh.find(t=>t.id===id),t=byId.get(id)
   if(!live||!t||live.Archived_At||live.Project_Id!==t.Project_Id||live.Title!==t.Title||!same(raw(live),expected[id]))throw Error('Ticket modifié ou indisponible. Rechargez et vérifiez les dates.')
   return ['UpdateRecord',TABLES.tasks,id,{Start_Date:values[0],Due_Date:values[1],Updated_At:now()}]
  })
  if(state.demo){for(const x of actions)Object.assign(byId.get(x[2]),x[3]);demoSave()}
  else await grist.docApi.applyUserActions(actions)
  if(draft)history=[]
  draft=false
  if(undo)history.pop()
  else history.push({before,after:Object.fromEntries(changes)})
  message('Dates enregistrées pour '+changes.length+' ticket(s).')
  await loadData()
 }catch(e){message(e.message)}
 finally{busy=false;selector.disabled=false;render()}
}
const seconds=v=>v?v.map(d=>d*86400):[null,null]
function save(value){
 const ids=$('shared').checked?participants:[editing]
 $('dlg').close()
 if(draft){history.push({...dates});for(const id of ids)dates[id]=value;info();render();return}
 write(ids.map(id=>[id,seconds(value)]),editSnapshot)
}
let editSnapshot
function edit(id,delta=0){
 if(busy)return
 editing=id;editSnapshot={...snapshot}
 const t=byId.get(id),v=dates[id]?.map(x=>x+delta)
 participants=[...byId.values()].filter(x=>x.Title===t.Title&&!isDone(x.Status)&&(!draft||!saved[x.id])).map(x=>x.id)
 $('batch').hidden=!stepOf(t)||participants.length<2||!participants.includes(id)
 $('shared').checked=false
 $('sharedText').textContent='Appliquer aux '+participants.length+' tickets ouverts de même intitulé, tous référents compris'
 $('where').textContent=names[t.Project_Id];$('what').textContent=t.Title;$('note').textContent=t.Notes||''
 $('start').value=v?iso(v[0]):'';$('end').value=v?iso(v[1]):''
 $('endLabel').hidden=$('end').disabled=t.Type==='milestone'
 $('end').min=$('start').value;$('clear').disabled=!v
 $('form').querySelector('.primary').textContent=draft?'Ajuster l’aperçu':'Enregistrer'
 if(draft&&saved[id]){message('Ce ticket est déjà daté. Sa date est protégée pendant l’aperçu.');return}
 $('dlg').showModal()
}
$('start').onchange=()=>{let e=$('end');e.min=$('start').value;if(e.value<e.min)e.value=e.min}
$('form').onsubmit=e=>{e.preventDefault();let x=$('start').valueAsNumber/day;save([x,$('end').disabled?x:$('end').valueAsNumber/day])}
$('clear').onclick=()=>save(null)
function render(){
if(!program)return
let n=+$('zoom').value,j=+$('step').value
a=dt(offset);b=dt(offset+n);let pct=d=>(d-a)*100/(b-a)
let keys=i=>groups[i].filter(id=>j<0||stepOf(byId.get(id))===j).sort((x,y)=>stepOf(byId.get(x))-stepOf(byId.get(y)))
visible=Object.keys(groups).map(Number).filter(i=>(!state.project||i===+state.project)&&(!$('dept').value||program.members[i].ref===$('dept').value)&&keys(i).length)
const all=visible.flatMap(keys),missing=all.filter(id=>!dates[id]).length
$('counts').textContent=visible.length+' projet(s) · '+(all.length-missing)+' / '+all.length+' tickets datés'
$('caption').textContent=(draft?'Prévision à valider · ':'')+$('step').selectedOptions[0].text
$('expand').textContent=visible.length&&visible.every(i=>expanded.has(i))?'Tout replier':'Tout déplier'
$('undo').disabled=busy||!history.length
$('preview').hidden=draft;$('apply').hidden=$('cancel').hidden=!draft
$('apply').disabled=busy||!changed().length;$('cancel').disabled=busy
$('apply').textContent='Valider '+changed().length+' tickets'
$('range').textContent=month(a)+(n>1?' – '+month(b-1):'')
$('grid').style.setProperty('--width',n===8?'690px':'610px')
let header='',guides=''
for(let m=0;m<n;m++){
let left=pct(dt(offset+m)),w=pct(dt(offset+m+1))-left
header+='<div class="month" style="left:'+left+'%;width:'+w+'%">'+month(dt(offset+m))+'</div>'
guides+='<div class="guide" style="left:'+left+'%"></div>'
}
if(n<=3)for(let d=a;d<b;d++)if(n===1||new Date(d*day).getUTCDay()===1){
header+='<div class="week" style="left:'+pct(d)+'%;width:'+100*(n===1?1:7)/(b-a)+'%">'+Number(iso(d).slice(-2))+'</div>'
guides+='<div class="guide s" style="left:'+pct(d)+'%"></div>'
}
let html='<div class="line axis"><div class="name">Projet / étape</div><div class="track" style="height:'+(n<=3?52:42)+'px">'+header+'</div></div>'
function track(ids,detail){
let lanes=[],bars='',undated=ids.filter(id=>!plan()[id]),shown=ids.filter(id=>plan()[id]&&plan()[id][1]>=a&&plan()[id][0]<b).sort((x,y)=>plan()[x][0]-plan()[y][0])
for(let id of shown){
let [x,y]=plan()[id],k=color(id),l=Math.min(98,Math.max(0,pct(x))),w=Math.min(100-l,Math.max(1.95,pct(Math.min(b,y+1))-l)),lane=lanes.findIndex(r=>r<=l)
if(lane<0)lane=lanes.length
lanes[lane]=l+w+.25
let label=fr(x)+(x===y?'':' – '+fr(y)),pin=byId.get(id).Type==='milestone'
bars+='<button class="bar '+(pin?'pin':'')+'" data-key="'+id+'" title="'+esc(byId.get(id).Title)+' · '+label+'" aria-label="'+esc(byId.get(id).Title)+' · '+label+'" style="--c:'+colors[k]+';left:'+l+'%;top:'+(lane*26+(pin?14:9))+'px;width:'+(pin?'12px':w+'%')+'">'+(pin?'':w>19?label:stepOf(byId.get(id))||"•")+'</button>'
}
if(!bars&&undated.length)bars='<button class="uns" onclick="window.timeline46.edit('+undated[0]+')">+ '+(ids.length===1?'Dater':undated.length+' à dater')+'</button>'
else if(!bars)bars='<button class="uns" onclick="window.timeline46.jump('+ids[0]+')">Hors période · '+fr(plan()[ids[0]][0])+' ↗</button>'
return '<div class="track" style="height:'+Math.max(41,lanes.length*26+15)+'px">'+guides+bars+'</div>'
}
for(let i of visible){
let ids=keys(i),open=expanded.has(i),miss=ids.filter(id=>!plan()[id]).length
html+='<div class="line"><button class="name" aria-expanded="'+open+'" onclick="window.timeline46.toggle('+i+')"><i>'+(open?'▾':'▸')+'</i>'+esc(names[i])+(miss?' ('+miss+' à dater)':'')+'</button>'+track(ids)+'</div>'
if(open)for(let id of ids)html+='<div class="line detail"><button class="name" onclick="window.timeline46.edit('+id+')"><b class="dot" style="--c:'+colors[color(id)]+'"></b>'+esc(byId.get(id).Title)+'</button>'+track([id],true)+'</div>'
}
$('grid').innerHTML=html
if(!visible.length)$('grid').innerHTML='<p>Aucun ticket pour cette sélection. Vérifiez le filtre Projet et les éléments terminés.</p>'
$('legend').innerHTML=Array.from($('step').options).slice(1).map(o=>'<button class="'+(j===+o.value?'active':'')+'" onclick="window.timeline46.filterStep('+Number(o.value)+')"><span><i class="dot" style="--c:'+colors[Math.max(0,+o.value-1)%8]+'"></i>'+esc(o.text)+'</span></button>').join('')
$('private').hidden=draft||!privatePlan()
$('model').hidden=draft
}
function jump(id){offset=monthOffset(dates[id][0]);render()}
function toggle(i){expanded.has(i)?expanded.delete(i):expanded.add(i);render()}
function filterStep(k){$('step').value=+$('step').value===k?-1:k;render()}
window.timeline46={jump,toggle,edit,filterStep}
$('expand').onclick=()=>{expanded=visible.every(i=>expanded.has(i))?new Set():new Set(visible);render()}
$('prev').onclick=()=>{offset--;render()};$('next').onclick=()=>{offset++;render()};$('home').onclick=()=>{resetPeriod();render()}
for(let id of ['step','dept','zoom'])$(id).onchange=render
$('undo').onclick=()=>{
 if(!history.length||busy)return
 if(draft){dates=history.pop();info();render();return}
 let last=history.at(-1)
 if(confirm('Restaurer les dates précédentes de '+last.before.length+' ticket(s) dans Grist ?'))write(last.before,last.after,true)
}
$('print').onclick=()=>{
 const copy=document.createElement('div')
 copy.id='timeline-print'
 copy.attachShadow({mode:'open'}).innerHTML=root.innerHTML
 document.body.append(copy)
 const style=document.createElement('style')
 style.textContent='@media print{body>*:not(#timeline-print){display:none!important} #timeline-print{display:block!important}}@page{size:A4 landscape;margin:10mm}'
 document.head.append(style)
 try{window.print()}finally{copy.remove();style.remove()}
}
function privatePlan(){if(!program)return null;return state.datePlans?.find(x=>x.Key==='planning_preview_'+program.id)}
const header=['Projet','Ticket','Début','Fin','ID projet','ID ticket']
function safe(s){return /^[\s]*[=+@-]/.test(s)?"'"+s:s}
function csvCell(s){return '"'+String(s).replaceAll('"','""')+'"'}
$('model').onclick=()=>{
 const lines=[header]
 for(const [id,t] of byId){
  if(isDone(t.Status))continue
  lines.push([safe(names[t.Project_Id]),safe(t.Title),...raw(t).map(x=>x?iso(Math.floor(x/86400)):''),t.Project_Id,id])
 }
 const url=URL.createObjectURL(new Blob(['\ufeff'+lines.map(row=>row.map(csvCell).join(';')).join('\r\n')],{type:'text/csv;charset=utf-8'}))
 const link=document.createElement('a');link.href=url;link.download='Planning.csv';link.click();setTimeout(()=>URL.revokeObjectURL(url),2000)
 message('Modèle du programme entier. Complétez Début et Fin au format JJ/MM/AAAA. Gardez les titres et identifiants. Une fin vide désigne une seule journée.')
}
function parseCSV(input){
 const text=input.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n')
 const sep=text.split('\n')[0].includes(';')?';':','
 let rows=[],row=[],cell='',quote=false
 for(let i=0;i<=text.length;i++){
  const c=text[i]??'\n'
  if(c==='"'){if(quote&&text[i+1]==='"'){cell+='"';i++}else quote=!quote}
  else if(!quote&&(c===sep||c==='\n')){
   row.push(cell);cell=''
   if(c==='\n'){if(row.some(s=>s.trim()))rows.push(row);row=[]}
  }else cell+=c
 }
 if(quote||!same(rows.shift(),header))throw Error('Utilisez le modèle CSV téléchargé, avec les six en-têtes inchangés.')
 return rows
}
function parseDay(s){
 let v=s.trim().replace(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/,(_,d,m,y)=>y+'-'+m.padStart(2,'0')+'-'+d.padStart(2,'0'))
 const x=Date.parse(v+'T00:00:00Z')/day
 if(!Number.isInteger(x)||iso(x)!==v)throw Error('Date incorrecte')
 return x
}
function preview(rows){
 if(busy||draft)return
 const seen=new Set(),temp={...saved}
 let total=0
 for(const [index,row] of rows.entries()){
  try{
   if(row.length!==6)throw Error('Six colonnes attendues')
   const [project,title,start,end,pid,key]=row,id=Number(key),t=byId.get(id)
   if(!start.trim()&&!end.trim())continue
   if(!t||+pid!==t.Project_Id||safe(t.Title)!==title||safe(names[pid])!==project)throw Error('Projet ou ticket introuvable dans ce programme')
   if(seen.has(id))throw Error('Ticket en double')
   seen.add(id)
   if(saved[id]||isDone(t.Status))continue
   const x=parseDay(start),y=end.trim()?parseDay(end):x
   if(y<x||t.Type==='milestone'&&x!==y)throw Error('Période ou jalon invalide')
   temp[id]=[x,y];total++
  }catch(e){throw Error('Ligne '+(index+2)+' · '+e.message)}
 }
 if(!total)throw Error('Aucune nouvelle date. Les tickets déjà datés sont protégés.')
 dates=temp;draftSnapshot={...snapshot};draft=true;history=[]
 $('dept').value='';$('step').value='-1';state.project='';document.getElementById('project-filter').value=''
 expanded.clear();resetPeriod();offset=monthOffset(Math.min(...changed().map(id=>dates[id][0])));info();refresh()
}
$('private').onclick=()=>{try{const entry=privatePlan();if(!entry)return;preview(JSON.parse(entry.Value))}catch(e){message(e.message)}}
$('preview').onclick=()=>$('file').click()
$('file').onchange=async e=>{
 const file=e.target.files[0];e.target.value=''
 if(!file)return
 try{preview(parseCSV(await file.text()))}catch(err){message(err.message)}
}
$('cancel').onclick=()=>{draft=false;dates={...saved};history=[];message('Aperçu abandonné.');resetPeriod();render()}
$('apply').onclick=()=>{
 const ids=changed()
 if(ids.length&&confirm('Enregistrer les dates proposées pour '+ids.length+' tickets dans Grist ? Les échéances apparaîtront aussi dans les autres vues.'))write(ids.map(id=>[id,seconds(dates[id])]),draftSnapshot)
}
$('grid').onpointerdown=e=>{
let el=e.target.closest('.bar');if(busy||!el||e.button!==0)return
let id=+el.dataset.key;drag={el,id,x:e.clientX,delta:0,scale:el.parentNode.clientWidth/(b-a)};el.setPointerCapture(e.pointerId)
}
$('grid').onpointermove=e=>{
if(!drag)return
let r=drag;r.delta=Math.round((e.clientX-r.x)/r.scale);r.el.style.translate=r.delta*r.scale+'px'
$('tip').textContent=fr(plan()[r.id][0]+r.delta,{day:'numeric',month:'long',year:'numeric'})
}
$('grid').onpointerup=()=>{if(!drag)return;let {id,delta}=drag;drag=null;$('tip').textContent='';render();edit(id,delta)}
$('grid').onpointercancel=()=>{drag=null;$('tip').textContent='';render()}
$('grid').addEventListener('click',e=>{if(e.detail===0&&e.target.matches('.bar'))edit(+e.target.dataset.key)})

refreshProgram()
})()
