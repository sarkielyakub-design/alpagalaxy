const BASE = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1').replace(/\/$/, '');
export function getToken(){ if(typeof window==='undefined') return null; return localStorage.getItem('admin_token'); }
export function clearToken(){ if(typeof window!=='undefined') localStorage.removeItem('admin_token'); }
export async function api<T>(path:string, init:RequestInit={}) : Promise<T>{
  const token=getToken();
  const headers=new Headers(init.headers);
  headers.set('Accept','application/json');
  if(init.body && !headers.has('Content-Type')) headers.set('Content-Type','application/json');
  if(token) headers.set('Authorization',`Bearer ${token}`);
  const res=await fetch(`${BASE}${path}`,{...init,headers,cache:'no-store'});
  if(res.status===401){ clearToken(); if(typeof window!=='undefined') window.location.href='/login'; }
  const text=await res.text();
  let data:unknown=null; try{ data=text?JSON.parse(text):null }catch{ data=text }
  if(!res.ok){ const msg=typeof data==='object'&&data&&'detail' in data ? String((data as {detail:unknown}).detail) : `Request failed (${res.status})`; throw new Error(msg); }
  return data as T;
}
export const q=(params:Record<string,string|number|undefined|null>)=>{const p=new URLSearchParams(); Object.entries(params).forEach(([k,v])=>{if(v!==undefined&&v!==null&&String(v)!=='')p.set(k,String(v))}); const s=p.toString(); return s?`?${s}`:''};
