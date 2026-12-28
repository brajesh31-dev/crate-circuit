const STOCK_IDS=['flat','crate','sleeve','tube'], NEED_IDS=['flex','flat-only','box-only','roll'], SCENARIO_IDS=['exhibit','library','studio'];
const integer=n=>Number.isInteger(n)&&n>=0&&n<=30;
export function validate(data){
 if(data?.schema!=='crate-circuit-v1'||data.synthetic!==true||!Array.isArray(data.scenarios)||data.scenarios.length!==3)throw Error('Invalid synthetic scenario file');
 return SCENARIO_IDS.map(id=>{const s=data.scenarios.find(x=>x?.id===id);if(!s||!['name','description'].every(k=>typeof s[k]==='string'&&s[k].length>0&&s[k].length<200)||!Array.isArray(s.stock)||!Array.isArray(s.needs)||s.stock.length!==4||s.needs.length!==4)throw Error('Invalid scenario');
 const stock=STOCK_IDS.map(k=>{const x=s.stock.find(v=>v?.id===k);if(!x||!integer(x.count)||typeof x.label!=='string'||!x.label||x.label.length>70)throw Error('Invalid stock');return x;});
 const needs=NEED_IDS.map(k=>{const x=s.needs.find(v=>v?.id===k);if(!x||!integer(x.count)||typeof x.label!=='string'||!x.label||x.label.length>70||!Array.isArray(x.accepts)||!x.accepts.length||new Set(x.accepts).size!==x.accepts.length||!x.accepts.every(a=>STOCK_IDS.includes(a)))throw Error('Invalid request');return x;});return {...s,stock,needs};});
}
export const blank=s=>s.stock.map(()=>s.needs.map(()=>0));
export function inspect(s,m){
 if(!Array.isArray(m)||m.length!==s.stock.length||m.some(r=>!Array.isArray(r)||r.length!==s.needs.length||r.some(x=>!integer(x))))throw Error('Invalid plan');
 const stock=s.stock.map(x=>x.count),needs=s.needs.map(x=>x.count);let total=0;
 for(let i=0;i<m.length;i++)for(let j=0;j<m[i].length;j++){const x=m[i][j];
 if(x>0&&!s.needs[j].accepts.includes(s.stock[i].id))throw Error('Incompatible allocation');
 stock[i]-=x;needs[j]-=x;total+=x;
 }
 if([...stock,...needs].some(n=>n<0))throw Error('Capacity exceeded');
 return {stock,needs,total,supply:s.stock.reduce((v,x)=>v+x.count,0),demand:s.needs.reduce((v,x)=>v+x.count,0)};
}
export function change(s,m,i,j,delta){
 inspect(s,m);if(!Number.isInteger(i)||!Number.isInteger(j)||i<0||i>=s.stock.length||j<0||j>=s.needs.length||!Number.isInteger(delta)||!delta)throw Error('Invalid allocation change');
 const next=m.map(r=>r.slice());next[i][j]+=delta;inspect(s,next);return next;
}
export function greedy(s){
 const m=blank(s),stock=s.stock.map(x=>x.count),needs=s.needs.map(x=>x.count);
 for(let j=0;j<s.needs.length;j++)for(let i=0;i<s.stock.length;i++)if(s.needs[j].accepts.includes(s.stock[i].id)){const a=Math.min(stock[i],needs[j]);m[i][j]=a;stock[i]-=a;needs[j]-=a;}
 inspect(s,m);return m;
}
// Integral Edmonds–Karp flow on source → stock → need → sink, with residual reverse edges.
export function maximum(s){
 const n=s.stock.length,m=s.needs.length,size=2+n+m,source=0,sink=size-1,cap=Array.from({length:size},()=>Array(size).fill(0));
 for(let i=0;i<n;i++)cap[source][1+i]=s.stock[i].count;
 for(let j=0;j<m;j++)cap[n+1+j][sink]=s.needs[j].count;
 const upper=s.stock.reduce((sum,x)=>sum+x.count,0);
 for(let i=0;i<n;i++)for(let j=0;j<m;j++)if(s.needs[j].accepts.includes(s.stock[i].id))cap[1+i][n+1+j]=upper;
 const residual=cap.map(row=>row.slice());
 while(true){
  const prev=Array(size).fill(-1);prev[source]=source;const queue=[source];
  for(let k=0;k<queue.length&&prev[sink]===-1;k++){const u=queue[k];for(let v=0;v<size;v++)if(prev[v]===-1&&residual[u][v]>0){prev[v]=u;queue.push(v);if(v===sink)break;}}
  if(prev[sink]===-1)break;
  let flow=Infinity;for(let v=sink;v!==source;v=prev[v])flow=Math.min(flow,residual[prev[v]][v]);
  for(let v=sink;v!==source;v=prev[v]){const u=prev[v];residual[u][v]-=flow;residual[v][u]+=flow;}
 }
 const plan=blank(s);for(let i=0;i<n;i++)for(let j=0;j<m;j++)plan[i][j]=cap[i+1][n+1+j]-residual[i+1][n+1+j];
 inspect(s,plan);return plan;
}
export function allocationRows(s,plan,filter='all'){inspect(s,plan);const rows=[];for(let i=0;i<s.stock.length;i++)for(let j=0;j<s.needs.length;j++)if(plan[i][j]>0&&(filter==='all'||filter===s.stock[i].id))rows.push({i,j,amount:plan[i][j],from:s.stock[i].label,to:s.needs[j].label});return rows;}
