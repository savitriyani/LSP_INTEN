(() => {
  const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
  const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const state={admin:null,dashboard:null,submissions:[],entities:{},currentEntity:null,currentId:null};
  const entityMeta={
    schemes:{title:'Skema sertifikasi',fields:[['name','Nama skema','text',true],['level','Level KKNI (jika tercantum)','text'],['description','Deskripsi','textarea'],['requirements','Persyaratan dasar (satu per baris)','lines'],['units','Unit kompetensi (satu per baris: KODE | NAMA)','units'],['active','Tampilkan di website','select',false,['1|Aktif','0|Nonaktif']],['sort_order','Urutan','number']]},
    tuks:{title:'TUK',fields:[['name','Nama TUK','text',true],['type','Jenis TUK','select',false,['Tempat Kerja|Tempat Kerja','Sewaktu|Sewaktu']],['city','Kota / Kabupaten','text'],['province','Provinsi','text'],['sk','Nomor SK','text'],['address','Alamat lengkap','textarea'],['maps_url','URL Google Maps','url'],['contact','Kontak PIC','text'],['schemes','Skema yang tersedia (pisahkan koma)','comma'],['active','Status publik','select',false,['1|Aktif','0|Nonaktif']],['sort_order','Urutan','number']]},
    assessors:{title:'Asesor',fields:[['name','Nama asesor','text',true],['registration_no','Nomor registrasi','text'],['specialty','Bidang / spesialisasi','text'],['email','Email','email'],['photo','URL foto','url'],['status','Status data','select',false,['Aktif|Aktif','Perlu verifikasi|Perlu verifikasi','Nonaktif|Nonaktif']],['sort_order','Urutan','number']]},
    articles:{title:'Artikel',fields:[['title','Judul artikel','text',true],['slug','Slug URL (otomatis dari judul bila kosong)','text'],['excerpt','Ringkasan','textarea'],['content','Isi artikel','textarea'],['cover','URL gambar sampul','url'],['author','Penulis','text'],['status','Status publikasi','select',false,['draft|Draft','published|Publikasikan']],['published_at','Tanggal publikasi (YYYY-MM-DD)','text'],['sort_order','Urutan','number']]},
    galleries:{title:'Foto galeri',fields:[['title','Judul foto','text',true],['caption','Caption','textarea'],['image','URL/path gambar','url',true],['active','Tampilkan di website','select',false,['1|Aktif','0|Nonaktif']],['sort_order','Urutan','number']]},
    testimonials:{title:'Testimoni',fields:[['name','Nama asesi / mitra','text',true],['role','Jabatan / instansi','text'],['quote','Isi testimoni (harus asli dan berizin)','textarea',true],['rating','Rating (1–5)','number'],['approved','Disetujui untuk publikasi','select',false,['0|Belum disetujui','1|Setujui publikasi']],['sort_order','Urutan','number']]}
  };
  const entityTitle={schemes:'Skema',tuks:'TUK',assessors:'Asesor',articles:'Artikel',galleries:'Galeri',testimonials:'Testimoni'};
  async function api(url,options={}){
    const response=await fetch(url,options);let data={};try{data=await response.json();}catch{}
    if(response.status===401){location.href='/admin/login';throw new Error('Sesi admin berakhir.');}
    if(!response.ok)throw new Error(data.error||`Permintaan gagal (${response.status}).`);
    return data;
  }
  function toast(message){const el=$('#toast');el.textContent=message;el.classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove('show'),2800);}
  function showView(view){
    $$('.admin-view').forEach(x=>x.classList.toggle('active',x.id===`view-${view}`));
    $$('.admin-nav [data-view]').forEach(x=>x.classList.toggle('active',x.dataset.view===view));
    $('#view-title').textContent=({dashboard:'Ringkasan',submissions:'Pendaftaran',schemes:'Skema sertifikasi',tuks:'Lokasi TUK',assessors:'Asesor',articles:'Artikel',galleries:'Galeri foto',testimonials:'Testimoni',documents:'Template & dokumen',hosting:'GitHub & hosting'})[view]||'Admin';
    $('#admin-sidebar').classList.remove('open');
    if(view==='dashboard')loadDashboard();
    if(view==='submissions')loadSubmissions();
    if(entityMeta[view])loadEntity(view);
    if(view==='documents')loadTemplates();
    if(view==='hosting')loadHosting();
  }
  async function loadDashboard(){
    try{
      const d=await api('/api/admin/dashboard');state.dashboard=d;
      $('#metric-views').textContent=Number(d.totalViews).toLocaleString('id-ID');$('#metric-visitors').textContent=Number(d.uniqueVisitors).toLocaleString('id-ID');$('#metric-apps').textContent=Number(d.applications).toLocaleString('id-ID');$('#metric-pending').textContent=Number(d.pending).toLocaleString('id-ID');$('#pending-badge').textContent=d.pending;
      const max=Math.max(1,...d.days.map(x=>x.views));
      $('#traffic-chart').innerHTML=d.days.length?d.days.map(x=>`<div class="chart-bar" style="height:${Math.max(4,x.views/max*100)}%" title="${esc(x.day)} · ${x.views} kunjungan"><span>${esc(x.day.slice(5))}</span></div>`).join(''):'<div class="chart-empty">Belum ada data kunjungan. Buka website publik untuk mulai mengumpulkan metrik.</div>';
      const maxTop=Math.max(1,...d.top.map(x=>x.views));
      $('#popular-pages').innerHTML=d.top.length?d.top.map(x=>`<div class="popular-item"><span>${esc(x.path)}</span><b>${x.views}</b><div class="popular-track"><i style="width:${x.views/maxTop*100}%"></i></div></div>`).join(''):'<div class="chart-empty">Belum ada data halaman.</div>';
      $('#recent-submissions').innerHTML=d.latest.length?d.latest.map(x=>`<tr><td><b>${esc(x.reference_code)}</b></td><td>${esc(x.name)}</td><td>${esc(x.scheme)}</td><td>${statusChip(x.status)}</td><td>${esc(x.created_at)}</td><td><button class="table-action" data-open-submission="${x.id}">Buka ↗</button></td></tr>`).join(''):'<tr><td colspan="6" class="empty-cell">Belum ada pendaftaran.</td></tr>';
      $$('[data-open-submission]').forEach(b=>b.addEventListener('click',()=>openSubmission(b.dataset.openSubmission)));
    }catch(e){toast(e.message);}
  }
  function statusChip(v){let c='';if(v==='Selesai'||v==='Terjadwal')c='good';else if(v==='Menunggu review'||v==='Dokumen perlu dilengkapi')c='warn';else if(v==='Ditolak')c='bad';return `<span class="status-chip ${c}">${esc(v)}</span>`;}
  async function loadSubmissions(){
    try{const d=await api('/api/admin/submissions');state.submissions=d.items;$('#pending-badge').textContent=state.submissions.filter(x=>x.status==='Menunggu review').length;renderSubmissions();}
    catch(e){toast(e.message);}
  }
  function renderSubmissions(){
    const q=($('#application-search')?.value||'').toLowerCase().trim(),s=$('#application-status')?.value||'all';
    const items=state.submissions.filter(x=>(s==='all'||x.status===s)&&[x.reference_code,x.apl01.fullName,x.apl01.email,x.apl01.selectedScheme].join(' ').toLowerCase().includes(q));
    $('#applications-table').innerHTML=items.length?items.map(x=>`<tr><td><b>${esc(x.reference_code)}</b></td><td><b>${esc(x.apl01.fullName)}</b><br><small>${esc(x.apl01.email)}</small></td><td>${esc(x.apl01.selectedScheme)}</td><td>${esc(x.apl01.selectedTuk)}</td><td>${statusChip(x.status)}</td><td>${x.email_status==='sent'?'<span class="status-chip good">Terkirim</span>':x.email_status==='failed'?'<span class="status-chip bad">Gagal</span>':'<span class="status-chip warn">Belum</span>'}</td><td>${esc(x.created_at)}</td><td><button class="table-action" data-open-submission="${x.id}">Detail ↗</button></td></tr>`).join(''):'<tr><td colspan="8" class="empty-cell">Tidak ada data yang cocok.</td></tr>';
    $$('[data-open-submission]').forEach(b=>b.addEventListener('click',()=>openSubmission(b.dataset.openSubmission)));
  }
  async function openSubmission(id){
    try{
      const data=await api(`/api/admin/submissions/${id}`),x=data.item,a=x.payload.apl01,units=x.payload.apl02.units||[];
      $('#submission-dialog-title').textContent=`${x.reference_code} · ${a.fullName}`;
      $('#submission-detail').innerHTML=`<div class="detail-actions"><button class="admin-primary" id="print-doc">Dokumen APL 01 & 02 ↗</button><button class="admin-ghost" id="retry-email">Kirim ulang notifikasi email</button><a class="admin-ghost" href="/api/admin/export.csv?type=applications">Ekspor CSV ↓</a></div>
        <h3 class="detail-heading">APL 01 · Data pemohon</h3><div class="detail-grid">${[['Nama lengkap',a.fullName],['NIK',a.nik],['Email',a.email],['Telepon',a.phone],['Tempat/tanggal lahir',`${a.placeBirth||'-'}, ${a.birthDate||'-'}`],['Jenis kelamin',a.gender],['Alamat',a.address],['Pendidikan',`${a.education||'-'} / ${a.educationInstitution||'-'}`],['Jabatan',a.workPosition],['Instansi',a.organization],['Jenis instansi',a.organizationType],['Lama pengalaman',a.workDuration],['Alamat tempat kerja',a.workAddress],['Pelatihan/pengalaman',a.trainingExperience],['Referensi',`${a.refName||'-'} / ${a.refPhone||'-'}`],['Skema',a.selectedScheme],['TUK pilihan',a.selectedTuk],['Perkiraan tanggal uji',a.preferredDate],['Pembiayaan',a.funding],['Catatan',a.notes]].map(([k,v])=>`<div class="detail-item"><small>${esc(k)}</small><b>${esc(v||'-')}</b></div>`).join('')}</div>
        <h3 class="detail-heading">APL 02 · Asesmen mandiri (${units.length} unit)</h3><div class="table-wrap"><table class="detail-unit-table"><thead><tr><th>Kode</th><th>Unit kompetensi</th><th>Penilaian</th><th>Bukti / keterangan</th></tr></thead><tbody>${units.map(u=>`<tr><td>${esc(u.code)}</td><td>${esc(u.name)}</td><td>${esc(u.selfAssessment==='K'?'Kompeten (K)':u.selfAssessment==='BK'?'Belum Kompeten (BK)':'-')}</td><td>${esc(u.evidence||'-')}</td></tr>`).join('')}</tbody></table></div>
        <h3 class="detail-heading">Lampiran dokumen</h3><div class="detail-files">${x.files.length?x.files.map(f=>`<a href="/api/admin/submissions/${x.id}/files/${f.id}" target="_blank">↓ ${esc(f.original_name)} · ${(f.size_bytes/1024).toFixed(0)} KB</a>`).join(''):'<span class="admin-copy">Tidak ada lampiran.</span>'}</div>
        <div class="detail-status"><label for="submission-status">Status pendaftaran:</label><select id="submission-status">${['Menunggu review','Dokumen perlu dilengkapi','Terjadwal','Selesai','Ditolak'].map(s=>`<option ${s===x.status?'selected':''}>${s}</option>`).join('')}</select><button class="admin-primary" id="save-submission-status">Simpan status</button><span class="status-chip ${x.email_status==='sent'?'good':'warn'}">Email: ${esc(x.email_status)}</span></div>`;
      $('#submission-dialog').showModal();
      $('#print-doc').addEventListener('click',()=>window.open(`/api/admin/submissions/${x.id}/document`,'_blank','noopener'));
      $('#retry-email').addEventListener('click',async()=>{try{const r=await api(`/api/admin/submissions/${x.id}/retry-email`,{method:'POST'});toast(r.result.sent?'Notifikasi terkirim.':'SMTP belum dikonfigurasi.');openSubmission(x.id);}catch(e){toast(e.message);}});
      $('#save-submission-status').addEventListener('click',async()=>{try{await api(`/api/admin/submissions/${x.id}`,{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({status:$('#submission-status').value})});toast('Status pendaftaran diperbarui.');$('#submission-dialog').close();loadSubmissions();loadDashboard();}catch(e){toast(e.message);}});
    }catch(e){toast(e.message);}
  }
  function renderEntity(entity,items){
    state.entities[entity]=items;
    const container=$(`#${entity}-table`);
    container.innerHTML=items.length?items.map(x=>{
      let title=x.name||x.title||x.reference_no||'';let summary='';
      if(entity==='schemes')summary=`${x.level?`KKNI ${x.level} · `:''}${x.units.length} unit · ${(x.requirements||[]).length} persyaratan`;
      if(entity==='tuks')summary=`${x.type} · ${x.city}, ${x.province} · ${x.sk}`;
      if(entity==='assessors')summary=`${x.registration_no} · ${x.status}`;
      if(entity==='articles')summary=`${x.status==='published'?'Publikasi':'Draft'} · ${x.published_at||'Belum dijadwalkan'}`;
      if(entity==='galleries')summary=x.image;
      if(entity==='testimonials')summary=`${x.approved?'Disetujui':'Belum disetujui'} · ${x.role}`;
      return `<div class="entity-row"><div class="entity-main"><b>${esc(title)}</b><small>${esc(summary)}</small></div><div class="entity-actions"><button data-edit="${x.id}">Edit</button><button data-delete="${x.id}">Hapus</button></div></div>`;
    }).join(''):'<div class="chart-empty">Belum ada data. Gunakan tombol tambah untuk membuat konten.</div>';
    container.querySelectorAll('[data-edit]').forEach(b=>b.addEventListener('click',()=>openEntityDialog(entity,Number(b.dataset.edit))));
    container.querySelectorAll('[data-delete]').forEach(b=>b.addEventListener('click',()=>deleteEntity(entity,Number(b.dataset.delete))));
  }
  async function loadEntity(entity){
    try{const d=await api(`/api/admin/${entity}`);renderEntity(entity,d.items);}catch(e){toast(e.message);}
  }
  function formField(field,value){
    const [key,label,type,required,options]=field;let val=value??'';let input='';
    if(type==='textarea')input=`<textarea name="${key}" ${required?'required':''}>${esc(val)}</textarea>`;
    else if(type==='lines')input=`<textarea name="${key}" data-format="lines">${esc(Array.isArray(val)?val.join('\n'):val)}</textarea><small class="dialog-help">Masukkan satu item pada setiap baris.</small>`;
    else if(type==='units')input=`<textarea name="${key}" data-format="units">${esc(Array.isArray(val)?val.map(u=>`${u[0]} | ${u[1]}`).join('\n'):val)}</textarea><small class="dialog-help">Format: kode unit, karakter pipa, nama unit.</small>`;
    else if(type==='comma')input=`<textarea name="${key}" data-format="comma">${esc(Array.isArray(val)?val.join(', '):val)}</textarea>`;
    else if(type==='select')input=`<select name="${key}" ${required?'required':''}>${options.map(x=>{const [v,l]=x.split('|');return `<option value="${esc(v)}" ${String(val||options[0].split('|')[0])===v?'selected':''}>${esc(l)}</option>`;}).join('')}</select>`;
    else input=`<input name="${key}" type="${type}" value="${esc(val)}" ${required?'required':''}>`;
    const upload=key==='image'||key==='cover'||key==='photo'?`<input type="file" accept="image/png,image/jpeg,image/webp" data-upload-for="${key}"><small class="dialog-help">Pilih gambar untuk mengunggah ke media library.</small>`:'';
    return `<div class="dialog-field ${type==='textarea'||type==='lines'||type==='units'||type==='comma'?'full':''}"><label>${esc(label)}${required?' *':''}</label>${input}${upload}</div>`;
  }
  function openEntityDialog(entity,id=null){
    const meta=entityMeta[entity],item=id?state.entities[entity].find(x=>x.id===id):{};state.currentEntity=entity;state.currentId=id;
    $('#dialog-title').textContent=`${id?'Edit':'Tambah'} ${meta.title}`;
    $('#entity-fields').innerHTML=`<div class="dialog-field-grid">${meta.fields.map(f=>formField(f,item?.[f[0]])).join('')}</div>`;
    $('#entity-dialog').showModal();
    $$('[data-upload-for]').forEach(inp=>inp.addEventListener('change',async()=>{
      if(!inp.files[0])return;const fd=new FormData();fd.append('file',inp.files[0]);
      try{const d=await api('/api/admin/upload-image',{method:'POST',body:fd});const input=$(`[name="${inp.dataset.uploadFor}"]`);input.value=d.url;toast('Gambar berhasil diunggah.');}catch(e){toast(e.message);}
    }));
  }
  $('#entity-form')?.addEventListener('submit',async e=>{
    e.preventDefault();const entity=state.currentEntity,meta=entityMeta[entity],fd=new FormData(e.target),body={};
    meta.fields.forEach(f=>{const [key,,type]=f;let v=fd.get(key);if(v===null)return;if(type==='number')v=Number(v||0);if(type==='lines')v=String(v).split('\n').map(x=>x.trim()).filter(Boolean);if(type==='units')v=String(v).split('\n').map(x=>x.trim()).filter(Boolean).map(line=>{const idx=line.indexOf('|');return idx<0?[line,'']:[line.slice(0,idx).trim(),line.slice(idx+1).trim()];});if(type==='comma')v=String(v).split(',').map(x=>x.trim()).filter(Boolean);body[key]=v;});
    try{const url=state.currentId?`/api/admin/${entity}/${state.currentId}`:`/api/admin/${entity}`;await api(url,{method:state.currentId?'PUT':'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});$('#entity-dialog').close();toast('Konten berhasil disimpan.');loadEntity(entity);}catch(err){toast(err.message);}
  });
  $('#cancel-entity')?.addEventListener('click',()=>$('#entity-dialog').close());
  async function deleteEntity(entity,id){if(!confirm('Hapus data ini? Tindakan ini tidak dapat dibatalkan.'))return;try{await api(`/api/admin/${entity}/${id}`,{method:'DELETE'});toast('Data dihapus.');loadEntity(entity);}catch(e){toast(e.message);}}
  async function loadTemplates(){
    try{const d=await api('/api/admin/templates');$('#template-list').innerHTML=d.items.length?d.items.map(x=>`<div class="template-item"><span><b>${esc(x.type)}</b> · <a href="/api/admin/templates/${x.id}">${esc(x.original_name)} ↓</a></span><small>${esc(x.uploaded_at)} <button class="table-action" data-delete-template="${x.id}">Hapus</button></small></div>`).join(''):'<span class="chart-empty">Belum ada template terunggah.</span>';$$('[data-delete-template]').forEach(b=>b.addEventListener('click',async()=>{if(!confirm('Hapus template privat ini?'))return;try{await api(`/api/admin/templates/${b.dataset.deleteTemplate}`,{method:'DELETE'});toast('Template dihapus.');loadTemplates();}catch(e){toast(e.message);}}));}catch(e){toast(e.message);}
  }
  $('#template-form')?.addEventListener('submit',async e=>{e.preventDefault();const fd=new FormData(e.target);try{await api('/api/admin/templates',{method:'POST',body:fd});toast('Template disimpan secara privat.');e.target.reset();loadTemplates();}catch(err){toast(err.message);}});
  async function loadHosting(){
    try{const [health,me,stats]=await Promise.all([api('/api/health'),api('/api/admin/me'),api('/api/admin/dashboard')]);
      $('#admin-email').textContent=me.admin.email;$('#admin-avatar').textContent=me.admin.email.slice(0,1).toUpperCase();
      const s=me.settings||{};const form=$('#settings-form');Object.entries(s).forEach(([k,v])=>{const el=form.elements.namedItem(k);if(el)el.value=v;});
      $('#encryption-status').textContent=health.encryptionConfigured?'Aktif':'Belum dikonfigurasi';$('#encryption-status').className=health.encryptionConfigured?'status-good':'status-neutral';
      $('#smtp-status').textContent=health.emailConfigured?'Terhubung':'Belum dikonfigurasi';$('#smtp-status').className=health.emailConfigured?'status-good':'status-neutral';
      $('#node-status').textContent=health.node||'Node.js';$('#uptime-status').textContent=`${Math.floor(stats.uptime/3600)} jam ${Math.floor(stats.uptime%3600/60)} menit`;
    }catch(e){toast(e.message);}
  }
  $('#settings-form')?.addEventListener('submit',async e=>{e.preventDefault();const body=Object.fromEntries(new FormData(e.target).entries());try{await api('/api/admin/settings',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});toast('Konfigurasi disimpan.');}catch(err){toast(err.message);}});
  $$('.admin-nav [data-view]').forEach(b=>b.addEventListener('click',()=>showView(b.dataset.view)));
  $$('[data-add]').forEach(b=>b.addEventListener('click',()=>openEntityDialog(b.dataset.add)));
  $$('[data-go]').forEach(b=>b.addEventListener('click',()=>showView(b.dataset.go)));
  $('#application-search')?.addEventListener('input',renderSubmissions);$('#application-status')?.addEventListener('change',renderSubmissions);
  $('#sidebar-toggle')?.addEventListener('click',()=>$('#admin-sidebar').classList.toggle('open'));
  $('#logout-btn')?.addEventListener('click',async()=>{try{await api('/api/admin/logout',{method:'POST'});}catch{}location.href='/admin/login';});
  document.addEventListener('click',e=>{if(e.target.classList.contains('dialog-close')){const d=e.target.closest('dialog');d?.close();}});
  async function init(){try{const me=await api('/api/admin/me');state.admin=me.admin;$('#admin-email').textContent=me.admin.email;$('#admin-avatar').textContent=me.admin.email.slice(0,1).toUpperCase();loadDashboard();}catch(e){location.href='/admin/login';}}
  init();
})();
