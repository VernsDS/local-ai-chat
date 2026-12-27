import { describe, expect, it } from 'vitest';
import { decrypt, encrypt } from './crypto';
process.env.APP_SECRET = 'unit-test-secret-that-is-long-enough';
describe('credential encryption', () => { it('round trips a key without storing plaintext', () => { const value = 'Far_secret-key'; const encrypted = encrypt(value); expect(encrypted).not.toContain(value); expect(decrypt(encrypted)).toBe(value); }); });
