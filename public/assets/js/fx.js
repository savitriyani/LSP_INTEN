(()=>{
const d=document,$=(s,r=d)=>r.querySelector(s),$$=(s,r=d)=>[...r.querySelectorAll(s)];
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches,fine=matchMedia('(pointer:fine)').matches;
const seen=(()=>{try{return sessionStorage.getItem('inten-seen')}catch(e){return null}})();
const pre=$('.preloader');
function hidePre(){pre&&pre.classList.add('done');setTimeout(()=>pre&&pre.remove(),1200);try{sessionStorage.setItem('inten-seen','1')}catch(e){}}
addEventListener('load',()=>setTimeout(hidePre,seen?60:850));setTimeout(hidePre,3200);
// split text
function split(el){let i=0;(function walk(n){[...n.childNodes].forEach(c=>{if(c.nodeType===3){const f=d.createDocumentFragment();c.textContent.split(/(\s+)/).forEach(t=>{if(!t)return;if(/^\s+$/.test(t)){f.append(' ');return}const w=d.createElement('span');w.className='w';const x=d.createElement('span');x.className='wi';x.style.setProperty('--i',i++);x.textContent=t;w.append(x);f.append(w)});c.replaceWith(f)}else if(c.nodeType===1&&c.tagName!=='BR')walk(c)})})(el)}
const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;e.target.classList.add(e.target.matches('.gallery-grid img')?'in':'split-in');io.unobserve(e.target)}),{threshold:.2});
$$('.hero2-copy h1,.section-heading h2,.intro-copy h2,.vision-copy h2,.cta-panel h2,.quote-copy h2,.inner-hero h1').forEach(h=>{if(h.dataset.s)return;h.dataset.s=1;split(h);io.observe(h)});
function scan(){$$('.gallery-grid img:not([data-o])').forEach(i=>{i.dataset.o=1;io.observe(i)})}
scan();new MutationObserver(()=>{clearTimeout(scan.t);scan.t=setTimeout(scan,120)}).observe(d.body,{childList:true,subtree:true});
// progress + header hide
const bar=d.createElement('div');bar.className='scroll-progress';d.body.append(bar);
const hd=$('.site-header');let ly=0;
const lc=d.createElement('div');lc.className='leave-curtain';d.body.append(lc);
// parallax + alur
const al=$('[data-alur]');
function onScroll(){const y=scrollY,h=d.documentElement.scrollHeight-innerHeight;bar.style.transform=`scaleX(${h>0?y/h:0})`;
 if(hd){hd.classList.toggle('hide',y>ly&&y>220&&!$('.main-nav.open'));ly=y}
 if(!reduce)$$('[data-speed]').forEach(el=>{const r=el.parentElement.getBoundingClientRect();el.style.translate=`0 ${(r.top+r.height/2-innerHeight/2)*-parseFloat(el.dataset.speed)}px`});
 if(al){const r=al.getBoundingClientRect(),vh=innerHeight,p=Math.min(1,Math.max(0,(vh*.55-r.top)/r.height));al.style.setProperty('--p',p.toFixed(4));$$('.alur-step',al).forEach(s=>s.classList.toggle('on',s.getBoundingClientRect().top<vh*.6))}}
addEventListener('scroll',()=>requestAnimationFrame(onScroll),{passive:true});onScroll();
// hero mouse depth
const hv=$('.hero2-visual');
if(hv&&fine&&!reduce)hv.closest('.hero2').addEventListener('pointermove',e=>{const x=e.clientX/innerWidth-.5,y=e.clientY/innerHeight-.5;$$('[data-depth]',hv).forEach(el=>{const k=+el.dataset.depth;el.style.setProperty('--tx',x*k+'px');el.style.setProperty('--ty',y*k+'px')})});
// tilt + glow
if(fine&&!reduce)d.addEventListener('pointermove',e=>{const c=e.target.closest&&e.target.closest('.usp,.alur-card,.partner-card');if(!c)return;const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;c.style.setProperty('--mx',x*100+'%');c.style.setProperty('--my',y*100+'%');c.style.setProperty('--ry',(x-.5)*7+'deg');c.style.setProperty('--rx',(.5-y)*7+'deg')});
d.addEventListener('pointerout',e=>{const c=e.target.closest&&e.target.closest('.usp,.alur-card,.partner-card');if(c){c.style.setProperty('--rx','0deg');c.style.setProperty('--ry','0deg')}});
// cursor
if(fine&&!reduce){const dot=d.createElement('div'),ring=d.createElement('div');dot.className='cursor-dot';ring.className='cursor-ring';d.body.append(dot,ring);d.body.classList.add('has-cursor');let x=0,y=0,rx=0,ry=0;
addEventListener('pointermove',e=>{x=e.clientX;y=e.clientY;dot.style.transform=`translate(${x}px,${y}px)`});
(function loop(){rx+=(x-rx)*.16;ry+=(y-ry)*.16;ring.style.transform=`translate(${rx}px,${ry}px)`;requestAnimationFrame(loop)})();
d.addEventListener('pointerover',e=>ring.classList.toggle('hot',!!(e.target.closest&&e.target.closest('a,button,.usp,.scheme-tile,.alur-card'))))}
// transisi halaman
d.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[href]');if(!a||e.metaKey||e.ctrlKey||e.shiftKey||a.target==='_blank'||a.hasAttribute('download'))return;const u=new URL(a.href,location.href);if(u.origin!==location.origin||u.pathname.startsWith('/admin')||u.pathname.startsWith('/api')||/\.(pdf|docx?|csv|zip)$/i.test(u.pathname))return;if(u.pathname===location.pathname&&u.hash)return;if(u.pathname===location.pathname&&!u.hash&&!u.search)return;e.preventDefault();d.body.classList.add('leaving');setTimeout(()=>location.href=u.href,420)});
addEventListener('pageshow',e=>{if(e.persisted)d.body.classList.remove('leaving')});
})();
