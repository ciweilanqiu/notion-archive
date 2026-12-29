const API_BASE="https://knowledge-lab-api.nurxyz06.workers.dev";
const $=(selector,root=document)=>root.querySelector(selector),$$=(selector,root=document)=>[...root.querySelectorAll(selector)];
const MAX_FILES=100,MAX_TOTAL_BYTES=5*1024*1024,MAX_FILE_BYTES=1024*1024;
let accessToken=null,documents=[],currentGraph={nodes:[],edges:[],unresolved:[]},radarResults=[],selectedNode=null,lastDiff=[];
function showPanel(name){$$(".tab").forEach(tab=>{const active=tab.dataset.view===name;tab.classList.toggle("active",active);if(active)tab.setAttribute("aria-current","page");else tab.removeAttribute("aria-current")});$$(".panel").forEach(panel=>{const active=panel.dataset.panel===name;panel.hidden=!active;panel.classList.toggle("active",active)});if(name==="graph")renderGraph();if(name==="radar")renderRadar();}
$$(".tab").forEach(tab=>tab.addEventListener("click",()=>showPanel(tab.dataset.view)));
$$("[data-go]").forEach(button=>button.addEventListener("click",()=>showPanel(button.dataset.go)));
$("#themeToggle").addEventListener("click",()=>{const root=document.documentElement;root.dataset.theme=root.dataset.theme==="light"?"dark":"light";});
function setStatus(message,meta=""){ $("#workspaceStatus").textContent=message;$("#workspaceMeta").textContent=meta; }
function downloadText(name,text,type){const blob=new Blob([text],{type:type||"text/plain;charset=utf-8"}),url=URL.createObjectURL(blob),anchor=document.createElement("a");anchor.href=url;anchor.download=name;document.body.append(anchor);anchor.click();anchor.remove();window.setTimeout(()=>URL.revokeObjectURL(url),1000);}
async function api(path,options={}){
  if(!accessToken)throw new Error("Hubungkan workspace terlebih dahulu.");
  const response=await fetch(API_BASE+path,{method:options.method||"GET",headers:{"Authorization":"Bearer "+accessToken,...(options.body?{"Content-Type":"application/json"}:{})},body:options.body?JSON.stringify(options.body):undefined,cache:"no-store"});
  const data=await response.json().catch(()=>({error:"Respons server tidak valid."}));
  if(response.status===401){disconnect("Sesi ditolak. Periksa workspace access key.");throw new Error(data.error||"Unauthorized");}
  if(!response.ok)throw new Error(data.error||"Permintaan ke workspace gagal ("+response.status+").");
  return data;
}
function setConnected(connected){
  $("#authForm").hidden=connected;$("#disconnect").hidden=!connected;
  $("#fileInput").disabled=!connected;$("#clearDocs").disabled=!connected;$("#downloadGraph").disabled=!connected;$("#exportRadar").disabled=!connected;$("#runDiff").disabled=!connected;$("#loadSelected").disabled=!connected;
}
function disconnect(message="Workspace terputus. Masukkan access key untuk menghubungkan kembali."){
  accessToken=null;documents=[];currentGraph={nodes:[],edges:[],unresolved:[]};radarResults=[];selectedNode=null;lastDiff=[];setConnected(false);setStatus(message,"Access key hanya disimpan dalam memori tab dan tidak ditulis ke penyimpanan browser.");$("#accessKey").value="";$("#fileInput").value="";fillDocumentSelects();renderOverview();renderGraph();renderRadar();$("#diffOutput").replaceChildren();$("#diffSummary").replaceChildren();$("#diffStatus").textContent="Belum terhubung";$("#revisionHistory").replaceChildren();
}
$("#authForm").addEventListener("submit",async event=>{
  event.preventDefault();const key=$("#accessKey").value.trim();if(key.length<24){setStatus("Access key tidak valid","Masukkan workspace access key yang diberikan untuk proyek ini.");return;}
  accessToken=key;$("#authForm button").disabled=true;
  try{const session=await api("/v1/session");if(!session.authenticated)throw new Error("Workspace tidak dapat diverifikasi.");setConnected(true);await refreshWorkspace();setStatus("Terhubung ke cloud workspace", "Penyimpanan: Cloudflare D1 · workspace: "+session.workspace+" · lintas perangkat.");}
  catch(error){disconnect("Gagal menghubungkan workspace.");setStatus("Gagal terhubung",error.message);}
  finally{$("#authForm button").disabled=false;}
});
$("#disconnect").addEventListener("click",()=>disconnect());
function renderOverview(stats){
  $("#overviewDocs").textContent=stats?.documents??documents.length;$("#overviewEdges").textContent=stats?.edges??currentGraph.edges.length;$("#overviewBroken").textContent=stats?.brokenLinks??currentGraph.unresolved.length;$("#overviewStale").textContent=radarResults.filter(item=>item.status==="stale"||item.status==="unknown").length;
}
async function refreshWorkspace(){
  if(!accessToken)return;
  const [docResult,graph,radar,stats]=await Promise.all([api("/v1/documents"),api("/v1/graph"),api("/v1/radar"),api("/v1/stats")]);
  documents=docResult.documents||[];currentGraph=graph;radarResults=radar.documents||[];fillDocumentSelects();renderOverview(stats);renderGraph();renderRadar();
  setStatus(documents.length+" dokumen tersimpan di cloud",stats.revisions+" revisi · "+stats.edges+" relasi · "+stats.brokenLinks+" tautan tidak terselesaikan");
}
function fillDocumentSelects(){
  const left=$("#leftDoc"),right=$("#rightDoc"),history=$("#historyDoc"),oldLeft=left.value,oldRight=right.value,oldHistory=history?.value;
  [left,right].forEach(select=>{select.replaceChildren(new Option("Pilih dokumen",""));documents.forEach(doc=>select.add(new Option(doc.path+" · r"+doc.revision,doc.id)));});
  if(history){history.replaceChildren(new Option("Pilih dokumen untuk riwayat",""));documents.forEach(doc=>history.add(new Option(doc.path,doc.id)));if(documents.some(doc=>doc.id===oldHistory))history.value=oldHistory;}
  if(documents.some(doc=>doc.id===oldLeft))left.value=oldLeft;if(documents.some(doc=>doc.id===oldRight))right.value=oldRight;
  $("#loadSelected").disabled=!accessToken||!documents.length;$("#runDiff").disabled=!accessToken||documents.length<2;
}
async function importFiles(fileList){
  if(!accessToken){setStatus("Workspace belum terhubung","Hubungkan access key terlebih dahulu.");return;}
  const files=[...(fileList||[])];if(!files.length)return;
  const supported=files.filter(file=>/\.(md|markdown|txt)$/i.test(file.name));
  if(supported.length!==files.length)setStatus("Sebagian file dilewati","Hanya .md, .markdown, dan .txt yang diterima.");
  if(!supported.length)return;
  if(supported.length>MAX_FILES){setStatus("Impor dibatalkan","Batas maksimal 100 file per impor.");return;}
  const total=supported.reduce((sum,file)=>sum+file.size,0);
  if(total>MAX_TOTAL_BYTES||supported.some(file=>file.size>MAX_FILE_BYTES)){setStatus("Impor dibatalkan","Maksimal 1 MiB per file dan 5 MiB total.");return;}
  try{
    setStatus("Membaca file untuk dikirim","Isi dokumen akan disimpan di server workspace.");
    const items=await Promise.all(supported.map(async file=>({path:file.webkitRelativePath||file.name,content:await file.text()})));
    const result=await api("/v1/documents/import",{method:"POST",body:{documents:items}});
    await refreshWorkspace();
    setStatus("Sinkronisasi berhasil",result.inserted+" baru · "+result.updated+" diperbarui · "+result.unchanged+" tidak berubah · "+(result.bytes/1024).toFixed(1)+" KiB dikirim ke cloud.");
    showPanel("overview");
  }catch(error){setStatus("Impor gagal",error.message);}
}
$("#fileInput").addEventListener("change",event=>{importFiles(event.target.files);event.target.value="";});
$("#clearDocs").addEventListener("click",async()=>{try{await refreshWorkspace();setStatus("Workspace disinkronkan","Data tetap tersimpan di database cloud.");}catch(error){setStatus("Sinkronisasi gagal",error.message);}});
const dropZone=$("#dropZone");
["dragenter","dragover"].forEach(type=>dropZone.addEventListener(type,event=>{event.preventDefault();dropZone.classList.add("dragover");}));
["dragleave","drop"].forEach(type=>dropZone.addEventListener(type,event=>{event.preventDefault();dropZone.classList.remove("dragover");}));
dropZone.addEventListener("drop",event=>importFiles(event.dataTransfer.files));
function layoutNodes(nodes){
  const sorted=[...nodes].sort((a,b)=>(b.inbound+b.outbound)-(a.inbound+a.outbound)||a.title.localeCompare(b.title)),positions=new Map(),cx=450,cy=275,ringSize=20;
  sorted.forEach((node,index)=>{const ring=Math.floor(index/ringSize),count=Math.min(ringSize,sorted.length-ring*ringSize),slot=index%ringSize,angle=Math.PI*2*slot/count-Math.PI/2+ring*.19,radius=count===1?0:105+ring*55;positions.set(node.id,{x:cx+Math.cos(angle)*radius,y:cy+Math.sin(angle)*radius*.72});});
  return positions;
}
function createSvg(tag,attrs={}){const el=document.createElementNS("http://www.w3.org/2000/svg",tag);Object.entries(attrs).forEach(([key,value])=>el.setAttribute(key,String(value)));return el;}
function renderGraph(){
  const svg=$("#graphSvg"),stage=$("#graphStage"),empty=$(".empty-state",stage);
  if(!documents.length){svg.hidden=true;if(!empty){const e=document.createElement("div"),title=document.createElement("strong"),copy=document.createElement("p"),button=document.createElement("button"),symbol=document.createElement("span");e.className="empty-state";symbol.textContent="⌘";title.textContent="Belum ada peta dokumen";copy.textContent="Hubungkan workspace lalu impor dokumen Markdown.";button.className="button primary";button.textContent="Kembali ke overview";button.type="button";button.addEventListener("click",()=>showPanel("overview"));e.append(symbol,title,copy,button);stage.append(e);}$("#graphCount").textContent="0 nodes · 0 edges";showNodeDetail(null);return;}
  if(empty)empty.remove();svg.hidden=false;svg.replaceChildren();
  const search=$("#graphSearch").value.trim().toLowerCase(),visible=currentGraph.nodes.filter(node=>!search||(node.title+" "+node.path).toLowerCase().includes(search)),visibleIds=new Set(visible.map(node=>node.id)),positions=layoutNodes(currentGraph.nodes),edgeLayer=createSvg("g"),nodeLayer=createSvg("g");
  currentGraph.edges.forEach(edge=>{if(!visibleIds.has(edge.source)||!visibleIds.has(edge.target))return;const from=positions.get(edge.source),to=positions.get(edge.target);if(!from||!to)return;const line=createSvg("line",{x1:from.x,y1:from.y,x2:to.x,y2:to.y,class:"graph-edge"});if(selectedNode&&(edge.source===selectedNode||edge.target===selectedNode))line.classList.add("highlight");edgeLayer.append(line);});
  visible.forEach(node=>{const point=positions.get(node.id),group=createSvg("g",{class:"graph-node"+(node.inbound===0?" orphan":"")+(node.id===selectedNode?" selected":""),tabindex:"0",role:"button","aria-label":"Pilih dokumen "+node.title});group.append(createSvg("circle",{cx:point.x,cy:point.y,r:9+Math.min(7,(node.inbound+node.outbound)*1.5)}));const label=createSvg("text",{x:point.x+13,y:point.y+4});label.textContent=node.title.length>23?node.title.slice(0,21)+"…":node.title;group.append(label);const select=()=>{selectedNode=node.id;renderGraph();showNodeDetail(node);};group.addEventListener("click",select);group.addEventListener("keydown",event=>{if(event.key==="Enter"||event.key===" "){event.preventDefault();select();}});nodeLayer.append(group);});
  svg.append(edgeLayer,nodeLayer);$("#graphCount").textContent=visible.length+" / "+currentGraph.nodes.length+" nodes · "+currentGraph.edges.length+" edges";
  if(selectedNode&&!visibleIds.has(selectedNode))showNodeDetail(null);else if(selectedNode)showNodeDetail(currentGraph.nodes.find(node=>node.id===selectedNode));
}
function showNodeDetail(node){
  const panel=$("#graphDetail");panel.replaceChildren();const eyebrow=document.createElement("p");eyebrow.className="eyebrow";eyebrow.textContent="NODE INSPECTOR";panel.append(eyebrow);
  if(!node){const title=document.createElement("h2"),copy=document.createElement("p");title.textContent="Pilih satu dokumen";copy.textContent=documents.length?"Pilih simpul untuk melihat backlink cloud.":"Hubungkan workspace untuk memuat peta.";panel.append(title,copy);return;}
  const title=document.createElement("h2"),path=document.createElement("p"),meta=document.createElement("p");title.textContent=node.title;path.textContent=node.path;meta.textContent=node.inbound+" backlink · "+node.outbound+" tautan keluar";panel.append(title,path,meta);
  const appendList=(label,ids)=>{const heading=document.createElement("p");heading.className="eyebrow";heading.textContent=label;panel.append(heading);const list=document.createElement("ul");list.className="detail-list";if(!ids.length){const item=document.createElement("li");item.textContent="Tidak ada";list.append(item);}ids.forEach(id=>{const other=currentGraph.nodes.find(item=>item.id===id);if(other){const item=document.createElement("li");item.textContent=other.title;list.append(item);}});panel.append(list);};
  appendList("LINKS TO",currentGraph.edges.filter(edge=>edge.source===node.id).map(edge=>edge.target));appendList("BACKLINKS FROM",currentGraph.edges.filter(edge=>edge.target===node.id).map(edge=>edge.source));
}
$("#graphSearch").addEventListener("input",renderGraph);
$("#downloadGraph").addEventListener("click",()=>downloadText("ruang-knowledge-graph.json",JSON.stringify({generatedAt:new Date().toISOString(),nodes:currentGraph.nodes,edges:currentGraph.edges,unresolved:currentGraph.unresolved},null,2),"application/json"));
function renderDiff(lines,summary){
  const output=$("#diffOutput"),chips=$("#diffSummary");output.replaceChildren();chips.replaceChildren();
  [["+"+summary.added+" ditambahkan","add"],["−"+summary.removed+" dihapus","remove"],[summary.unchanged+" tetap",""]].forEach(([text,kind])=>{const chip=document.createElement("span");chip.className="diff-chip "+kind;chip.textContent=text;chips.append(chip);});
  const fragment=document.createDocumentFragment();lines.forEach(line=>{const row=document.createElement("div"),old=document.createElement("span"),next=document.createElement("span"),mark=document.createElement("span"),code=document.createElement("span");row.className="diff-line "+(line.type==="added"?"added":line.type==="removed"?"removed":"equal");old.className=next.className="ln";mark.className="mark";code.className="code";old.textContent=line.oldLine||"";next.textContent=line.newLine||"";mark.textContent=line.type==="added"?"+":line.type==="removed"?"−":" ";code.textContent=line.text||" ";row.append(old,next,mark,code);fragment.append(row);});output.append(fragment);
}
$("#runDiff").addEventListener("click",async()=>{
  const leftId=$("#leftDoc").value,rightId=$("#rightDoc").value;if(!leftId||!rightId){$("#diffStatus").textContent="Pilih dua dokumen cloud yang berbeda.";return;}
  if(leftId===rightId){$("#diffStatus").textContent="Pilih dua dokumen yang berbeda.";return;}
  try{const result=await api("/v1/diff",{method:"POST",body:{leftId,rightId}});lastDiff=result.lines;renderDiff(result.lines,result.summary);$("#diffStatus").textContent=result.left.path+" r"+result.left.revision+" ↔ "+result.right.path+" r"+result.right.revision;}
  catch(error){$("#diffStatus").textContent=error.message;$("#diffOutput").replaceChildren();$("#diffSummary").replaceChildren();}
});
async function loadHistory(){
  const id=$("#historyDoc").value||$("#leftDoc").value||$("#rightDoc").value;if(!id){$("#revisionHistory").textContent="Pilih dokumen terlebih dahulu.";return;}
  try{
    const result=await api("/v1/documents/"+id+"/revisions"),doc=documents.find(item=>item.id===id),container=$("#revisionHistory");container.replaceChildren();
    const heading=document.createElement("p");heading.className="eyebrow";heading.textContent="PERSISTENT REVISION HISTORY · "+(doc?.path||"");container.append(heading);
    if(!result.revisions.length){container.textContent="Belum ada riwayat revisi.";return;}
    result.revisions.forEach(revision=>{const row=document.createElement("div"),label=document.createElement("span"),restore=document.createElement("button");row.className="revision-row";label.textContent="Revision "+revision.revision+" · "+new Date(revision.changed_at).toLocaleString()+" · "+revision.bytes+" bytes";restore.className="button quiet";restore.type="button";restore.textContent="Pulihkan";restore.disabled=revision.revision===doc?.revision;restore.addEventListener("click",async()=>{if(!window.confirm("Pulihkan revisi "+revision.revision+"? Versi saat ini akan tetap tersimpan sebagai riwayat."))return;try{await api("/v1/documents/"+id+"/restore",{method:"POST",body:{revision:revision.revision}});await refreshWorkspace();await loadHistory();setStatus("Revisi dipulihkan","Revisi baru dibuat; versi sebelumnya tetap ada di riwayat.");}catch(error){setStatus("Gagal memulihkan revisi",error.message);}});row.append(label,restore);container.append(row);});
  }catch(error){$("#revisionHistory").textContent=error.message;}
}
$("#loadSelected").addEventListener("click",loadHistory);
$("#historyDoc").addEventListener("change",loadHistory);
function renderRadar(){
  const rows=$("#radarRows");rows.replaceChildren();
  if(!documents.length){const row=document.createElement("tr"),cell=document.createElement("td");cell.colSpan=6;cell.className="table-empty";cell.textContent=accessToken?"Belum ada dokumen di cloud workspace.":"Hubungkan workspace untuk memuat audit.";row.append(cell);rows.append(row);$("#radarStatus").textContent="Menunggu sinkronisasi cloud";["radarFresh","radarAging","radarStale","radarUnknown"].forEach(id=>$("#"+id).textContent="0");return;}
  const counts={fresh:0,aging:0,stale:0,unknown:0};
  radarResults.forEach(item=>{counts[item.status]++;const row=document.createElement("tr"),title=document.createElement("td"),updated=document.createElement("td"),age=document.createElement("td"),status=document.createElement("td"),pill=document.createElement("span"),inbound=document.createElement("td"),broken=document.createElement("td");title.textContent=item.title;title.title=item.path;updated.textContent=item.updated||"—";updated.title=item.dateSource;age.textContent=item.ageDays===null?"—":item.ageDays+" hari";pill.className="status-pill "+item.status;pill.textContent=item.status.toUpperCase();status.append(pill);inbound.textContent=String(item.inbound)+(item.orphan?" · orphan":"");broken.textContent=String(item.brokenLinks);if(item.brokenLinks)broken.style.color="var(--red)";row.append(title,updated,age,status,inbound,broken);rows.append(row);});
  $("#radarFresh").textContent=counts.fresh;$("#radarAging").textContent=counts.aging;$("#radarStale").textContent=counts.stale;$("#radarUnknown").textContent=counts.unknown;$("#radarStatus").textContent=documents.length+" dokumen cloud · "+currentGraph.unresolved.length+" tautan tidak terselesaikan";
}
$("#exportRadar").addEventListener("click",()=>{
  const rows=[["path","title","updated","status","age_days","inbound_links","outbound_links","broken_links","orphan"]];radarResults.forEach(item=>rows.push([item.path,item.title,item.updated,item.status,item.ageDays??"",item.inbound,item.outbound,item.brokenLinks,item.orphan?"yes":"no"]));
  const encode=value=>{let text=String(value);if(/^[\u0000-\u0020]*[=+\-@]/.test(text))text="'"+text;return '"'+text.replace(/"/g,'""')+'"';};downloadText("ruang-staleness-radar.csv",rows.map(row=>row.map(encode).join(",")).join("\r\n"),"text/csv;charset=utf-8");
});
function renderRadarWhenDisconnected(){renderOverview(null);renderRadar();}
$("#historyDoc").addEventListener("change",loadHistory);
setConnected(false);renderRadarWhenDisconnected();setStatus("Workspace belum terhubung","Masukkan workspace access key untuk memuat data tersimpan.");
