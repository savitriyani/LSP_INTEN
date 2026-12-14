(() => {
  const I=window.INTEN, $=I.$, esc=I.esc;
  let all=[], level='all', query='';
  function render(){
    const filtered=all.filter(s=>{
      const hasLevel=level==='all'||String(s.level)===level;
      const text=[s.name,s.description,...s.requirements,...s.units.flat()].join(' ').toLowerCase();
      return hasLevel&&text.includes(query);
    });
    $('#scheme-result-count').textContent=`Menampilkan ${filtered.length} dari ${all.length} skema`;
    $('#scheme-grid').innerHTML=filtered.map((s,i)=>`<article class="scheme-card"><div class="scheme-card-top"><small>${String(s.sort_order||i+1).padStart(2,'0')} / SKEMA OKUPASI</small><span class="level-tag">${s.level?`KKNI ${esc(s.level)}`:'Level belum dicantumkan'}</span></div><h3>${esc(s.name)}</h3><p>${esc(s.description)}</p><div class="scheme-card-meta"><span>${s.units.length} unit kompetensi</span><button type="button" data-detail="${s.id}">Lihat detail ↗</button></div><div class="scheme-detail" id="detail-${s.id}" hidden><b>Persyaratan dasar</b><ol>${s.requirements.map(r=>`<li>${esc(r)}</li>`).join('')}</ol><b>Unit kompetensi</b><ol>${s.units.map(u=>`<li><code>${esc(u[0])}</code> — ${esc(u[1])}</li>`).join('')}</ol><a class="text-link" href="/daftar-uji">Pilih skema ini ↗</a></div></article>`).join('')||'<div class="empty-state">Skema tidak ditemukan.</div>';
    $('[data-detail]')?.addEventListener('click',()=>{});
    I.$$('[data-detail]').forEach(btn=>btn.addEventListener('click',()=>{const box=$(`#detail-${btn.dataset.detail}`);box.hidden=!box.hidden;btn.textContent=box.hidden?'Lihat detail ↗':'Tutup detail ↑';}));
  }
  document.addEventListener('DOMContentLoaded',async()=>{
    try{all=(await I.bootstrap()).schemes;render();}catch(e){$('#scheme-grid').innerHTML='<div class="empty-state">Data belum dapat dimuat.</div>';}
    $('#scheme-search')?.addEventListener('input',e=>{query=e.target.value.toLowerCase().trim();render();});
    I.$$('[data-level-filter]').forEach(btn=>btn.addEventListener('click',()=>{I.$$('[data-level-filter]').forEach(x=>x.classList.remove('selected'));btn.classList.add('selected');level=btn.dataset.levelFilter;render();}));
  });
})();
