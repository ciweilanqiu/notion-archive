export const MAX_DIFF_CELLS = 1200000;
function safeDecode(value){try{return decodeURIComponent(value)}catch{return value}}
function cleanCode(content){return String(content||"").replace(/<!--[\s\S]*?-->/g," ").replace(/(^|\n)\s{0,3}(\x60{3,}|~{3,})[\s\S]*?\n\s{0,3}\2[^\n]*/g,"$1 ").replace(/\x60[^\n\x60]*\x60/g," ")}
function frontmatter(content){
  const match=String(content||"").match(/^---\s*\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
  if(!match)return {};
  const values={};
  for(const line of match[1].split(/\r?\n/)){const pair=line.match(/^\s*([A-Za-z][\w-]*)\s*:\s*(.*?)\s*$/);if(pair)values[pair[1].toLowerCase()]=pair[2].replace(/^['"]|['"]$/g,"")}
  return values
}
function titleFromDocument(path,content){
  const meta=frontmatter(content);if(meta.title)return meta.title;
  const heading=String(content||"").match(/^#\s+(.+)$/m);if(heading)return heading[1].trim();
  return String(path||"Untitled").split("/").pop().replace(/\.(md|markdown|txt)$/i,"")||"Untitled"
}
function normalizePath(value){
  const parts=[];for(const part of safeDecode(String(value||"").replace(/\\/g,"/")).split("/")){
    if(!part||part===".")continue;if(part==="..")parts.pop();else parts.push(part)
  }return parts.join("/")
}
function keyOf(value){return String(value||"").toLowerCase().replace(/\.(md|markdown|txt)$/i,"").replace(/[\s_-]+/g,"").replace(/[^a-z0-9]/g,"")}
function extractLinks(content){
  const source=cleanCode(content),links=[];
  for(const match of source.matchAll(/\[\[([^\]]+)\]\]/g)){const raw=match[1].split("|")[0].split("#")[0].trim();if(raw)links.push({target:raw,type:"wiki"})}
  for(const match of source.matchAll(/!?\[[^\]]*\]\(\s*(<[^>]+>|[^)\s]+)(?:\s+[^)]*)?\)/g)){
    let raw=match[1].replace(/^<|>$/g,"").trim();if(!raw||/^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i.test(raw))continue;
    raw=raw.split("#")[0].split("?")[0];if(!raw)continue;
    const ext=raw.match(/\.([a-z0-9]+)$/i);if(ext&&!["md","markdown","txt"].includes(ext[1].toLowerCase()))continue;
    links.push({target:raw,type:"markdown"})
  }return links
}
function dateFromValue(value){if(!value)return null;const date=new Date(value);return Number.isNaN(date.getTime())?null:date}
export function getDocumentDate(document){
  const meta=frontmatter(document.content),value=meta.updated||meta.modified||meta.lastmod||meta.date||meta.published;
  const fromMeta=dateFromValue(value);if(fromMeta)return {date:fromMeta,source:"frontmatter"};
  const fromFile=dateFromValue(document.lastModified);if(fromFile)return {date:fromFile,source:"file metadata"};
  return {date:null,source:"unknown"}
}
export function buildKnowledgeGraph(documents){
  const docs=(documents||[]).map((doc,index)=>({id:String(doc.id||doc.path||"document-"+index),path:normalizePath(doc.path||doc.name||"document-"+index+".md"),title:titleFromDocument(doc.path||doc.name,doc.content),content:String(doc.content||"")}));
  const byPath=new Map(),bySlug=new Map(),byTitle=new Map();
  for(const doc of docs){
    byPath.set(doc.path.toLowerCase(),doc);
    const slug=keyOf(doc.path.split("/").pop()),title=keyOf(doc.title);
    if(!bySlug.has(slug))bySlug.set(slug,[]);if(!byTitle.has(title))byTitle.set(title,[]);
    bySlug.get(slug).push(doc);byTitle.get(title).push(doc)
  }
  const pairs=new Map(),unresolved=[];
  for(const source of docs)for(const link of extractLinks(source.content)){
    const target=link.target.replace(/\\/g,"/").trim();let resolved=null;
    if(link.type==="wiki"){
      const wanted=keyOf(target),matches=byTitle.get(wanted)||bySlug.get(wanted)||[];
      if(matches.length===1)resolved=matches[0]
    }else{
      const relative=target.startsWith("/")?target.slice(1):source.path.split("/").slice(0,-1).concat(target).join("/");
      const candidate=normalizePath(relative);resolved=byPath.get(candidate.toLowerCase())||null;
      if(!resolved){const matches=bySlug.get(keyOf(candidate.split("/").pop()))||[];if(matches.length===1)resolved=matches[0]}
    }
    if(!resolved){unresolved.push({sourceId:source.id,sourcePath:source.path,target,type:link.type});continue}
    if(source.id===resolved.id)continue;
    const pair=source.id+"->"+resolved.id,current=pairs.get(pair)||{source:source.id,target:resolved.id,count:0};current.count++;pairs.set(pair,current)
  }
  const edges=[...pairs.values()],incoming=new Map(docs.map(doc=>[doc.id,0])),outgoing=new Map(docs.map(doc=>[doc.id,0]));
  for(const edge of edges){outgoing.set(edge.source,(outgoing.get(edge.source)||0)+1);incoming.set(edge.target,(incoming.get(edge.target)||0)+1)}
  const nodes=docs.map(doc=>({id:doc.id,path:doc.path,title:doc.title,inbound:incoming.get(doc.id)||0,outbound:outgoing.get(doc.id)||0}));
  return {nodes,edges,unresolved}
}
export function analyzeFreshness(documents,graph,now=Date.now()){
  const nodeById=new Map((graph?.nodes||[]).map(node=>[node.id,node])),brokenBySource=new Map();
  for(const broken of graph?.unresolved||[])brokenBySource.set(broken.sourceId,(brokenBySource.get(broken.sourceId)||0)+1);
  const results=(documents||[]).map((doc,index)=>{
    const id=String(doc.id||doc.path||"document-"+index),dateInfo=getDocumentDate(doc);
    const ageDays=dateInfo.date?Math.max(0,Math.floor((now-dateInfo.date.getTime())/86400000)):null;
    const status=ageDays===null?"unknown":ageDays>90?"stale":ageDays>30?"aging":"fresh",node=nodeById.get(id);
    return {id,path:normalizePath(doc.path||doc.name||id),title:titleFromDocument(doc.path||doc.name,doc.content),updated:dateInfo.date?dateInfo.date.toISOString().slice(0,10):"",dateSource:dateInfo.source,ageDays,status,inbound:node?.inbound||0,outbound:node?.outbound||0,brokenLinks:brokenBySource.get(id)||0,orphan:(node?.inbound||0)===0}
  });
  const order={stale:0,unknown:1,aging:2,fresh:3};
  return results.sort((a,b)=>order[a.status]-order[b.status]||(b.ageDays??-1)-(a.ageDays??-1))
}
export function diffLines(oldText,newText,maxCells=MAX_DIFF_CELLS){
  const oldLines=String(oldText??"").replace(/\r\n/g,"\n").split("\n"),newLines=String(newText??"").replace(/\r\n/g,"\n").split("\n");
  const rows=oldLines.length+1,columns=newLines.length+1;if(rows*columns>maxCells)throw new RangeError("Dokumen terlalu besar untuk dibandingkan sekaligus. Pecah teks menjadi beberapa bagian.");
  const width=columns,matrix=new Uint32Array(rows*columns);
  for(let i=oldLines.length-1;i>=0;i--)for(let j=newLines.length-1;j>=0;j--){const cell=i*width+j;matrix[cell]=oldLines[i]===newLines[j]?matrix[(i+1)*width+j+1]+1:Math.max(matrix[(i+1)*width+j],matrix[i*width+j+1])}
  const output=[];let i=0,j=0;
  while(i<oldLines.length&&j<newLines.length){
    if(oldLines[i]===newLines[j]){output.push({type:"equal",oldLine:i+1,newLine:j+1,text:oldLines[i]});i++;j++}
    else if(matrix[(i+1)*width+j]>=matrix[i*width+j+1]){output.push({type:"removed",oldLine:i+1,newLine:"",text:oldLines[i]});i++}
    else{output.push({type:"added",oldLine:"",newLine:j+1,text:newLines[j]});j++}
  }
  while(i<oldLines.length)output.push({type:"removed",oldLine:i+1,newLine:"",text:oldLines[i++]});
  while(j<newLines.length)output.push({type:"added",oldLine:"",newLine:j+1,text:newLines[j++]});
  return output
}
