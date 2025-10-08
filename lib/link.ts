
async function sha256Bytes(str: string): Promise<Uint8Array> {
  const enc = new TextEncoder();
  const data = enc.encode(str);
  const hashBuf = await crypto.subtle.digest('SHA-256', data);
  return new Uint8Array(hashBuf);
}

function base64UrlEncode(bytes: Uint8Array): string {
  const b64 = btoa(String.fromCharCode(...bytes));
  return b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlDecode(s: string): Uint8Array {
  s = s.replace(/-/g, '+').replace(/_/g, '/');
  const pad = s.length % 4;
  if (pad) {
    s += '='.repeat(4 - pad);
  }
  const bin = atob(s);
  const arr = new Uint8Array(bin.length);
  for(let i = 0; i < bin.length; i++) {
    arr[i] = bin.charCodeAt(i);
  }
  return arr;
}

export async function encodePathWithVaultId(vaultId: string, relPath: string): Promise<string> {
  const key = await sha256Bytes(vaultId);
  const enc = new TextEncoder();
  const p = enc.encode(relPath);
  const x = new Uint8Array(p.length);
  for (let i = 0; i < p.length; i++) {
    x[i] = p[i] ^ key[i % key.length];
  }
  return base64UrlEncode(x);
}

export async function decodePathWithVaultId(vaultId: string, encoded: string): Promise<string> {
  const key = await sha256Bytes(vaultId);
  const x = base64UrlDecode(encoded);
  const p = new Uint8Array(x.length);
  for (let i = 0; i < x.length; i++) {
    p[i] = x[i] ^ key[i % key.length];
  }
  const dec = new TextDecoder();
  return dec.decode(p);
}

export function generateLink(vaultId: string, encodedPath: string): string {
    const base = window.location.origin + window.location.pathname;
    return `${base}#/${vaultId}/${encodedPath}`;
}
