(()=>{
 const canvas=document.querySelector('#flow'),ctx=canvas.getContext('2d'),toggle=document.querySelector('.pause');
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 let playing=!motion.matches,visible=true,frame=0,last=0,clock=0;
 const width=820*1.56,height=548*1.6,origin=[820*.28,548*.3];
 const base=document.createElement('canvas'),bg=base.getContext('2d');
 let seed=71;
 function rand(){seed=seed*16807%2147483647;return seed/2147483647}
 const stars=Array.from({length:175},()=>[rand()*1070-110,rand()*690-64,rand(),rand()*6]);
 const anchors=[[150,380],[410,250],[670,380]];
 function stroke(c,points,color,size){
    c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
    c.strokeStyle=color;c.lineWidth=size;c.stroke();
 }
 function glow(c,x,y,size,hue,opacity){
    const g=c.createRadialGradient(x,y,0,x,y,size);
    g.addColorStop(0,'rgba('+hue+','+opacity+')');g.addColorStop(1,'rgba('+hue+',0)');
    c.fillStyle=g;c.fillRect(x-size,y-size,2*size,2*size);
 }
 function dot(c,x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
 // Isometric ground plane. Tracks share the same 30 degree camera elevation as the models.
 const project=(u,v,z=0)=>[410+u+v,250+(v-u)*.5-z*Math.sqrt(.75)];
 function stationPath(n,offset,t){return n===0?project(-260+260*t,offset,6):project(offset,t*260,6)}
 function ground(){
   const ratio=canvas.width/width;
   bg.setTransform(ratio,0,0,ratio,origin[0]*ratio,origin[1]*ratio);
   seed=739;
   for(let i=-16;i<=16;i++){
     for(const side of [1,-1]){
       const a=i*48;
       stroke(bg,[[410-800,250+a-400*side],[410+800,250+a+400*side]],'rgba(41,99,192,.19)',.85)
     }
     for(let j=-16;j<17;j++){
       const [x,y]=project(48*i,48*j);
       dot(bg,x,y,1.25,'#2867c074');
       if(rand()<.33){
        const q=rand()<.5?1:-1,dist=25+rand()*58;
        stroke(bg,[[x,y],[x+dist,y+dist*q/2],[x+dist+18,y+(dist-18)*q/2]],'#2872ec50',1.3);
        dot(bg,x,y,2.25,'#3189ee88')
       }
     }
   }
   for(const [x,y] of anchors){
     glow(bg,x,y,210,'7,87,243',.4);
     for(const size of [131,146,172]){
       const pts=[[x-size,y],[x,y-size/2],[x+size,y],[x,y+size/2],[x-size,y]];
       stroke(bg,pts,'#276df777',1.1);
       pts.slice(0,4).forEach(([u,v])=>dot(bg,u,v,2.3,'#3d9bff'));
     }
     for(let j=0;j<2;j++)for(const side of [-1,1])for(let i=-2;i<=2;i++){
       const start=x+side*75,sign=j?1:-1,len=rand()*150+65;
       const path=[[start,y+37.5*sign+10*i],[start+len*side,y+(37.5+len/2)*sign+10*i]];
       const [xx,yy]=path[1];path.push([xx+side*26,yy-13*sign],[xx+side*140,yy+44*sign]);
       stroke(bg,path,'#286fe95e',1.3);dot(bg,xx,yy,1.9,'#56a9ff94')
     }
   }
   for(let n=0;n<2;n++)for(let k=-2;k<=2;k++){
      const line=[stationPath(n,k*13,0),stationPath(n,k*13,1)];
      stroke(bg,line,'#065fff33',13);stroke(bg,line,'#166afeaa',4);stroke(bg,line,k===0?'#93eeff':'#49adff',1.4)
   }
 }
 function resize(){
   canvas.width=Math.min(2500,Math.round(canvas.clientWidth*Math.min(2,devicePixelRatio||1)));
   canvas.height=Math.round(canvas.width*height/width);base.width=canvas.width;base.height=canvas.height;
   ground();draw();
 }
 function packet(x,y,r){
   glow(ctx,x,y,18,'22,163,255',.95);
   for(const [p,color] of [[[[0,-1.65],[1,-1],[0,-.43],[-1,-1]],'#f4ffff'],[[[-1,-1],[0,-.43],[0,.7],[-1,.1]],'#82edff'],[[[1,-1],[0,-.43],[0,.7],[1,.1]],'#269bff']]){
     ctx.beginPath();for(let [a,b] of p)ctx.lineTo(x+a*r,y+b*r);ctx.closePath();ctx.fillStyle=color;ctx.fill();
   }
 }
 function draw(){
    ctx.resetTransform();ctx.clearRect(0,0,canvas.width,canvas.height);ctx.drawImage(base,0,0);
    const s=canvas.width/width;ctx.setTransform(s,0,0,s,origin[0]*s,origin[1]*s);
    for(const [x,y,a,p] of stars){
      const f=.55+.42*Math.sin(clock*1.4+p);
      ctx.globalAlpha=f;
      dot(ctx,x,y-6*Math.sin(clock*.7+p),.5+a*1.45,a>.86?'#9befff':'#388aff');
      if(a>.88)glow(ctx,x,y-6*Math.sin(clock*.7+p),8,'32,117,255',.9);
    }
    ctx.globalAlpha=1;
    for(let n=0;n<2;n++)for(let k=-2;k<=2;k++){
      const pos=(clock*(.38+.045*(k+2))+(k+3)*.175+.13*n)%1;
      for(let j=0;j<3;j++){
        const t=(pos+j/3)%1;
        const [x,y]=stationPath(n,k*13,t);
        const [x0,y0]=stationPath(n,k*13,t-.097);
        const g=ctx.createLinearGradient(x0,y0,x,y);g.addColorStop(0,'#28abff00');g.addColorStop(1,'#ccffff');
        stroke(ctx,[[x0,y0],[x,y]],g,2.2);
        if((j+k)%2===0)packet(x,y,4.3);else{glow(ctx,x,y,10,'0,187,255',1);dot(ctx,x,y,2.7,'white')}
      }
    }
 }
 function animate(now){
    if(now-last>=30){clock+=Math.min((now-last)/1000,.05);last=now;draw()}
    frame=requestAnimationFrame(animate)
 }
 function sync(){
   cancelAnimationFrame(frame);
   if(playing&&visible&&!document.hidden&&!document.querySelector('dialog[open]'))frame=requestAnimationFrame(animate);
   toggle.title=playing?'Pause animation':'Play animation';toggle.setAttribute('aria-label',toggle.title);
   toggle.innerHTML=playing?'<svg viewBox="0 0 24 24"><path d="M8 6v12M16 6v12" stroke-width="3"/></svg>':'<svg viewBox="0 0 24 24"><path fill="currentColor" d="m6 4 13 8-13 8Z"/></svg>';
 }
 toggle.onclick=()=>{playing=!playing;sync()};
 motion.addEventListener('change',()=>{playing=!motion.matches;sync()});
 document.addEventListener('visibilitychange',sync);
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()}).observe(canvas);
 new ResizeObserver(resize).observe(canvas);
 document.querySelectorAll('dialog').forEach(d=>new MutationObserver(sync).observe(d,{attributes:true,attributeFilter:['open']}));
 resize();sync();
})();
