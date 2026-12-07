(()=>{
const $=(s,r=document)=>[...r.querySelectorAll(s)], one=(s,r=document)=>r.querySelector(s);
const clamp=v=>Math.max(0,Math.min(1,v)), out=t=>1-Math.pow(1-t,3);
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- popups and cart (always on) ---------- */
const bar=document.createElement('div');bar.className='bar2';
bar.innerHTML='<strong>maren</strong><a href=".lu">Pieces</a><a href=".mt">Materials</a><a href=".rm">Rooms</a><b>Cart (<span>2</span>)</b>';
let count=2;
const navCart=$('#s nav *').find(e=>!e.children.length&&/Cart/.test(e.textContent));
const setCount=d=>{count+=d;one('span',bar).textContent=count;if(navCart)navCart.textContent=`Cart (${count})`;
  one('b',bar).animate([{scale:1},{scale:1.25},{scale:1}],{duration:450,easing:'ease-out'})};
const fly=from=>{if(calm)return;const a=from.getBoundingClientRect(),dot=document.createElement('i');dot.className='fly';document.body.append(dot);
  const t=bar.classList.contains('on')?one('b',bar).getBoundingClientRect():{left:innerWidth-60,top:20,width:0,height:0};
  const x0=a.left+a.width/2,y0=a.top+a.height/2,dx=t.left+t.width/2-x0,dy=t.top+t.height/2-y0;
  dot.style.left=x0+'px';dot.style.top=y0+'px';
  dot.animate([{translate:'0 0',scale:1},{translate:`${dx*.4}px ${dy*.4-120}px`,scale:1.6},{translate:`${dx}px ${dy}px`,scale:.3}],{duration:800,easing:'cubic-bezier(.5,0,.3,1)'}).onfinish=()=>dot.remove()};
const toggle=(btn,on,off)=>{const added=btn.classList.toggle('added');(btn.querySelector('.lb')||btn).textContent=added?on:off;setCount(added?1:-1);if(added)fly(btn)};

const pins=$('.n');
const open=p=>pins.forEach(o=>o.classList.toggle('open',o===p));
pins.forEach(p=>{
  p.onmouseenter=()=>open(p);
  one(':scope>button',p).onclick=e=>{e.stopPropagation();open(p)};
  one('.add',p).onclick=e=>{e.stopPropagation();toggle(e.currentTarget,'Added','Add')};
});
document.addEventListener('click',e=>{if(!e.target.closest('.n'))open(null)});
$('.buyrow i').forEach(b=>b.onclick=()=>toggle(b,'✓','+'));
$('.inf i').forEach(b=>b.onclick=()=>toggle(b,'✓','+'));
const all=one('.tot .room');
all.onclick=()=>{pins.forEach((p,i)=>setTimeout(()=>{const b=one('.add',p);if(!b.classList.contains('added')){b.classList.add('added');one('.lb',b).textContent='Added';setCount(1);fly(one(':scope>button',p))}},i*180));one('.lb',all).textContent='Room added'};

document.body.append(bar);
const small=matchMedia('(max-width:1023px)');
const sheet=document.createElement('div');sheet.className='sheet';
sheet.innerHTML='<button aria-label="Close menu">×</button><a href=".lu">Pieces</a><a href=".mt">Materials</a><a href=".rm">Rooms</a><a href=".ft">Contact</a>';
document.body.append(sheet);
const menu=one('#s nav .menu');
menu.onclick=()=>{if(small.matches)sheet.classList.add('on')};
one('button',sheet).onclick=()=>sheet.classList.remove('on');
$('a',sheet).forEach(a=>a.onclick=e=>{e.preventDefault();sheet.classList.remove('on');one(a.getAttribute('href')).scrollIntoView({behavior:calm?'auto':'smooth'})});
/* on small screens the popup is a bottom sheet: start closed, close once the room is gone */
if(small.matches)open(null);
new IntersectionObserver(es=>{if(small.matches&&!es[0].isIntersecting)open(null)}).observe(one('.rm'));
$('a',bar).forEach(a=>a.onclick=e=>{e.preventDefault();one(a.getAttribute('href')).scrollIntoView({behavior:calm?'auto':'smooth'})});
const css=document.createElement('link');css.rel='stylesheet';css.href='motion.css';document.head.append(css);
if(calm)return;

/* ---------- intro curtain ---------- */
open(null);
const curtain=document.createElement('div');curtain.className='curtain';
curtain.innerHTML='<div>'+[...'maren'].map((c,i)=>`<span style="--i:${i}">${c}</span>`).join('')+'</div>';
if(scrollY<50){document.body.append(curtain);document.documentElement.classList.add('intro');setTimeout(()=>curtain.remove(),2600)}

/* ---------- headline line masks ---------- */
$('.v h2,.ft h2,.lu h2').forEach(h=>{h.classList.add('lines');h.innerHTML=h.innerHTML.split(/<br\s*\/?>/).map((l,i)=>`<span class="ln1"><span style="--i:${i}">${l}</span></span>`).join('')});

/* ---------- reveals ---------- */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.2});
const reveal=(sel,step=0,cls='rv')=>$(sel).forEach((el,i)=>{el.classList.add(cls);el.style.setProperty('--d',(i%6)*step+'s');io.observe(el)});
reveal('.lu .intro p,.v .hd>div,.row,.tot,.ft .top>div,.fc>div,.q cite',.1);
reveal('.lu article',.18,'drop');
$('.lines,.giant,.rm').forEach(el=>io.observe(el));

/* quote and statement split into words */
const words=(node,list)=>[...node.childNodes].forEach(n=>{
  if(n.nodeType===3){const f=document.createDocumentFragment();
    n.textContent.split(/(\s+)/).forEach(t=>{if(!t.trim()){f.append(t);return}const s=document.createElement('span');s.className='w';s.textContent=t;list.push(s);f.append(s)});n.replaceWith(f)}
  else if(n.tagName==='I')list.push(n);else if(n.tagName!=='BR')words(n,list)});
const say=one('.s-say'), parts=[];words(say,parts);
const bq=one('.q blockquote'), qw=[];words(bq,qw);qw.forEach((w,i)=>w.style.setProperty('--i',i));io.observe(bq);

/* "stay in": letters rise one by one with scroll */
const ghost=one('.lu .ghost');
ghost.innerHTML=[...ghost.textContent].map(c=>c===' '?' ':`<span>${c}</span>`).join('');
const letters=$('span',ghost);

/* materials: hovering a row swaps the big photo */
const photo=one('.mg>img'), frame=document.createElement('div');frame.className='frame';photo.replaceWith(frame);frame.append(photo);
const swap=document.createElement('img');swap.className='swap';frame.append(swap);io.observe(one('.mg'));
$('.row').forEach(r=>{r.onmouseenter=()=>{swap.src=one('img',r).src;frame.classList.add('alt')};r.onmouseleave=()=>frame.classList.remove('alt')});

/* furniture leans toward the cursor */
$('.lu article').forEach(a=>{const img=one('.box img',a);
  a.onmousemove=e=>{const r=a.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5;img.style.rotate=x*5+'deg';img.style.scale=1.06};
  a.onmouseleave=()=>{img.style.rotate='';img.style.scale=''}});

/* ---------- scroll-linked motion, eased ---------- */
const cards=$('.arc a'), big=one('#s .big'), kick=one('#s .kick'), layers=$('#s .bg,#s .front'),
  stage=one('.stage'), quote=one('.q>img'), growers=$('.mt,.q'), arc=one('.arc');
const hero=one('#s'), next=one('.s-say');
const prog=el=>{const r=el.getBoundingClientRect();return clamp((innerHeight-r.top)/(innerHeight+r.height))};
const enter=(el,span)=>clamp((innerHeight-el.getBoundingClientRect().top)/(innerHeight*span));
let cur=scrollY, pinned=false;
const tick=()=>{
  cur+=(scrollY-cur)*.11; if(Math.abs(scrollY-cur)<.5)cur=scrollY;
  const m=small.matches, k=m?1:document.documentElement.clientWidth/1600, y=cur/k;
  const raw=scrollY/k;
  if(!m){
  const h=clamp(raw/1200);
  /* section 2 glides over a slower, dimming hero */
  hero.style.translate=`0 ${Math.min(raw,1200)*.45}px`;
  hero.style.setProperty('--dim',(h*.75).toFixed(3));
  next.style.borderRadius=`${80*(1-clamp((raw-700)/500))}px ${80*(1-clamp((raw-700)/500))}px 0 0`;
  layers.forEach(l=>l.style.scale=1+Math.min(y,1200)*.00009);
  big.style.translate=`0 ${Math.min(y*.46,330)}px`;
  kick.style.translate=`${-y*.35}px ${Math.min(y*.2,150)}px`;kick.style.opacity=clamp(1-y/560);
  }
  const p=clamp((innerHeight*.9-say.getBoundingClientRect().top)/(innerHeight*.55));
  parts.forEach((s,i)=>s.classList.toggle('lit',i<p*parts.length));
  if(!m){
  const e=out(enter(arc,.75));
  cards.forEach((a,i)=>{a.style.transform=`translate(${(2-i)*300*(1-e)}px,${[90,24,0,24,90][i]*e+140*(1-e)}px) rotate(${(i-2)*(4*e-9*(1-e))}deg) scale(${.82+.18*e})`;a.style.zIndex=3-Math.abs(i-2)});
  }
  const g=enter(ghost.parentElement,.9);
  letters.forEach((s,i)=>{const t=out(clamp(g*1.8-i*.11));s.style.translate=`0 ${(1-t)*260}px`;s.style.rotate=`${(1-t)*14}deg`;s.style.opacity=t});
  if(!m){
  ghost.style.translate=`${(prog(ghost.parentElement)-.5)*-200}px 0`;
  growers.forEach(s=>{const t=out(enter(s,.8));s.style.clipPath=t>.999?'none':`inset(0 ${(1-t)*110}px round ${(1-t)*70}px)`});
  stage.style.scale=1.18-.18*out(enter(stage.parentElement,1));
  quote.style.scale=1.14;quote.style.translate=`0 ${(prog(quote.parentElement)-.5)*120}px`;
  }else{growers.forEach(g=>g.style.clipPath='');}
  bar.classList.toggle('on',y>(m?hero.offsetHeight:1100)&&one('.ft').getBoundingClientRect().top>90);
  requestAnimationFrame(tick);
};
tick();
/* open the first popup once the room is on screen */
new IntersectionObserver((es,o)=>{if(es[0].isIntersecting&&!small.matches){setTimeout(()=>{if(!pins.some(p=>p.classList.contains('open')))open(pins[0])},900);o.disconnect()}},{threshold:.6}).observe(one('.rm'));
})();
