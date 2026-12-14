const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');
const seed = require('./seed');

const dataDir = process.env.DATA_DIR || path.join(__dirname, '..', 'storage');
fs.mkdirSync(dataDir, {recursive:true});
const db = new Database(path.join(dataDir, 'lsp-inten.sqlite'));
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');
db.pragma('busy_timeout = 5000');

db.exec(`
CREATE TABLE IF NOT EXISTS admins (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'admin',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  last_login_at TEXT
);
CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS schemes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  level TEXT DEFAULT '',
  description TEXT DEFAULT '',
  requirements_json TEXT NOT NULL DEFAULT '[]',
  units_json TEXT NOT NULL DEFAULT '[]',
  active INTEGER NOT NULL DEFAULT 1,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS tuks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'Tempat Kerja',
  city TEXT DEFAULT '',
  province TEXT DEFAULT '',
  sk TEXT DEFAULT '',
  address TEXT DEFAULT '',
  maps_url TEXT DEFAULT '',
  contact TEXT DEFAULT '',
  schemes_json TEXT NOT NULL DEFAULT '[]',
  active INTEGER NOT NULL DEFAULT 1,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS assessors (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  registration_no TEXT DEFAULT '',
  specialty TEXT DEFAULT '',
  email TEXT DEFAULT '',
  photo TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT 'Perlu verifikasi',
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS articles (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  excerpt TEXT DEFAULT '',
  content TEXT DEFAULT '',
  cover TEXT DEFAULT '',
  author TEXT DEFAULT 'Admin LSP INTEN',
  status TEXT NOT NULL DEFAULT 'draft',
  published_at TEXT DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS galleries (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  caption TEXT DEFAULT '',
  image TEXT DEFAULT '',
  active INTEGER NOT NULL DEFAULT 1,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS testimonials (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  role TEXT DEFAULT '',
  quote TEXT NOT NULL,
  rating INTEGER NOT NULL DEFAULT 5,
  approved INTEGER NOT NULL DEFAULT 0,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS submissions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  reference_code TEXT NOT NULL UNIQUE,
  encrypted_payload TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Menunggu review',
  email_status TEXT NOT NULL DEFAULT 'pending',
  email_error TEXT DEFAULT '',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS submission_files (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  submission_id INTEGER NOT NULL REFERENCES submissions(id) ON DELETE CASCADE,
  original_name TEXT NOT NULL,
  stored_name TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  size_bytes INTEGER NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS page_views (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  visitor_hash TEXT NOT NULL,
  path TEXT NOT NULL,
  viewed_on TEXT NOT NULL DEFAULT (date('now')),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_page_views_viewed_on ON page_views(viewed_on);
CREATE INDEX IF NOT EXISTS idx_page_views_visitor ON page_views(visitor_hash);
CREATE INDEX IF NOT EXISTS idx_submissions_created ON submissions(created_at);
CREATE TABLE IF NOT EXISTS content_templates (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  type TEXT NOT NULL,
  original_name TEXT NOT NULL,
  stored_name TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  uploaded_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS audit_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  admin_email TEXT NOT NULL,
  action TEXT NOT NULL,
  entity TEXT DEFAULT '',
  entity_id TEXT DEFAULT '',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
`);

function tableCount(name) { return db.prepare(`SELECT COUNT(*) AS n FROM ${name}`).get().n; }
function seedTable(table, rows, mapper, sql) {
  if (tableCount(table) > 0) return;
  const insert = db.prepare(sql);
  const tx = db.transaction(() => rows.forEach(row => insert.run(...mapper(row))));
  tx();
}

seedTable('schemes', seed.schemes, x => [x.name,x.level,x.description,JSON.stringify(x.requirements),JSON.stringify(x.units),x.order],
  'INSERT INTO schemes (name,level,description,requirements_json,units_json,sort_order) VALUES (?,?,?,?,?,?)');
seedTable('tuks', seed.tuks, x => [x.name,x.type,x.city,x.province,x.sk,x.address,x.maps_url,x.active,x.sort_order],
  'INSERT INTO tuks (name,type,city,province,sk,address,maps_url,active,sort_order) VALUES (?,?,?,?,?,?,?,?,?)');
seedTable('assessors', seed.assessors, x => [x.name,x.registration_no,x.specialty,x.status,x.sort_order],
  'INSERT INTO assessors (name,registration_no,specialty,status,sort_order) VALUES (?,?,?,?,?)');
seedTable('galleries', seed.galleries, x => [x.title,x.caption,x.image,x.active,x.sort_order],
  'INSERT INTO galleries (title,caption,image,active,sort_order) VALUES (?,?,?,?,?)');
seedTable('articles', seed.articles, x => [x.title,x.slug,x.excerpt,x.content,x.status,x.published_at],
  'INSERT INTO articles (title,slug,excerpt,content,status,published_at) VALUES (?,?,?,?,?,?)');
seedTable('testimonials', seed.testimonials, x => [x.name,x.role,x.quote,x.rating,x.approved,x.sort_order],
  'INSERT INTO testimonials (name,role,quote,rating,approved,sort_order) VALUES (?,?,?,?,?,?)');
seedTable('settings', Object.entries(seed.settings), x => [x[0],String(x[1])],
  'INSERT INTO settings (key,value) VALUES (?,?)');

function getSettings() {
  return Object.fromEntries(db.prepare('SELECT key,value FROM settings').all().map(x => [x.key,x.value]));
}
function setSetting(key,value) {
  db.prepare(`INSERT INTO settings(key,value,updated_at) VALUES(?,?,CURRENT_TIMESTAMP)
    ON CONFLICT(key) DO UPDATE SET value=excluded.value, updated_at=CURRENT_TIMESTAMP`).run(key,String(value ?? ''));
}
function logAudit(email, action, entity='', id='') {
  db.prepare('INSERT INTO audit_log(admin_email,action,entity,entity_id) VALUES(?,?,?,?)').run(email,action,entity,String(id));
}

module.exports = { db, dataDir, getSettings, setSetting, logAudit };
