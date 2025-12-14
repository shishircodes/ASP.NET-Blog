import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { queryOptions, useSuspenseQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { editPostbyId, getPostById, type CreatePostInput } from '@/api/posts'
import { PostForm } from '@/components/post-form'

export const postByIdQuery = (id : string) =>
  queryOptions({
    queryKey: ['post', id],
    queryFn: async () => getPostById(id),
  })

export const Route = createFileRoute('/dashboard/posts/$id/edit')({
    loader: async ({ params, context: { queryClient } }) => {
    const id = params.id
    return queryClient.ensureQueryData(postByIdQuery(id))
    },

    component: EditPost,
  
})



function EditPost() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { id } = Route.useParams()


  const { data } = useSuspenseQuery(postByIdQuery(id))

  // const setAuth = useAuthStore((s) => s.setAuth)

  const updateMutation = useMutation({
    mutationFn: (values: CreatePostInput) => editPostbyId(values, id),
    onSuccess: async () => {
      // invalidate queries so list & detail refresh
        queryClient.invalidateQueries({ queryKey: ['posts'] })
        queryClient.invalidateQueries({ queryKey: ['post', id] })

      // navigate back to post list
      navigate({ to: '/dashboard/posts' })
    },
  })

  const handleEditPost = (values: CreatePostInput) => {
    updateMutation.mutate(values)
  }

  return (
    <div className="max-w-6xl mx-auto mt-10 p-5">
        <PostForm
        mode="edit"
        initialValues={{
            title: data.title,
            content: data.content,
            isPublished: data.isPublished,
        }}
        isLoading={updateMutation.isPending}
                errorMessage={
                      updateMutation.isError
                        ? updateMutation.error.message || 'Invalid request'
                        : ''
                    }
        onSubmit={handleEditPost}
        />
    </div>
  )
}
