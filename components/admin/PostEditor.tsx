'use client'
import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import dynamic from 'next/dynamic'
import Link from 'next/link'
import AdminLayout from '@/components/admin/AdminLayout'
import styles from './editor.module.css'
import 'react-quill-new/dist/quill.snow.css'

// Dynamically import ReactQuill to avoid SSR issues (react-quill-new is React 19 compatible)
const ReactQuill = dynamic(() => import('react-quill-new'), { ssr: false })

interface Tag {
  id: string
  name: string
  slug: string
}

export default function PostEditor({ params }: { params?: { id: string } }) {
  const router = useRouter()
  const isEdit = !!params?.id
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [loading, setLoading] = useState(isEdit)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState('')
  const [tags, setTags] = useState<Tag[]>([])

  // Form state
  const [title, setTitle] = useState('')
  const [excerpt, setExcerpt] = useState('')
  const [content, setContent] = useState('')
  const [coverImage, setCoverImage] = useState('')
  const [status, setStatus] = useState('DRAFT')
  const [selectedTags, setSelectedTags] = useState<string[]>([])

  useEffect(() => {
    fetch('/api/tags')
      .then(res => res.json())
      .then(data => setTags(data || []))

    if (isEdit) {
      fetch(`/api/posts/${params!.id}`)
        .then(res => res.json())
        .then(data => {
          setTitle(data.title)
          setExcerpt(data.excerpt)
          setContent(data.content)
          setCoverImage(data.coverImage || '')
          setStatus(data.status)
          setSelectedTags(data.tags.map((t: { tag: { id: string } }) => t.tag.id))
          setLoading(false)
        })
    }
  }, [isEdit, params])

  const toggleTag = (tagId: string) => {
    setSelectedTags(prev =>
      prev.includes(tagId)
        ? prev.filter(id => id !== tagId)
        : [...prev, tagId]
    )
  }

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setUploading(true)
    setUploadError('')

    const formData = new FormData()
    formData.append('file', file)

    try {
      const res = await fetch('/api/upload', { method: 'POST', body: formData })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Upload failed')
      setCoverImage(data.url)
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Upload failed'
      setUploadError(msg)
    } finally {
      setUploading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)

    try {
      const url = isEdit ? `/api/posts/${params!.id}` : '/api/posts'
      const method = isEdit ? 'PUT' : 'POST'

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, excerpt, content, coverImage, status, tagIds: selectedTags })
      })

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || 'Failed to save')
      }

      router.push('/admin/posts')
      router.refresh()
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error saving post'
      alert(msg)
      setSaving(false)
    }
  }

  const modules = {
    toolbar: [
      [{ 'header': [2, 3, false] }],
      ['bold', 'italic', 'underline', 'strike', 'blockquote'],
      [{'list': 'ordered'}, {'list': 'bullet'}],
      ['link', 'image', 'code-block'],
      ['clean']
    ],
  }

  if (loading) return <AdminLayout><div className="spinner" style={{margin:'100px auto'}} /></AdminLayout>

  return (
    <AdminLayout>
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <Link href="/admin/posts" className={styles.backLink}>← Back</Link>
          <h1>{isEdit ? 'Edit Post' : 'New Post'}</h1>
        </div>
        <button
          onClick={handleSubmit}
          disabled={saving}
          className="btn btn-primary"
        >
          {saving ? 'Saving...' : (status === 'PUBLISHED' ? 'Publish' : 'Save Draft')}
        </button>
      </div>

      <div className={styles.grid}>
        <div className={styles.mainCol}>
          <div className="card" style={{padding: 'var(--space-6)', marginBottom: 'var(--space-6)'}}>
            <div className="form-group">
              <label className="form-label" htmlFor="title">Title</label>
              <input
                id="title"
                className="form-input"
                style={{ fontSize: '1.25rem', fontWeight: 600 }}
                placeholder="Post title..."
                value={title}
                onChange={e => setTitle(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="excerpt">Excerpt / Summary</label>
              <textarea
                id="excerpt"
                className="form-textarea"
                style={{ minHeight: '80px' }}
                placeholder="Brief summary of the post..."
                value={excerpt}
                onChange={e => setExcerpt(e.target.value)}
              />
            </div>
          </div>

          <div className={`card ${styles.editorCard}`}>
            <label className="form-label" style={{marginBottom: 'var(--space-2)', display: 'block'}}>Content</label>
            <div className={styles.quillWrapper}>
              <ReactQuill
                theme="snow"
                value={content}
                onChange={setContent}
                modules={modules}
                placeholder="Write your story here..."
              />
            </div>
          </div>
        </div>

        <div className={styles.sideCol}>
          <div className="card" style={{padding: 'var(--space-5)', marginBottom: 'var(--space-6)'}}>
            <h3 className={styles.sideTitle}>Publishing</h3>
            <div className="form-group">
              <label className="form-label">Status</label>
              <select
                className="form-select"
                value={status}
                onChange={e => setStatus(e.target.value)}
              >
                <option value="DRAFT">Draft</option>
                <option value="PUBLISHED">Published</option>
              </select>
            </div>
          </div>

          <div className="card" style={{padding: 'var(--space-5)', marginBottom: 'var(--space-6)'}}>
            <h3 className={styles.sideTitle}>Cover Image</h3>

            {/* File Upload */}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              style={{ display: 'none' }}
              onChange={handleImageUpload}
            />
            <button
              type="button"
              className="btn btn-secondary"
              style={{ width: '100%', marginBottom: 'var(--space-3)' }}
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
            >
              {uploading ? '⏳ Uploading...' : '📁 Upload Image'}
            </button>

            {uploadError && (
              <div className="alert alert-error" style={{marginBottom: 'var(--space-3)'}}>
                {uploadError}
              </div>
            )}

            {/* Or paste URL directly */}
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" style={{ fontSize: '0.8rem' }}>Or paste image URL</label>
              <input
                className="form-input"
                placeholder="https://..."
                value={coverImage}
                onChange={e => setCoverImage(e.target.value)}
              />
            </div>

            {coverImage && (
              <div style={{ marginTop: 'var(--space-3)', position: 'relative' }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={coverImage} alt="Cover preview" className={styles.coverPreview} />
                <button
                  type="button"
                  onClick={() => setCoverImage('')}
                  style={{
                    position: 'absolute', top: 4, right: 4,
                    background: 'rgba(0,0,0,0.6)', color: '#fff',
                    border: 'none', borderRadius: '50%', width: 24, height: 24,
                    cursor: 'pointer', fontSize: '0.75rem', lineHeight: '24px'
                  }}
                >✕</button>
              </div>
            )}
          </div>

          <div className="card" style={{padding: 'var(--space-5)'}}>
            <h3 className={styles.sideTitle}>Tags</h3>
            <div className={styles.tagsList}>
              {tags.map(tag => (
                <button
                  key={tag.id}
                  type="button"
                  onClick={() => toggleTag(tag.id)}
                  className={`badge badge-tag ${selectedTags.includes(tag.id) ? 'active' : ''}`}
                >
                  {tag.name}
                </button>
              ))}
              {tags.length === 0 && <span className="text-muted text-sm">No tags found</span>}
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  )
}
