import {el} from '../data.js';

const NS='http://www.w3.org/2000/svg';
const RAW='#367b83';
const EQUAL_VIDEO='#b57246';

function s(tag,attrs={},text){
  const node=document.createElementNS(NS,tag);
  for(const [key,value] of Object.entries(attrs))node.setAttribute(key,value);
  if(text!==undefined)node.textContent=text;
  return node;
}

function formatChange(value){
  return `${value>0?'+':''}${value.toFixed(2)} pp`;
}

export function renderChanges(node,data){
  const topics=new Map(data.topics.map(topic=>[topic.id,topic]));
  const rows=data.changes
    .filter(change=>topics.get(change.topic)?.status==='retained')
    .map(change=>({...change,label:topics.get(change.topic).label}))
    .sort((a,b)=>Math.abs(b.after_minus_before_pp)-Math.abs(a.after_minus_before_pp))
    .slice(0,10);

  if(!rows.length){
    node.replaceChildren(el('p','No retained topic-change records are available.'));
    return;
  }

  const maxValue=Math.max(...rows.flatMap(row=>[
    Math.abs(row.after_minus_before_pp),
    Math.abs(row.equal_video_change_pp)
  ]));
  const domain=Math.max(1,Math.ceil(maxValue));
  const width=1040,left=350,right=1018,plotWidth=right-left;
  const top=40,rowHeight=42,bottom=top+(rows.length-1)*rowHeight+20;
  const axisY=bottom+28,height=axisY+64;
  const x=value=>left+(value+domain)/(domain*2)*plotWidth;
  const ticks=[-domain,-domain/2,0,domain/2,domain];
  const svg=s('svg',{
    viewBox:`0 0 ${width} ${height}`,
    class:'change-chart',
    role:'group',
    'aria-label':'Changes in topic share after the election compared with before, in percentage points'
  });

  svg.append(s('text',{x:0,y:18,class:'change-heading'},'Topic'));
  svg.append(s('text',{x:(left+right)/2,y:18,'text-anchor':'middle',class:'change-heading'},'Change (percentage points)'));
  for(const tick of ticks){
    const position=x(tick);
    svg.append(s('line',{
      x1:position,x2:position,y1:top-17,y2:bottom,
      class:tick===0?'change-zero':'change-grid'
    }));
    svg.append(s('text',{
      x:position,y:axisY+20,'text-anchor':'middle',class:'change-tick'
    },tick===0?'0':`${tick>0?'+':''}${Number(tick.toFixed(1))}`));
  }
  svg.append(s('text',{
    x:(left+right)/2,y:axisY+48,'text-anchor':'middle',class:'change-axis-label'
  },'After − before (percentage points)'));

  rows.forEach((row,index)=>{
    const y=top+index*rowHeight;
    const label=row.label.length>46?`${row.label.slice(0,43)}...`:row.label;
    const labelNode=s('text',{x:0,y:y+4,class:'change-topic'},label);
    labelNode.append(s('title',{},row.label));
    svg.append(labelNode);
    svg.append(s('line',{
      x1:x(row.after_minus_before_pp),x2:x(row.equal_video_change_pp),
      y1:y,y2:y,class:'change-connector'
    }));
    for(const [value,name,color] of [
      [row.after_minus_before_pp,'Raw',RAW],
      [row.equal_video_change_pp,'Equal-video',EQUAL_VIDEO]
    ]){
      const circle=s('circle',{
        cx:x(value),cy:y,r:6,fill:color,class:'change-dot',
        tabindex:0,
        'aria-label':`${row.label}, ${name} change: ${formatChange(value)}`
      });
      circle.append(s('title',{},`${row.label} · ${name}: ${formatChange(value)}`));
      svg.append(circle);
    }
  });

  const legend=el('div',undefined,'change-legend');
  for(const [label,color] of [['Raw',RAW],['Equal-video',EQUAL_VIDEO]]){
    const item=el('span',undefined,'change-legend-item');
    const swatch=el('span',undefined,'change-swatch');
    swatch.style.backgroundColor=color;
    item.append(swatch,label);
    legend.append(item);
  }

  const chartScroll=el('div',undefined,'change-scroll');
  chartScroll.append(svg);

  const details=el('details',undefined,'change-data');
  details.append(el('summary','View exact values in a data table'));
  const tableWrap=el('div',undefined,'change-table-wrap');
  const table=el('table',undefined,'change-table');
  const caption=el('caption','Topic share change after versus before the election, in percentage points.');
  caption.className='sr-only';
  table.append(caption);
  const head=el('thead');
  const headerRow=el('tr');
  for(const text of ['Topic','Raw change (pp)','Equal-video change (pp)']){
    const th=el('th',text);
    th.scope='col';
    headerRow.append(th);
  }
  head.append(headerRow);
  const body=el('tbody');
  for(const row of rows){
    const tr=el('tr');
    const topicCell=el('th',row.label);
    topicCell.scope='row';
    tr.append(topicCell,el('td',formatChange(row.after_minus_before_pp)),el('td',formatChange(row.equal_video_change_pp)));
    body.append(tr);
  }
  table.append(head,body);
  tableWrap.append(table);
  details.append(tableWrap);

  node.replaceChildren(legend,chartScroll,details);
}
