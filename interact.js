(()=>{
const $=(s,r=document)=>[...r.querySelectorAll(s)], one=(s,r=document)=>r.querySelector(s);
const make=(cls,html,tag='div')=>{const e=document.createElement(tag);e.className=cls;e.innerHTML=html;document.body.append(e);return e};
const money=n=>'$'+n.toLocaleString('en-US'), num=t=>+t.replace(/[^\d]/g,'');
const css=document.createElement('link');css.rel='stylesheet';css.href='interact.css';document.head.append(css);

/* ---------- cart drawer: its contents are simply every "added" button on the page ---------- */
const products=new Map();
const reg=(btn,name,price,img)=>{if(btn)products.set(btn,{name,price:num(price),img})};
reg(one('#s .buyrow i'),'Haru Curved Sofa','$1,890','web/pop-1.jpg');
$('.lu article').forEach(a=>reg(one('.inf i',a),one('h3',a).textContent,one('.inf b',a).textContent,one('.box img',a).getAttribute('src')));
$('.n').forEach(p=>reg(one('.add',p),one('h3',p).textContent,one('.pr1 b',p).textContent,one('.pop img',p).getAttribute('src')));

const veil=make('veil','');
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

const shut=()=>{cart.classList.remove('on');view.classList.remove('on');veil.classList.remove('on')};
const show=el=>{shut();el.classList.add('on');veil.classList.add('on');setTimeout(()=>one('.x',el).focus(),60)};
veil.onclick=e=>{e.stopPropagation();shut()};
[cart,view].forEach(el=>{el.addEventListener('click',e=>e.stopPropagation());one('.x',el).onclick=shut});
addEventListener('keydown',e=>{if(e.key==='Escape')shut()});
$('#s nav .cart,.bar2 b').forEach(c=>{c.style.cursor='pointer';c.addEventListener('click',()=>show(cart))});
one('.pay',cart).onclick=e=>{e.target.textContent='Concept only, nothing is sold';setTimeout(()=>e.target.textContent='Checkout',2200)};
draw();

/* ---------- quick view ---------- */
const specs={momo:['Rust velvet, swivel base','W 78 × D 80 × H 76 cm','360° steel swivel'],ilo:['Walnut, paper cord','W 52 × D 50 × H 78 cm','Hand-woven seat'],tuff:['Unfilled travertine','W 35 × D 35 × H 50 cm','Each block is unique'],sora:['Walnut, ivory bouclé','W 84 × D 82 × H 80 cm','Removable covers']};
let current=null;
function label(){if(!current)return;const on=current.classList.contains('added');one('.qa',view).textContent=on?'In your cart ✓':'Add to cart';one('.qa',view).classList.toggle('added',on)}
$('.lu article').forEach(a=>{
  const img=one('.box img',a), key=img.getAttribute('src').match(/cut-(\w+)/)[1], obj=one('.obj',a);
  const tag=document.createElement('button');tag.className='peek';tag.textContent='Quick view';obj.append(tag);
  obj.onclick=()=>{const p=products.get(one('.inf i',a)),s=specs[key];current=one('.inf i',a);
    one('figure img',view).src=p.img;one('h4',view).textContent=p.name;one('.m',view).textContent=s[0];
    one('dl',view).innerHTML=[['Size',s[1]],['Detail',s[2]],['Delivery','Made to order, 6 weeks']].map(r=>`<div><dt>${r[0]}</dt><dd>${r[1]}</dd></div>`).join('');
    one('.qb b',view).textContent=money(p.price);label();show(view)};
});
one('.qa',view).onclick=()=>current.click();

/* ---------- room: drag from daylight to lamplight ---------- */
const stage=one('.stage'), main=one('.main',stage);
const night=document.createElement('div');night.className='night';const glow=document.createElement('div');glow.className='glow';
main.after(night,glow);
const dial=document.createElement('label');dial.className='dial';
dial.innerHTML='<span>Daylight</span><input type="range" min="0" max="100" value="0" aria-label="Time of day"><span>Evening</span>';
one('.rm').after(dial);
const range=one('input',dial);
const light=()=>{const t=range.value/100;
  main.style.filter=`brightness(${1-.3*t}) saturate(${1-.12*t}) sepia(${.22*t})`;
  night.style.opacity=t*.6;glow.style.opacity=t;range.style.setProperty('--p',range.value+'%')};
range.oninput=light;light();
})();
