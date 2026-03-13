import { redirect } from 'next/navigation'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'
import { prisma } from '@/lib/prisma'
import AdminLayout from '@/components/admin/AdminLayout'
import Link from 'next/link'
import styles from './dashboard.module.css'

export default async function AdminDashboard() {
  const session = await getServerSession(authOptions)
  
  if (!session) {
    redirect('/admin/login')
  }

  // Get stats
  const [totalPosts, publishedPosts, totalTags, recentPosts] = await Promise.all([
    prisma.post.count(),
    prisma.post.count({ where: { status: 'PUBLISHED' } }),
    prisma.tag.count(),
    prisma.post.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      select: { id: true, title: true, status: true, createdAt: true, views: true }
    })
  ])

  return (
    <AdminLayout>
      <div className={styles.header}>
        <h1>Dashboard</h1>
        <p>Welcome back, {(session.user as any)?.name}</p>
      </div>

      <div className={styles.statsGrid}>
        <div className={`card ${styles.statCard}`}>
          <h3>Total Posts</h3>
          <p className={styles.statNum}>{totalPosts}</p>
        </div>
        <div className={`card ${styles.statCard}`}>
          <h3>Published</h3>
          <p className={styles.statNum}>{publishedPosts}</p>
        </div>
        <div className={`card ${styles.statCard}`}>
          <h3>Drafts</h3>
          <p className={styles.statNum}>{totalPosts - publishedPosts}</p>
        </div>
        <div className={`card ${styles.statCard}`}>
          <h3>Tags</h3>
          <p className={styles.statNum}>{totalTags}</p>
        </div>
      </div>

      <div className={styles.recentSection}>
        <div className={styles.recentHeader}>
          <h2>Recent Posts</h2>
          <Link href="/admin/posts" className="btn btn-secondary btn-sm">View All</Link>
        </div>
        
        <div className={`card ${styles.tableCard}`}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Title</th>
                <th>Status</th>
                <th>Date</th>
                <th>Views</th>
              </tr>
            </thead>
            <tbody>
              {recentPosts.map(post => (
                <tr key={post.id}>
                  <td className={styles.titleCell}>{post.title}</td>
                  <td>
                    <span className={`badge ${post.status === 'PUBLISHED' ? 'badge-published' : 'badge-draft'}`}>
                      {post.status}
                    </span>
                  </td>
                  <td className={styles.dateCell}>
                    {new Date(post.createdAt).toLocaleDateString()}
                  </td>
                  <td className={styles.viewsCell}>{post.views}</td>
                </tr>
              ))}
              {recentPosts.length === 0 && (
                <tr>
                  <td colSpan={4} className={styles.emptyCell}>No posts found</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </AdminLayout>
  )
}
