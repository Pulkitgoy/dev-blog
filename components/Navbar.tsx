import styles from './Navbar.module.css'
import Link from 'next/link'

export default function Navbar() {
  return (
    <nav className={styles.nav}>
      <div className={`container ${styles.inner}`}>
        <Link href="/" className={styles.logo}>
          <span className="text-gradient">Dev</span>Blog
        </Link>
        <div className={styles.links}>
          <Link href="/" className={styles.link}>Home</Link>
          <Link href="/blog" className={styles.link}>Articles</Link>
          <Link href="/admin" className={styles.cta}>Admin</Link>
        </div>
      </div>
    </nav>
  )
}
