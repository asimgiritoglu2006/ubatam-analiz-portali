/**
 * OTURUM SERVİSİ — Giriş/kayıt isteklerini gönderir ve CSRF anahtarını saklar.
 * apiFetch: tüm API isteklerinde kullanılır; POST isteklerine CSRF anahtarını otomatik ekler.
 */
import { Role } from '../types';
export interface SessionUser { id: number; name: string; email: string; phone: string; institution: string; role: Role; accountRole: Role | 'admin'; }
// Sunucunun verdiği CSRF anahtarı burada tutulur (her girişte yenilenir)
let csrf = '';
// fetch() sarmalayıcısı: oturum çerezini gönderir, POST isteklerine CSRF başlığı ekler
export async function apiFetch(url: string, options: RequestInit = {}) {
  const headers = new Headers(options.headers);
  if (options.method && options.method !== 'GET') headers.set('X-CSRF-Token', csrf);
  return fetch(url, {...options, headers, credentials: 'same-origin'});
}
// Parametresiz çağrılırsa oturumdaki kullanıcıyı sorar; parametreyle giriş/kayıt/çıkış yapar
export async function sessionRequest(data?: Record<string, unknown>): Promise<SessionUser | null> {
  const response = await apiFetch('./api/auth.php', data ? {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(data)} : {});
  const result = await response.json();
  if (result.csrf) csrf = result.csrf;
  if (!response.ok || !result.success) throw new Error(result.error || 'Sunucuya ulaşılamadı.');
  return result.user;
}
