// 合言葉ゲート用: 共有ストア（npoint bin）の id を合言葉で暗号化／復号する。
// ページ（app.js）と同じ方式: key = SHA-256("hkmo-store-v1:" + 合言葉), AES-GCM(iv 12byte)。
//   暗号化: node store-id.mjs seal <合言葉> <bin id>   → app.js の GATE.hash / GATE.box に貼る値を出す
//   復号  : node store-id.mjs open <合言葉> <box>      → bin id を出す（box は app.js の GATE.box）
const { subtle } = globalThis.crypto;
const enc = new TextEncoder();
const norm = (s) => String(s).trim().normalize('NFC');
const hex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
const key = async (p) => subtle.importKey('raw', await subtle.digest('SHA-256', enc.encode('hkmo-store-v1:' + norm(p))), 'AES-GCM', false, ['encrypt', 'decrypt']);
const [mode, pass, val] = process.argv.slice(2);
if (mode === 'seal') {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = await subtle.encrypt({ name: 'AES-GCM', iv }, await key(pass), enc.encode(val));
  console.log('hash:', hex(await subtle.digest('SHA-256', enc.encode(norm(pass)))));
  console.log('box :', Buffer.from(iv).toString('base64') + '.' + Buffer.from(ct).toString('base64'));
} else if (mode === 'open') {
  const [iv, ct] = val.split('.').map((s) => Buffer.from(s, 'base64'));
  console.log(new TextDecoder().decode(await subtle.decrypt({ name: 'AES-GCM', iv }, await key(pass), ct)));
} else {
  console.log('usage: node store-id.mjs seal <合言葉> <bin id> | open <合言葉> <box>');
}
