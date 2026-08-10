import { PrismaClient } from '@prisma/client';
const p = new PrismaClient();
const d = await p.article.deleteMany({ where: { title: { startsWith: '冒烟测试动态 SMOKE' } } });
const t = await p.article.count();
console.log('hard-deleted SMOKE:', d.count, '| total articles now:', t);
await p.$disconnect();
