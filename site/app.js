import {validate,blank,inspect,change,greedy,maximum,allocationRows} from './model.js';
const $=id=>document.getElementById(id);
let scenarios=[],scenario=null,plan=[],previous=null,ready=false,best=[],first=[];
const num=id=>Number($(id).value);
function el(tag,text,cls){const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;}
function options(node,list,firstId){node.replaceChildren(...list.map(x=>{const o=el('option',x.label||x.name);o.value=x.id;return o;}));node.value=firstId;}
function selection(){return {i:scenario.stock.findIndex(x=>x.id===$('stock-choice').value),j:scenario.needs.findIndex(x=>x.id===$('need-choice').value)};}
function setScenario(s){
 scenario=s;plan=blank(s);previous=null;first=greedy(s);best=maximum(s);
 $('scenario-desc').textContent=s.description+' Changing scenario starts a new empty plan.';
 options($('stock-choice'),s.stock,s.stock[0].id);options($('need-choice'),s.needs,s.needs[0].id);
 $('filter').replaceChildren(el('option','All stock kinds'),...s.stock.map(x=>{const o=el('option',x.label);o.value=x.id;return o;}));$('filter').firstChild.value='all';$('filter').value='all';$('quantity').value='1';$('feedback').textContent='New empty scenario. Choose a shelf pair or replace it with a comparison plan.';
 render();
}
function rackCard(x,remaining,total,kind,idx,selected){
 const item=el('button',undefined,'rack-card');item.type='button';item.dataset.kind=kind;item.dataset.index=String(idx);item.setAttribute('aria-pressed',String(idx===selected));
 item.append(el('span',kind==='stock'?'STOCK / '+x.id.toUpperCase():'REQUEST / '+x.id.toUpperCase(),'ticket'),el('strong',x.label),el('span',remaining+' / '+total+' '+(kind==='stock'?'remaining':'unfilled'),'rack-count'));
 const slots=el('span',undefined,'slots');slots.setAttribute('aria-hidden','true');for(let k=0;k<total;k++)slots.append(el('span',undefined,k<remaining?'slot open':'slot used'));item.append(slots);
 item.addEventListener('click',()=>{$(kind==='stock'?'stock-choice':'need-choice').value=x.id;render();document.querySelector(`[data-kind="${kind}"][data-index="${idx}"]`).focus();});
 return item;
}
function renderPair(){
 if(!ready||!scenario)return;
 const {i,j}=selection(),info=inspect(scenario,plan),compatible=scenario.needs[j].accepts.includes(scenario.stock[i].id),amount=num('quantity'),valid=Number.isInteger(amount)&&amount>=1&&amount<=30,max=compatible?Math.min(info.stock[i],info.needs[j]):0;
 $('pair-status').textContent=compatible?('Compatible pair · '+max+' more tokens can be allocated · '+plan[i][j]+' already placed here.'):'Incompatible pair · this request does not accept the selected stock kind.';
 $('allocate').disabled=!valid||!compatible||amount>max;$('return').disabled=!valid||amount>plan[i][j];
 $('quantity').setAttribute('aria-invalid',String(!valid));
}
function render(){
 if(!ready||!scenario)return;const info=inspect(scenario,plan),{i,j}=selection();
 $('stock').replaceChildren(...scenario.stock.map((x,k)=>rackCard(x,info.stock[k],x.count,'stock',k,i)));
 $('needs').replaceChildren(...scenario.needs.map((x,k)=>rackCard(x,info.needs[k],x.count,'need',k,j)));
 const naive=inspect(scenario,first).total,optimum=inspect(scenario,best).total;
 $('scoreboard').replaceChildren(...[['CURRENT',info.total],['FIRST-FIT',naive],['MAXIMUM',optimum]].map(([label,value])=>{const card=el('article',undefined,'score');card.append(el('small',label),el('strong',value+' / '+info.demand),el('span','request slots filled'));return card;}));
 $('scoreboard').append(el('p',optimum===info.total?'The current allocation reaches the maximum count.':(optimum-info.total)+' additional slots can be matched by reassignment or allocation.','gap'));
 $('undo').disabled=previous===null;$('reset').disabled=info.total===0;renderPair();renderLedger();
}
function renderLedger(){
 if(!ready||!scenario)return;const info=inspect(scenario,plan),rows=allocationRows(scenario,plan,$('filter').value);
 $('rows').replaceChildren(...rows.map(r=>{const tr=el('tr');tr.append(el('td',r.from),el('td',r.to),el('td',String(r.amount)));return tr;}));
 $('ledger-empty').hidden=rows.length>0;$('ledger-table').hidden=rows.length===0;
 $('ledger-empty').textContent=info.total?'No placed tokens match this stock filter.':'No tokens allocated yet.';
 $('ledger-summary').textContent=info.total+' tokens placed · '+rows.length+' matching allocation rows';
 $('surplus').replaceChildren(...scenario.stock.map((x,i)=>el('li',x.label+': '+info.stock[i]+' remaining')));
 $('shortage').replaceChildren(...scenario.needs.map((x,j)=>el('li',x.label+': '+info.needs[j]+' unfilled')));
}
function apply(next,message){inspect(scenario,next);if(JSON.stringify(next)===JSON.stringify(plan)){$('feedback').textContent='The plan is unchanged.';return;}previous=plan.map(r=>r.slice());plan=next;$('feedback').textContent=message;render();}
for(const [id,sign] of [['allocate',1],['return',-1]])$(id).addEventListener('click',()=>{if(!ready)return;try{const {i,j}=selection(),amount=num('quantity');apply(change(scenario,plan,i,j,sign*amount),amount+' token'+(amount===1?'':'s')+(sign>0?' allocated.':' returned.'));}catch{$('feedback').textContent='Allocation rejected: choose a compatible pair and valid quantity within capacity.';renderPair();}});
for(const id of ['stock-choice','need-choice'])$(id).addEventListener('change',render);
$('quantity').addEventListener('input',renderPair);
$('greedy').addEventListener('click',()=>apply(first.map(r=>r.slice()),'Replaced by first-fit plan. Undo restores the prior plan.'));
$('optimize').addEventListener('click',()=>apply(best.map(r=>r.slice()),'Replaced by exact maximum-flow plan. Undo restores the prior plan.'));
$('reset').addEventListener('click',()=>apply(blank(scenario),'Cleared allocation. Undo restores the prior plan.'));
$('undo').addEventListener('click',()=>{if(previous===null)return;plan=previous;previous=null;$('feedback').textContent='Previous allocation restored.';render();$('stock-choice').focus();});
$('filter').addEventListener('change',renderLedger);
$('scenario').addEventListener('change',()=>{const s=scenarios.find(s=>s.id===$('scenario').value);if(s)setScenario(s);});
async function load(){ready=false;$('loading').hidden=false;$('error').hidden=true;$('workspace').hidden=true;$('ledger-ui').hidden=true;$('ledger-unavailable').hidden=false;
 try{const response=await fetch('data/scenarios.json');if(!response.ok)throw Error('Unavailable');scenarios=validate(await response.json());options($('scenario'),scenarios,scenarios[0].id);ready=true;$('workspace').hidden=false;$('ledger-ui').hidden=false;$('ledger-unavailable').hidden=true;setScenario(scenarios[0]);}
 catch{$('error').hidden=false;ready=false;$('workspace').hidden=true;$('ledger-ui').hidden=true;$('ledger-unavailable').hidden=false;}finally{$('loading').hidden=true;}
}
$('retry').addEventListener('click',load);load();
