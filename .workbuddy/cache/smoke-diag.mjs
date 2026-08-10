const BASE = "http://localhost:3000";
function parseCookies(res){const o={};const sc=res.headers.getSetCookie?res.headers.getSetCookie():[];for(const c of sc){const[p]=c.split(";");const i=p.indexOf("=");o[p.slice(0,i)]=p.slice(i+1);}return o;}
function ch(j){return Object.entries(j).map(([k,v])=>`${k}=${v}`).join("; ");}
const csrf=await fetch(`${BASE}/api/auth/csrf`);const cj=parseCookies(csrf);const cj2=await csrf.json();
const login=await fetch(`${BASE}/api/auth/callback/credentials`,{method:"POST",headers:{cookie:ch(cj),"Content-Type":"application/x-www-form-urlencoded",Accept:"application/json"},body:new URLSearchParams({csrfToken:cj2.csrfToken,email:"admin@example.com",password:"admin123456",callbackUrl:`${BASE}/admin`,json:"true"}).toString(),redirect:"manual"});
Object.assign(cj,parseCookies(login));
const r=await fetch(`${BASE}/admin/articles/new`,{headers:{cookie:ch(cj)},redirect:"manual"});
console.log("STATUS",r.status);const t=await r.text();console.log(t.slice(0,2500));
