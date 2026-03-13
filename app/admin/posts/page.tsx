'use client'
import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import AdminLayout from '@/components/admin/AdminLayout'
import Link from 'next/link'
import styles from './posts.module.css'

interface Post {
  id: string
  title: string
  status: string
  createdAt: string
  views: number
}

export default function AdminPostsPage() {
  const { data: session } = useSession()
  const [posts, setPosts] = useState<Post[]>([])
  const [loading, setLoading] = useState(true)

  const userId = (session?.user as { id?: string })?.id

  const fetchPosts = async () => {
    if (!userId) return
    setLoading(true)
    try {
      const res = await fetch(`/api/posts?all=true&authorId=${userId}`)
      const data = await res.json()
      setPosts(data.posts || [])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchPosts()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId])

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Are you sure you want to delete "${title}"?`)) return
    try {
      const res = await fetch(`/api/posts/${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error('Failed to delete')
      await fetchPosts()
    } catch {
      alert('Error deleting post')
    }
  }

  return (
    <AdminLayout>
      <div className={styles.header}>
        <div>
          <h1>My Posts</h1>
          <p>Create, edit, and manage your blog posts</p>
        </div>
        <Link href="/admin/posts/new" className="btn btn-primary">
          + New Post
        </Link>
      </div>

      <div className={`card ${styles.tableCard}`}>
        {loading ? (
          <div className={styles.loading}>
            <div className="spinner" />
          </div>
        ) : (
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Title</th>
                <th>Status</th>
                <th>Date</th>
                <th>Views</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {posts.map((post) => (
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
                  <td className={styles.actionsCell}>
                    <Link href={`/admin/posts/${post.id}/edit`} className={styles.editBtn}>
                      Edit
                    </Link>
                    <button
                      onClick={() => handleDelete(post.id, post.title)}
                      className={styles.deleteBtn}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
              {posts.length === 0 && (
                <tr>
                  <td colSpan={5} className={styles.emptyCell}>
                    <p>No posts yet.</p>
                    <Link href="/admin/posts/new" className="btn btn-secondary btn-sm" style={{marginTop: '12px'}}>
                      Create your first post
                    </Link>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>
    </AdminLayout>
  )
}
