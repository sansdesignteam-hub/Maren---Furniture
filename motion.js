(()=>{
const $=(s,r=document)=>[...r.querySelectorAll(s)], one=(s,r=document)=>r.querySelector(s);
/* loading order: the hero photo first, then its sofa cut-out, then section photos as they come near */
{
  const later=$('img[data-src]:not(.pop img)');
  /* images inside a sideways scroller load together when the scroller comes near (it clips them from the observer) */
  const show=i=>{if(!i.dataset.src)return;i.src=i.dataset.src;i.removeAttribute('data-src')};
  const near=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;const t=e.target;(t.matches('img')?[t]:$('img[data-src]',t)).forEach(show);near.unobserve(t)}),{rootMargin:'400px 0px'});
  const groups=new Set();later.forEach(i=>{const g=i.closest('.arc');g?groups.add(g):near.observe(i)});groups.forEach(g=>near.observe(g));
  const pills=$('[data-bg]');
  const io=new IntersectionObserver((es,o)=>{if(es.some(e=>e.isIntersecting)){pills.forEach(p=>p.style.backgroundImage=`url(${p.dataset.bg})`);o.disconnect()}},{rootMargin:'600px 0px'});
  pills.length&&io.observe(pills[0].parentElement);}

const clamp=v=>Math.max(0,Math.min(1,v)), out=t=>1-Math.pow(1-t,3);
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;

const lenis=!calm&&window.Lenis?new Lenis({lerp:.11}):null;
window.lenis=lenis;
window.marenScroll=(el,center)=>{
  const top=el===0?0:el.getBoundingClientRect().top+scrollY-(center?Math.max(0,(innerHeight-el.getBoundingClientRect().height)/2):0);
  lenis?lenis.scrollTo(top,{duration:1.2,force:true}):scrollTo({top,behavior:calm?'auto':'smooth'})};

/* ---------- popups and cart (always on) ---------- */
const bar=document.createElement('div');bar.className='bar2';
bar.innerHTML='<strong>maren</strong><a href=".lu">Pieces</a><a href=".mt">Materials</a><a href=".rm">Rooms</a><b>Cart (<span>0</span>)</b>';
let count=0;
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
/* popup photos are fetched once the room comes near, not with the first screen */
const popImgs=()=>$('.pop img[data-src]').forEach(i=>{i.src=i.dataset.src;i.removeAttribute('data-src')});
new IntersectionObserver((es,o)=>{if(es.some(e=>e.isIntersecting)){popImgs();o.disconnect()}},{rootMargin:'800px 0px'}).observe(one('.rm'));
const open=p=>{if(p)popImgs();pins.forEach(o=>o.classList.toggle('open',o===p))};
pins.forEach(p=>{
  p.onmouseenter=()=>open(p);p.addEventListener('focusin',()=>open(p));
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
sheet.setAttribute('data-lenis-prevent','');
sheet.setAttribute('role','dialog');sheet.setAttribute('aria-modal','true');sheet.setAttribute('aria-label','Menu');
sheet.innerHTML=`<div class="sh-top"><span class="sh-logo">maren<br>studio</span><button aria-label="Close menu">×</button></div>
<div class="sh-links" role="navigation">${[['.lu','Pieces','Four favourites'],['.s-cat','Collections','Sofas, chairs, tables, lighting'],['.mt','Materials','Teak, linen, bouclé, rattan'],['.rm','Shop the room','The living room, piece by piece'],['.ft','Contact','Letters and enquiries']].map(([h,t,s],i)=>`<a href="${h}" style="--i:${i}"><em>0${i+1}</em><span>${t}</span><small>${s}</small></a>`).join('')}</div>
<div class="sh-foot"><span>Made to order in small batches</span><a href="mailto:hello@sansbrothers.com">hello@sansbrothers.com</a></div>`;
document.body.append(sheet);
const menu=one('#s nav .menu');
const closeSheet=back=>{if(!sheet.classList.contains('on'))return;sheet.classList.remove('on');lenis?.start();document.documentElement.style.overflow='';if(back)menu.focus()};
menu.onclick=()=>{sheet.classList.add('on');lenis?.stop();document.documentElement.style.overflow='hidden';setTimeout(()=>one('button',sheet).focus(),60)};
one('button',sheet).onclick=()=>closeSheet(true);
addEventListener('keydown',e=>{if(e.key==='Escape'){closeSheet(true);open(null)}});
$('.sh-links a',sheet).forEach(a=>a.onclick=e=>{e.preventDefault();closeSheet();const t=one(a.getAttribute('href'));marenScroll(t,t.matches('.rm,.s-cat'))});
/* on small screens the popup is a bottom sheet: start closed, close once the room is gone */
if(small.matches)open(null);
new IntersectionObserver(es=>{if(small.matches&&!es[0].isIntersecting)open(null)}).observe(one('.rm'));
$('a',bar).forEach(a=>a.onclick=e=>{e.preventDefault();const t=one(a.getAttribute('href'));marenScroll(t,t.matches('.rm'))});
if(calm)return;

/* ---------- intro, in place: the hero is visible from the first frame. A workshop measuring line
   draws across the sofa and counts its width, then rises to become the line under the navigation.
   Once per session; any scroll, tap or key skips it. ---------- */
open(null);
if(document.documentElement.classList.contains('intro')&&scrollY>50)document.documentElement.classList.remove('intro');
if(document.documentElement.classList.contains('intro')){
  try{sessionStorage.setItem('mIntro','1')}catch(e){}
  const root=document.documentElement, hero0=one('#s'), navEl=one('#s>nav');
  const door='cubic-bezier(.76,0,.2,1)', ease='cubic-bezier(.16,.8,.2,1)';
  const mbox=document.createElement('div');mbox.className='mbox';mbox.setAttribute('aria-hidden','true');
  mbox.innerHTML='<div class="mline"><i class="t l"></i><i class="t r"></i><s></s><b></b><span class="mlab">W <em>000</em><span class="dx">&nbsp;·&nbsp;D 98&nbsp;·&nbsp;H 76</span> cm</span></div>';
  hero0.append(mbox);
  const line=one('.mline',mbox), num=one('em',mbox), anims=[];
  const go=(el,frames,duration,delay=0,easing=ease)=>{if(el)anims.push(el.animate(frames,{duration,delay,easing,fill:'both'}))};
  const early=small.matches, rise0='cubic-bezier(.22,1,.36,1)';
  /* the photo settles while EVENINGS rises out of a fixed line at its baseline */
  $('#s .bg,#s .front').forEach(el=>go(el,[{transform:'scale(1.06)'},{transform:'none'}],2200,0));
  go(one('#s .big'),[{transform:'translateY(18%)',clipPath:'inset(0 0 80% 0)'},{transform:'none',clipPath:'inset(0 0 62% 0)'}],1300,100,rise0);
  /* the kicker is written on, left to right */
  go(one('#s .kick'),[{clipPath:'inset(-20% 100% -20% 0)',translate:'0 10px'},{clipPath:'inset(-20% 0 -20% 0)',translate:'0 0'}],1000,early?500:700,door);
  /* the tape: line and ruler ticks draw together, the width counts, then depth and height join */
  go(one('s',line),[{transform:'scaleX(0)'},{transform:'scaleX(1)'}],900,250,door);
  go(one('b',line),[{transform:'scaleX(0)',opacity:.8},{transform:'scaleX(1)',opacity:.8}],900,250,door);
  go(one('.l',line),[{opacity:0},{opacity:1}],200,250,'linear');
  go(one('.r',line),[{opacity:0},{opacity:1}],200,1100,'linear');
  go(one('.mlab',line),[{opacity:0,translate:'-50% 8px'},{opacity:1,translate:'-50% 0'}],450,400);
  go(one('.dx',line),[{maxWidth:'0px',marginRight:'-.06em',opacity:0},{maxWidth:'12em',marginRight:'0px',opacity:1}],450,1200,door);
  go(navEl,[{borderBottomColor:'rgba(251,243,232,0)'},{borderBottomColor:'rgba(251,243,232,.2)'}],250,2350,'linear');
  $('#s nav .menu,#s nav>div,#s nav>.logo').forEach((el,i)=>go(el,[{opacity:0},{opacity:1}],600,1950+i*60,'linear'));
  const rise=[{opacity:0,translate:'0 32px'},{opacity:1,translate:'0 0'}];
  $('#s .desc,#s .cta,#s .card,#s footer').forEach((el,i)=>go(el,rise,800,(early?650:1300)+i*90));
  root.classList.remove('intro');
  /* the width count runs while the line draws */
  const t0=performance.now();
  const count=now=>{if(!mbox.isConnected)return;const t=clamp((now-t0-350)/900);num.textContent=String(Math.round(220*out(t))).padStart(3,'0');if(t<1)requestAnimationFrame(count)};
  requestAnimationFrame(count);
  let done=false;
  const end=()=>{if(done)return;done=true;anims.forEach(x=>{try{x.finish()}catch(e){}});mbox.remove();setTimeout(()=>anims.forEach(x=>x.cancel()),50);skip.forEach(([t,f])=>removeEventListener(t,f))};
  const skip=[['wheel',end],['touchstart',end],['keydown',end],['pointerdown',end],['scroll',end]];
  skip.forEach(([t,f])=>addEventListener(t,f,{passive:true}));
  /* the line lifts into the navigation divider */
  setTimeout(()=>{if(done)return;
    const r=line.getBoundingClientRect(), n=navEl.getBoundingClientRect(), k=r.width/line.offsetWidth||1;
    const dx=(n.left+n.width/2-(r.left+r.width/2))/k, dy=(n.bottom-r.top)/k, sx=n.width/r.width;
    go(one('.mlab',line),[{opacity:1},{opacity:0}],250,0,'linear');
    go(one('b',line),[{opacity:.8},{opacity:0}],250,0,'linear');go(one('.l',line),[{opacity:1},{opacity:0}],250,0,'linear');go(one('.r',line),[{opacity:1},{opacity:0}],250,0,'linear');
    go(line,[{transform:'none',opacity:1},{transform:`translate(${dx}px,${dy}px) scaleX(${sx})`,opacity:1,offset:.85},{transform:`translate(${dx}px,${dy}px) scaleX(${sx})`,opacity:0}],900,0,door);
    setTimeout(end,1100);
  },1650);
}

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
const swap=document.createElement('img');swap.className='swap';swap.alt='';frame.append(swap);io.observe(one('.mg'));
$('.row').forEach(r=>{const show=()=>{const im=one('img',r);swap.src=im.dataset.full||im.src;frame.classList.add('alt')};r.tabIndex=0;r.onmouseenter=r.onfocus=r.onclick=show;r.onmouseleave=r.onblur=()=>frame.classList.remove('alt')});

/* furniture leans toward the cursor */
$('.lu article').forEach(a=>{const img=one('.box img',a);
  a.onmousemove=e=>{const r=a.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5;img.style.rotate=x*5+'deg';img.style.scale=1.06};
  a.onmouseleave=()=>{img.style.rotate='';img.style.scale=''}});

/* ---------- scroll-linked motion: Lenis smooths, everything reads the same value ---------- */
const cards=$('.arc a'), big=one('#s .big'), kick=one('#s .kick'), layers=$('#s .bg,#s .front'),
  stage=one('.stage'), quote=one('.q>img'), arc=one('.arc');
const hero=one('#s'), next=one('.s-say'), foot=one('.ft');
const dimmer=document.createElement('div');dimmer.className='dimmer';hero.append(dimmer);
const box=new Map(); let vh=innerHeight, k=1, m=false, last=-1, lastSay=-1;
const measure=()=>{vh=innerHeight;m=small.matches;k=m?1:document.documentElement.clientWidth/1600;
  [say,arc,ghost.parentElement,stage.parentElement,quote.parentElement,foot].forEach(el=>{const r=el.getBoundingClientRect();box.set(el,{top:r.top+scrollY,h:r.height})});
  box.set(hero,{h:hero.offsetHeight*k});
  if(m){[hero,big,kick,ghost,stage,quote,next,dimmer,...layers,...cards].forEach(el=>{el.style.translate=el.style.scale=el.style.transform='';el.style.opacity='';el.style.borderRadius=''})}
  lenis?.resize();last=-1;lastSay=-1};
const update=sy=>{
  const top=el=>box.get(el).top-sy, prog=el=>clamp((vh-top(el))/(vh+box.get(el).h)), enter=(el,span)=>clamp((vh-top(el))/(vh*span));
  const y=sy/k;
  if(!m&&y<1700){
    hero.style.translate=`0 ${Math.min(y,1200)*.45}px`;
    dimmer.style.opacity=(clamp(y/1200)*.75).toFixed(3);
    const rad=80*(1-clamp((y-700)/500));next.style.borderRadius=`${rad}px ${rad}px 0 0`;
    layers.forEach(l=>l.style.scale=1+Math.min(y,1200)*.00009);
    big.style.translate=`0 ${Math.min(y*.46,330)}px`;
    kick.style.translate=`${-y*.35}px ${Math.min(y*.2,150)}px`;kick.style.opacity=clamp(1-y/560);
  }
  const sb=box.get(say), p=clamp((vh*.82-top(say))/(vh*.45+sb.h*.35)), n=parts.length, soft=4;
  if(p!==lastSay){lastSay=p;
    parts.forEach((el,i)=>{const t=out(clamp((p*(n+soft)-i)/soft)), q=Math.round(t*1000);if(el._t===q)return;el._t=q;
      if(el.tagName==='I'){el.style.clipPath=`inset(0 ${((1-t)*50).toFixed(2)}% round 99px)`;el.style.scale=(.8+.2*t).toFixed(3);el.style.backgroundSize=(140-40*t).toFixed(1)+'%'}
      else{el.style.clipPath=`inset(-20% -6% ${((1-t)*120).toFixed(1)}% -6%)`;el.style.translate=`0 ${((1-t)*.35).toFixed(3)}em`}})}
  if(!m){
    const e=out(enter(arc,.75));
    cards.forEach((a,i)=>{a.style.transform=`translate3d(${(2-i)*300*(1-e)}px,${[90,24,0,24,90][i]*e+140*(1-e)}px,0) rotate(${(i-2)*(4*e-9*(1-e))}deg) scale(${.82+.18*e})`;a.style.zIndex=3-Math.abs(i-2)});
    ghost.style.translate=`${(prog(ghost.parentElement)-.5)*-200}px 0`;
    stage.style.scale=1.18-.18*out(enter(stage.parentElement,1));
    quote.style.scale=1.14;quote.style.translate=`0 ${(prog(quote.parentElement)-.5)*120}px`;
  }
  const g=enter(ghost.parentElement,.9);
  letters.forEach((l,i)=>{const t=out(clamp(g*1.8-i*.11));l.style.translate=`0 ${(1-t)*260}px`;l.style.rotate=`${(1-t)*14}deg`;l.style.opacity=t});
  bar.classList.toggle('on',sy>(m?box.get(hero).h:1100*k)&&top(foot)>90);
};
const tick=time=>{lenis?.raf(time);const sy=scrollY;if(sy!==last){last=sy;update(sy)}requestAnimationFrame(tick)};
addEventListener('resize',()=>requestAnimationFrame(measure));addEventListener('load',measure);
new ResizeObserver(()=>requestAnimationFrame(measure)).observe(document.body);
measure();requestAnimationFrame(tick);
/* looping glows only run while they are on screen */
const idle=new IntersectionObserver(es=>es.forEach(e=>e.target.classList.toggle('paused',!e.isIntersecting)));
[hero,one('.rm')].forEach(el=>idle.observe(el));
/* open the first popup once the room is on screen */
new IntersectionObserver((es,o)=>{if(es[0].isIntersecting&&!small.matches){setTimeout(()=>{if(!pins.some(p=>p.classList.contains('open')))open(pins[0])},900);o.disconnect()}},{threshold:.6}).observe(one('.rm'));
})();
