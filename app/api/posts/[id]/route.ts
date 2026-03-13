import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const post = await prisma.post.findFirst({
    where: { OR: [{ id }, { slug: id }] },
    include: {
      author: { select: { name: true } },
      tags: { include: { tag: true } },
    },
  })

  if (!post) {
    return NextResponse.json({ error: 'Post not found' }, { status: 404 })
  }

  if (post.status === 'PUBLISHED') {
    await prisma.post.update({
      where: { id: post.id },
      data: { views: { increment: 1 } },
    })
  }

  return NextResponse.json(post)
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const session = await getServerSession(authOptions)
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  // Ownership check
  const existing = await prisma.post.findUnique({ where: { id }, select: { authorId: true } })
  if (!existing) return NextResponse.json({ error: 'Post not found' }, { status: 404 })
  const userId = (session.user as { id?: string }).id
  if (existing.authorId !== userId) {
    return NextResponse.json({ error: 'Forbidden — you do not own this post' }, { status: 403 })
  }

  try {
    const body = await request.json()
    const { title, content, excerpt, coverImage, status, tagIds } = body

    // Delete old tag relations first
    await prisma.tagsOnPosts.deleteMany({ where: { postId: id } })

    const post = await prisma.post.update({
      where: { id },
      data: {
        title,
        content,
        excerpt,
        coverImage: coverImage || null,
        status,
        tags: tagIds?.length
          ? { createMany: { data: tagIds.map((tagId: string) => ({ tagId })) } }
          : undefined,
      },
      include: {
        author: { select: { name: true } },
        tags: { include: { tag: true } },
      },
    })

    return NextResponse.json(post)
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown error'
    console.error('[PUT /api/posts/:id] Error:', message)
    return NextResponse.json({ error: 'Internal server error', details: message }, { status: 500 })
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const session = await getServerSession(authOptions)
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  // Ownership check
  const existing = await prisma.post.findUnique({ where: { id }, select: { authorId: true } })
  if (!existing) return NextResponse.json({ error: 'Post not found' }, { status: 404 })
  const userId = (session.user as { id?: string }).id
  if (existing.authorId !== userId) {
    return NextResponse.json({ error: 'Forbidden — you do not own this post' }, { status: 403 })
  }

  await prisma.post.delete({ where: { id } })
  return NextResponse.json({ message: 'Post deleted successfully' })
}
