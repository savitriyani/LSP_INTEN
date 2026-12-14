(() => {
  const form=document.querySelector('#login-form'),error=document.querySelector('#login-error'),btn=document.querySelector('#login-btn');
  fetch('/api/admin/me').then(r=>{if(r.ok)location.href='/admin';}).catch(()=>{});
  form?.addEventListener('submit',async e=>{
    e.preventDefault();error.classList.remove('show');btn.disabled=true;btn.textContent='Memeriksa akses...';
    try{const r=await fetch('/api/admin/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:document.querySelector('#email').value,password:document.querySelector('#password').value})});const data=await r.json();if(!r.ok)throw new Error(data.error||'Login gagal.');location.href='/admin';}
    catch(err){error.textContent=err.message;error.classList.add('show');btn.disabled=false;btn.textContent='Masuk ke dashboard ↗';}
  });
})();
