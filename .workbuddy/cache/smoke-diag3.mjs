const BASE="http://localhost:3000";
function pc(res){const o={};const s=res.headers.getSetCookie?res.headers.getSetCookie():[];for(const c of s){const[p]=c.split(";");const i=p.indexOf("=");o[p.slice(0,i)]=p.slice(i+1);}return o;}
function ch(j){return Object.entries(j).map(([k,v])=>`${k}=${v}`).join("; ");}
const csrf=await fetch(`${BASE}/api/auth/csrf`);const cj=pc(csrf);const cj2=await csrf.json();
const login=await fetch(`${BASE}/api/auth/callback/credentials`,{method:"POST",headers:{cookie:ch(cj),"Content-Type":"application/x-www-form-urlencoded",Accept:"application/json"},body:new URLSearchParams({csrfToken:cj2.csrfToken,email:"admin@example.com",password:"admin123456",callbackUrl:`${BASE}/admin`,json:"true"}).toString(),redirect:"manual"});
Object.assign(cj,pc(login));
const list=await (await fetch(`${BASE}/api/v1/admin/articles`,{headers:{cookie:ch(cj)}})).json();
const id=list.data[0].id;
const det=await (await fetch(`${BASE}/api/v1/admin/articles/${id}`,{headers:{cookie:ch(cj)}})).json();
console.log("API detail found:", !!det.data, "title:", det.data?.title);
const pg=await fetch(`${BASE}/admin/articles/${id}`,{headers:{cookie:ch(cj)},redirect:"manual"});
const t=await pg.text();
console.log("PAGE status:", pg.status);
console.log("PAGE has 编辑:", t.includes("编辑:"), "has title input:", t.includes("adm-input"));
console.log("PAGE snippet:", t.slice(0, 300).replace(/\n/g," "));
