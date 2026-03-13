import { prisma } from '@/lib/prisma'
import Navbar from '@/components/Navbar'
import PostCard from '@/components/PostCard'
import Link from 'next/link'
import styles from './page.module.css'

async function getFeaturedPosts() {
  return prisma.post.findMany({
    where: { status: 'PUBLISHED' },
    include: {
      author: { select: { name: true } },
      tags: { include: { tag: true } },
    },
    orderBy: { createdAt: 'desc' },
    take: 6,
  })
}

async function getTags() {
  return prisma.tag.findMany({ orderBy: { name: 'asc' } })
}

export default async function HomePage() {
  const [posts, tags] = await Promise.all([getFeaturedPosts(), getTags()])

  return (
    <>
      <Navbar />
      <main>
        {/* Hero */}
        <section className={styles.hero}>
          <div className={`container ${styles.heroInner}`}>
            <div className={styles.heroLabel}>
              <span className={styles.dot} />
              Modern Web Development
            </div>
            <h1 className={styles.heroTitle}>
              Ideas that shape the
              <br />
              <span className="text-gradient">digital world</span>
            </h1>
            <p className={styles.heroSub}>
              Deep dives into programming, design, and cutting-edge technology.
              Written by developers for developers.
            </p>
            <div className={styles.heroCtas}>
              <Link href="/blog" className="btn btn-primary">
                Explore Articles
              </Link>
              <Link href="/admin" className="btn btn-secondary">
                Admin Panel
              </Link>
            </div>
            <div className={styles.heroStats}>
              <div className={styles.stat}>
                <span className={styles.statNum}>{posts.length}+</span>
                <span className={styles.statLabel}>Articles</span>
              </div>
              <div className={styles.statDivider} />
              <div className={styles.stat}>
                <span className={styles.statNum}>{tags.length}</span>
                <span className={styles.statLabel}>Topics</span>
              </div>
              <div className={styles.statDivider} />
              <div className={styles.stat}>
                <span className={styles.statNum}>1</span>
                <span className={styles.statLabel}>Author</span>
              </div>
            </div>
          </div>
          <div className={styles.heroBg} />
        </section>

        {/* Tags */}
        {tags.length > 0 && (
          <section className={styles.tagsSection}>
            <div className="container">
              <div className={styles.tagsRow}>
                {tags.map((tag) => (
                  <Link key={tag.id} href={`/blog?tag=${tag.slug}`}>
                    <span className="badge badge-tag">{tag.name}</span>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Posts Grid */}
        <section className={styles.postsSection}>
          <div className="container">
            <div className={styles.sectionHeader}>
              <h2>Latest Articles</h2>
              <Link href="/blog" className={styles.viewAll}>
                View all →
              </Link>
            </div>
            {posts.length > 0 ? (
              <div className="posts-grid animate-fade-in">
                {posts.map((post) => (
                  <PostCard key={post.id} post={post as any} />
                ))}
              </div>
            ) : (
              <div className={styles.empty}>
                <p>No posts published yet. <Link href="/admin">Create one →</Link></p>
              </div>
            )}
          </div>
        </section>
      </main>

      <footer className={styles.footer}>
        <div className="container">
          <p>© 2024 DevBlog — Built with Next.js &amp; Prisma</p>
        </div>
      </footer>
    </>
  )
}
