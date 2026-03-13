import Link from 'next/link'
import styles from './PostCard.module.css'

interface Tag {
  tag: { id: string; name: string; slug: string }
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
  tags: Tag[]
}

export default function PostCard({ post }: { post: Post }) {
  const date = new Date(post.createdAt).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  })

  return (
    <article className={styles.card}>
      {post.coverImage && (
        <Link href={`/blog/${post.slug}`} className={styles.imageLink}>
          <div className={styles.imageWrapper}>
            <img src={post.coverImage} alt={post.title} className={styles.image} />
            <div className={styles.imageOverlay} />
          </div>
        </Link>
      )}
      <div className={styles.content}>
        {post.tags.length > 0 && (
          <div className={styles.tags}>
            {post.tags.slice(0, 2).map(({ tag }) => (
              <Link key={tag.id} href={`/blog?tag=${tag.slug}`}>
                <span className="badge badge-tag">{tag.name}</span>
              </Link>
            ))}
          </div>
        )}
        <Link href={`/blog/${post.slug}`}>
          <h3 className={styles.title}>{post.title}</h3>
        </Link>
        <p className={styles.excerpt}>{post.excerpt}</p>
        <div className={styles.meta}>
          <span className={styles.author}>{post.author.name}</span>
          <span className={styles.dot}>·</span>
          <time className={styles.date}>{date}</time>
          <span className={styles.dot}>·</span>
          <span className={styles.views}>{post.views} views</span>
        </div>
      </div>
    </article>
  )
}
