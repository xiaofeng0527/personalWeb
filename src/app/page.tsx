import { unstable_cache } from "next/cache";
import { prisma } from "@/lib/db";
import { parseProfile, toWorkDTO, groupSkills } from "@/lib/serialize";
import HeroCard from "@/components/home/HeroCard";
import StatsGrid from "@/components/home/StatsGrid";
import Timeline from "@/components/home/Timeline";
import RadarSkills from "@/components/home/RadarSkills";
import WorksCoverFlow from "@/components/home/WorksCoverFlow";
import ArticlesLead from "@/components/home/ArticlesLead";
import ReviewGrid from "@/components/home/ReviewGrid";
import Footer from "@/components/home/Footer";

export const revalidate = 60;

// 作品列表走标签缓存：后台任意作品增删改都 revalidateTag("works") 即时失效，
// 软删除后前台不再有 60s 缓存窗口（根治旧 #2.1 缓存盲区）。
const getHomeWorks = unstable_cache(
  () =>
    prisma.work.findMany({
      where: { visible: true, deletedAt: null },
      orderBy: { sortOrder: "asc" },
    }),
  ["home-works"],
  { tags: ["works"] },
);

export default async function HomePage() {
  const [profileRow, worksRow, reviewsRow, skillsRow, articlesCount, latestArticles] =
    await Promise.all([
      prisma.profile.findFirst(),
      getHomeWorks(),
      prisma.review.findMany({
        where: { visible: true, deletedAt: null },
        orderBy: { createdAt: "desc" },
      }),
      prisma.skill.findMany({ where: { deletedAt: null }, orderBy: { sortOrder: "asc" } }),
      prisma.article.count({ where: { visible: true, deletedAt: null } }),
      prisma.article.findMany({
        where: { visible: true, deletedAt: null },
        orderBy: { publishedAt: "desc" },
        take: 3,
        select: {
          id: true,
          title: true,
          source: true,
          sourceUrl: true,
          summary: true,
          kind: true,
          category: true,
          likes: true,
          publishedAt: true,
        },
      }),
    ]);

  if (!profileRow) {
    return (
      <main className="wrap" style={{ paddingTop: 160, minHeight: "60vh" }}>
        <div className="hero-card">
          <h1 className="hero-name">站点内容待初始化</h1>
          <p className="hero-tagline">
            数据库中还没有个人资料，请运行 seed 或登录后台录入。
          </p>
        </div>
      </main>
    );
  }

  const profile = parseProfile(profileRow);
  const works = worksRow.map(toWorkDTO);
  const reviews = reviewsRow;
  const skills = skillsRow.map((s) => ({ name: s.name, category: s.category, level: s.level }));
  const skillGroups = groupSkills(skills);

  // Hero 标签行：取 level>=4 的技能（最多 8），内容驱动，非写死
  const heroTags = skills
    .filter((s) => s.level >= 4)
    .slice(0, 8)
    .map((s) => s.name);

  return (
    <main>
      {/* 1. Hero */}
      <section id="home" className="hero">
        <div className="wrap">
          <HeroCard
            title={profile.heroTitle}
            subtitle={profile.heroSubtitle}
            status={profile.heroStatus}
            bio={profile.bio}
            tags={heroTags}
          />
        </div>
      </section>

      {/* 2. 核心数据看板 */}
      <section id="stats" className="section">
        <div className="wrap">
          <StatsGrid stats={profile.stats} />
        </div>
      </section>

      {/* 3. 项目精选 Cover Flow */}
      <section id="works" className="section">
        <div className="wrap">
          <div className="works-header">
            <div className="sec-head" style={{ marginBottom: 0 }}>
              <div className="sec-index">03 / 项目</div>
              <h2 className="sec-title">精选项目</h2>
            </div>
            <span className="works-hint">← 拖拽 / 点击箭头切换 →</span>
          </div>
          <WorksCoverFlow works={works} />
        </div>
      </section>

      {/* 4. 推荐评价 */}
      <section id="reco" className="section">
        <div className="wrap">
          <div className="sec-head">
            <div className="sec-index">04 / 评价</div>
            <h2 className="sec-title">他们怎么说</h2>
            <p className="sec-desc">来自合作过的同事与负责人。</p>
          </div>
          <ReviewGrid reviews={reviews} />
        </div>
      </section>

      {/* 5. 时间倒序经历 */}
      <section id="exp" className="section">
        <div className="wrap">
          <div className="sec-head">
            <div className="sec-index">05 / 经历</div>
            <h2 className="sec-title">职业时间轴</h2>
            <p className="sec-desc">从初级到主导落地，每一步都在把能力变成结果。</p>
          </div>
          <Timeline items={profile.experiences} />
        </div>
      </section>

      {/* 6. 技能雷达 + 技术栈墙 */}
      <section id="skills" className="section">
        <div className="wrap">
          <div className="sec-head">
            <div className="sec-index">06 / 技能</div>
            <h2 className="sec-title">能力模型 & 技术栈</h2>
            <p className="sec-desc">六维能力雷达，加上常用技术栈一览。</p>
          </div>
          <RadarSkills radar={profile.radar} skillGroups={skillGroups} />
        </div>
      </section>

      {/* 7. 动态引导 */}
      <section id="dyn" className="section">
        <div className="wrap">
          <ArticlesLead articles={latestArticles} total={articlesCount} />
        </div>
      </section>

      <Footer
        name={profile.heroTitle}
        subtitle={profile.heroSubtitle}
        email={profile.contacts.email}
        github={profile.contacts.github}
      />
    </main>
  );
}
