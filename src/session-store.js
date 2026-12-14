const session = require('express-session');
const { db } = require('./db');

/**
 * A minimal persistent express-session store backed by the same better-sqlite3
 * connection as the application. This avoids a second SQLite driver and keeps
 * authenticated admin sessions across restarts.
 */
class SQLiteSessionStore extends session.Store {
  constructor() {
    super();
    db.exec(`
      CREATE TABLE IF NOT EXISTS http_sessions (
        sid TEXT PRIMARY KEY,
        sess TEXT NOT NULL,
        expired INTEGER NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_http_sessions_expired ON http_sessions(expired);
    `);
    this.select = db.prepare('SELECT sess, expired FROM http_sessions WHERE sid = ?');
    this.upsert = db.prepare(`
      INSERT INTO http_sessions (sid, sess, expired) VALUES (?, ?, ?)
      ON CONFLICT(sid) DO UPDATE SET sess = excluded.sess, expired = excluded.expired
    `);
    this.remove = db.prepare('DELETE FROM http_sessions WHERE sid = ?');
    this.updateExpiry = db.prepare('UPDATE http_sessions SET expired = ? WHERE sid = ?');
  }

  expiry(sessionData) {
    const raw = sessionData?.cookie?.expires;
    const value = raw ? new Date(raw).getTime() : NaN;
    return Number.isFinite(value) ? value : Date.now() + 8 * 60 * 60 * 1000;
  }

  get(sid, callback) {
    try {
      const row = this.select.get(sid);
      if (!row) return callback(null, null);
      if (row.expired <= Date.now()) {
        this.remove.run(sid);
        return callback(null, null);
      }
      return callback(null, JSON.parse(row.sess));
    } catch (error) {
      return callback(error);
    }
  }

  set(sid, sessionData, callback = () => {}) {
    try {
      this.upsert.run(sid, JSON.stringify(sessionData), this.expiry(sessionData));
      db.prepare('DELETE FROM http_sessions WHERE expired <= ?').run(Date.now());
      callback(null);
    } catch (error) {
      callback(error);
    }
  }

  touch(sid, sessionData, callback = () => {}) {
    try {
      this.updateExpiry.run(this.expiry(sessionData), sid);
      callback(null);
    } catch (error) {
      callback(error);
    }
  }

  destroy(sid, callback = () => {}) {
    try {
      this.remove.run(sid);
      callback(null);
    } catch (error) {
      callback(error);
    }
  }

  clear(callback = () => {}) {
    try {
      db.prepare('DELETE FROM http_sessions').run();
      callback(null);
    } catch (error) {
      callback(error);
    }
  }
}

module.exports = SQLiteSessionStore;
