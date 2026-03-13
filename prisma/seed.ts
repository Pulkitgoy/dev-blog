import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Seeding database...')

  // Create admin user
  const hashedPassword = await bcrypt.hash('admin123', 12)
  const admin = await prisma.user.upsert({
    where: { email: 'admin@blog.com' },
    update: {},
    create: {
      email: 'admin@blog.com',
      password: hashedPassword,
      name: 'Admin User',
      role: 'ADMIN',
    },
  })

  console.log('✅ Admin user created:', admin.email)

  // Create tags
  const tags = await Promise.all([
    prisma.tag.upsert({ where: { slug: 'technology' }, update: {}, create: { name: 'Technology', slug: 'technology' } }),
    prisma.tag.upsert({ where: { slug: 'programming' }, update: {}, create: { name: 'Programming', slug: 'programming' } }),
    prisma.tag.upsert({ where: { slug: 'web-dev' }, update: {}, create: { name: 'Web Dev', slug: 'web-dev' } }),
    prisma.tag.upsert({ where: { slug: 'design' }, update: {}, create: { name: 'Design', slug: 'design' } }),
    prisma.tag.upsert({ where: { slug: 'tutorial' }, update: {}, create: { name: 'Tutorial', slug: 'tutorial' } }),
  ])

  console.log('✅ Tags created')

  // Create sample posts
  const postsData = [
    {
      title: 'Getting Started with Next.js 14',
      slug: 'getting-started-nextjs-14',
      excerpt: 'Next.js 14 brings powerful new features including the App Router, Server Components, and improved performance. Let\'s dive in.',
      content: `<h2>Introduction</h2><p>Next.js 14 is a major release that introduces several groundbreaking features. The App Router, introduced in Next.js 13, is now stable and recommended for all new projects.</p><h2>Key Features</h2><ul><li><strong>App Router</strong>: A new file-system based router built on React Server Components</li><li><strong>Server Actions</strong>: Mutate data without creating API routes</li><li><strong>Turbopack</strong>: Rust-based bundler for lightning-fast development</li><li><strong>Partial Prerendering</strong>: Combine static and dynamic content seamlessly</li></ul><h2>Getting Started</h2><p>Create a new Next.js project by running: <code>npx create-next-app@latest my-app</code></p><p>This will walk you through setting up TypeScript, ESLint, and the App Router.</p><h2>Conclusion</h2><p>Next.js 14 represents a significant evolution in the React ecosystem. Whether you're building a simple blog or a complex web application, Next.js 14 has the tools you need.</p>`,
      coverImage: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800&q=80',
      status: 'PUBLISHED',
      tagIds: [tags[0].id, tags[2].id, tags[4].id],
    },
    {
      title: 'Mastering TypeScript: Advanced Patterns',
      slug: 'mastering-typescript-advanced-patterns',
      excerpt: 'Take your TypeScript skills to the next level with generics, utility types, decorators, and advanced type manipulation.',
      content: `<h2>Why Advanced TypeScript?</h2><p>TypeScript's type system is one of the most expressive in any programming language. Beyond basic types, TypeScript offers powerful tools for modeling complex domain logic.</p><h2>Generics</h2><p>Generics allow you to create reusable components that work with a variety of types. Think of them as type-level functions.</p><pre><code>function identity&lt;T&gt;(arg: T): T {
  return arg;
}</code></pre><h2>Utility Types</h2><p>TypeScript provides several utility types that help you transform types:</p><ul><li><strong>Partial&lt;T&gt;</strong>: Makes all properties optional</li><li><strong>Required&lt;T&gt;</strong>: Makes all properties required</li><li><strong>Pick&lt;T, K&gt;</strong>: Picks a set of properties</li><li><strong>Omit&lt;T, K&gt;</strong>: Omits a set of properties</li></ul><h2>Template Literal Types</h2><p>One of the most exciting features, template literal types allow you to build string types programatically.</p><h2>Conclusion</h2><p>Mastering TypeScript's advanced features will make your code more robust, maintainable, and self-documenting.</p>`,
      coverImage: 'https://images.unsplash.com/photo-1516116216624-53e697fedbea?w=800&q=80',
      status: 'PUBLISHED',
      tagIds: [tags[1].id, tags[4].id],
    },
    {
      title: 'The Art of UI Design: Principles for Developers',
      slug: 'art-of-ui-design-principles',
      excerpt: 'Good UI design isn\'t magic — it follows clear principles. Learn how to apply visual hierarchy, spacing, and color theory in your projects.',
      content: `<h2>Design is Not Optional</h2><p>As a developer, you might think design is "someone else's job." But understanding design principles will dramatically improve your projects — whether you're working solo or collaborating with designers.</p><h2>Visual Hierarchy</h2><p>Visual hierarchy guides the user's eye through your interface. Achieve it through size, weight, and contrast. The most important element should be the most visually prominent.</p><h2>The 8-Point Grid</h2><p>Use multiples of 8 for all spacing and sizing. This creates visual consistency and makes your layouts feel intentional: 8px, 16px, 24px, 32px, 48px, 64px.</p><h2>Color Theory</h2><p>Limit your palette. A primary color, a secondary/accent color, and neutral grays are usually enough. Use color to convey meaning, not just decoration.</p><h2>Typography</h2><p>Choose two fonts maximum: one for headings, one for body. Maintain a clear type scale. Ensure sufficient line height (1.5-1.6) for readability.</p><h2>Conclusion</h2><p>These principles are the foundation of great UI. Apply them consistently and your interfaces will look professional and feel intuitive.</p>`,
      coverImage: 'https://images.unsplash.com/photo-1561070791-2526d30994b5?w=800&q=80',
      status: 'PUBLISHED',
      tagIds: [tags[3].id],
    },
    {
      title: 'Building REST APIs with Node.js and Express',
      slug: 'building-rest-apis-nodejs-express',
      excerpt: 'A comprehensive guide to building production-ready REST APIs using Node.js, Express, and best practices for authentication and error handling.',
      content: `<h2>Why Express?</h2><p>Express is the most popular Node.js framework for building web APIs. Its minimalist approach gives you the flexibility to structure your application as you see fit.</p><h2>Project Setup</h2><p>Start by initializing your project and installing Express: <code>npm init -y && npm install express</code></p><h2>Routing</h2><p>Express uses a chainable routing API. Organize your routes into separate files for maintainability.</p><h2>Middleware</h2><p>Middleware functions are the backbone of Express. They execute in order and can transform requests, add headers, handle errors, and more.</p><h2>Error Handling</h2><p>Always implement a global error handler as your last middleware. It catches any errors thrown in your route handlers.</p><h2>Authentication</h2><p>Use JWT tokens for stateless authentication. Store only the user ID in the token and fetch user data from the database as needed.</p>`,
      coverImage: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=800&q=80',
      status: 'PUBLISHED',
      tagIds: [tags[1].id, tags[2].id, tags[4].id],
    },
    {
      title: 'Introduction to Database Design',
      slug: 'introduction-to-database-design',
      excerpt: 'Learn the fundamentals of relational database design, from entity-relationship diagrams to normalization and indexing strategies.',
      content: `<h2>Why Database Design Matters</h2><p>A well-designed database is the foundation of any scalable application. Poor database design leads to data inconsistencies, performance issues, and difficult migrations down the road.</p><h2>Entity-Relationship Diagrams</h2><p>Before writing any SQL, model your data as entities and relationships. Identify your main entities (users, posts, orders) and how they relate to each other (one-to-many, many-to-many).</p><h2>Normalization</h2><p>Normalization reduces data redundancy. The three normal forms (1NF, 2NF, 3NF) ensure your data is stored efficiently without duplication.</p><h2>Indexes</h2><p>Indexes speed up read queries at the cost of slightly slower writes. Index columns you frequently filter, sort, or join on. Avoid over-indexing.</p><h2>Conclusion</h2><p>Take the time to design your database carefully upfront. It will save you from painful refactors later.</p>`,
      coverImage: 'https://images.unsplash.com/photo-1544383835-bda2bc66a55d?w=800&q=80',
      status: 'PUBLISHED',
      tagIds: [tags[0].id, tags[1].id],
    },
  ]

  for (const postData of postsData) {
    const { tagIds, ...rest } = postData
    await prisma.post.upsert({
      where: { slug: rest.slug },
      update: {},
      create: {
        ...rest,
        authorId: admin.id,
        tags: {
          create: tagIds.map((tagId) => ({ tagId })),
        },
      },
    })
  }

  console.log('✅ Sample posts created')
  console.log('🎉 Seeding complete!')
  console.log('')
  console.log('Admin credentials:')
  console.log('  Email: admin@blog.com')
  console.log('  Password: admin123')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
