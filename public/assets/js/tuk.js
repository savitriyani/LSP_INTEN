(() => {
  const I=window.INTEN, $=I.$, esc=I.esc;let all=[],query='',type='all';
  function render(){
    const items=all.filter(x=>(type==='all'||x.type===type)&&[x.name,x.city,x.province,x.sk].join(' ').toLowerCase().includes(query));
    $('#tuk-result-count').textContent=`Menampilkan ${items.length} dari ${all.length} TUK`;
    $('#tuk-list').innerHTML=items.map(x=>{const candidate=String(x.maps_url||'');const map=/^https?:\/\//i.test(candidate)?candidate:`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([x.name,x.city,x.province].join(' '))}`;return `<tr><td><b>${esc(x.name)}</b></td><td><span class="tuk-type-badge">TUK ${esc(x.type)}</span></td><td>${esc(x.city)}, ${esc(x.province)}</td><td>${esc(x.sk)}</td><td><a class="table-action" href="${esc(map)}" target="_blank" rel="noopener">Buka peta ↗</a></td></tr>`;}).join('')||'<tr><td colspan="5" class="empty-cell">Tidak ada TUK ditemukan.</td></tr>';
  }
  document.addEventListener('DOMContentLoaded',async()=>{try{all=(await I.bootstrap()).tuks;render();}catch(e){$('#tuk-list').innerHTML='<tr><td colspan="5">Data TUK tidak dapat dimuat.</td></tr>';}
    $('#tuk-search')?.addEventListener('input',e=>{query=e.target.value.toLowerCase().trim();render();});$('#tuk-type-filter')?.addEventListener('change',e=>{type=e.target.value;render();});
  });
})();
