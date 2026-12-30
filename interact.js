(()=>{
const $=(s,r=document)=>[...r.querySelectorAll(s)], one=(s,r=document)=>r.querySelector(s);
const make=(cls,html,tag='div')=>{const e=document.createElement(tag);e.className=cls;e.innerHTML=html;document.body.append(e);return e};
const srcOf=i=>i.getAttribute('data-src')||i.getAttribute('src');
const money=n=>'$'+n.toLocaleString('en-US'), num=t=>+t.replace(/[^\d]/g,'');

/* ---------- cart drawer: its contents are simply every "added" button on the page ---------- */
const products=new Map();
const reg=(btn,name,price,img)=>{if(btn)products.set(btn,{name,price:num(price),img})};
reg(one('#s .buyrow i'),'Haru Curved Sofa','$1,890','web/hero-sofa.webp');
$('.lu article').forEach(a=>reg(one('.inf i',a),one('h3',a).textContent,one('.inf b',a).textContent,srcOf(one('.box img',a))));
$('.n').forEach(p=>reg(one('.add',p),one('h3',p).textContent,one('.pr1 b',p).textContent,srcOf(one('.pop img',p))));

const veil=make('veil','');
const srch=make('srch','<button class="x" aria-label="Close search">×</button><input type="search" placeholder="Search chairs, tables, lamps" aria-label="Search"><ul></ul>');
const cart=make('drawer','<header><h4>Your cart</h4><button class="x" aria-label="Close cart">×</button></header><ul></ul><div class="df"><div><span>Subtotal</span><b></b></div><p>Made to order in 6 weeks.</p><button class="pay">Checkout</button></div>','aside');
cart.setAttribute('aria-label','Cart');
const view=make('quick','<button class="x" aria-label="Close">×</button><figure><img alt=""></figure><div class="qi"><h4></h4><p class="m"></p><dl></dl><div class="qb"><b></b><button class="qa"></button></div></div>');
view.setAttribute('role','dialog');

const lines=()=>{const m=new Map();products.forEach((p,b)=>{if(!b.classList.contains('added'))return;const l=m.get(p.name)||{...p,btns:[]};l.btns.push(b);m.set(p.name,l)});return[...m.values()]};
const roomBtn=one('.tot .room .lb'), roomText=roomBtn.textContent;
const draw=()=>{
  const list=lines(), ul=one('ul',cart);
  ul.innerHTML=list.length?'':'<li class="none">Nothing here yet.<br>Tap + on any piece to start.</li>';
  list.forEach(l=>{const li=document.createElement('li');
    li.innerHTML=`<img src="${l.img}" alt=""><div><h5>${l.name}</h5><small>Qty ${l.btns.length}</small><button>Remove</button></div><b>${money(l.price*l.btns.length)}</b>`;
    one('button',li).onclick=e=>{e.stopPropagation();l.btns.forEach(b=>b.click())};ul.append(li)});
  one('.df b',cart).textContent=money(list.reduce((s,l)=>s+l.price*l.btns.length,0));
  one('.pay',cart).disabled=!list.length;
  if($('.n .add').some(b=>!b.classList.contains('added')))roomBtn.textContent=roomText;
};
const watch=new MutationObserver(()=>{draw();label()});
products.forEach((p,b)=>watch.observe(b,{attributes:true,attributeFilter:['class']}));

let back=null;
const shut=()=>{if(veil.classList.contains('on')){window.lenis?.start();document.documentElement.style.overflow='';back?.focus?.({preventScroll:true});back=null}srch.classList.remove('on');cart.classList.remove('on');view.classList.remove('on');veil.classList.remove('on')};
const show=el=>{const from=back||document.activeElement;back=null;shut();back=from;window.lenis?.stop();document.documentElement.style.overflow='hidden';el.classList.add('on');veil.classList.add('on');setTimeout(()=>one('.x',el).focus(),60)};
veil.onclick=e=>{e.stopPropagation();shut()};
[cart,view,srch].forEach(el=>{el.setAttribute('data-lenis-prevent','');el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.addEventListener('click',e=>e.stopPropagation());one('.x',el).onclick=shut});
addEventListener('keydown',e=>{if(e.key==='Escape')shut()});
$('#s nav .cart,.bar2 b').forEach(c=>{c.style.cursor='pointer';c.addEventListener('click',()=>show(cart))});
one('.pay',cart).onclick=e=>{e.target.textContent='Concept only, nothing is sold';setTimeout(()=>e.target.textContent='Checkout',2200)};
draw();

/* ---------- quick view: any product can open it ---------- */
const specs={'Haru Curved Sofa':['Olive bouclé, solid walnut','W 220 × D 98 × H 76 cm','Deep seat, removable covers'],'Momo Swivel Chair':['Rust velvet, swivel base','W 78 × D 80 × H 76 cm','360° steel swivel'],'Ilo Dining Chair':['Walnut, paper cord','W 52 × D 50 × H 78 cm','Hand-woven seat'],'Tuff Side Table':['Unfilled travertine','W 35 × D 35 × H 50 cm','Each block is unique'],'Sora Lounge Chair':['Walnut, ivory bouclé','W 84 × D 82 × H 80 cm','Removable covers'],'Oden Drum Table':['Solid oak','Ø 90 × H 38 cm','Hand-finished, oiled'],'Kiln Table Lamp':['Terracotta, linen shade','Ø 38 × H 56 cm','Warm bulb included'],'Sena Sling Chair':['Saddle leather, teak','W 74 × D 78 × H 82 cm','Leather ages with use']};
let current=null;
function label(){if(!current)return;const on=current.classList.contains('added');one('.qa',view).textContent=on?'In your cart ✓':'Add to cart';one('.qa',view).classList.toggle('added',on)}
const openQuick=btn=>{const p=products.get(btn),s=specs[p.name];current=btn;
  one('figure img',view).src=p.img;one('h4',view).textContent=p.name;one('.m',view).textContent=s[0];
  one('dl',view).innerHTML=[['Size',s[1]],['Detail',s[2]],['Delivery','Made to order, 6 weeks']].map(r=>`<div><dt>${r[0]}</dt><dd>${r[1]}</dd></div>`).join('');
  one('.qb b',view).textContent=money(p.price);label();show(view)};
$('.lu article').forEach(a=>{
  const obj=one('.obj',a), tag=document.createElement('button');tag.className='peek';tag.textContent='Quick view';obj.append(tag);
  obj.onclick=()=>openQuick(one('.inf i',a));
});
one('.qa',view).onclick=()=>current.click();

/* ---------- make everything that looks clickable do something ---------- */
const toast=make('toast','');let tt;
const say=t=>{toast.textContent=t;toast.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>toast.classList.remove('on'),2600)};
const pulse=el=>{if(!el)return;el.classList.remove('flash');void el.offsetWidth;el.classList.add('flash');setTimeout(()=>el.classList.remove('flash'),2600)};
const kbd=el=>{if(!el.matches('button,input')&&!el.hasAttribute('tabindex'))el.setAttribute('tabindex','0');if(!el.matches('button,input,a[href]'))el.setAttribute('role','button');
  el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();el.click()}})};
const arcs=$('.arc a'), arts=$('.lu article'), pins=$('.n');
const go=(el,block)=>window.marenScroll(el,block==='center');
const toPiece=i=>{go(one('.lu'));setTimeout(()=>pulse(one('.obj',arts[i])),650)};
const toPin=i=>{go(one('.rm'),'center');setTimeout(()=>{const b=one(':scope>button',pins[i]);b.click();pulse(b)},900)};
const toArc=i=>{go(one('.s-cat'),'center');setTimeout(()=>{const row=arcs[i].parentElement;if(row.scrollWidth>row.clientWidth+4&&matchMedia('(max-width:1023px)').matches)row.scrollTo({left:arcs[i].offsetLeft-(row.clientWidth-arcs[i].offsetWidth)/2,behavior:'smooth'});pulse(one('div',arcs[i]))},650)};
const toHero=()=>{window.marenScroll(0);setTimeout(()=>pulse(one('#s .card')),600)};
const routes={sofas:toHero,lounge:()=>toArc(0),chairs:()=>toArc(0),tables:()=>toArc(3),lighting:()=>toArc(2),living:()=>go(one('.rm'),'center'),dining:()=>toArc(4),
  bedroom:()=>say('Bedroom is not part of this concept yet.'),study:()=>say('Study is not part of this concept yet.'),
  materials:()=>go(one('.mt')),workshop:()=>go(one('.mt')),journal:()=>say('The journal is not part of this concept.'),
  help:()=>say('This is a concept page, there is no store behind it.')};
const route=(el,fn)=>{el.addEventListener('click',e=>{e.stopPropagation();e.preventDefault();shut();fn();const h=el.closest('.has');if(h){h.classList.add('closed');el.blur()}});kbd(el)};
const key=t=>t.trim().toLowerCase().replace(/\s.*$/,'');

/* top navigation and its dropdowns */
$('#s nav .it').forEach(it=>{const t=it.firstChild.textContent.trim();
  if(t==='Collections')route(it,()=>go(one('.s-cat'),'center'));
  else if(t==='Rooms')route(it,()=>go(one('.rm'),'center'));
  else if(t==='Materials')route(it,routes.materials);
  else if(t==='Search')route(it,()=>{find();show(srch);one('input',srch).focus()});
  else if(t==='Sign in')route(it,()=>say('Accounts are not part of this concept.'));
  it.addEventListener('mouseleave',()=>it.classList.remove('closed'));it.addEventListener('focusout',()=>it.classList.remove('closed'))});
$('#s .dd a').forEach(a=>route(a,routes[key(one('span',a).textContent)]||(()=>0)));
/* hero button, categories, products */
route(one('#s .cta'),()=>go(one('.lu')));
const catMap=[()=>toPiece(3),()=>toPin(1),()=>toPin(2),()=>toPiece(2),()=>toPiece(1)];
arcs.forEach((a,i)=>{a.setAttribute('href','#');route(a,catMap[i])});
route(one('.foot1 .btn'),()=>say('This concept shows 4 of the 112 pieces.'));
/* footer columns become links */
$('.fc>div:nth-child(n+2)').forEach(col=>{const head=one('.lab',col);const names=[...col.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent.trim()).filter(Boolean);
  [...col.childNodes].forEach(n=>{if(n!==head)n.remove()});
  names.forEach(t=>{const a=document.createElement('a');a.className='fl';a.href='#';a.textContent=t;route(a,routes[key(t)]||routes.help);col.append(a)})});
/* every circular + and pill is reachable by keyboard */
$('.btn,.buyrow i,.inf i,.menu').forEach(kbd);

/* hero: the glowing dot and the product card belong together */
const card=one('#s .card'),hit=document.createElement('div');hit.className='dothit';one('#s').append(hit);
hit.onmouseenter=()=>card.classList.add('hl');hit.onmouseleave=()=>card.classList.remove('hl');
hit.onclick=()=>openQuick(one('#s .buyrow i'));hit.setAttribute('role','button');hit.setAttribute('aria-label','View the Haru Curved Sofa');hit.tabIndex=0;kbd(hit);
card.addEventListener('click',e=>{if(!e.target.closest('.buyrow i'))openQuick(one('#s .buyrow i'))});

/* the three lines under the hero */
const heroLinks=[()=>go(one('.mt')),()=>openQuick(one('#s .buyrow i')),()=>go(one('.rm'),'center')];
$('#s footer span').forEach((el,i)=>route(el,heroLinks[i]));

/* search */
const input=one('input',srch), list=one('ul',srch), cats={};
const items=[...new Map([...products].map(([b,p])=>[p.name,[b,p]])).values()];
const find=()=>{const q=input.value.trim().toLowerCase();
  const hits=items.filter(([b,p])=>!q||(p.name+' '+specs[p.name][0]).toLowerCase().includes(q));
  list.innerHTML=hits.length?'':'<li class="none">Nothing found for “'+q.replace(/[<>&]/g,'')+'”.</li>';
  hits.forEach(([b,p])=>{const li=document.createElement('li');li.tabIndex=0;li.innerHTML=`<img src="${p.img}" alt="" loading="lazy"><div><h5>${p.name}</h5><small>${specs[p.name][0]}</small></div><b>${money(p.price)}</b>`;
    li.onclick=()=>openQuick(b);li.onkeydown=e=>{if(e.key==='Enter')openQuick(b)};list.append(li)})};
input.oninput=find;

/* newsletter */
const field=one('.inp'),sub=one('.btn',field),mail=document.createElement('input');
mail.type='email';mail.placeholder='Your email address';mail.setAttribute('aria-label','Email address');one('span',field).replaceWith(mail);
sub.addEventListener('click',()=>{if(!mail.checkValidity()||!mail.value){field.classList.remove('shake');void field.offsetWidth;field.classList.add('shake');mail.focus();say('Please enter a valid email address.');return}
  one('.lb',sub).textContent='Subscribed ✓';mail.value='';mail.blur();say('Thank you. This is a concept, nothing was sent.');setTimeout(()=>one('.lb',sub).textContent='Subscribe',3000)});
mail.addEventListener('keydown',e=>{if(e.key==='Enter')sub.click()});

/* ---------- room: drag from daylight to lamplight ---------- */
const stage=one('.stage'), main=one('.main',stage);
/* a real evening photo of the same room fades in over the daylight one */
const night=document.createElement('img');night.className='night';night.src='web/09-room-night.webp';night.alt='';night.decoding='async';night.loading='lazy';
main.after(night);
const dial=document.createElement('label');dial.className='dial';
dial.innerHTML='<i class="sun" aria-hidden="true"></i><span class="dl">Daylight</span><input type="range" min="0" max="100" value="0" aria-label="Time of day, daylight to evening"><i class="moon" aria-hidden="true"></i>';
one('.rm').append(dial);
const range=one('input',dial);
const light=()=>{const t=range.value/100;
  night.style.opacity=t.toFixed(3);one('.dl',dial).textContent=t<.34?'Daylight':t<.67?'Golden hour':'Evening';dial.classList.toggle('late',t>=.5);range.style.setProperty('--p',range.value+'%')};
range.oninput=light;light();
})();
