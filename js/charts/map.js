import {fmt,pct} from '../data.js';

export function initMap(d){
  const canvas=document.querySelector('#map-canvas');
  const topic=document.querySelector('#map-topic');
  const channel=document.querySelector('#map-channel');
  const phase=document.querySelector('#map-phase');
  const search=document.querySelector('#map-search');
  const searchStatus=document.querySelector('#map-search-status');
  const button=document.querySelector('#load-map');
  const detail=document.querySelector('#map-detail');
  const selectionTitle=document.querySelector('#map-selection-title');
  const selectionSwatch=document.querySelector('#map-selection-swatch');
  const selectionCount=document.querySelector('#map-selection-count');
  const selectionNote=document.querySelector('#map-selection-note');
  const placeholder=document.querySelector('#map-placeholder');
  const tooltip=document.querySelector('#map-tooltip');
  const zoomIn=document.querySelector('#map-zoom-in');
  const zoomOut=document.querySelector('#map-zoom-out');
  const reset=document.querySelector('#map-reset');
  const topicLabels=new Map(d.topics.map(item=>[item.id,item]));
  const topicColors=new Map(d.topics.map(item=>{
    const hue=((item.id*137.508)%360+360)%360;
    const variation=Math.abs(item.id)%3;
    return [item.id,`hsl(${hue.toFixed(1)}, ${[64,72,68][variation]}%, ${[39,44,47][variation]}%)`];
  }));
  const originalOptions=Array.from(topic.options).map(option=>option.cloneNode(true));
  let points=null;
  let pointsByTopic=null;
  let bounds=null;
  let view={zoom:1,x:0,y:0};
  let drag=null;
  let projectPoint=null;
  let activeTooltipKey='';

  function colorForTopic(id){
    return topicColors.get(id)||'#656c66';
  }

  function setText(node,text){
    if(node.textContent!==text)node.textContent=text;
  }

  function hideTooltip(){
    tooltip.hidden=true;
    activeTooltipKey='';
    canvas.setAttribute('aria-describedby','map-instructions');
  }

  function showTooltip(event){
    if(!points||!projectPoint)return;
    const rect=canvas.getBoundingClientRect();
    const x=event.clientX-rect.left,y=event.clientY-rect.top;
    let nearest=null,nearestDistance=100;
    for(const point of points){
      const [pointX,pointY]=projectPoint(point);
      const dx=pointX-x,dy=pointY-y,distance=dx*dx+dy*dy;
      if(distance<nearestDistance){
        nearest=point;
        nearestDistance=distance;
      }
    }
    if(!nearest){
      hideTooltip();
      return;
    }
    const topicInfo=topicLabels.get(nearest.topic);
    const label=topicInfo?topicInfo.label:`Topic ${nearest.topic}`;
    const key=`${nearest.topic}|${nearest.channel}|${nearest.phase}`;
    if(key!==activeTooltipKey){
      const swatch=document.createElement('span');
      swatch.className='map-tooltip-swatch';
      swatch.style.backgroundColor=colorForTopic(nearest.topic);
      const content=document.createElement('span');
      content.className='map-tooltip-content';
      const title=document.createElement('strong');
      title.textContent=label;
      const topicId=document.createElement('span');
      topicId.textContent=`Topic ${nearest.topic}`;
      const context=document.createElement('span');
      const phaseLabel=Array.from(phase.options).find(option=>option.value===nearest.phase);
      const period=phaseLabel?phaseLabel.textContent:nearest.phase;
      context.textContent=`${nearest.channel} · ${period}`;
      content.append(title,topicId,context);
      tooltip.replaceChildren(swatch,content);
      activeTooltipKey=key;
    }
    tooltip.hidden=false;
    canvas.setAttribute('aria-describedby','map-instructions map-tooltip');
    const wrapRect=canvas.parentElement.getBoundingClientRect();
    const left=event.clientX-wrapRect.left+14;
    const top=event.clientY-wrapRect.top+14;
    tooltip.style.left=`${Math.max(8,Math.min(left,wrapRect.width-tooltip.offsetWidth-8))}px`;
    tooltip.style.top=`${Math.max(8,Math.min(top,wrapRect.height-tooltip.offsetHeight-8))}px`;
  }

  function render(){
    if(!points)return;
    hideTooltip();
    const rect=canvas.getBoundingClientRect();
    const ratio=window.devicePixelRatio||1;
    const width=rect.width,height=rect.height;
    if(!width||!height)return;
    canvas.width=Math.round(width*ratio);
    canvas.height=Math.round(height*ratio);
    const ctx=canvas.getContext('2d');
    ctx.setTransform(ratio,0,0,ratio,0,0);
    const pad=18;
    const rangeX=bounds.xmax-bounds.xmin||1;
    const rangeY=bounds.ymax-bounds.ymin||1;
    const fit=Math.min((width-2*pad)/rangeX,(height-2*pad)/rangeY);
    const offsetX=(width-rangeX*fit)/2;
    const offsetY=(height-rangeY*fit)/2;
    const position=point=>{
      const baseX=offsetX+(point.x-bounds.xmin)*fit;
      const baseY=height-offsetY-(point.y-bounds.ymin)*fit;
      return [baseX*view.zoom+view.x,baseY*view.zoom+view.y];
    };
    projectPoint=position;
    const target=topic.value==='all'?null:Number(topic.value);
    const selectedChannel=channel.value;
    const selectedPhase=phase.value;
    const active=point=>(target===null||point.topic===target)&&
      (selectedChannel==='all'||point.channel===selectedChannel)&&
      (selectedPhase==='all'||point.phase===selectedPhase);
    const filtered=target!==null||selectedChannel!=='all'||selectedPhase!=='all';
    const denominator=points.reduce((count,point)=>count+
      ((selectedChannel==='all'||point.channel===selectedChannel)&&
      (selectedPhase==='all'||point.phase===selectedPhase)?1:0),0);
    let highlighted=0;

    ctx.clearRect(0,0,width,height);
    if(filtered){
      ctx.fillStyle='rgba(145,150,140,.13)';
      for(const point of points){
        if(active(point))continue;
        const [x,y]=position(point);
        ctx.fillRect(x,y,1.6,1.6);
      }
    }
    for(const [topicId,topicPoints] of pointsByTopic){
      ctx.fillStyle=colorForTopic(topicId);
      for(const point of topicPoints){
        if(!active(point))continue;
        highlighted++;
        const [x,y]=position(point);
        ctx.fillRect(x,y,filtered?2.4:1.9,filtered?2.4:1.9);
      }
    }
    if(!filtered){
      highlighted=points.length;
    }

    const share=denominator?highlighted/denominator*100:0;
    const topicInfo=target===null?null:topicLabels.get(target);
    setText(selectionTitle,topicInfo?topicInfo.label:'All topics');
    selectionSwatch.hidden=!topicInfo;
    if(topicInfo)selectionSwatch.style.backgroundColor=colorForTopic(target);
    setText(selectionCount,`${fmt(highlighted)} of ${fmt(denominator)} comments · ${pct(share)} of selected sample`);
    setText(selectionNote,topicInfo
      ?`Topic status: ${topicInfo.status}. Labels summarize language clusters; they are not ideological scores.`
      :'Choose a topic or community to see its share of the selected sample.');
    const sampleDescription=[
      selectedChannel==='all'?'all channels':selectedChannel,
      selectedPhase==='all'?'the full study window':phase.options[phase.selectedIndex].textContent
    ].join(' · ');
    setText(detail,filtered
      ?`${fmt(highlighted)} highlighted of ${fmt(denominator)} comments in ${sampleDescription}. Gray points show context. Hover a point for its topic, channel, and period.`
      :`All ${fmt(points.length)} comments shown. Colors identify topics; hover a point for its topic, channel, and period.`);
    canvas.setAttribute('aria-label',
      `UMAP semantic map. ${fmt(highlighted)} of ${fmt(denominator)} comments highlighted. `+
      'Colors identify topic labels. Coordinates are a two-dimensional projection and do not represent ideological positions. '+
      'Drag to pan; use the arrow keys to pan and plus or minus to zoom.');
  }

  function setZoom(next,x,y){
    const previous=view.zoom;
    const zoom=Math.max(.75,Math.min(12,next));
    const factor=zoom/previous;
    view.x=x-(x-view.x)*factor;
    view.y=y-(y-view.y)*factor;
    view.zoom=zoom;
    render();
  }

  function zoomAtCenter(factor){
    const rect=canvas.getBoundingClientRect();
    setZoom(view.zoom*factor,rect.width/2,rect.height/2);
  }

  function filterTopicOptions(){
    const query=search.value.trim().toLocaleLowerCase();
    const allOption=originalOptions[0].cloneNode(true);
    const matches=originalOptions.slice(1).filter(option=>
      option.textContent.toLocaleLowerCase().includes(query)
    );
    const previous=topic.value;
    topic.replaceChildren(allOption,...matches.map(option=>option.cloneNode(true)));
    if(matches.some(option=>option.value===previous))topic.value=previous;
    else topic.value='all';
    setText(searchStatus,query
      ?`${fmt(matches.length)} matching topic${matches.length===1?'':'s'}`
      :'Enter part of a topic name to narrow the list.');
    render();
  }

  button.addEventListener('click',async()=>{
    button.disabled=true;
    button.textContent='Loading…';
    try{
      const response=await fetch('data/points.json');
      if(!response.ok)throw Error(`HTTP ${response.status}`);
      points=await response.json();
      if(points.length!==d.metadata.comments)throw Error('Point total does not match metadata');
      pointsByTopic=new Map(d.topics.map(item=>[item.id,[]]));
      for(const point of points){
        if(!pointsByTopic.has(point.topic))pointsByTopic.set(point.topic,[]);
        pointsByTopic.get(point.topic).push(point);
      }
      bounds=points.reduce((result,point)=>({
        xmin:Math.min(result.xmin,point.x),xmax:Math.max(result.xmax,point.x),
        ymin:Math.min(result.ymin,point.y),ymax:Math.max(result.ymax,point.y)
      }),{xmin:Infinity,xmax:-Infinity,ymin:Infinity,ymax:-Infinity});
      placeholder.hidden=true;
      topic.disabled=false;
      channel.disabled=false;
      phase.disabled=false;
      search.disabled=false;
      zoomIn.disabled=false;
      zoomOut.disabled=false;
      reset.disabled=false;
      button.textContent='Map loaded';
      filterTopicOptions();
      render();
    }catch(error){
      setText(detail,`Map unavailable: ${error.message}. The aggregate charts are still available.`);
      button.disabled=false;
      button.textContent='Retry map';
    }
  });

  topic.addEventListener('change',render);
  channel.addEventListener('change',render);
  phase.addEventListener('change',render);
  search.addEventListener('input',filterTopicOptions);
  zoomIn.addEventListener('click',()=>zoomAtCenter(1.35));
  zoomOut.addEventListener('click',()=>zoomAtCenter(1/1.35));
  reset.addEventListener('click',()=>{
    view={zoom:1,x:0,y:0};
    render();
  });
  canvas.addEventListener('wheel',event=>{
    if(!points)return;
    event.preventDefault();
    const rect=canvas.getBoundingClientRect();
    setZoom(view.zoom*(event.deltaY<0?1.12:1/1.12),event.clientX-rect.left,event.clientY-rect.top);
  },{passive:false});
  canvas.addEventListener('pointerdown',event=>{
    if(!points||event.button!==0)return;
    hideTooltip();
    drag={pointerId:event.pointerId,x:event.clientX,y:event.clientY};
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove',event=>{
    if(drag&&drag.pointerId===event.pointerId){
      view.x+=event.clientX-drag.x;
      view.y+=event.clientY-drag.y;
      drag.x=event.clientX;
      drag.y=event.clientY;
      render();
    }else if(event.pointerType!=='touch'){
      showTooltip(event);
    }
  });
  canvas.addEventListener('pointerup',event=>{
    drag=null;
    if(event.pointerType!=='touch')showTooltip(event);
  });
  canvas.addEventListener('pointercancel',()=>{
    drag=null;
    hideTooltip();
  });
  canvas.addEventListener('pointerleave',hideTooltip);
  canvas.addEventListener('keydown',event=>{
    const step=event.shiftKey?80:30;
    if(event.key==='ArrowLeft')view.x+=step;
    else if(event.key==='ArrowRight')view.x-=step;
    else if(event.key==='ArrowUp')view.y+=step;
    else if(event.key==='ArrowDown')view.y-=step;
    else if(event.key==='+'||event.key==='='){
      zoomAtCenter(1.35);
      event.preventDefault();
      return;
    }else if(event.key==='-'){
      zoomAtCenter(1/1.35);
      event.preventDefault();
      return;
    }else if(event.key==='0'){
      view={zoom:1,x:0,y:0};
      render();
      event.preventDefault();
      return;
    }else return;
    render();
    event.preventDefault();
  });
  new ResizeObserver(render).observe(canvas);
}
