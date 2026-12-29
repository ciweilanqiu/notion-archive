import test from"node:test";import assert from"node:assert/strict";import{createSnakeState,setSnakeDirection,stepSnake,createMemoryDeck,evaluateMemoryPair,reactionScore}from"../games.mjs";
test("snake moves and keeps length",()=>{const s=createSnakeState(10,10,()=>.5);s.status="running";const n=stepSnake(s,10,10,()=>.5);assert.deepEqual(n.body[0],{x:5,y:6});assert.equal(n.body.length,3);});
test("snake blocks reverse",()=>assert.equal(setSnakeDirection(createSnakeState(),"left").nextDirection,"right"));
test("snake detects wall collision",()=>{const s={body:[{x:19,y:2},{x:18,y:2}],direction:"right",nextDirection:"right",food:{x:8,y:8},score:0,status:"running"};assert.equal(stepSnake(s).status,"over");});
test("snake grows after eating",()=>{const s={body:[{x:4,y:6},{x:3,y:6},{x:2,y:6}],direction:"right",nextDirection:"right",food:{x:5,y:6},score:0,status:"running"};const n=stepSnake(s,20,14,()=>0);assert.equal(n.body.length,4);assert.equal(n.score,1);});
test("memory deck has two copies per symbol",()=>{const d=createMemoryDeck(6,()=>.25);assert.equal(d.length,12);assert.equal(new Set(d.map(c=>c.symbol)).size,6);});
test("memory pair detects a match and same-card choice is invalid",()=>{const d=[{symbol:"A"},{symbol:"A"}];assert.equal(evaluateMemoryPair(d,0,1).match,true);assert.equal(evaluateMemoryPair(d,0,0).valid,false);});
test("reaction timing validates monotonic values",()=>{assert.equal(reactionScore(100,247),147);assert.equal(reactionScore(200,100),null);});
