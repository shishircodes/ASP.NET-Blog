// src/routes/index.tsx
import { createFileRoute, Link } from '@tanstack/react-router'
import { queryOptions, useSuspenseQuery } from '@tanstack/react-query'
import {
  getPublicPosts,
} from '@/api/publicPosts'

export const publicPostsQuery = queryOptions({
  queryKey: ['public-posts'],
  queryFn: getPublicPosts,
})

export const Route = createFileRoute('/')({
  loader: ({ context: { queryClient } }) => queryClient.ensureQueryData(publicPostsQuery),
  component: HomePage,
})

function HomePage() {
  const { data } = useSuspenseQuery(publicPostsQuery)

  return (
  <div className="min-h-screen bg-white text-slate-900">
    {/* Top bar */}
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
        <Link to="/" className="text-lg font-semibold tracking-tight">
          shishir.
        </Link>

        <nav className="flex items-center gap-4 text-sm text-slate-700">
          <Link to="/" className="hover:text-black">Home</Link>
          <Link to="/login" className="hover:text-black">Login</Link>
        </nav>
      </div>
    </header>

    <main className="mx-auto max-w-5xl px-4 py-10">
      {/* Hero */}
      <section className="mb-10 border-b border-slate-200 pb-8">
        <p className="mb-2 text-xs font-medium uppercase tracking-[0.2em] text-slate-500">
          Personal blog
        </p>

        <h1 className="mb-3 text-3xl font-semibold tracking-tight sm:text-4xl">
          Notes on building software and side projects.
        </h1>

        <p className="max-w-2xl text-sm text-slate-600 sm:text-base">
          A minimal space for posts, experiments, and thoughts – just things I&apos;m actually working on.
        </p>
      </section>

      {/* Posts list */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-medium uppercase tracking-[0.2em] text-slate-500">
            Latest posts
          </h2>
        </div>

        {(!data || data.length === 0) && (
          <p className="text-sm text-slate-500">
            No posts yet. Once you publish from the dashboard, they&apos;ll
            show up here.
          </p>
        )}

        <ul className="space-y-5">
          {data.map((post) => (
            <li
              key={post.id}
              className="rounded-lg border border-slate-200 bg-white p-4 transition hover:bg-slate-50"
            >
              <Link
                to="/blog/$slug"
                params={{ slug: post.slug }}
                className="block"
              >
                <div className="mb-1 flex items-center gap-2 text-xs text-slate-500">
                  <span>
                    {new Date(post.createdAt).toLocaleDateString(undefined, {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                    })}
                  </span>
                </div>

                <h3 className="mb-1 text-lg font-semibold tracking-tight text-slate-900">
                  {post.title}
                </h3>

                <p className="text-xs text-slate-500">Click to read this post.</p>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </main>

    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-5xl px-4 py-4 text-xs text-slate-500">
        © {new Date().getFullYear()} myblog.
      </div>
    </footer>
  </div>
)

}
