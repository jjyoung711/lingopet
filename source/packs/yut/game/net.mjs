// LingoPet 275: 서버 고르기 — 링고펫(Supabase 주소)이면 network-sb.mjs, 아니면 패키지의 체험 서버(network.mjs)
import { createNetwork as httpNetwork } from './network.mjs';
import { createNetwork as sbNetwork } from './network-sb.mjs';
export function createNetwork(options = {}) {
  const base = options.base ?? globalThis.LingoPetYut?.apiBase ?? '';
  return /\.supabase\.co/.test(String(base)) ? sbNetwork({ ...options, base }) : httpNetwork(options);
}
