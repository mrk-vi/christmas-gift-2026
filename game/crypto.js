// Gift encryption, used by the game and by scripts/make-gift.mjs.
//   260-bit random secret -> HKDF-SHA-512 -> AES-256-GCM (128-bit tag)
// Symmetric only: there is no public-key step (RSA, elliptic curves) for a quantum computer to break,
// and Grover's algorithm still leaves about 128 bits of security against a 256-bit key.
const ALPHABET = '0123456789ABCDEFGHJKMNPQRSTVWXYZ'; // Crockford base32: no I, L, O, U
const LENGTH = 52; // 5 bits each
const CONTEXT = new TextEncoder().encode('christmas-gift/v2');
const b64 = (bytes) => btoa(String.fromCharCode(...bytes));
const unb64 = (text) => Uint8Array.from(atob(text), (ch) => ch.charCodeAt(0));

export function newKey() {
  const raw = [...crypto.getRandomValues(new Uint8Array(LENGTH))].map((n) => ALPHABET[n & 31]).join('');
  return raw.match(/.{4}/g).join('-');
}
// Forgiving about case, separators and look-alike letters. Returns null if it cannot be a key.
export function normalizeKey(text) {
  const key = String(text).toUpperCase().replace(/[^0-9A-Z]/g, '').replace(/O/g, '0').replace(/[IL]/g, '1');
  return key.length === LENGTH && !key.includes('U') ? key : null;
}
async function aesKey(text, use) {
  const key = normalizeKey(text);
  if (!key) throw new Error('malformed key');
  const secret = await crypto.subtle.importKey('raw', new TextEncoder().encode(key), 'HKDF', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'HKDF', hash: 'SHA-512', salt: new Uint8Array(64), info: CONTEXT }, secret, { name: 'AES-GCM', length: 256 }, false, [use]);
}
export async function seal(gift, key) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  // padded, so the length of the secret does not show
  const plain = new TextEncoder().encode(JSON.stringify(gift).padEnd(1024));
  const data = await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: CONTEXT, tagLength: 128 }, await aesKey(key, 'encrypt'), plain);
  return { iv: b64(iv), data: b64(new Uint8Array(data)) };
}
// Throws when the key is wrong.
export async function open(sealed, key) {
  const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(sealed.iv), additionalData: CONTEXT, tagLength: 128 }, await aesKey(key, 'decrypt'), unb64(sealed.data));
  return JSON.parse(new TextDecoder().decode(plain));
}
