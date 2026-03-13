import Link from 'next/link'
import { ReactNode } from 'react'
import styles from './AdminLayout.module.css'
import LogoutButton from './LogoutButton'

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div className={styles.container}>
      <aside className={styles.sidebar}>
        <div className={styles.logo}>
          <span className="text-gradient">Dev</span>CMS
        </div>
        <nav className={styles.nav}>
          <Link href="/admin" className={styles.link}>Dashboard</Link>
          <Link href="/admin/posts" className={styles.link}>Posts</Link>
          <Link href="/admin/tags" className={styles.link}>Tags</Link>
          <div className={styles.divider} />
          <Link href="/" className={styles.link}>View Site ↗</Link>
          <LogoutButton />
        </nav>
      </aside>
      <main className={styles.main}>
        {children}
      </main>
    </div>
  )
}
