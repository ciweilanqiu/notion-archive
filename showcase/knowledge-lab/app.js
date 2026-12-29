import { buildKnowledgeGraph, analyzeFreshness, diffLines } from "./engine.mjs";
const $=(selector,root=document)=>root.querySelector(selector),$$=(selector,root=document)=>[...root.querySelectorAll(selector)];
const MAX_FILES=100,MAX_TOTAL_BYTES=5*1024*1024,MAX_FILE_BYTES=1024*1024;
let documents=[],currentGraph={nodes:[],edges:[],unresolved:[]},radarResults=[],selectedNode=null,lastDiff=[];
function showPanel(name){
  $$(".tab").forEach(tab=>{const active=tab.dataset.view===name;tab.classList.toggle("active",active);if(active)tab.setAttribute("aria-current","page");else tab.removeAttribute("aria-current")});
  $$(".panel").forEach(panel=>{const active=panel.dataset.panel===name;panel.hidden=!active;panel.classList.toggle("active",active)});
  if(name==="graph")renderGraph();if(name==="radar")renderRadar()
}
$$(".tab").forEach(tab=>tab.addEventListener("click",()=>showPanel(tab.dataset.view)));
$$("[data-go]").forEach(button=>button.addEventListener("click",()=>showPanel(button.dataset.go)));
$("#themeToggle").addEventListener("click",()=>{const root=document.documentElement;root.dataset.theme=root.dataset.theme==="light"?"dark":"light"});
function setStatus(message,meta=""){$("#workspaceStatus").textContent=message;$("#workspaceMeta").textContent=meta}
function downloadText(name,text,type){
  const blob=new Blob([text],{type:type||"text/plain;charset=utf-8"}),url=URL.createObjectURL(blob),anchor=document.createElement("a");
  anchor.href=url;anchor.download=name;document.body.append(anchor);anchor.click();anchor.remove();window.setTimeout(()=>URL.revokeObjectURL(url),1000)
}
function uniquePath(path,used){
  const base=String(path||"document.md").replace(/\\/g,"/").split("/").filter(Boolean).join("/")||"document.md";
  if(!used.has(base.toLowerCase())){used.add(base.toLowerCase());return base}
  const dot=base.lastIndexOf("."),stem=dot>0?base.slice(0,dot):base,ext=dot>0?base.slice(dot):"";let index=2;
  while(used.has((stem+"-"+index+ext).toLowerCase()))index++;
  const next=stem+"-"+index+ext;used.add(next.toLowerCase());return next
}
async function importFiles(fileList){
  const files=[...(fileList||[])];if(!files.length)return;
  const supported=files.filter(file=>/\.(md|markdown|txt)$/i.test(file.name));
  if(supported.length!==files.length)setStatus("Sebagian file dilewati","Hanya .md, .markdown, dan .txt yang diterima.");
  if(!supported.length)return;
  if(supported.length>MAX_FILES){setStatus("Impor dibatalkan","Batas sesi adalah "+MAX_FILES+" file.");return}
  const bytes=supported.reduce((sum,file)=>sum+file.size,0);
  if(bytes>MAX_TOTAL_BYTES||supported.some(file=>file.size>MAX_FILE_BYTES)){setStatus("Impor dibatalkan","Maksimal 1 MB per file dan 5 MB total untuk menjaga memori browser.");return}
  try{
    const used=new Set(),loaded=await Promise.all(supported.map(async(file,index)=>({id:"doc-"+index+"-"+file.name.toLowerCase().replace(/[^a-z0-9]+/g,"-"),path:uniquePath(file.webkitRelativePath||file.name,used),content:await file.text(),lastModified:file.lastModified?new Date(file.lastModified).toISOString():""})));
    documents=loaded;selectedNode=null;refreshWorkspace();setStatus(documents.length+" dokumen dimuat",(bytes/1024).toFixed(1)+" KB · tersimpan sementara di memori tab");showPanel("overview")
  }catch(error){setStatus("Gagal membaca file",error.message||"Browser tidak dapat membaca salah satu file.")}
}
$("#fileInput").addEventListener("change",event=>importFiles(event.target.files));
$("#clearDocs").addEventListener("click",()=>{
  documents=[];currentGraph={nodes:[],edges:[],unresolved:[]};radarResults=[];selectedNode=null;$("#fileInput").value="";$("#leftText").value="";$("#rightText").value="";
  $("#diffOutput").replaceChildren();$("#diffSummary").replaceChildren();$("#diffStatus").textContent="Belum dibandingkan";refreshWorkspace();setStatus("Sesi dibersihkan","Tidak ada dokumen yang dipertahankan oleh Knowledge Lab.")
});
const dropZone=$("#dropZone");
["dragenter","dragover"].forEach(type=>dropZone.addEventListener(type,event=>{event.preventDefault();dropZone.classList.add("dragover")}));
["dragleave","drop"].forEach(type=>dropZone.addEventListener(type,event=>{event.preventDefault();dropZone.classList.remove("dragover")}));
dropZone.addEventListener("drop",event=>importFiles(event.dataTransfer.files));
function refreshWorkspace(){
  currentGraph=buildKnowledgeGraph(documents);radarResults=analyzeFreshness(documents,currentGraph);
  $("#clearDocs").disabled=!documents.length;$("#downloadGraph").disabled=!documents.length;$("#exportRadar").disabled=!documents.length;
  $("#overviewDocs").textContent=documents.length;$("#overviewEdges").textContent=currentGraph.edges.length;$("#overviewBroken").textContent=currentGraph.unresolved.length;
  $("#overviewStale").textContent=radarResults.filter(item=>item.status==="stale"||item.status==="unknown").length;
  fillDocumentSelects();renderGraph();renderRadar()
}
function fillDocumentSelects(){
  const left=$("#leftDoc"),right=$("#rightDoc"),prevLeft=left.value,prevRight=right.value;
  [left,right].forEach(select=>{select.replaceChildren(new Option("Tempel teks manual",""));documents.forEach(doc=>select.add(new Option(doc.path,doc.id)))});
  if(documents.some(doc=>doc.id===prevLeft))left.value=prevLeft;if(documents.some(doc=>doc.id===prevRight))right.value=prevRight;
  $("#loadSelected").disabled=!documents.length
}
function layoutNodes(nodes){
  const sorted=[...nodes].sort((a,b)=>(b.inbound+b.outbound)-(a.inbound+a.outbound)||a.title.localeCompare(b.title)),positions=new Map(),cx=450,cy=275,ringSize=20;
  sorted.forEach((node,index)=>{const ring=Math.floor(index/ringSize),count=Math.min(ringSize,sorted.length-ring*ringSize),slot=index%ringSize,angle=Math.PI*2*slot/count-Math.PI/2+ring*.19,radius=count===1?0:105+ring*55;positions.set(node.id,{x:cx+Math.cos(angle)*radius,y:cy+Math.sin(angle)*radius*.72})});
  return positions
}
function createSvg(tag,attrs={}){const el=document.createElementNS("http://www.w3.org/2000/svg",tag);Object.entries(attrs).forEach(([key,value])=>el.setAttribute(key,String(value)));return el}
function renderGraph(){
  const svg=$("#graphSvg"),stage=$("#graphStage"),empty=$(".empty-state",stage);
  if(!documents.length){
    svg.hidden=true;
    if(!empty){const e=document.createElement("div"),title=document.createElement("strong"),copy=document.createElement("p"),button=document.createElement("button"),symbol=document.createElement("span");
      e.className="empty-state";symbol.textContent="⌘";title.textContent="Belum ada peta dokumen";copy.textContent="Impor dokumen Markdown terlebih dahulu. Hubungan akan muncul dari tautan internal yang ditemukan.";button.className="button primary";button.textContent="Impor dokumen";button.type="button";button.addEventListener("click",()=>showPanel("overview"));e.append(symbol,title,copy,button);stage.append(e)}
    $("#graphCount").textContent="0 nodes · 0 edges";showNodeDetail(null);return
  }
  if(empty)empty.remove();svg.hidden=false;svg.replaceChildren();
  const search=$("#graphSearch").value.trim().toLowerCase(),visible=currentGraph.nodes.filter(node=>!search||(node.title+" "+node.path).toLowerCase().includes(search)),visibleIds=new Set(visible.map(node=>node.id)),positions=layoutNodes(currentGraph.nodes);
  const edgeLayer=createSvg("g"),nodeLayer=createSvg("g");
  currentGraph.edges.forEach(edge=>{if(!visibleIds.has(edge.source)||!visibleIds.has(edge.target))return;const from=positions.get(edge.source),to=positions.get(edge.target);if(!from||!to)return;const line=createSvg("line",{x1:from.x,y1:from.y,x2:to.x,y2:to.y,class:"graph-edge"});if(selectedNode&&(edge.source===selectedNode||edge.target===selectedNode))line.classList.add("highlight");edgeLayer.append(line)});
  visible.forEach(node=>{
    const point=positions.get(node.id),group=createSvg("g",{class:"graph-node"+(node.inbound===0?" orphan":"")+(node.id===selectedNode?" selected":""),tabindex:"0",role:"button","aria-label":"Pilih dokumen "+node.title});
    group.append(createSvg("circle",{cx:point.x,cy:point.y,r:9+Math.min(7,(node.inbound+node.outbound)*1.5)}));
    const label=createSvg("text",{x:point.x+13,y:point.y+4});label.textContent=node.title.length>23?node.title.slice(0,21)+"…":node.title;group.append(label);
    const select=()=>{selectedNode=node.id;renderGraph();showNodeDetail(node)};
    group.addEventListener("click",select);group.addEventListener("keydown",event=>{if(event.key==="Enter"||event.key===" "){event.preventDefault();select()}});
    nodeLayer.append(group)
  });
  svg.append(edgeLayer,nodeLayer);$("#graphCount").textContent=visible.length+" / "+currentGraph.nodes.length+" nodes · "+currentGraph.edges.length+" edges";
  if(selectedNode&&!visibleIds.has(selectedNode))showNodeDetail(null);else if(selectedNode)showNodeDetail(currentGraph.nodes.find(node=>node.id===selectedNode))
}
function showNodeDetail(node){
  const panel=$("#graphDetail");panel.replaceChildren();const eyebrow=document.createElement("p");eyebrow.className="eyebrow";eyebrow.textContent="NODE INSPECTOR";panel.append(eyebrow);
  if(!node){const title=document.createElement("h2"),copy=document.createElement("p");title.textContent="Pilih satu dokumen";copy.textContent=documents.length?"Pilih simpul pada grafik untuk melihat relasi keluar dan backlink.":"Impor dokumen Markdown untuk membangun peta pengetahuan.";panel.append(title,copy);return}
  const title=document.createElement("h2"),path=document.createElement("p"),meta=document.createElement("p");title.textContent=node.title;path.textContent=node.path;meta.textContent=node.inbound+" backlink · "+node.outbound+" tautan keluar";panel.append(title,path,meta);
  const appendList=(label,ids)=>{const heading=document.createElement("p");heading.className="eyebrow";heading.textContent=label;panel.append(heading);const list=document.createElement("ul");list.className="detail-list";if(!ids.length){const item=document.createElement("li");item.textContent="Tidak ada";list.append(item)}ids.forEach(id=>{const other=currentGraph.nodes.find(item=>item.id===id);if(other){const item=document.createElement("li");item.textContent=other.title;list.append(item)}});panel.append(list)};
  appendList("LINKS TO",currentGraph.edges.filter(edge=>edge.source===node.id).map(edge=>edge.target));appendList("BACKLINKS FROM",currentGraph.edges.filter(edge=>edge.target===node.id).map(edge=>edge.source))
}
$("#graphSearch").addEventListener("input",renderGraph);
$("#downloadGraph").addEventListener("click",()=>downloadText("ruang-knowledge-graph.json",JSON.stringify({generatedAt:new Date().toISOString(),nodes:currentGraph.nodes,edges:currentGraph.edges,unresolved:currentGraph.unresolved},null,2),"application/json"));
$("#loadSelected").addEventListener("click",()=>{
  const left=documents.find(doc=>doc.id===$("#leftDoc").value),right=documents.find(doc=>doc.id===$("#rightDoc").value);
  if(left)$("#leftText").value=left.content;if(right)$("#rightText").value=right.content;$("#diffStatus").textContent="Dokumen dimuat dari sesi lokal"
});
function renderDiff(){
  const output=$("#diffOutput"),summary=$("#diffSummary");output.replaceChildren();summary.replaceChildren();
  const removed=lastDiff.filter(line=>line.type==="removed").length,added=lastDiff.filter(line=>line.type==="added").length,equal=lastDiff.length-removed-added;
  [["+"+added+" ditambahkan","add"],["−"+removed+" dihapus","remove"],[equal+" tetap",""]].forEach(([text,kind])=>{const chip=document.createElement("span");chip.className="diff-chip "+kind;chip.textContent=text;summary.append(chip)});
  const fragment=document.createDocumentFragment();
  lastDiff.forEach(line=>{const row=document.createElement("div");row.className="diff-line "+(line.type==="added"?"added":line.type==="removed"?"removed":"equal");const old=document.createElement("span"),next=document.createElement("span"),mark=document.createElement("span"),code=document.createElement("span");old.className=next.className="ln";mark.className="mark";code.className="code";old.textContent=line.oldLine||"";next.textContent=line.newLine||"";mark.textContent=line.type==="added"?"+":line.type==="removed"?"−":" ";code.textContent=line.text||" ";row.append(old,next,mark,code);fragment.append(row)});
  output.append(fragment)
}
$("#runDiff").addEventListener("click",()=>{
  try{lastDiff=diffLines($("#leftText").value,$("#rightText").value);renderDiff();$("#diffStatus").textContent="Perbandingan selesai · "+lastDiff.length+" baris"}
  catch(error){$("#diffStatus").textContent=error.message||"Tidak dapat membandingkan dokumen." ;$("#diffSummary").replaceChildren();$("#diffOutput").replaceChildren()}
});
function renderRadar(){
  const rows=$("#radarRows");rows.replaceChildren();
  if(!documents.length){const row=document.createElement("tr"),cell=document.createElement("td");cell.colSpan=6;cell.className="table-empty";cell.textContent="Impor dokumen untuk menjalankan audit.";row.append(cell);rows.append(row);$("#radarStatus").textContent="Menunggu impor dokumen";$("#radarFresh").textContent="0";$("#radarAging").textContent="0";$("#radarStale").textContent="0";$("#radarUnknown").textContent="0";return}
  const counts={fresh:0,aging:0,stale:0,unknown:0};
  radarResults.forEach(item=>{
    counts[item.status]++;const row=document.createElement("tr"),title=document.createElement("td"),updated=document.createElement("td"),age=document.createElement("td"),status=document.createElement("td"),pill=document.createElement("span"),inbound=document.createElement("td"),broken=document.createElement("td");
    title.textContent=item.title;title.title=item.path;updated.textContent=item.updated||"—";updated.title=item.dateSource;age.textContent=item.ageDays===null?"—":item.ageDays+" hari";pill.className="status-pill "+item.status;pill.textContent=item.status.toUpperCase();status.append(pill);inbound.textContent=String(item.inbound)+(item.orphan?" · orphan":"");broken.textContent=String(item.brokenLinks);if(item.brokenLinks)broken.style.color="var(--red)";row.append(title,updated,age,status,inbound,broken);rows.append(row)
  });
  $("#radarFresh").textContent=counts.fresh;$("#radarAging").textContent=counts.aging;$("#radarStale").textContent=counts.stale;$("#radarUnknown").textContent=counts.unknown;
  $("#radarStatus").textContent=documents.length+" dokumen · "+currentGraph.unresolved.length+" tautan tidak terselesaikan"
}
$("#exportRadar").addEventListener("click",()=>{
  const rows=[["path","title","updated","status","age_days","inbound_links","outbound_links","broken_links","orphan"]];
  radarResults.forEach(item=>rows.push([item.path,item.title,item.updated,item.status,item.ageDays??"",item.inbound,item.outbound,item.brokenLinks,item.orphan?"yes":"no"]));
  const encodeCell=value=>{
    let text=String(value);
    if(/^[\u0000-\u0020]*[=+\-@]/.test(text))text="'"+text;
    return '"'+text.replace(/"/g,'""')+'"';
  };
  const csv=rows.map(row=>row.map(encodeCell).join(",")).join("\r\n");downloadText("ruang-staleness-radar.csv",csv,"text/csv;charset=utf-8")
});
refreshWorkspace();
