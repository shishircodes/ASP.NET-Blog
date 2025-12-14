import { createFileRoute, Link } from '@tanstack/react-router'
import { useQuery, useSuspenseQuery, queryOptions } from '@tanstack/react-query'
import {
  getPublicPostBySlug,
  type PublicPostDetail,
} from '@/api/publicPosts'

export const publicPostBySlugQuery = (slug : string) =>
  queryOptions({
    queryKey: ['public-post', slug],
    queryFn: async () => getPublicPostBySlug(slug),
  })

export const Route = createFileRoute('/blog/$slug')({
  loader: async ({ params, context: { queryClient } }) => {
      const slug = params.slug
      return queryClient.ensureQueryData(publicPostBySlugQuery(slug))
      },
  component: BlogPostPage,
})

function BlogPostPage() {

  const { slug } = Route.useParams()

  const { data } = useSuspenseQuery(publicPostBySlugQuery(slug))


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
      <article className="prose prose-slate max-w-none prose-headings:tracking-tight">
        <p className="mb-2 text-xs font-medium uppercase tracking-[0.2em] text-slate-500">
          Blog
        </p>

        <h1 className="mb-2 text-3xl font-semibold tracking-tight">
          {data.title}
        </h1>

        <div className="mb-6 flex items-center gap-2 text-xs text-slate-500">
          <span>
            {new Date(data.createdAt).toLocaleDateString(undefined, {
              year: "numeric",
              month: "short",
              day: "numeric",
            })}
          </span>
        </div>

        {/* Render HTML content */}
        <div
          className="prose prose-slate max-w-none"
          dangerouslySetInnerHTML={{ __html: data.content }}
        />
      </article>
    </main>

    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-4 text-xs text-slate-500">
        <span>© {new Date().getFullYear()} myblog</span>

        <Link
          to="/"
          className="hover:underline hover:text-black transition"
        >
          ← Back to home
        </Link>
      </div>
    </footer>
  </div>
)

}
