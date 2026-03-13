import { Suspense } from 'react'
import { prisma } from '@/lib/prisma'
import { notFound } from 'next/navigation'
import Navbar from '@/components/Navbar'
import Link from 'next/link'
import styles from './post.module.css'
import DOMPurify from 'dompurify'
import { JSDOM } from 'jsdom'

// Force dynamic generation for single post view due to views increment
export const revalidate = 0;

export default async function SinglePostPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const resolvedParams = await params;
  
  // We can't fetch using /api from server component in build time easily
  // So we just use Prisma directly
  const post = await prisma.post.findFirst({
    where: { slug: resolvedParams.slug },
    include: {
      author: { select: { name: true } },
      tags: { include: { tag: true } },
    },
  })

  // We only increment views if PUBLISHED, but allow DRAFT view
  if (!post) {
    notFound()
  }

  if (post.status === 'PUBLISHED') {
     await prisma.post.update({
        where: { id: post.id },
        data: { views: { increment: 1 } },
     })
  }

  const date = new Date(post.createdAt).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  })

  // Clean HTML from Rich Text Editor to prevent XSS
  const window = new JSDOM('').window
  const purify = DOMPurify(window as unknown as Window & typeof globalThis)
  const cleanHtml = purify.sanitize(post.content)

  return (
    <>
      <Navbar />
      <main className={styles.main}>
        <article className="container-narrow animate-fade-in">
          <header className={styles.header}>
            <div className={styles.meta}>
              <span className={styles.author}>{post.author.name}</span>
              <span className={styles.dot}>·</span>
              <time className={styles.date}>{date}</time>
              <span className={styles.dot}>·</span>
              <span className={styles.views}>{post.views + 1} views</span>
            </div>
            
            <h1 className={styles.title}>{post.title}</h1>
            
            {post.tags.length > 0 && (
              <div className={styles.tags}>
                {post.tags.map(({ tag }: { tag: { id: string, slug: string, name: string } }) => (
                  <Link key={tag.id} href={`/blog?tag=${tag.slug}`}>
                    <span className="badge badge-tag">{tag.name}</span>
                  </Link>
                ))}
              </div>
            )}
          </header>

          {post.coverImage && (
            <div className={styles.coverImage}>
              <img src={post.coverImage} alt={post.title} />
            </div>
          )}

          <div 
            className={`prose ${styles.content}`}
            dangerouslySetInnerHTML={{ __html: cleanHtml }}
          />

          <footer className={styles.footer}>
            <div className={styles.share}>
              <p>Share this article:</p>
              <div className={styles.shareLinks}>
                <a href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(post.title)}&url=URL`} target="_blank" rel="noopener noreferrer">Twitter</a>
                <a href={`https://www.linkedin.com/sharing/share-offsite/?url=URL`} target="_blank" rel="noopener noreferrer">LinkedIn</a>
              </div>
            </div>
            <div className={styles.authorBox}>
              <div className={styles.authorAvatar}>
                {post.author.name.charAt(0)}
              </div>
              <div className={styles.authorInfo}>
                <h4>Written by {post.author.name}</h4>
                <p>Developer and writer sharing thoughts on modern web development.</p>
              </div>
            </div>
          </footer>
        </article>
      </main>
    </>
  )
}
