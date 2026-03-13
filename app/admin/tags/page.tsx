'use client'
import { useState, useEffect } from 'react'
import AdminLayout from '@/components/admin/AdminLayout'
import styles from './tags.module.css'

interface Tag {
  id: string
  name: string
  slug: string
  postCount?: number
}

export default function AdminTagsPage() {
  const [tags, setTags] = useState<Tag[]>([])
  const [loading, setLoading] = useState(true)
  const [name, setName] = useState('')
  const [saving, setSaving] = useState(false)

  const fetchTags = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/tags')
      const data = await res.json()
      setTags(data || [])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchTags()
  }, [])

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return

    setSaving(true)
    try {
      const res = await fetch('/api/tags', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name })
      })
      if (!res.ok) throw new Error('Failed to create tag')
      
      setName('')
      fetchTags()
    } catch (err) {
      alert('Error creating tag')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: string, tagName: string) => {
    if (!confirm(`Are you sure you want to delete the tag "${tagName}"?`)) return

    try {
      const res = await fetch(`/api/tags?id=${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error('Failed to delete')
      fetchTags()
    } catch (err) {
      alert('Error deleting tag')
    }
  }

  return (
    <AdminLayout>
      <div className={styles.header}>
        <div>
          <h1>Tags Manager</h1>
          <p>Organize your posts with custom tags</p>
        </div>
      </div>

      <div className={styles.grid}>
        <div className={`card ${styles.formCard}`}>
          <h3>Create New Tag</h3>
          <form onSubmit={handleCreate} className={styles.form}>
            <div className="form-group" style={{ marginBottom: 'var(--space-4)' }}>
              <label className="form-label" htmlFor="name">Tag Name</label>
              <input
                id="name"
                className="form-input"
                placeholder="e.g. Technology"
                value={name}
                onChange={e => setName(e.target.value)}
                required
              />
            </div>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Creating...' : 'Create Tag'}
            </button>
          </form>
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
                  <th>Name</th>
                  <th>Slug</th>
                  <th>Posts</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {tags.map((tag) => (
                  <tr key={tag.id}>
                    <td className={styles.nameCell}>
                      <span className="badge badge-tag">{tag.name}</span>
                    </td>
                    <td className={styles.slugCell}>{tag.slug}</td>
                    <td className={styles.countCell}>{tag.postCount || 0}</td>
                    <td>
                      <button 
                        onClick={() => handleDelete(tag.id, tag.name)}
                        className={styles.deleteBtn}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
                {tags.length === 0 && (
                  <tr>
                    <td colSpan={4} className={styles.emptyCell}>No tags found</td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </AdminLayout>
  )
}
