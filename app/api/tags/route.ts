import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'
import slugify from 'slugify'

export async function GET() {
  const tags = await prisma.tag.findMany({
    include: {
      posts: { where: { post: { status: 'PUBLISHED' } } },
    },
    orderBy: { name: 'asc' },
  })

  const tagsWithCount = tags.map((tag) => ({
    ...tag,
    postCount: tag.posts.length,
  }))

  return NextResponse.json(tagsWithCount)
}

export async function POST(request: Request) {
  const session = await getServerSession(authOptions)
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await request.json()
  const { name } = body

  if (!name) {
    return NextResponse.json({ error: 'Tag name required' }, { status: 400 })
  }

  const slug = slugify(name, { lower: true, strict: true })

  const tag = await prisma.tag.create({
    data: { name, slug },
  })

  return NextResponse.json(tag, { status: 201 })
}

export async function DELETE(request: Request) {
  const session = await getServerSession(authOptions)
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { searchParams } = new URL(request.url)
  const id = searchParams.get('id')

  if (!id) {
    return NextResponse.json({ error: 'Tag ID required' }, { status: 400 })
  }

  await prisma.tag.delete({ where: { id } })
  return NextResponse.json({ message: 'Tag deleted' })
}
