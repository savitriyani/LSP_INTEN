(() => {
  const I=window.INTEN, $=I.$, esc=I.esc;let all=[],query='';
  function render(){const items=all.filter(x=>[x.name,x.registration_no,x.specialty].join(' ').toLowerCase().includes(query));$('#assessor-count').textContent=`${items.length} asesor ditampilkan`;
    $('#assessor-grid').innerHTML=items.map(x=>`<article class="assessor-card"><div class="assessor-initial">${esc(x.name.split(' ').slice(0,2).map(v=>v[0]).join('').toUpperCase())}</div><h3>${esc(x.name)}</h3><p>${esc(x.registration_no)}</p><p>${esc(x.specialty||'Asesor kompetensi')}</p></article>`).join('')||'<div class="empty-state">Nama asesor tidak ditemukan.</div>';}
  document.addEventListener('DOMContentLoaded',async()=>{try{all=(await I.bootstrap()).assessors;render();}catch(e){$('#assessor-grid').innerHTML='<div class="empty-state">Daftar asesor belum dapat dimuat.</div>';}
    $('#assessor-search')?.addEventListener('input',e=>{query=e.target.value.toLowerCase().trim();render();});
  });
})();
