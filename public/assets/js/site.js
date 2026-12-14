(() => {
  const $ = (s, root=document) => root.querySelector(s);
  const $$ = (s, root=document) => [...root.querySelectorAll(s)];
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  window.INTEN = window.INTEN || {};
  window.INTEN.esc = esc;
  window.INTEN.$ = $;
  window.INTEN.$$ = $$;
  window.INTEN.data = null;
  window.INTEN.bootstrap = async function(force=false){
    if(window.INTEN.data && !force) return window.INTEN.data;
    const r=await fetch('/api/public/bootstrap',{headers:{'Accept':'application/json'}});
    if(!r.ok) throw new Error('Data website tidak dapat dimuat.');
    window.INTEN.data=await r.json();
    return window.INTEN.data;
  };
  window.INTEN.whatsapp = function(message){
    const settings=window.INTEN.data?.settings||{};
    const number=String(settings.whatsapp||'6287700558300').replace(/\D/g,'');
    return `https://wa.me/${number}?text=${encodeURIComponent(message||'Halo LSP INTEN, saya ingin berkonsultasi tentang sertifikasi kompetensi.')}`;
  };
  document.addEventListener('DOMContentLoaded', async () => {
    const menu=$('.menu-toggle'), nav=$('.main-nav');
    menu?.addEventListener('click',()=>{const open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(open));});
    const path=location.pathname;
    $$('[data-nav]').forEach(a=>{const href=a.getAttribute('href');if((path==='/'&&href==='/')||(path!=='/'&&href===path))a.classList.add('active');});
    const year=$('[data-year]');if(year)year.textContent=new Date().getFullYear();
    fetch('/api/analytics/pageview',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({path})}).catch(()=>{});
    const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('is-visible');observer.unobserve(entry.target);}}),{threshold:.12});
    $$('.reveal,.reveal-late').forEach(el=>observer.observe(el));
    if(window.gsap && window.ScrollTrigger){
      gsap.registerPlugin(ScrollTrigger);
      gsap.utils.toArray('.process-card').forEach((card,i)=>gsap.from(card,{y:35,opacity:0,duration:.75,delay:i*.08,ease:'power3.out',scrollTrigger:{trigger:card,start:'top 88%'}}));
      gsap.to('.hero-stamp',{rotation:373,duration:24,ease:'none',repeat:-1});
      gsap.utils.toArray('.counter[data-count]').forEach(el=>{const target=Number(el.dataset.count||0);gsap.fromTo(el,{textContent:0},{textContent:target,duration:1.35,ease:'power2.out',snap:{textContent:1},scrollTrigger:{trigger:el,start:'top 90%'}});});
      $$('.magnetic').forEach(el=>{el.addEventListener('pointermove',e=>{const r=el.getBoundingClientRect(),x=(e.clientX-r.left-r.width/2)*.08,y=(e.clientY-r.top-r.height/2)*.12;gsap.to(el,{x,y,duration:.35,ease:'power2.out'});});el.addEventListener('pointerleave',()=>gsap.to(el,{x:0,y:0,duration:.55,ease:'elastic.out(1,.45)'}));});
    }
    const homeGrid=$('#home-scheme-grid');
    try{
      const data=await window.INTEN.bootstrap();
      $$('[data-wa]').forEach(a=>{const msg=a.getAttribute('data-wa');if(a.tagName==='A')a.href=window.INTEN.whatsapp(msg);a.target='_blank';a.rel='noopener';});
      if(homeGrid){
        homeGrid.innerHTML=data.schemes.slice(0,10).map((s,i)=>`<a class="scheme-tile" href="/skema"><span class="tile-number">${String(i+1).padStart(2,'0')} / 10</span><span class="tile-arrow">↗</span><h3>${esc(s.name)}</h3><p>${s.level?`KKNI Level ${esc(s.level)}`:'Skema okupasi'} · ${s.units.length} unit kompetensi</p></a>`).join('');
        if(window.gsap&&window.ScrollTrigger){gsap.utils.toArray('.scheme-tile').forEach((card,i)=>gsap.from(card,{y:22,opacity:0,duration:.55,delay:(i%5)*.06,ease:'power2.out',scrollTrigger:{trigger:card,start:'top 94%'}}));}
      }
      const gallery=$('#gallery-grid');
      if(gallery && data.galleries.length)gallery.innerHTML=data.galleries.slice(0,8).map(g=>`<img loading="lazy" src="${esc(g.image)}" alt="${esc(g.title)}" title="${esc(g.caption)}">`).join('');
      const testimonials=$('#testimonials-grid');
      if(testimonials && data.testimonials.length){testimonials.innerHTML=data.testimonials.slice(0,4).map(t=>`<article class="testimonial-placeholder"><span>“</span><h3>${esc(t.quote)}</h3><p>${esc(t.name)} · ${esc(t.role)}</p><small>TESTIMONI TERKONFIRMASI</small></article>`).join('');}
    }catch(error){console.warn(error);}
  });
})();
