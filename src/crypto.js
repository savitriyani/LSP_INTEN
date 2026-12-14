const crypto = require('crypto');
let cachedKey;
function getKey() {
  if (cachedKey) return cachedKey;
  const raw = process.env.DATA_ENCRYPTION_KEY;
  if (!raw) throw new Error('DATA_ENCRYPTION_KEY belum diatur. Buat kunci 32-byte di .env sebelum menerima pendaftaran.');
  let key;
  if (/^[0-9a-f]{64}$/i.test(raw)) key = Buffer.from(raw,'hex');
  else key = Buffer.from(raw,'base64');
  if (key.length !== 32) throw new Error('DATA_ENCRYPTION_KEY harus berupa 32 byte (base64) atau 64 karakter hex.');
  cachedKey = key;
  return key;
}
function encryptBuffer(buffer) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm',getKey(),iv);
  const encrypted = Buffer.concat([cipher.update(buffer),cipher.final()]);
  return Buffer.concat([iv,cipher.getAuthTag(),encrypted]);
}
function decryptBuffer(buffer) {
  const iv = buffer.subarray(0,12), tag = buffer.subarray(12,28), data = buffer.subarray(28);
  const decipher = crypto.createDecipheriv('aes-256-gcm',getKey(),iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(data),decipher.final()]);
}
function encryptJson(value) { return encryptBuffer(Buffer.from(JSON.stringify(value),'utf8')).toString('base64'); }
function decryptJson(value) { return JSON.parse(decryptBuffer(Buffer.from(value,'base64')).toString('utf8')); }
function visitorDigest(id) { return crypto.createHash('sha256').update(String(id)).digest('hex'); }
module.exports = { encryptBuffer, decryptBuffer, encryptJson, decryptJson, visitorDigest };
