import { PrismaClient } from '@prisma/client';
const BASE = "http://localhost:3000";
function pc(res){const o={};const s=res.headers.getSetCookie?res.headers.getSetCookie():[];for(const c of s){const[p]=c.split(";");const i=p.indexOf("=");o[p.slice(0,i)]=p.slice(i+1);}return o;}
function ch(j){return Object.entries(j).map(([k,v])=>`${k}=${v}`).join("; ");}
const results=[];
const rec=(n,p,d="")=>{results.push(p);console.log(`${p?"PASS":"FAIL"}  ${n}${d?"  — "+d:""}`);};

const csrf=await fetch(`${BASE}/api/auth/csrf`);const cj=pc(csrf);const cj2=await csrf.json();
const login=await fetch(`${BASE}/api/auth/callback/credentials`,{method:"POST",headers:{cookie:ch(cj),"Content-Type":"application/x-www-form-urlencoded",Accept:"application/json"},body:new URLSearchParams({csrfToken:cj2.csrfToken,email:"admin@example.com",password:"admin123456",callbackUrl:`${BASE}/admin`,json:"true"}).toString(),redirect:"manual"});
Object.assign(cj,pc(login));
const auth=ch(cj);

// 取一条种子动态做绑定校验
const list=await (await fetch(`${BASE}/api/v1/admin/articles`,{headers:{cookie:auth}})).json();
const a=list.data[0];
const pg=await fetch(`${BASE}/admin/articles/${a.id}`,{headers:{cookie:auth},redirect:"manual"});
const pt=await pg.text();
rec("编辑页渲染 200", pg.status===200, `status=${pg.status}`);
rec("编辑页回填标题", pt.includes(a.title), `title=${a.title.slice(0,12)}…`);
rec("编辑页回填摘要(textarea)", pt.includes("adm-textarea") && pt.includes(a.summary.slice(0,10)), "");

// 前台详情页(对存量内容应直接反映, 非 ISR 新内容场景)
const det=await fetch(`${BASE}/articles/${a.id}`,{redirect:"manual"});
const dt=await det.text();
rec("前台详情页 200", det.status===200, `status=${det.status}`);
rec("前台详情含标题/来源", dt.includes(a.title) && dt.includes(a.source), "");

// 清理冒烟遗留(软删的 SMOKE 文章 → 硬删)
const p=new PrismaClient();
const del=await p.article.deleteMany({ where: { title: { startsWith: "冒烟测试动态 SMOKE" } } });
console.log(`硬删冒烟遗留: ${del.count} 条`);
const total=await p.article.count();
console.log(`当前动态总数: ${total} (含软删)`);
await p.$disconnect();

const failed=results.filter(x=>!x).length;
console.log(`\n==== 验证: ${results.length-failed}/${results.length} 通过 ====`);
process.exit(failed?1:0);
