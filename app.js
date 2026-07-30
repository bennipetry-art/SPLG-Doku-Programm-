const DB="jhd_pwa_v1";
let state={children:[],docs:[],editingId:null};
const $=id=>document.getElementById(id);
const views=["homeView","docView","childrenView","settingsView"];

function save(){localStorage.setItem(DB,JSON.stringify(state));}
function load(){try{state=JSON.parse(localStorage.getItem(DB))||state}catch(e){}}
function uid(){return crypto.randomUUID?crypto.randomUUID():Date.now()+"-"+Math.random()}
function today(){const d=new Date();return d.toISOString().slice(0,10)}
function time(){return new Date().toTimeString().slice(0,5)}
function childName(id){return state.children.find(c=>c.id===id)?.name||"Unbekannt"}
function show(id){views.forEach(v=>$(v).classList.toggle("hidden",v!==id));if(id==="homeView")renderDocs();if(id==="childrenView")renderChildren();if(id==="docView")populateChildSelects()}

function populateChildSelects(){
  const opts=state.children.map(c=>`<option value="${c.id}">${escape(c.name)}</option>`).join("");
  $("docChild").innerHTML=opts||"<option value=''>Zuerst ein Kind anlegen</option>";
  $("childFilter").innerHTML="<option value='all'>Alle Kinder</option>"+opts;
}
function renderDocs(){
  populateChildSelects();
  const filter=$("childFilter").value||"all", q=$("searchInput").value.toLowerCase();
  let docs=[...state.docs].sort((a,b)=>(b.date+" "+b.time).localeCompare(a.date+" "+a.time));
  docs=docs.filter(d=>(filter==="all"||d.childId===filter)&&(!q||(d.text+" "+childName(d.childId)+" "+d.category).toLowerCase().includes(q)));
  $("docsList").innerHTML=docs.length?docs.map(d=>`<article class="doc" data-id="${d.id}">
    <strong>${escape(childName(d.childId))}</strong> · ${escape(d.category)}
    <div class="meta">${d.date} · ${d.time}${d.author?" · "+escape(d.author):""}</div>
    <div class="text">${escape(d.text)}</div>
  </article>`).join(""):`<div class="empty">Noch keine Dokumentationen vorhanden.</div>`;
  document.querySelectorAll(".doc").forEach(x=>x.onclick=()=>editDoc(x.dataset.id));
}
function renderChildren(){
  $("childrenList").innerHTML=state.children.length?state.children.map(c=>`<div class="card childRow">
    <div><strong>${escape(c.name)}</strong><div class="meta">${c.birth||"Geburtsdatum nicht hinterlegt"}</div></div>
    <button class="danger" data-delchild="${c.id}">Entfernen</button>
  </div>`).join(""):"<div class='empty'>Noch keine Kinder angelegt.</div>";
  document.querySelectorAll("[data-delchild]").forEach(b=>b.onclick=()=>deleteChild(b.dataset.delchild));
}
function escape(s=""){return s.replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[m]))}

function newDoc(){
 if(!state.children.length){alert("Bitte zuerst ein Kind anlegen.");show("childrenView");return}
 state.editingId=null;$("docTitle").textContent="Neue Dokumentation";$("docForm").reset();
 $("docDate").value=today();$("docTime").value=time();$("deleteBtn").classList.add("hidden");populateChildSelects();show("docView");
}
function editDoc(id){
 const d=state.docs.find(x=>x.id===id);if(!d)return;
 state.editingId=id;$("docTitle").textContent="Dokumentation bearbeiten";
 $("docChild").value=d.childId;$("docCategory").value=d.category;$("docText").value=d.text;
 $("docDate").value=d.date;$("docTime").value=d.time;$("docAuthor").value=d.author||"";
 $("deleteBtn").classList.remove("hidden");show("docView");
}
$("docForm").onsubmit=e=>{e.preventDefault();if(!$("docChild").value)return;
 const data={childId:$("docChild").value,category:$("docCategory").value,text:$("docText").value.trim(),date:$("docDate").value,time:$("docTime").value,author:$("docAuthor").value.trim()};
 if(state.editingId){const d=state.docs.find(x=>x.id===state.editingId);Object.assign(d,data);d.updatedAt=new Date().toISOString()}else{state.docs.push({id:uid(),...data,createdAt:new Date().toISOString()})}
 save();show("homeView");
};
$("deleteBtn").onclick=()=>{if(confirm("Dokumentation wirklich löschen?")){state.docs=state.docs.filter(d=>d.id!==state.editingId);save();show("homeView")}};
$("newDocBtn").onclick=newDoc;$("backBtn").onclick=()=>show("homeView");
$("childForm").onsubmit=e=>{e.preventDefault();if(state.children.length>=4){alert("Maximal 4 Kinder.");return}
 state.children.push({id:uid(),name:$("childName").value.trim(),birth:$("childBirth").value});save();e.target.reset();renderChildren();};
function deleteChild(id){if(state.docs.some(d=>d.childId===id)){alert("Das Kind hat noch Dokumentationen. Diese müssen zuerst entfernt werden.");return}
 if(confirm("Kind wirklich entfernen?")){state.children=state.children.filter(c=>c.id!==id);save();renderChildren()}}
$("childFilter").onchange=renderDocs;$("searchInput").oninput=renderDocs;

let recognition=null;
$("voiceBtn").onclick=()=>{
 const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(!SR){alert("Die Spracherkennung wird in diesem Browser nicht unterstützt. Bitte die iPhone-Diktierfunktion der Tastatur verwenden.");return}
 if(recognition){recognition.stop();return}
 recognition=new SR();recognition.lang="de-DE";recognition.interimResults=true;recognition.continuous=false;
 $("voiceStatus").textContent="Ich höre zu…";
 recognition.onresult=e=>{let t="";for(const r of e.results)t+=r[0].transcript+" ";$("docText").value+=( $("docText").value?" ":"")+t.trim()};
 recognition.onerror=e=>$("voiceStatus").textContent="Fehler: "+e.error;
 recognition.onend=()=>{recognition=null;$("voiceStatus").textContent=""};recognition.start();
};

$("exportBtn").onclick=()=>{
 const blob=new Blob([JSON.stringify(state,null,2)],{type:"application/json"});
 const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="jugendhilfe-backup-"+today()+".json";a.click();URL.revokeObjectURL(a.href);
};
$("importBtn").onclick=()=>$("importFile").click();
$("importFile").onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{try{const x=JSON.parse(r.result);if(!Array.isArray(x.children)||!Array.isArray(x.docs))throw 0;if(!confirm("Aktuelle lokale Daten durch Backup ersetzen?"))return;state=x;save();renderDocs();alert("Backup wiederhergestellt.")}catch{alert("Ungültiges Backup.")}};r.readAsText(f)};
$("clearBtn").onclick=()=>{if(confirm("ALLE lokalen Daten löschen? Dieser Schritt kann nicht rückgängig gemacht werden.")){localStorage.removeItem(DB);state={children:[],docs:[]};renderDocs();}};
document.querySelectorAll("[data-nav]").forEach(b=>b.onclick=()=>show(b.dataset.nav));
document.querySelectorAll("[data-home]").forEach(b=>b.onclick=()=>show("homeView"));

let deferredPrompt;
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferredPrompt=e;$("installBtn").classList.remove("hidden")});
$("installBtn").onclick=async()=>{if(!deferredPrompt)return;deferredPrompt.prompt();deferredPrompt=null;$("installBtn").classList.add("hidden")};
if("serviceWorker" in navigator)navigator.serviceWorker.register("sw.js").catch(console.error);
load();populateChildSelects();renderDocs();
