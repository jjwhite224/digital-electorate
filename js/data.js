// Pure helpers. Keep denominators separate from topic filters.
export const fmt = n => Number(n).toLocaleString('en-US');
export const pct = n => `${n.toFixed(2)}%`;
export const sum = rows => rows.reduce((s,r)=>s+r.count,0);
export const share = (n,d) => d ? n/d*100 : null;
export function groupBy(rows,key){const out=new Map(); for(const r of rows){const k=typeof key==='function'?key(r):r[key]; if(!out.has(k))out.set(k,[]);out.get(k).push(r);}return out;}
export async function loadData(){const r=await fetch('data/discourse.json'); if(!r.ok)throw Error(`Data request failed (${r.status})`);const d=await r.json(); if(sum(d.counts)!==d.metadata.comments)throw Error('Aggregate total does not match metadata');return d;}
export function topTopics(d,n=10){return d.topics.filter(t=>t.status==='retained').sort((a,b)=>b.count-a.count).slice(0,n);}
export function filterRows(d,{channel='all',phase='all'}={}){return d.counts.filter(r=>(channel==='all'||r.channel===channel)&&(phase==='all'||r.phase===phase));}
export function topicCount(rows,id){return sum(rows.filter(r=>r.topic===id));}
export function dailySeries(d,id,channel='all'){const groups=groupBy(filterRows(d,{channel}),'date'); const dates=[...new Set(d.counts.map(r=>r.date))].sort();return dates.map(date=>{const rows=groups.get(date)||[],total=sum(rows),count=topicCount(rows,id);return {date,count,total,value:share(count,total)};});}
export function el(tag,text,cls){const node=document.createElement(tag);if(text!==undefined)node.textContent=text;if(cls)node.className=cls;return node;}
export function options(select,items){select.replaceChildren(...items.map(([v,label])=>{const o=el('option',label);o.value=v;return o;}));}
