import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const root=resolve("showcase/knowledge-lab");
const html=readFileSync(resolve(root,"index.html"),"utf8");
const app=readFileSync(resolve(root,"app.js"),"utf8");
const readme=readFileSync(resolve(root,"README.md"),"utf8");
const workerSource=readFileSync(resolve("cloudflare/knowledge-lab-api/worker.js"),"utf8");
const migration=readFileSync(resolve("cloudflare/knowledge-lab-api/migrations/0001_initial.sql"),"utf8");
const worker=await import("data:text/javascript;base64,"+Buffer.from(workerSource).toString("base64"));

const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(match=>match[1]);
assert.equal(ids.length,new Set(ids).size,"Duplicate HTML IDs detected");
for(const id of ["authForm","accessKey","disconnect","fileInput","clearDocs","graphSvg","graphSearch","downloadGraph","graphDetail","leftDoc","rightDoc","historyDoc","loadSelected","runDiff","revisionHistory","diffOutput","radarRows","radarFresh","radarAging","radarStale","radarUnknown","exportRadar"])assert.ok(ids.includes(id),"Missing control: "+id);
assert.match(html,/CLOUD WORKSPACE/);
assert.match(html,/Workspace access key/);
assert.match(app,/knowledge-lab-api\.nurxyz06\.workers\.dev/);
assert.match(app,/\/v1\/documents\/import/);
assert.match(app,/\/v1\/graph/);
assert.match(app,/\/v1\/radar/);
assert.match(app,/\/v1\/diff/);
assert.match(app,/\/revisions/);
assert.doesNotMatch(app,/\b(localStorage|sessionStorage|indexedDB)\b/i,"Client must not persist workspace data or credentials in browser storage");
assert.doesNotMatch(app,/from\s+["']\.\/engine\.mjs["']/,"Graph/diff computation must run in the cloud API");
assert.match(readme,/server-backed shared workspace/i);
assert.match(readme,/Cloudflare D1/i);
assert.match(readme,/shared owner access key/i);
assert.match(migration,/CREATE TABLE IF NOT EXISTS documents/);
assert.match(migration,/CREATE TABLE IF NOT EXISTS document_revisions/);
assert.match(migration,/CREATE TABLE IF NOT EXISTS workspace_events/);

assert.equal(worker.normalizePath("folder/guide.md"),"folder/guide.md");
assert.throws(()=>worker.normalizePath("../private.md"),/keluar dari workspace/);
assert.throws(()=>worker.normalizePath("/absolute.md"),/Path dokumen tidak valid/);
assert.throws(()=>worker.normalizePath("image.png"),/Hanya file/);
assert.equal(worker.titleOf("guide.md","# Guide title"),"Guide title");
assert.equal(worker.titleOf("notes.md","---\ntitle: Project Notes\n---\nbody"),"Project Notes");

const docs=[
 {id:"intro",path:"intro.md",title:"Intro",content:"---\nupdated: 2026-12-20\n---\n# Intro\n\nSee [[Guide]] and [reference](./reference.md).\n\n[Missing](./missing.md)",updated_at:"2026-12-20T00:00:00.000Z"},
 {id:"guide",path:"reference.md",title:"Guide",content:"---\nupdated: 2026-08-01\n---\n# Guide\n\nBack to [Intro](intro.md)",updated_at:"2026-08-01T00:00:00.000Z"},
 {id:"orphan",path:"orphan.md",title:"Orphan",content:"# Orphan note",updated_at:"2026-12-20T00:00:00.000Z"},
 {id:"unknown",path:"unknown.md",title:"Undated",content:"# Undated",updated_at:"invalid"}
];
const graph=worker.graphOf(docs);
assert.equal(graph.nodes.length,4);
assert.equal(graph.edges.length,2);
assert.ok(graph.edges.some(edge=>edge.source==="intro"&&edge.target==="guide"));
assert.equal(graph.unresolved.length,1);
assert.equal(graph.unresolved[0].target,"./missing.md");
const radar=worker.radarOf(docs,graph,Date.parse("2026-12-29T00:00:00Z"));
assert.equal(radar.find(item=>item.id==="intro").status,"fresh");
assert.equal(radar.find(item=>item.id==="guide").status,"stale");
assert.equal(radar.find(item=>item.id==="orphan").orphan,true);
assert.equal(radar.find(item=>item.id==="unknown").status,"unknown");
assert.equal(radar.find(item=>item.id==="intro").brokenLinks,1);
const diff=worker.diffLines("alpha\nold line\nomega","alpha\nnew line\nomega\nend");
assert.equal(diff.filter(line=>line.type==="removed").length,1);
assert.equal(diff.filter(line=>line.type==="added").length,2);
assert.equal(diff.filter(line=>line.type==="equal").length,2);
const largeText=Array(1100).fill("x").join("\n");
assert.throws(()=>worker.diffLines(largeText,largeText),/terlalu besar/);

const health=await worker.handle(new Request("https://api.example/health"),{DB:{prepare:()=>({first:async()=>({ok:1})})}});
assert.equal(health.status,200);
assert.equal((await health.json()).storage,"cloudflare-d1");
const unauthorized=await worker.handle(new Request("https://api.example/v1/session",{headers:{Origin:"https://xyznemui.github.io"}}),{WORKSPACE_KEY:"test-workspace-key"});
assert.equal(unauthorized.status,401);
assert.equal(unauthorized.headers.get("Access-Control-Allow-Origin"),"https://xyznemui.github.io");
const forbiddenOrigin=await worker.handle(new Request("https://api.example/v1/session",{headers:{Origin:"https://evil.example"}}),{WORKSPACE_KEY:"test-workspace-key"});
assert.equal(forbiddenOrigin.status,403);

console.log("Knowledge Lab cloud validation passed: API auth/CORS, server-side graph/diff/radar, D1 schema, path safety, revision UI, and no browser persistence.");
