const readline=require('readline');
const fs=require('fs');
const crypto=require('crypto');
const path=require('path');
const rl=readline.createInterface({input:process.stdin,output:process.stdout});
const ask=q=>new Promise(resolve=>rl.question(q,resolve));
(async()=>{
  try{
    const target=path.join(__dirname,'..','.env');
    if(fs.existsSync(target)){
      const answer=(await ask('File .env sudah ada. Timpa konfigurasi lama? (y/N): ')).trim().toLowerCase();
      if(answer!=='y') { console.log('Setup dibatalkan.');process.exit(0); }
    }
    const email=(await ask('Email admin awal: ')).trim().toLowerCase();
    if(!/^\S+@\S+\.\S+$/.test(email))throw new Error('Format email tidak valid.');
    const password=await ask('Password admin awal (minimal 12 karakter): ');
    if(password.length<12)throw new Error('Password minimal 12 karakter.');
    const sessionSecret=crypto.randomBytes(48).toString('hex');
    const encryptionKey=crypto.randomBytes(32).toString('base64');
    const lines=[
      'NODE_ENV=development','PORT=3000','DATA_DIR=./storage','TRUST_PROXY=false',
      `SESSION_SECRET=${sessionSecret}`,`DATA_ENCRYPTION_KEY=${encryptionKey}`,
      `ADMIN_EMAIL=${email}`,`ADMIN_PASSWORD=${JSON.stringify(password)}`,
      'APP_BASE_URL=http://localhost:3000','','# Isi bagian SMTP bila ingin notifikasi email aktif.',
      'SMTP_HOST=','SMTP_PORT=587','SMTP_SECURE=false','SMTP_USER=','SMTP_PASS=','MAIL_FROM=','ADMIN_NOTIFICATION_EMAIL='
    ];
    fs.writeFileSync(target,lines.join('\n')+'\n',{mode:0o600});
    console.log('\nKonfigurasi berhasil dibuat di .env.');
    console.log('Jalankan: npm install lalu npm start');
    console.log('Penting: simpan backup DATA_ENCRYPTION_KEY dengan aman. Tanpanya, data pendaftaran terenkripsi tidak dapat dibaca kembali.');
  }catch(e){console.error(`Setup gagal: ${e.message}`);process.exitCode=1;}
  finally{rl.close();}
})();
