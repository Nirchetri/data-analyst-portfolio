const $ = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const menu = $('#menu'), nav = $('#nav');
function toggleMenu(open) {
  nav.classList.toggle('open',open);
  menu.setAttribute('aria-expanded',String(open));
}
menu.onclick = () => toggleMenu(!nav.classList.contains('open'));
document.addEventListener('click',e=>{if(!menu.contains(e.target))toggleMenu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggleMenu(false)});
const anchors=all('nav a');
function highlight(){
 const section=anchors.filter(a=>$(a.hash).getBoundingClientRect().top<=window.innerHeight*.37).at(-1)||anchors[0];
 anchors.forEach(a=>{
   const isActive=a===section;
   a.classList.toggle('current',isActive);
   if(isActive)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');
 });
}
window.addEventListener('scroll',highlight,{passive:true});highlight();
const plans=[['Basic',5,3],['Standard',9,2],['Premium',7,1]];
const options=all('.dashboard button');
function metric(retained){
 options.forEach((b,i)=>b.setAttribute('aria-pressed',i===retained));
 $('#rate').textContent=retained?'71.4%':'28.6%';
 $('#count').textContent=retained?'15 of 21 customers stayed':'6 of 21 customers churned';
 plans.forEach(([name,total,lost],index)=>{
   const count=retained?total-lost:lost, value=(count/total*100).toFixed(1)+'%';
   let row=$('#bars').children[index];
   if(!row){
     row=document.createElement('div'); row.className='bar';
     row.innerHTML='<span>'+name+'</span><div class="rail"><div></div></div><span></span>';
     $('#bars').append(row);
   }
   row.querySelector('.rail div').style.width=value;
   row.lastChild.textContent=value;
   row.title=count+' of '+total+' customers '+(retained?'stayed':'churned');
 })
}
options.forEach((btn,i)=>btn.onclick=()=>metric(i));metric(0);
all('dialog').forEach(d=>{
 d.querySelector('.close').onclick=()=>d.close();
 d.onclick=e=>{if(e.target===d)d.close()};
});
function show(d){d.showModal();d.scrollTop=0;}
all('[data-open]').forEach(b=>b.onclick=()=>show(document.getElementById(b.dataset.open)));
const steps=[
 ['Extract','I opened the SQLite database in Jupyter and read the customer, subscription, and support tables into pandas DataFrames.','conn = sqlite3.connect(\'customer_churn.db\')\n\nfor table_name in tables[\'name\']:\n    df = pd.read_sql(f"SELECT * FROM {table_name}", conn)\n    globals()[f"df_{table_name}"] = df\n\nconn.close()'],
 ['Transform','I standardized categories, flagged cancellations and kept one support record per customer. The complaint count preserved the number of tickets before I removed duplicates.',"df_db_support['complaint_count'] = (\n    df_db_support.groupby('customerid')['customerid']\n    .transform('count')\n)\ndf_db_support = (\n    df_db_support.sort_values('complaint_date')\n    .drop_duplicates('customerid', keep='last')\n)"],
 ['Load','I exported the joined dataset to CSV for reuse. Back in Jupyter, I used the same 21 rows to compare plans, chart cancellations and calculate retention.',"df.to_csv('exported_churn_data.csv', index=False)"]
];
const stageBtns=all('#pipeline .switch button');
function stage(i){
 const [name,description,code]=steps[i];
 $('#stepTitle').textContent=name;$('#explain').textContent=description;$('#snippet').textContent=code;
 stageBtns.forEach((button,index)=>button.setAttribute('aria-pressed',index===i));
}
stageBtns.forEach((b,i)=>b.onclick=()=>stage(i));
all('.station').forEach((b,i)=>b.onclick=()=>{stage(i);show($('#pipeline'))});
let copied;
$('#copyEmail').onclick=async()=>{
 const address=$('.contact-info a'),status=$('.contact-info span');
 try{await navigator.clipboard.writeText(address.textContent);status.textContent='Email copied'}
 catch{
   const r=document.createRange();r.selectNodeContents(address);
   const sel=window.getSelection();sel.removeAllRanges();sel.addRange(r);
   status.textContent='Email selected. Use Copy to save it.'
 }
 clearTimeout(copied);copied=setTimeout(()=>status.textContent='',3200);
}

// Two identical groups run a single group-width per cycle, including the end gap.
(()=>{
 const strip=document.querySelector('.stack');
 const group=strip.querySelector('.tools');
 const toggle=strip.querySelector('.tool-toggle');
 const mirror=group.cloneNode(true);
 mirror.setAttribute('aria-hidden','true');
 group.after(mirror);
 strip.classList.add('ready');
 toggle.addEventListener('click',()=>{
   const paused=strip.classList.toggle('stopped');
   toggle.title=paused?'Resume scrolling':'Pause scrolling';
   toggle.setAttribute('aria-label',toggle.title);
   toggle.querySelector('path').setAttribute('d',paused?'M8 6 17 12 8 18Z':'M8 6v12M16 6v12');
 });
})();
