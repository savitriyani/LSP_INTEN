(() => {
  const DUMMY=['photo-1524178232363-1fb2b075b655','photo-1522202176988-66273c2fd55f','photo-1552664730-d307ca884978','photo-1531482615713-2afd69097998','photo-1577896851231-70ef18881754','photo-1523240795612-9a054b0db644'];
  const dummy=i=>`https://images.unsplash.com/${DUMMY[i%DUMMY.length]}?auto=format&fit=crop&w=800&q=70`;
  const LOCAL=i=>`/assets/gallery/kegiatan-${String(i%12+1).padStart(2,'0')}.webp`;
  const I=window.INTEN, $=I.$, esc=I.esc;
  function render(articles){
    $('#article-grid').innerHTML=articles.map((a,i)=>`<article class="article-card"><div class="article-cover">${`<img loading="lazy" src="${esc(a.cover||dummy(i))}" alt="${esc(a.title)}" onerror="this.onerror=null;this.src='${LOCAL(i)}'">`}</div><div class="article-card-content"><small>${esc(a.published_at||'WAWASAN INTEN')}</small><h3>${esc(a.title)}</h3><p>${esc(a.excerpt)}</p><a href="#artikel-${a.id}" data-article="${a.id}">Baca selengkapnya ↗</a><div class="article-content-extra" id="artikel-${a.id}" hidden><p>${esc(a.content)}</p></div></div></article>`).join('')||'<div class="empty-state">Belum ada artikel yang dipublikasikan.</div>';
    I.$$('[data-article]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();const el=$(`#artikel-${a.dataset.article}`);el.hidden=!el.hidden;a.textContent=el.hidden?'Baca selengkapnya ↗':'Tutup artikel ↑';}));
  }
  document.addEventListener('DOMContentLoaded',async()=>{try{render((await I.bootstrap()).articles);}catch(e){$('#article-grid').innerHTML='<div class="empty-state">Artikel belum dapat dimuat.</div>';}});
})();
