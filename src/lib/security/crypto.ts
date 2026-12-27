import crypto from 'node:crypto';
const key = () => {
  const secret = process.env.APP_SECRET;
  if (!secret || secret.length < 32) throw new Error('Set APP_SECRET to at least 32 characters in .env.local.');
  return crypto.createHash('sha256').update(secret).digest();
};
export function encrypt(value: string): string { const iv = crypto.randomBytes(12); const cipher = crypto.createCipheriv('aes-256-gcm', key(), iv); const body = Buffer.concat([cipher.update(value, 'utf8'), cipher.final()]); return [iv, cipher.getAuthTag(), body].map(x => x.toString('base64url')).join('.'); }
export function decrypt(value: string): string { const [iv, tag, body] = value.split('.').map(x => Buffer.from(x, 'base64url')); const decipher = crypto.createDecipheriv('aes-256-gcm', key(), iv); decipher.setAuthTag(tag); return Buffer.concat([decipher.update(body), decipher.final()]).toString('utf8'); }
