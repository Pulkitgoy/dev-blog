import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'
import slugify from 'slugify'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const tag = searchParams.get('tag')
  const search = searchParams.get('search')
  const page = parseInt(searchParams.get('page') || '1')
  const limit = parseInt(searchParams.get('limit') || '10')
  const includeAll = searchParams.get('all') === 'true'
  const authorId = searchParams.get('authorId')

  const where: Record<string, unknown> = {}
  if (!includeAll) {
    where.status = 'PUBLISHED'
  }
  if (authorId) {
    where.authorId = authorId
  }
  if (tag) {
    where.tags = { some: { tag: { slug: tag } } }
  }
  if (search) {
    where.OR = [
      { title: { contains: search } },
      { excerpt: { contains: search } },
    ]
  }

  const [posts, total] = await Promise.all([
    prisma.post.findMany({
      where,
      include: {
        author: { select: { name: true, email: true } },
        tags: { include: { tag: true } },
      },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.post.count({ where }),
  ])

  return NextResponse.json({ posts, total, page, limit })
}

export async function POST(request: Request) {
  const session = await getServerSession(authOptions)
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const body = await request.json()
    const { title, content, excerpt, coverImage, status, tagIds } = body

    if (!title || !content || !excerpt) {
      return NextResponse.json({ error: 'Title, content and excerpt are required' }, { status: 400 })
    }

    const userId = (session.user as { id?: string }).id
    if (!userId) {
      return NextResponse.json({ error: 'User ID not found in session' }, { status: 401 })
    }

    const baseSlug = slugify(title, { lower: true, strict: true })
    let slug = baseSlug
    let counter = 1
    while (await prisma.post.findUnique({ where: { slug } })) {
      slug = `${baseSlug}-${counter++}`
    }

    const post = await prisma.post.create({
      data: {
        title,
        slug,
        content,
        excerpt,
        coverImage: coverImage || null,
        status: status || 'DRAFT',
        authorId: userId,
        tags: tagIds?.length
          ? { createMany: { data: tagIds.map((tagId: string) => ({ tagId })) } }
          : undefined,
      },
      include: {
        author: { select: { name: true } },
        tags: { include: { tag: true } },
      },
    })

    return NextResponse.json(post, { status: 201 })
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown error'
    console.error('[POST /api/posts] Error:', message)
    return NextResponse.json({ error: 'Internal server error', details: message }, { status: 500 })
  }
}
