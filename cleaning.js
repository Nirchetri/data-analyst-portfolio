(()=>{
  const canvas=document.querySelector('#cleaning'), c=canvas.getContext('2d');
  const phases=Array.from(document.querySelectorAll('.phases button'));
  const play=document.querySelector('#playDemo'), replay=document.querySelector('#restart'), seek=document.querySelector('#seek');
  const title=document.querySelector('#step-name'),note=document.querySelector('#what-changed');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const plans=['Basic','Standard','Premium'], counts=[3,2,1];
  const colors=['#3587ff','#31d4e3','#a480ff'];
  // Illustrative IDs only. Each retained example represents one cancellation.
  const rows=[
    {id:'C01',plan:0},{id:'C02',plan:1},{id:'C03',plan:0},
    {id:'C02',plan:1,duplicate:true},{id:'C04',plan:2},
    {id:'C05',plan:0},{id:'C03',plan:0,duplicate:true},{id:'C06',plan:1}
  ];
  const next=[0,0,0];
  rows.filter(r=>!r.duplicate).forEach((r,i)=>{r.cleanIndex=i;r.level=next[r.plan]++});
  let compact,W,H,deckX,deckY,deckW,rowH,chartX,chartY,step,unit,barW;
  let time=reduce.matches?14:0,running=!reduce.matches,inView=false,previous=0,raf,phase=-1;
  const clamp=t=>Math.min(1,Math.max(0,t));
  const ease=t=>{t=clamp(t);return t*t*(3-2*t)};
  const lerp=(a,b,p)=>a+(b-a)*p;
  function line(points,color,width=1,fill=null){
    c.beginPath();for(const [x,y] of points)c.lineTo(x,y);
    if(fill){c.closePath();c.fillStyle=fill;c.fill()}
    if(color){c.lineWidth=width;c.strokeStyle=color;c.stroke()}
  }
  function words(str,x,y,size,fill='#dceaff',align='left',weight=400,mono=false){
    c.font=weight+' '+size+'px '+(mono?'monospace':'Inter, sans-serif');
    c.textBaseline='middle';c.textAlign=align;c.fillStyle=fill;c.fillText(str,x,y);
  }
  function light(x,y,r,color){
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');
    c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
  }
  // Project a rectangular solid onto an oblique plane. The travelling blocks
  // rotate about their vertical axes, then settle into their destination column.
  function solid(x,y,width,height,depth,color,yaw=0,ghost=false){
    const cs=Math.cos(yaw),sn=Math.sin(yaw);
    const verts=[[0,0],[width,0],[width,depth],[0,depth]].map(([u,v])=>{
      const a=(u-width/2)*cs-(v-depth/2)*sn+width/2;
      const b=(u-width/2)*sn+(v-depth/2)*cs+depth/2;
      return [x+a+b*.50,y-b*.285]
    });
    const base=verts.map(([u,v])=>[u,v+height]);
    const edge=ghost?color+'62':color+'ed';
    for(let i=0;i<4;i++){
      const j=(i+1)%4,a=verts[i],b=verts[j];
      if(b[0]<=a[0])continue;
      const face=[a,b,base[j],base[i]];
      const g=c.createLinearGradient(a[0],a[1],b[0],b[1]+height);
      g.addColorStop(0,color+(ghost?'14':i%2?'9a':'ff'));g.addColorStop(1,color+(ghost?'07':i%2?'47':'a8'));
      line(face,edge,1.2,g);
      if(!ghost&&i%2)line(face,null,0,'#01153d76')
    }
    line(verts,edge,1.25,color+(ghost?'19':'ff'));
    if(!ghost){line(verts,null,0,'#ffffff3c');line(verts.slice(0,2),'#d1f1ffb0',1.5)}
  }
  function size(){
    compact=matchMedia('(max-width:720px)').matches;
    W=compact?470:1100;H=compact?710:440;
    const scale=Math.min(2.8,Math.max(1,canvas.clientWidth*(window.devicePixelRatio||1.35)/W*1.3));
    canvas.width=Math.round(W*scale);canvas.height=Math.round(H*scale);
    c.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);
    deckX=compact?46:84;deckY=compact?65:92;deckW=compact?344:323;rowH=compact?37:38;
    chartX=compact?48:624;chartY=compact?651:352;step=compact?139:150;
    unit=compact?53:72;barW=compact?74:79;
    draw();
  }
  function background(){
    c.clearRect(0,0,W,H);
    for(let x=-H*2;x<W+100;x+=47)line([[x,H],[x+H*1.754,0]],'#588ff011');
    for(let y=0;y<H;y+=27)line([[0,y],[W,y]],'#588ff011');
    const pulse=5*Math.sin(time*1.6);
    light(deckX+deckW/2,deckY+127,202+pulse,'#235cdf25');
    light(chartX+step,chartY-75,223+pulse,'#0e81ff22');
    words('CANCELLATION LOG',deckX,deckY-42,compact?17:16,'#93b4de','left',700);
    words(time<5.75?'8 rows':'6 rows',deckX+deckW+8,deckY-42,18,'#d7eaff','right',700);
    words('CANCELLATIONS BY PLAN',compact?W/2:chartX-15,compact?416:50,compact?17:16,'#93b4de',compact?'center':'left',700);
    const start=chartX-25,end=chartX+step*2+barW+28;
    for(let i=0;i<4;i++){
      const y=chartY-unit*i;
      line([[start,y],[end,y],[end+26,y-15]],i?'#7096e934':'#699df782',1.3);
    }
    line([[start,chartY],[start+26,chartY-15],[end+26,chartY-15]],'#5c90e44d');
  }
  function draw(){
    background();
    const collapse=ease((time-5.35)/1.18),discard=ease((time-4.38)/1.08);
    const delivered=[0,0,0],moving=[];
    for(let i=0;i<rows.length;i++){
      const row=rows[i],bad=row.duplicate,plan=row.plan;
      const highlighted=bad&&time>1.65&&time<5.7;
      const x=deckX-(bad?discard*95:0),y=deckY+rowH*(bad?i:lerp(i,row.cleanIndex+1,collapse));
      const accent=highlighted?'#ff916c':colors[plan];
      const progress=bad?0:clamp((time-7.1-row.cleanIndex*.79)/1.55);
      if(progress===1)delivered[plan]++;
      c.save();c.globalAlpha=bad?1-discard:1-.32*progress;
      if(highlighted)light(x+deckW*.61,y+12,88,'#ff653630');
      solid(x,y,deckW,26,16,highlighted?'#cd4c32':'#1c477f',0,true);
      c.fillStyle=highlighted?'#53252b':'#0e2444';c.fillRect(x+1,y+1,deckW-2,24);
      c.fillStyle=accent;c.fillRect(x+1,y+1,4,24);
      words(row.id,x+18,y+14,18,highlighted?'#ffc1ac':'#cfe3ff','left',700,true);
      words(plans[plan],x+96,y+14,17.5,'#edf6ff');
      words(highlighted?'Duplicate':progress===1?'Counted':collapse===1?'Unique':'Cancelled',x+deckW-12,y+14,16,highlighted?'#ffb994':progress===1?'#6debbf':'#a9c5e8','right',highlighted?700:400);
      c.restore();
      if(bad&&discard>0&&discard<1){
        for(let k=0;k<23;k++){
          const px=deckX+(k*41)%deckW+Math.sin(k*53)*54*discard,py=y+11+Math.cos(k*3)*54*discard;
          c.save();c.globalAlpha=1-discard;c.fillStyle='#ffab72';c.fillRect(px,py,5,5);c.restore()
        }
      }
      if(!bad&&progress>0&&progress<1)moving.push({row,x,y,progress})
    }
    if(time<3){
      const sy=deckY-4+rowH*8*ease(time/3);
      c.save();c.shadowBlur=18;c.shadowColor='#42e2ff';
      line([[deckX-7,sy],[deckX+deckW+16,sy]],'#62edff',2.4);c.restore()
    }
    for(let p=0;p<3;p++){
      const x=chartX+p*step, n=delivered[p];
      const center=x+barW/2+10;
      light(center,chartY,82,colors[p]+'37');
      for(let i=0;i<counts[p];i++){
        const landing=rows.find(r=>r.plan===p&&r.level===i&&!r.duplicate);
        const since=time-(7.1+landing.cleanIndex*.79+1.55);
        const bounce=since>=0&&since<.29?Math.sin(since/.29*Math.PI)*3:0;
        solid(x,chartY-unit*(i+1)+3-bounce,barW,unit-4,44,colors[p],0,i>=n)
      }
      words(plans[p],center,chartY+30,compact?18:19,'#edf3ff','center',700);
      if(n)words(n,center,chartY-unit*counts[p]-29,26,'#ffffff','center',700);
    }
    for(const {row,x,y,progress:t} of moving){
      const p=row.plan,endX=chartX+p*step,endY=chartY-unit*(row.level+1)+3;
      const w=lerp(17,barW,ease((t-.53)*2.2)),h=lerp(17,unit-4,ease((t-.53)*2.2));
      const point=v=>[lerp(x+deckW-5,endX,ease(v))+(compact?25:0)*Math.sin(v*Math.PI),
         lerp(y+4,endY,ease(v))-(compact?34:109)*Math.sin(v*Math.PI)];
      const [u,v]=point(t);
      for(let i=1;i<10;i++){
        const [xx,yy]=point(Math.max(0,t-i*.022));
        c.save();c.globalAlpha=(1-i/10)*.7;light(xx+7,yy+6,12,colors[p]+'e0');c.restore();
      }
      light(u+w/2,v+h/2,57,colors[p]+'9a');
      solid(u,v,w,h,lerp(15,44,t),colors[p],Math.PI*2*ease(t));
    }
    if(!compact&&time<7.1){
      const tx=515;
      for(let j=0;j<3;j++){
        const u=tx+(j-1)*22,v=H/2+Math.sin(3*time+j)*5;
        light(u,v,20,'#168bff68');solid(u-6,v-6,11,11,10,'#59bcff',time+j)
      }
    }
    const current=time<3.25?0:time<7.1?1:2;
    if(phase!==current){phase=current;phases.forEach((b,i)=>b.setAttribute('aria-pressed',i===phase))}
    const status=time<1.65?['Inspect 8 rows','Check the customer ID in each cancellation record.']:
      time<4.38?['Two repeated IDs','C02 and C03 each appear twice.']:
      time<6.53?['Remove duplicates','Keep one cancellation per customer.']:
      time<7.1?['Six unique records','Each customer now appears once.']:
      time<12.61?['Group by plan','Each block represents one cancelled subscription.']:
      ['Six cancellations','Basic accounts for 3 of 6 cancellations, or 50%.'];
    if(title.textContent!==status[0]){title.textContent=status[0];note.textContent=status[1]}
    seek.value=Math.round(time*100);
  }
  function tick(now){
    if(!previous)previous=now;
    if(now-previous>=32){
      time=(time+Math.min(.1,(now-previous)/1000))%16;previous=now;draw()
    }
    raf=requestAnimationFrame(tick)
  }
  function sync(){
    cancelAnimationFrame(raf);previous=0;
    play.title=running?'Pause walkthrough':'Play walkthrough';play.setAttribute('aria-label',play.title);
    play.querySelector('svg').innerHTML=running?'<path stroke-width="3" d="M8 6v12M16 6v12"/>':'<path fill="currentColor" d="m7 4 12 8-12 8Z"/>';
    if(inView&&running&&!document.hidden&&!document.querySelector('dialog[open]'))raf=requestAnimationFrame(tick);
  }
  function jump(at,resume){time=at;running=resume;draw();sync()}
  play.onclick=()=>{running=!running;sync()};
  replay.onclick=()=>jump(0,true);
  phases.forEach((b,i)=>b.onclick=()=>jump((running?[0,3.25,7.1]:[1,4,14])[i],running));
  seek.oninput=()=>jump(Number(seek.value)/100,false);
  reduce.addEventListener('change',()=>jump(reduce.matches?14:0,!reduce.matches));
  new ResizeObserver(size).observe(canvas);
  new IntersectionObserver(([e])=>{inView=e.isIntersecting;sync()},{threshold:.2}).observe(canvas);
  document.addEventListener('visibilitychange',sync);
  document.querySelectorAll('dialog').forEach(d=>new MutationObserver(sync).observe(d,{attributes:true,attributeFilter:['open']}));
  size();sync();
})();
