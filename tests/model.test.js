import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {validate,blank,inspect,change,greedy,maximum,allocationRows} from '../site/model.js';
const data=JSON.parse(readFileSync(new URL('../site/data/scenarios.json',import.meta.url))),scenarios=validate(data),s=scenarios[0];
test('three synthetic scenarios and exact declared quantities',()=>{assert.equal(scenarios.length,3);assert.equal(inspect(s,blank(s)).supply,14);assert.equal(inspect(s,blank(s)).demand,15);});
test('configuration rejects malformed counts, duplicate IDs, false provenance and unknown compatibility',()=>{for(const mutate of [x=>x.synthetic=false,x=>x.scenarios[0].stock[0].count=-1,x=>x.scenarios[0].stock[1].id='flat',x=>x.scenarios[0].needs[0].accepts.push('unknown')]){const bad=structuredClone(data);mutate(bad);assert.throws(()=>validate(bad));}});
test('manual changes conserve stock/demand and are immutable',()=>{const old=blank(s),m=change(s,old,0,0,2);assert.equal(old[0][0],0);assert.equal(m[0][0],2);assert.deepEqual(inspect(s,m).stock,[3,4,3,2]);assert.deepEqual(inspect(s,m).needs,[3,5,3,2]);assert.equal(inspect(s,change(s,m,0,0,-1)).total,1);});
test('reject incompatible, excessive, fractional, negative and invalid allocations',()=>{const old=blank(s);assert.throws(()=>change(s,old,0,2,1));assert.throws(()=>change(s,old,0,0,6));assert.throws(()=>change(s,old,0,0,-1));assert.throws(()=>change(s,old,0,0,1.5));assert.throws(()=>change(s,old,9,0,1));const m=change(s,old,0,0,4);assert.throws(()=>change(s,m,1,0,2));});
test('first-fit and maximum-flow demonstrate meaningful, exact gap',()=>{assert.deepEqual(scenarios.map(x=>[inspect(x,greedy(x)).total,inspect(x,maximum(x)).total]),[[10,14],[11,15],[8,8]]);});
test('maximum flow always deterministic, feasible and conserves supply/demand',()=>{for(const x of scenarios){const m=maximum(x),v=inspect(x,m);assert.deepEqual(m,maximum(x));assert.equal(v.stock.reduce((a,b)=>a+b,0)+v.total,v.supply);assert.equal(v.needs.reduce((a,b)=>a+b,0)+v.total,v.demand);assert.ok(v.total>=inspect(x,greedy(x)).total);}});
test('independent exhaustive oracle verifies 1,296 small graph/capacity cases',()=>{
 let checked=0;
 for(let a=0;a<=2;a++)for(let b=0;b<=2;b++)for(let c=0;c<=2;c++)for(let d=0;d<=2;d++)for(let mask=0;mask<16;mask++){
  const x={stock:[{id:'a',count:a},{id:'b',count:b}],needs:[{id:'x',count:c,accepts:['a','b'].filter((_,i)=>mask&(1<<i))},{id:'y',count:d,accepts:['a','b'].filter((_,i)=>mask&(1<<(i+2)))}]};
  let oracle=0;
  for(let ax=0;ax<=2;ax++)for(let ay=0;ay<=2;ay++)for(let bx=0;bx<=2;bx++)for(let by=0;by<=2;by++){
   if(ax+ay>a||bx+by>b||ax+bx>c||ay+by>d)continue;
   if(ax&&!(mask&1)||bx&&!(mask&2)||ay&&!(mask&4)||by&&!(mask&8))continue;
   oracle=Math.max(oracle,ax+ay+bx+by);
  }
  assert.equal(inspect(x,maximum(x)).total,oracle,`mask ${mask}, caps ${a},${b},${c},${d}`);checked++;
 }
 assert.equal(checked,1296);
});
test('ledger filters exact nonzero connections without changing plan',()=>{const m=change(s,change(s,blank(s),0,0,2),1,2,3);assert.equal(allocationRows(s,m).length,2);assert.equal(allocationRows(s,m,'flat')[0].amount,2);assert.equal(allocationRows(s,m,'sleeve').length,0);assert.equal(inspect(s,m).total,5);});
