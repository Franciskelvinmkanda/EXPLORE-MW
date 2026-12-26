const API_BASE=((import.meta as any).env?.VITE_API_BASE_URL as string|undefined)?.replace(/\/$/,'')||'/api/v1';
let csrf='';
export async function api<T>(path:string,options:RequestInit={}):Promise<T>{
 const method=(options.method||'GET').toUpperCase();
 if(!['GET','HEAD','OPTIONS'].includes(method)){const response=await fetch(`${API_BASE}/auth/csrf/`,{credentials:'include'});if(response.ok){const payload=await response.json();csrf=payload.csrfToken||'';}}
 const headers=new Headers(options.headers); if(options.body&&!headers.has('Content-Type')) headers.set('Content-Type','application/json'); if(csrf&&!['GET','HEAD','OPTIONS'].includes(method)) headers.set('X-CSRFToken',csrf);
 const response=await fetch(`${API_BASE}${path}`,{...options,headers,credentials:'include'});
 if(!response.ok){let message=`Request failed (${response.status})`;try{const body=await response.json();message=body.detail||body.message||JSON.stringify(body);}catch{} throw new Error(message);}
 if(response.status===204) return undefined as T;
 return response.json() as Promise<T>;
}
