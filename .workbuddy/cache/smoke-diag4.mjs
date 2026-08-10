const BASE="http://localhost:3000";
function pc(res){const o={};const s=res.headers.getSetCookie?res.headers.getSetCookie():[];for(const c of s){const[p]=c.split(";");const i=p.indexOf("=");o[p.slice(0,i)]=p.slice(i+1);}return o;}
function ch(j){return Object.entries(j).map(([k,v])=>`${k}=${v}`).join("; ");}
const csrf=await fetch(`${BASE}/api/auth/csrf`);const cj=pc(csrf);const cj2=await csrf.json();
const login=await fetch(`${BASE}/api/auth/callback/credentials`,{method:"POST",headers:{cookie:ch(cj),"Content-Type":"application/x-www-form-urlencoded",Accept:"application/json"},body:new URLSearchParams({csrfToken:cj2.csrfToken,email:"admin@example.com",password:"admin123456",callbackUrl:`${BASE}/admin`,json:"true"}).toString(),redirect:"manual"});
Object.assign(cj,pc(login));
for (const path of ["/admin/works/new","/admin/articles/new","/admin/works","/admin/articles"]) {
  const r=await fetch(`${BASE}${path}`,{headers:{cookie:ch(cj)},redirect:"manual"});
  console.log(path, "=>", r.status);
}
// 抓 articles/[id] 完整 body 找错误
const list=await (await fetch(`${BASE}/api/v1/admin/articles`,{headers:{cookie:ch(cj)}})).json();
const id=list.data[0].id;
const t=await (await fetch(`${BASE}/admin/articles/${id}`,{headers:{cookie:ch(cj)},redirect:"manual"})).text();
const m=t.match(/error[^<]{0,200}/i);
console.log("body error match:", m?m[0]:"(none)");
console.log("body len:", t.length, "contains __next_error:", t.includes("__next_error__"));
