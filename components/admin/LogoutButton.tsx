'use client'
import { signOut } from 'next-auth/react'
import styles from './AdminLayout.module.css'

export default function LogoutButton() {
  return (
    <button onClick={() => signOut()} className={styles.logoutBtn}>
      Log Out
    </button>
  )
}
