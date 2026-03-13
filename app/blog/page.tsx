'use client'
import { useState, useEffect, Suspense } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import Navbar from '@/components/Navbar'
import PostCard from '@/components/PostCard'
import styles from './page.module.css'
import Link from 'next/link'

interface Tag {
  id: string
  name: string
  slug: string
  postCount: number
}

interface Post {
  id: string
  title: string
  slug: string
  excerpt: string
  coverImage?: string | null
  status: string
  createdAt: string
  views: number
  author: { name: string }
  tags: { tag: Tag }[]
}

function BlogContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const activeTag = searchParams.get('tag') || ''
  const searchQuery = searchParams.get('search') || ''

  const [posts, setPosts] = useState<Post[]>([])
  const [tags, setTags] = useState<Tag[]>([])
  const [total, setTotal] = useState(0)
  const [search, setSearch] = useState(searchQuery)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const params = new URLSearchParams()
    if (activeTag) params.set('tag', activeTag)
    if (searchQuery) params.set('search', searchQuery)

    fetch(`/api/posts?${params.toString()}`)
      .then((r) => r.json())
      .then((data) => {
        setPosts(data.posts || [])
        setTotal(data.total || 0)
        setLoading(false)
      })

    fetch('/api/tags').then((r) => r.json()).then(setTags)
  }, [activeTag, searchQuery])

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    const params = new URLSearchParams()
    if (activeTag) params.set('tag', activeTag)
    if (search) params.set('search', search)
    router.push(`/blog?${params.toString()}`)
  }

  return (
    <>
      <Navbar />
      <main className={styles.main}>
        <div className="container">
          <div className={styles.header}>
            <h1>All Articles</h1>
            <p>{total} posts published</p>
          </div>

          {/* Search */}
          <form onSubmit={handleSearch} className={styles.searchForm}>
            <input
              type="text"
              className="form-input"
              placeholder="Search articles..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <button type="submit" className="btn btn-primary">Search</button>
          </form>

          {/* Tags Filter */}
          <div className={styles.tagsFilter}>
            <Link href="/blog">
              <span className={`badge badge-tag ${!activeTag ? 'active' : ''}`}>All</span>
            </Link>
            {tags.map((tag) => (
              <Link key={tag.id} href={`/blog?tag=${tag.slug}`}>
                <span className={`badge badge-tag ${activeTag === tag.slug ? 'active' : ''}`}>
                  {tag.name}
                  <span className={styles.tagCount}>{tag.postCount}</span>
                </span>
              </Link>
            ))}
          </div>

          {/* Posts */}
          {loading ? (
            <div className={styles.loading}>
              <div className="spinner" />
            </div>
          ) : posts.length > 0 ? (
            <div className="posts-grid animate-fade-in">
              {posts.map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>
          ) : (
            <div className={styles.empty}>
              <h3>No posts found</h3>
              <p>Try a different search term or tag.</p>
              <Link href="/blog" className="btn btn-secondary" style={{ marginTop: '16px' }}>
                Clear filters
              </Link>
            </div>
          )}
        </div>
      </main>
    </>
  )
}

export default function BlogPage() {
  return (
    <Suspense>
      <BlogContent />
    </Suspense>
  )
}
