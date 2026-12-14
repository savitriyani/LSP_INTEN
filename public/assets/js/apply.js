(() => {
  const I=window.INTEN,$=I.$,esc=I.esc;
  let data=null,step=1;
  const form=$('#application-form');
  const panels=I.$$('.form-panel');
  const getValue=id=>($(id)?.value||'').trim();
  function showStep(next){
    step=next;panels.forEach(p=>p.classList.toggle('active',Number(p.dataset.step)===step));
    I.$$('[data-step-label]').forEach(el=>el.classList.toggle('active',Number(el.dataset.stepLabel)===step));
    $('#form-progress-bar').style.width=`${step/3*100}%`;
    if(step===3)buildReview();
    document.querySelector('.form-main').scrollIntoView({behavior:'smooth',block:'start'});
  }
  function selectedScheme(){return data.schemes.find(s=>String(s.id)===getValue('#schemeId'));}
  function renderUnits(){
    const scheme=selectedScheme();
    const holder=$('#apl02-units');
    if(!scheme){holder.innerHTML='<div class="notice-box">Pilih skema sertifikasi pada tahap APL 01 terlebih dahulu.</div>';return;}
    holder.innerHTML=scheme.units.map((u,i)=>`<article class="apl-unit"><div class="apl-unit-head"><b>${String(i+1).padStart(2,'0')} · ${esc(u[1])}</b><small>${esc(u[0])}</small></div><div class="field"><label for="self-${i}">Penilaian mandiri *</label><select id="self-${i}" data-self-index="${i}" required><option value="">Pilih penilaian</option><option value="K">Kompeten (K)</option><option value="BK">Belum Kompeten (BK)</option></select></div><div class="field"><label for="evidence-${i}">Bukti / pengalaman yang mendukung</label><textarea id="evidence-${i}" data-evidence-index="${i}" placeholder="Contoh: modul pelatihan, materi ajar, surat tugas, hasil pekerjaan, dokumentasi kegiatan, atau pengalaman relevan."></textarea></div></article>`).join('');
  }
  function collectApl01(){
    const fd=new FormData(form),o={};
    ['fullName','nik','gender','placeBirth','birthDate','email','phone','address','education','educationInstitution','workPosition','organization','organizationType','workAddress','workDuration','trainingExperience','refName','refPhone','preferredDate','funding','notes'].forEach(k=>o[k]=String(fd.get(k)||'').trim());
    const s=selectedScheme();o.schemeId=s?.id||'';o.selectedScheme=s?.name||'';o.selectedTuk=String(fd.get('selectedTuk')||'').trim();
    return o;
  }
  function collectApl02(){
    const s=selectedScheme();if(!s)return {units:[]};
    return {units:s.units.map((u,i)=>({code:u[0],name:u[1],selfAssessment:getValue(`#self-${i}`),evidence:getValue(`#evidence-${i}`)}))};
  }
  function buildReview(){
    const a=collectApl01(),b=collectApl02();
    const rows=[['Nama lengkap',a.fullName],['NIK',a.nik],['Email',a.email],['Nomor telepon',a.phone],['Alamat',a.address],['Pendidikan',a.education],['Instansi',a.organization],['Jabatan',a.workPosition],['Lama pengalaman',a.workDuration],['Skema',a.selectedScheme],['TUK pilihan',a.selectedTuk],['Tanggal uji',a.preferredDate],['Jumlah unit APL 02',`${b.units.length} unit`],['Unit telah dinilai',`${b.units.filter(x=>x.selfAssessment).length} dari ${b.units.length}`],['Dokumen lampiran',`${$('#attachments').files.length} file`]];
    $('#application-review').innerHTML=rows.map(([k,v])=>`<div class="review-row"><b>${esc(k)}</b><span>${esc(v||'-')}</span></div>`).join('');
  }
  function validatePanel(panel){
    const controls=[...panel.querySelectorAll('input,select,textarea')].filter(el=>el.required && el.type!=='checkbox' && el.offsetParent!==null);
    for(const el of controls){if(!el.checkValidity()){el.reportValidity();el.focus();return false;}}
    return true;
  }
  document.addEventListener('DOMContentLoaded',async()=>{
    try{
      data=await I.bootstrap();
      $('#schemeId').innerHTML='<option value="">Pilih skema</option>'+data.schemes.map(s=>`<option value="${s.id}">${esc(s.name)}${s.level?` · KKNI ${esc(s.level)}`:''}</option>`).join('');
      $('#selectedTuk').innerHTML='<option value="">Pilih TUK pilihan</option>'+data.tuks.map(t=>`<option value="${esc(t.name)} — ${esc(t.city)}">${esc(t.name)} — ${esc(t.city)} (${esc(t.type)})</option>`).join('');
    }catch(e){$('#schemeId').innerHTML='<option value="">Skema belum dapat dimuat</option>';}
    $('#schemeId')?.addEventListener('change',()=>{renderUnits();});
    I.$$('[data-next]').forEach(btn=>btn.addEventListener('click',()=>{
      if(step===1){if(!validatePanel(panels[0]))return;if(!/^\d{16}$/.test(getValue('#nik'))){$('#nik').setCustomValidity('NIK harus terdiri dari 16 digit.');$('#nik').reportValidity();$('#nik').setCustomValidity('');return;}renderUnits();}
      if(step===2){if(!validatePanel(panels[1]))return;const pending=collectApl02().units.filter(x=>!x.selfAssessment);if(pending.length){alert(`Masih ada ${pending.length} unit yang belum diberi penilaian mandiri.`);return;}}
      showStep(Math.min(3,step+1));
    }));
    I.$$('[data-prev]').forEach(btn=>btn.addEventListener('click',()=>showStep(Math.max(1,step-1))));
    form?.addEventListener('submit',async e=>{
      e.preventDefault();if(!$('#consent').checked){$('#consent').focus();alert('Mohon centang persetujuan sebelum mengirim.');return;}
      const btn=$('#submit-application');btn.disabled=true;btn.textContent='Mengirim data...';
      const payload={apl01:collectApl01(),apl02:collectApl02(),consent:true};
      const fd=new FormData();fd.append('payload',JSON.stringify(payload));
      [...$('#attachments').files].forEach(file=>fd.append('attachments',file));
      try{
        const r=await fetch('/api/applications',{method:'POST',body:fd});const result=await r.json();
        if(!r.ok)throw new Error(result.error||'Pendaftaran gagal dikirim.');
        form.style.display='none';$('#submission-success').classList.add('show');$('#reference-code').textContent=result.referenceCode;$('#success-message').textContent=result.message;
        const wa=$('#success-whatsapp');wa.href=I.whatsapp(`Halo LSP INTEN, saya sudah mengirim formulir pendaftaran dengan nomor referensi ${result.referenceCode}. Mohon bantu cek data saya.`);wa.target='_blank';wa.rel='noopener';
      }catch(err){alert(err.message||'Terjadi kendala. Silakan coba lagi.');btn.disabled=false;btn.innerHTML='Kirim pendaftaran <span>↗</span>';}
    });
  });
})();
