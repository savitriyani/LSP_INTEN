require('dotenv').config();
const express = require('express');
const session = require('express-session');
const SQLiteStore = require('./src/session-store');
const bcrypt = require('bcryptjs');
const helmet = require('helmet');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const multer = require('multer');
const rateLimit = require('express-rate-limit');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const { db, dataDir, getSettings, setSetting, logAudit } = require('./src/db');
const { encryptBuffer, decryptBuffer, encryptJson, decryptJson, visitorDigest } = require('./src/crypto');
const { isConfigured, sendApplicationNotice } = require('./src/mailer');

const app = express();
const PORT = Number(process.env.PORT || 3000);
const ROOT = __dirname;
const PUBLIC = path.join(ROOT, 'public');
const PRIVATE_DIR = path.join(dataDir, 'private');
const UPLOAD_DIR = path.join(PUBLIC, 'assets', 'uploads');
const TEMPLATE_DIR = path.join(PRIVATE_DIR, 'templates');
[PRIVATE_DIR, UPLOAD_DIR, TEMPLATE_DIR].forEach(p => fs.mkdirSync(p,{recursive:true}));

app.disable('x-powered-by');
app.set('trust proxy', process.env.TRUST_PROXY === 'true' ? 1 : false);
app.use(helmet({
  crossOriginEmbedderPolicy:false,
  contentSecurityPolicy: {
    directives: {
      defaultSrc:["'self'"],
      scriptSrc:["'self'","https://cdn.jsdelivr.net","https://cdnjs.cloudflare.com"],
      styleSrc:["'self'","'unsafe-inline'","https://fonts.googleapis.com"],
      fontSrc:["'self'","https://fonts.gstatic.com","data:"],
      imgSrc:["'self'","data:","blob:","https://images.unsplash.com"],
      connectSrc:["'self'"],
      objectSrc:["'none'"],
      upgradeInsecureRequests: process.env.NODE_ENV === 'production' ? [] : null
    }
  }
}));
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'tiny'));
app.use(express.json({limit:'1mb'}));
app.use(express.urlencoded({extended:false,limit:'1mb'}));
app.use(cookieParser());
app.use(session({
  store:new SQLiteStore(),
  secret:process.env.SESSION_SECRET || 'replace-this-session-secret-before-deployment',
  name:'lspinten.sid',
  resave:false,
  saveUninitialized:false,
  cookie:{httpOnly:true,sameSite:'lax',secure:process.env.NODE_ENV === 'production',maxAge:8*60*60*1000}
}));
app.use('/assets',express.static(path.join(PUBLIC,'assets'),{maxAge:process.env.NODE_ENV === 'production'?'7d':0}));
app.use('/api/admin',(req,res,next)=>{res.setHeader('Cache-Control','no-store, private');next();});
app.use('/admin-assets',express.static(path.join(PUBLIC,'admin'),{maxAge:process.env.NODE_ENV === 'production'?'7d':0}));

const loginLimiter = rateLimit({windowMs:15*60*1000,max:8,standardHeaders:true,legacyHeaders:false,message:{error:'Terlalu banyak percobaan masuk. Coba lagi 15 menit.'}});
const applicationLimiter = rateLimit({windowMs:60*60*1000,max:12,standardHeaders:true,legacyHeaders:false,message:{error:'Terlalu banyak pengiriman dari jaringan ini. Silakan hubungi admin LSP INTEN.'}});
const upload = multer({storage:multer.memoryStorage(),limits:{fileSize:7*1024*1024,files:5},fileFilter:(req,file,cb)=>{const allowed=['application/pdf','image/jpeg','image/png','image/webp','application/msword','application/vnd.openxmlformats-officedocument.wordprocessingml.document'];cb(allowed.includes(file.mimetype)?null:new Error('Format lampiran harus PDF, JPG, PNG, DOC, atau DOCX.'),allowed.includes(file.mimetype));}});
const allowedEntities = new Set(['schemes','tuks','assessors','articles','galleries','testimonials']);
const mapFields = {
  schemes:{text:['name','level','description'],json:['requirements','units'],number:['active','sort_order']},
  tuks:{text:['name','type','city','province','sk','address','maps_url','contact'],json:['schemes'],number:['active','sort_order']},
  assessors:{text:['name','registration_no','specialty','email','photo','status'],number:['sort_order']},
  articles:{text:['title','slug','excerpt','content','cover','author','status','published_at'],number:['sort_order']},
  galleries:{text:['title','caption','image'],number:['active','sort_order']},
  testimonials:{text:['name','role','quote'],number:['rating','approved','sort_order']}
};

function ensureBootstrapAdmin(){
  const email=String(process.env.ADMIN_EMAIL||'').trim().toLowerCase();
  const password=String(process.env.ADMIN_PASSWORD||'');
  if(!email || !password) return;
  const existing=db.prepare('SELECT id FROM admins WHERE email=?').get(email);
  if(existing){
    if(process.env.RESET_ADMIN_PASSWORD==='true'){
      db.prepare('UPDATE admins SET password_hash=? WHERE id=?').run(bcrypt.hashSync(password,12),existing.id);
      console.log(`[security] Password admin ${email} diperbarui melalui RESET_ADMIN_PASSWORD.`);
    }
  } else {
    db.prepare('INSERT INTO admins(email,password_hash) VALUES(?,?)').run(email,bcrypt.hashSync(password,12));
    console.log(`[security] Admin awal dibuat: ${email}`);
  }
}
ensureBootstrapAdmin();

function requireAdmin(req,res,next){
  if(req.session && req.session.admin) return next();
  return res.status(401).json({error:'Sesi admin berakhir. Silakan masuk kembali.'});
}
function sameOrigin(req,res,next){
  const origin=req.get('origin');
  if(!origin) return next();
  try{
    if(new URL(origin).host===req.get('host')) return next();
  }catch{}
  return res.status(403).json({error:'Permintaan lintas situs ditolak.'});
}
function safeJson(s,fallback=[]){try{return JSON.parse(s||'null')??fallback}catch{return fallback}}
function publicRows(table,where='1=1',params=[]){return db.prepare(`SELECT * FROM ${table} WHERE ${where} ORDER BY sort_order ASC, id ASC`).all(...params)}
function publicScheme(row){return {...row,requirements:safeJson(row.requirements_json),units:safeJson(row.units_json)};}
function publicTuk(row){const {contact,...publicData}=row;return {...publicData,schemes:safeJson(row.schemes_json)};}
function slugify(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,80)}
function csvCell(value){let s=String(value??'').replace(/\r?\n/g,' ');if(/^[=+\-@\t\r]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'}
function escapeHtml(v){return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function prettyDate(v){if(!v)return '-'; const d=new Date(v); return isNaN(d)?String(v):d.toLocaleString('id-ID',{dateStyle:'long',timeStyle:'short',timeZone:'Asia/Jakarta'});}
function getSubmission(id){const row=db.prepare('SELECT * FROM submissions WHERE id=?').get(id);if(!row)return null;return {...row,payload:decryptJson(row.encrypted_payload),files:db.prepare('SELECT * FROM submission_files WHERE submission_id=?').all(id)};}

app.get('/api/health',(req,res)=>res.json({ok:true,service:'lsp-inten',environment:process.env.NODE_ENV||'development',emailConfigured:isConfigured(),encryptionConfigured:Boolean(process.env.DATA_ENCRYPTION_KEY),node:process.version,database:'sqlite'}));
app.get('/api/public/bootstrap',(req,res)=>{
  const storedSettings=getSettings();
  const settings=Object.fromEntries(['organization_name','short_name','tagline','email','phone','whatsapp','address','license','license_decree','license_date','license_valid_until','standard'].filter(k=>storedSettings[k]!==undefined).map(k=>[k,storedSettings[k]]));
  res.json({
    settings,
    schemes:publicRows('schemes','active=1').map(publicScheme),
    tuks:publicRows('tuks','active=1').map(publicTuk),
    assessors:publicRows('assessors',"status!='Nonaktif'").map(x=>({id:x.id,name:x.name,registration_no:x.registration_no,specialty:x.specialty,photo:x.photo})),
    articles:publicRows('articles',"status='published' AND (published_at='' OR published_at<=date('now'))").map(x=>({...x})),
    galleries:publicRows('galleries','active=1'),
    testimonials:publicRows('testimonials','approved=1')
  });
});

app.post('/api/analytics/pageview',(req,res)=>{
  let visitor=req.cookies.lspinten_vid;
  if(!visitor){visitor=crypto.randomUUID();res.cookie('lspinten_vid',visitor,{httpOnly:true,sameSite:'lax',secure:process.env.NODE_ENV==='production',maxAge:365*24*60*60*1000});}
  const pathname=String(req.body?.path||'/').slice(0,180);
  if(!pathname.startsWith('/') || pathname.startsWith('/admin') || pathname.startsWith('/api')) return res.status(400).json({error:'Path tidak valid'});
  db.prepare("INSERT INTO page_views(visitor_hash,path,viewed_on) VALUES(?,?,date('now','+7 hours'))").run(visitorDigest(visitor),pathname);
  res.json({ok:true});
});

app.post('/api/admin/login',loginLimiter,sameOrigin,async(req,res)=>{
  const email=String(req.body?.email||'').trim().toLowerCase();
  const password=String(req.body?.password||'');
  const row=db.prepare('SELECT * FROM admins WHERE email=?').get(email);
  if(!row || !(await bcrypt.compare(password,row.password_hash))) return res.status(401).json({error:'Email atau password tidak sesuai.'});
  req.session.regenerate(err=>{
    if(err)return res.status(500).json({error:'Tidak dapat membuat sesi aman.'});
    req.session.admin={id:row.id,email:row.email,role:row.role};
    db.prepare('UPDATE admins SET last_login_at=CURRENT_TIMESTAMP WHERE id=?').run(row.id);
    res.json({ok:true,email:row.email});
  });
});
app.get('/api/admin/me',requireAdmin,(req,res)=>res.json({admin:req.session.admin,emailConfigured:isConfigured(),encryptionConfigured:Boolean(process.env.DATA_ENCRYPTION_KEY),settings:getSettings()}));
app.post('/api/admin/logout',requireAdmin,sameOrigin,(req,res)=>req.session.destroy(()=>{res.clearCookie('lspinten.sid');res.json({ok:true});}));

app.get('/api/admin/dashboard',requireAdmin,(req,res)=>{
  const days=db.prepare(`SELECT viewed_on AS day,COUNT(*) AS views,COUNT(DISTINCT visitor_hash) AS visitors FROM page_views WHERE viewed_on>=date('now','+7 hours','-13 day') GROUP BY viewed_on ORDER BY viewed_on`).all();
  const top=db.prepare('SELECT path,COUNT(*) AS views FROM page_views GROUP BY path ORDER BY views DESC LIMIT 8').all();
  const totalViews=db.prepare('SELECT COUNT(*) AS n FROM page_views').get().n;
  const uniqueVisitors=db.prepare('SELECT COUNT(DISTINCT visitor_hash) AS n FROM page_views').get().n;
  const applications=db.prepare('SELECT COUNT(*) AS n FROM submissions').get().n;
  const pending=db.prepare("SELECT COUNT(*) AS n FROM submissions WHERE status='Menunggu review'").get().n;
  const latest=db.prepare('SELECT id,reference_code,status,email_status,created_at FROM submissions ORDER BY id DESC LIMIT 8').all().map(x=>{const p=getSubmission(x.id).payload;return {...x,name:p.apl01.fullName,scheme:p.apl01.selectedScheme};});
  res.json({totalViews,uniqueVisitors,applications,pending,days,top,latest,emailConfigured:isConfigured(),node:process.version,uptime:Math.floor(process.uptime())});
});

app.get('/api/admin/:entity',requireAdmin,(req,res,next)=>{
  const entity=req.params.entity;
  if(!allowedEntities.has(entity))return next();
  const rows=publicRows(entity);
  const mapped=rows.map(x=>{
    if(entity==='schemes')return publicScheme(x);
    if(entity==='tuks')return {...publicTuk(x),contact:x.contact};
    return x;
  });
  res.json({items:mapped});
});
function normalizeEntity(entity,body){
  const cfg=mapFields[entity], out={};
  for(const f of cfg.text||[]) if(body[f]!==undefined) out[f]=String(body[f]??'').trim();
  for(const f of cfg.number||[]) if(body[f]!==undefined) out[f]=Number(body[f])||0;
  for(const f of cfg.json||[]) if(body[f]!==undefined){
    const val=body[f];
    if(entity==='schemes'&&f==='units')out.units_json=JSON.stringify(Array.isArray(val)?val:[]);
    else if(entity==='schemes'&&f==='requirements')out.requirements_json=JSON.stringify(Array.isArray(val)?val:[]);
    else if(entity==='tuks'&&f==='schemes')out.schemes_json=JSON.stringify(Array.isArray(val)?val:[]);
  }
  if(entity==='articles' && !out.slug && body.title)out.slug=slugify(body.title);
  if(entity==='articles' && out.slug)out.slug=slugify(out.slug);
  if(entity==='articles' && !out.author)out.author='Admin LSP INTEN';
  if(entity==='testimonials'){out.rating=Math.min(5,Math.max(1,Number(out.rating??5)));out.approved=Number(out.approved??0)?1:0;}
  if(entity==='galleries'||entity==='tuks') if(out.active!==undefined)out.active=out.active?1:0;
  return out;
}
function insertEntity(entity,values){
  const keys=Object.keys(values);if(!keys.length)throw new Error('Tidak ada data untuk disimpan.');
  const cols=keys.join(',');const qs=keys.map(()=>'?').join(',');
  const stmt=db.prepare(`INSERT INTO ${entity} (${cols}) VALUES (${qs})`);
  return stmt.run(...keys.map(k=>values[k])).lastInsertRowid;
}
function updateEntity(entity,id,values){
  const keys=Object.keys(values);if(!keys.length)throw new Error('Tidak ada perubahan.');
  const sql=keys.map(k=>`${k}=?`).join(',');
  db.prepare(`UPDATE ${entity} SET ${sql},updated_at=CURRENT_TIMESTAMP WHERE id=?`).run(...keys.map(k=>values[k]),id);
}
app.post('/api/admin/:entity',requireAdmin,sameOrigin,(req,res,next)=>{
  const entity=req.params.entity;if(!allowedEntities.has(entity))return next();
  try{const values=normalizeEntity(entity,req.body||{});const id=insertEntity(entity,values);logAudit(req.session.admin.email,'create',entity,id);res.status(201).json({ok:true,id});}
  catch(e){res.status(400).json({error:e.message||'Gagal menyimpan konten.'});}
});
app.put('/api/admin/:entity/:id',requireAdmin,sameOrigin,(req,res)=>{
  const entity=req.params.entity,id=Number(req.params.id);if(!allowedEntities.has(entity))return res.status(404).json({error:'Jenis konten tidak ditemukan.'});
  try{const values=normalizeEntity(entity,req.body||{});updateEntity(entity,id,values);logAudit(req.session.admin.email,'update',entity,id);res.json({ok:true});}
  catch(e){res.status(400).json({error:e.message||'Gagal memperbarui konten.'});}
});
app.delete('/api/admin/:entity/:id',requireAdmin,sameOrigin,(req,res)=>{
  const entity=req.params.entity,id=Number(req.params.id);if(!allowedEntities.has(entity))return res.status(404).json({error:'Jenis konten tidak ditemukan.'});
  db.prepare(`DELETE FROM ${entity} WHERE id=?`).run(id);logAudit(req.session.admin.email,'delete',entity,id);res.json({ok:true});
});
app.put('/api/admin/settings',requireAdmin,sameOrigin,(req,res)=>{
  const allow=new Set(['github_url','hosting_url','admin_notification_email','email','phone','whatsapp','address','tagline']);
  for(const [k,v] of Object.entries(req.body||{}))if(allow.has(k))setSetting(k,String(v||''));
  logAudit(req.session.admin.email,'update','settings','general');res.json({ok:true,settings:getSettings()});
});

app.post('/api/admin/upload-image',requireAdmin,sameOrigin,upload.single('file'),(req,res)=>{
  if(!req.file)return res.status(400).json({error:'Pilih file gambar.'});
  if(!['image/jpeg','image/png','image/webp'].includes(req.file.mimetype))return res.status(400).json({error:'Format yang diterima hanya JPG, PNG, atau WEBP.'});
  const ext={ 'image/jpeg':'.jpg','image/png':'.png','image/webp':'.webp'}[req.file.mimetype];
  const name=`${Date.now()}-${crypto.randomBytes(5).toString('hex')}${ext}`;
  fs.writeFileSync(path.join(UPLOAD_DIR,name),req.file.buffer);
  res.json({ok:true,url:`/assets/uploads/${name}`});
});
app.post('/api/admin/templates',requireAdmin,sameOrigin,upload.single('file'),(req,res)=>{
  if(!req.file)return res.status(400).json({error:'Pilih dokumen template.'});
  if(!['application/pdf','application/vnd.openxmlformats-officedocument.wordprocessingml.document','application/msword'].includes(req.file.mimetype))return res.status(400).json({error:'Template harus PDF atau Word.'});
  try{
    const stored=`template-${Date.now()}-${crypto.randomBytes(4).toString('hex')}.enc`;
    fs.writeFileSync(path.join(TEMPLATE_DIR,stored),encryptBuffer(req.file.buffer));
    const type=String(req.body.type||'APL');
    const id=db.prepare('INSERT INTO content_templates(type,original_name,stored_name,mime_type) VALUES(?,?,?,?)').run(type,req.file.originalname,stored,req.file.mimetype).lastInsertRowid;
    logAudit(req.session.admin.email,'upload','template',id);res.status(201).json({ok:true,id,originalName:req.file.originalname});
  }catch(e){res.status(500).json({error:e.message});}
});
app.get('/api/admin/templates',requireAdmin,(req,res)=>res.json({items:db.prepare('SELECT id,type,original_name,mime_type,uploaded_at FROM content_templates ORDER BY id DESC').all()}));
app.get('/api/admin/templates/:id',requireAdmin,(req,res)=>{
  const item=db.prepare('SELECT * FROM content_templates WHERE id=?').get(Number(req.params.id));
  if(!item)return res.status(404).send('Template tidak ditemukan.');
  try{const buffer=decryptBuffer(fs.readFileSync(path.join(TEMPLATE_DIR,item.stored_name)));res.setHeader('Content-Type',item.mime_type);res.setHeader('Content-Disposition',`attachment; filename*=UTF-8''${encodeURIComponent(item.original_name)}`);res.send(buffer);}
  catch(e){res.status(500).send('Template tidak dapat dibuka.');}
});
app.delete('/api/admin/templates/:id',requireAdmin,sameOrigin,(req,res)=>{
  const item=db.prepare('SELECT * FROM content_templates WHERE id=?').get(Number(req.params.id));
  if(!item)return res.status(404).json({error:'Template tidak ditemukan.'});
  try{fs.rmSync(path.join(TEMPLATE_DIR,item.stored_name),{force:true});db.prepare('DELETE FROM content_templates WHERE id=?').run(item.id);logAudit(req.session.admin.email,'delete','template',item.id);res.json({ok:true});}
  catch(e){res.status(500).json({error:'Template tidak dapat dihapus.'});}
});

app.post('/api/applications',applicationLimiter,sameOrigin,upload.array('attachments',5),(req,res)=>{
  try{
    if(!process.env.DATA_ENCRYPTION_KEY) return res.status(503).json({error:'Pendaftaran online belum diaktifkan. Admin perlu menyiapkan kunci enkripsi data terlebih dahulu.'});
    const body=JSON.parse(req.body.payload||'{}');
    const apl01=body.apl01||{}, apl02=body.apl02||{};
    const required=['fullName','email','phone','nik','selectedScheme','selectedTuk','address'];
    const missing=required.filter(k=>!String(apl01[k]||'').trim());
    if(missing.length)return res.status(400).json({error:`Lengkapi data wajib APL 01: ${missing.join(', ')}`});
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(apl01.email))return res.status(400).json({error:'Format email belum benar.'});
    if(!/^\d{16}$/.test(String(apl01.nik)))return res.status(400).json({error:'NIK harus terdiri dari 16 digit.'});
    for(const [key,value] of Object.entries(apl01)) if(typeof value==='string' && value.length>4000) return res.status(400).json({error:`Isian ${key} terlalu panjang.`});
    if(!body.consent)return res.status(400).json({error:'Persetujuan penggunaan data wajib dicentang.'});
    const scheme=db.prepare('SELECT id,name,units_json FROM schemes WHERE id=? AND active=1').get(Number(apl01.schemeId));
    if(!scheme || scheme.name!==String(apl01.selectedScheme))return res.status(400).json({error:'Skema yang dipilih tidak valid. Muat ulang halaman lalu pilih skema kembali.'});
    const tuk=db.prepare('SELECT name,city FROM tuks WHERE active=1').all().find(x=>`${x.name} — ${x.city}`===String(apl01.selectedTuk));
    if(!tuk)return res.status(400).json({error:'TUK yang dipilih tidak valid. Muat ulang halaman lalu pilih TUK kembali.'});
    const canonicalUnits=JSON.parse(scheme.units_json||'[]');
    const submittedUnits=Array.isArray(apl02.units)?apl02.units:[];
    if(submittedUnits.length!==canonicalUnits.length)return res.status(400).json({error:'Data APL 02 belum lengkap untuk skema yang dipilih.'});
    const normalizedUnits=canonicalUnits.map((unit,index)=>{
      const submitted=submittedUnits[index]||{};
      if(submitted.code!==unit[0] || !['K','BK'].includes(submitted.selfAssessment)) throw new Error(`Penilaian unit ${unit[0]} belum lengkap atau tidak sesuai.`);
      return {code:unit[0],name:unit[1],selfAssessment:submitted.selfAssessment,evidence:String(submitted.evidence||'').slice(0,2500)};
    });
    apl01.selectedScheme=scheme.name;
    apl01.selectedTuk=`${tuk.name} — ${tuk.city}`;
    const canonicalApl02={units:normalizedUnits};
    const ref=`INT-${new Date().toISOString().slice(2,10).replace(/-/g,'')}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    const encrypted=encryptJson({apl01,apl02:canonicalApl02,consent:true,submittedAt:new Date().toISOString()});
    const insert=db.prepare('INSERT INTO submissions(reference_code,encrypted_payload) VALUES(?,?)').run(ref,encrypted);
    const submissionId=Number(insert.lastInsertRowid);
    for(const file of (req.files||[])){
      const safeExt=path.extname(file.originalname).toLowerCase().replace(/[^.a-z0-9]/g,'').slice(0,10);
      const stored=`submission-${submissionId}-${crypto.randomBytes(8).toString('hex')}${safeExt}.enc`;
      fs.writeFileSync(path.join(PRIVATE_DIR,stored),encryptBuffer(file.buffer));
      db.prepare('INSERT INTO submission_files(submission_id,original_name,stored_name,mime_type,size_bytes) VALUES(?,?,?,?,?)').run(submissionId,file.originalname,stored,file.mimetype,file.size);
    }
    res.status(201).json({ok:true,referenceCode:ref,message:'Pendaftaran diterima. Simpan nomor referensi untuk komunikasi dengan admin.'});
    sendApplicationNotice({referenceCode:ref,scheme:scheme.name,createdAt:new Date().toLocaleString('id-ID',{timeZone:'Asia/Jakarta'})})
      .then(result=>db.prepare('UPDATE submissions SET email_status=?,email_error=? WHERE id=?').run(result.sent?'sent':'not_configured',result.reason||'',submissionId))
      .catch(error=>db.prepare('UPDATE submissions SET email_status=?,email_error=? WHERE id=?').run('failed',String(error.message).slice(0,300),submissionId));
  }catch(e){console.error('[applications]',e);res.status(400).json({error:e.message||'Pendaftaran gagal diproses.'});}
});

app.get('/api/admin/submissions',requireAdmin,(req,res)=>{
  const rows=db.prepare('SELECT * FROM submissions ORDER BY id DESC LIMIT 500').all();
  res.json({items:rows.map(row=>{const full=getSubmission(row.id);return {id:row.id,reference_code:row.reference_code,status:row.status,email_status:row.email_status,email_error:row.email_error,created_at:row.created_at,apl01:full.payload.apl01,files:full.files.map(f=>({id:f.id,original_name:f.original_name,size_bytes:f.size_bytes,mime_type:f.mime_type}))};})});
});
app.get('/api/admin/submissions/:id',requireAdmin,(req,res)=>{
  const item=getSubmission(Number(req.params.id));if(!item)return res.status(404).json({error:'Pendaftaran tidak ditemukan.'});
  res.json({item:{id:item.id,reference_code:item.reference_code,status:item.status,email_status:item.email_status,created_at:item.created_at,payload:item.payload,files:item.files.map(f=>({id:f.id,original_name:f.original_name,size_bytes:f.size_bytes,mime_type:f.mime_type}))}});
});
app.patch('/api/admin/submissions/:id',requireAdmin,sameOrigin,(req,res)=>{
  const status=String(req.body.status||'');const allowed=['Menunggu review','Dokumen perlu dilengkapi','Terjadwal','Selesai','Ditolak'];
  if(!allowed.includes(status))return res.status(400).json({error:'Status tidak dikenal.'});
  db.prepare('UPDATE submissions SET status=?,updated_at=CURRENT_TIMESTAMP WHERE id=?').run(status,Number(req.params.id));
  logAudit(req.session.admin.email,'status','submission',req.params.id);res.json({ok:true});
});
app.post('/api/admin/submissions/:id/retry-email',requireAdmin,sameOrigin,async(req,res)=>{
  const item=getSubmission(Number(req.params.id));if(!item)return res.status(404).json({error:'Pendaftaran tidak ditemukan.'});
  try{
    const result=await sendApplicationNotice({referenceCode:item.reference_code,scheme:item.payload.apl01.selectedScheme,createdAt:item.created_at});
    db.prepare('UPDATE submissions SET email_status=?,email_error=? WHERE id=?').run(result.sent?'sent':'not_configured',result.reason||'',item.id);
    res.json({ok:true,result});
  }catch(e){db.prepare('UPDATE submissions SET email_status=?,email_error=? WHERE id=?').run('failed',String(e.message).slice(0,300),item.id);res.status(502).json({error:e.message});}
});
app.get('/api/admin/submissions/:id/files/:fileId',requireAdmin,(req,res)=>{
  const file=db.prepare('SELECT * FROM submission_files WHERE id=? AND submission_id=?').get(Number(req.params.fileId),Number(req.params.id));
  if(!file)return res.status(404).send('File tidak ditemukan.');
  try{
    const data=decryptBuffer(fs.readFileSync(path.join(PRIVATE_DIR,file.stored_name)));
    res.setHeader('Content-Type',file.mime_type);res.setHeader('Content-Disposition',`attachment; filename*=UTF-8''${encodeURIComponent(file.original_name)}`);res.send(data);
  }catch(e){res.status(500).send('Dokumen tidak dapat dibuka. Periksa kunci enkripsi.');}
});
app.get('/api/admin/submissions/:id/document',requireAdmin,(req,res)=>{
  const item=getSubmission(Number(req.params.id));if(!item)return res.status(404).send('Pendaftaran tidak ditemukan.');
  const {apl01,apl02}=item.payload;
  const rows=(apl02.units||[]).map((u,i)=>`<tr><td>${i+1}</td><td>${escapeHtml(u.code)}</td><td>${escapeHtml(u.name)}</td><td>${escapeHtml(u.selfAssessment||'-')}</td><td>${escapeHtml(u.evidence||'-')}</td></tr>`).join('');
  const fields=[['Nama lengkap',apl01.fullName],['NIK',apl01.nik],['Tempat, tanggal lahir',`${apl01.placeBirth||'-'}, ${apl01.birthDate||'-'}`],['Jenis kelamin',apl01.gender],['Email',apl01.email],['Nomor telepon',apl01.phone],['Alamat',apl01.address],['Pendidikan terakhir',apl01.education],['Instansi pendidikan',apl01.educationInstitution],['Pekerjaan/jabatan',apl01.workPosition],['Instansi/perusahaan',apl01.organization],['Lama pengalaman',apl01.workDuration],['Pelatihan/pengalaman relevan',apl01.trainingExperience],['Referensi',`${apl01.refName||'-'} / ${apl01.refPhone||'-'}`],['Skema sertifikasi',apl01.selectedScheme],['TUK pilihan',apl01.selectedTuk],['Tanggal uji yang diharapkan',apl01.preferredDate],['Catatan',apl01.notes]].map(([a,b])=>`<tr><th>${escapeHtml(a)}</th><td>${escapeHtml(b||'-')}</td></tr>`).join('');
  const html=`<!doctype html><html lang="id"><head><meta charset="utf-8"><title>${escapeHtml(item.reference_code)} - Ringkasan APL 01 & APL 02</title><style>body{font:12px/1.55 Arial,sans-serif;color:#172b4d;margin:26px}h1,h2{color:#07548b;margin:0 0 10px}h1{font-size:22px}h2{font-size:16px;margin-top:28px}.brand{display:flex;gap:14px;align-items:center;border-bottom:3px solid #13865a;padding-bottom:14px;margin-bottom:18px}.brand img{width:108px;height:auto;object-fit:contain}.muted{color:#5c6b7a}.meta{display:flex;justify-content:space-between;margin:12px 0 20px}.tag{background:#e7f4ef;padding:5px 10px;border-radius:30px}table{border-collapse:collapse;width:100%;margin:12px 0}td,th{border:1px solid #b8c7d2;padding:7px;vertical-align:top}th{text-align:left;background:#eef4f8;width:27%}thead th{background:#07548b;color:white;width:auto}.note{margin-top:24px;padding:12px;border-left:4px solid #18a76b;background:#f2f8f6}.footer{margin-top:26px;border-top:1px solid #ccd6de;padding-top:12px;color:#617183;font-size:10px}@media print{body{margin:12mm}.no-print{display:none}tr{break-inside:avoid}h2{break-after:avoid}}</style></head><body><div class="brand"><img src="/assets/logo.png"><div><h1>LSP INTEN</h1><div>Lembaga Sertifikasi Profesi Instruktur dan Tenaga Latih Kompeten</div><div class="muted">Dokumen internal · Ringkasan isian APL 01 & APL 02</div></div></div><div class="meta"><span><b>No. Referensi:</b> ${escapeHtml(item.reference_code)}</span><span class="tag">${escapeHtml(item.status)}</span><span>${escapeHtml(prettyDate(item.created_at))}</span></div><h2>APL 01 · Formulir Permohonan Sertifikasi Kompetensi</h2><table>${fields}</table><h2>APL 02 · Asesmen Mandiri</h2><p>Skema: <b>${escapeHtml(apl01.selectedScheme||'-')}</b></p><table><thead><tr><th>No.</th><th>Kode Unit</th><th>Unit Kompetensi</th><th>Penilaian Mandiri</th><th>Bukti / Keterangan</th></tr></thead><tbody>${rows||'<tr><td colspan="5">Belum ada data APL 02.</td></tr>'}</tbody></table><div class="note"><b>Catatan:</b> Dokumen ini adalah ringkasan digital berdasarkan data yang dikirim oleh pemohon. Dokumen ini belum menggantikan blanko APL resmi LSP/BNSP. Admin perlu memeriksa kesesuaian data dan memindahkan/menggabungkan isian ke template resmi yang telah disahkan sebelum digunakan sebagai dokumen asesmen.</div><div class="footer">LSP INTEN · Graha INDEVIT, Jl. Suratmo No. 78, Semarang Barat · lsp.inten@gmail.com · 087700558300</div><p class="no-print"><button type="button" id="print-document">Cetak / Simpan PDF</button></p><script src="/assets/js/document-print.js" defer></script></body></html>`;
  res.setHeader('Content-Type','text/html; charset=utf-8');res.send(html);
});

app.get('/api/admin/export.csv',requireAdmin,(req,res)=>{
  const type=String(req.query.type||'applications');
  if(type==='applications'){
    const rows=db.prepare('SELECT * FROM submissions ORDER BY id DESC').all();
    const headers=['No Referensi','Tanggal Masuk','Status','Nama','NIK','Email','Telepon','Skema','TUK','Tanggal Uji','Pendidikan','Instansi','Jabatan','Lama Pengalaman','Jumlah Unit Dinilai','Email Admin'];
    const lines=[headers.map(csvCell).join(',')];
    for(const r of rows){const p=getSubmission(r.id).payload,a=p.apl01;lines.push([r.reference_code,r.created_at,r.status,a.fullName,a.nik,a.email,a.phone,a.selectedScheme,a.selectedTuk,a.preferredDate,a.education,a.organization,a.workPosition,a.workDuration,(p.apl02.units||[]).length,r.email_status].map(csvCell).join(','));}
    res.setHeader('Content-Type','text/csv; charset=utf-8');res.setHeader('Content-Disposition','attachment; filename="lsp-inten-pendaftaran.csv"');return res.send('\uFEFF'+lines.join('\r\n'));
  }
  if(type==='apl02'){
    const rows=db.prepare('SELECT * FROM submissions ORDER BY id DESC').all();const lines=[['No Referensi','Nama','Skema','Kode Unit','Unit Kompetensi','Penilaian Mandiri','Bukti/Keterangan'].map(csvCell).join(',')];
    for(const r of rows){const full=getSubmission(r.id),a=full.payload.apl01;for(const u of full.payload.apl02.units||[])lines.push([r.reference_code,a.fullName,a.selectedScheme,u.code,u.name,u.selfAssessment,u.evidence].map(csvCell).join(','));}
    res.setHeader('Content-Type','text/csv; charset=utf-8');res.setHeader('Content-Disposition','attachment; filename="lsp-inten-apl02.csv"');return res.send('\uFEFF'+lines.join('\r\n'));
  }
  res.status(400).json({error:'Jenis ekspor tidak dikenal.'});
});

app.get('/admin/login',(req,res)=>res.sendFile(path.join(PUBLIC,'admin','login.html')));
app.get('/admin',(req,res)=>{if(!req.session.admin)return res.redirect('/admin/login');res.sendFile(path.join(PUBLIC,'admin','index.html'));});
app.get('/admin/*',(req,res)=>{if(!req.session.admin)return res.redirect('/admin/login');res.sendFile(path.join(PUBLIC,'admin','index.html'));});
app.get('/favicon.ico',(req,res)=>res.sendFile(path.join(PUBLIC,'assets','favicon.ico')));
app.get('/',(req,res)=>res.sendFile(path.join(PUBLIC,'index.html')));
app.get('/skema',(req,res)=>res.sendFile(path.join(PUBLIC,'skema.html')));
app.get('/tuk',(req,res)=>res.sendFile(path.join(PUBLIC,'tuk.html')));
app.get('/asesor',(req,res)=>res.sendFile(path.join(PUBLIC,'asesor.html')));
app.get('/artikel',(req,res)=>res.sendFile(path.join(PUBLIC,'artikel.html')));
app.get('/daftar-uji',(req,res)=>res.sendFile(path.join(PUBLIC,'daftar-uji.html')));
app.get('/panduan-hosting',(req,res)=>res.sendFile(path.join(PUBLIC,'hosting.html')));
app.get('/privasi',(req,res)=>res.sendFile(path.join(PUBLIC,'privasi.html')));
app.use((err,req,res,next)=>{
  if(err instanceof multer.MulterError)return res.status(400).json({error:err.code==='LIMIT_FILE_SIZE'?'Ukuran file maksimal 7 MB.':'File tidak dapat diunggah.'});
  if(String(err.message||'').startsWith('Format lampiran'))return res.status(400).json({error:err.message});
  console.error('[server error]',err);res.status(500).json({error:'Terjadi gangguan pada server.'});
});

if(process.env.NODE_ENV==='production' && (!process.env.SESSION_SECRET || process.env.SESSION_SECRET.length<32)) {
  throw new Error('SESSION_SECRET produksi wajib diisi dengan minimal 32 karakter acak. Jalankan npm run setup atau gunakan secret manager hosting.');
}
if(process.env.NODE_ENV==='production' && !process.env.DATA_ENCRYPTION_KEY) {
  throw new Error('DATA_ENCRYPTION_KEY wajib dikonfigurasi sebelum menerima data pribadi di production.');
}
if(process.env.DATA_ENCRYPTION_KEY) {
  try { encryptBuffer(Buffer.from('lsp-inten-encryption-self-check')); }
  catch(error) { throw new Error(`Kunci enkripsi tidak valid: ${error.message}`); }
}
if(process.env.NODE_ENV==='production' && db.prepare('SELECT COUNT(*) AS n FROM admins').get().n===0) {
  throw new Error('Belum ada akun admin. Jalankan npm run setup dan atur ADMIN_EMAIL serta ADMIN_PASSWORD.');
}

app.listen(PORT,()=>{
  console.log(`LSP INTEN berjalan di http://localhost:${PORT}`);
  if(!process.env.ADMIN_EMAIL||!process.env.ADMIN_PASSWORD) console.warn('ADMIN belum di-bootstrap. Isi ADMIN_EMAIL dan ADMIN_PASSWORD di .env lalu restart.');
  if(!process.env.DATA_ENCRYPTION_KEY) console.warn('Pengiriman APL dinonaktifkan sampai DATA_ENCRYPTION_KEY diisi.');
  if(!isConfigured()) console.warn('SMTP belum diatur; notifikasi email belum aktif.');
});
