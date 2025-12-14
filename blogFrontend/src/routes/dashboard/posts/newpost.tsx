import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useMutation } from '@tanstack/react-query'
import { createPost, type CreatePostInput, type CreatePostResponse } from '@/api/posts'
import { PostForm } from '@/components/post-form'

export const Route = createFileRoute('/dashboard/posts/newpost')({
    component: NewPost
})

function NewPost(){
    const navigate = useNavigate()
  // const setAuth = useAuthStore((s) => s.setAuth)

  const createPostMutation = useMutation< CreatePostResponse, Error, CreatePostInput>({
    mutationFn: createPost,
    onSuccess: async () => {
    
      await navigate({ to: '/dashboard/posts' })
    },
  })

  const handleCreatePost = (values: CreatePostInput) => {
    createPostMutation.mutate(values)
  }
    return(
        <div className="max-w-6xl mx-auto mt-10 p-5">
                  <PostForm
                    mode='create'
                    initialValues={{
                      title: '',
                      slug:'',
                      content:'',
                      isPublished: false
                    }}
                    isLoading={createPostMutation.isPending}
                    errorMessage={
                      createPostMutation.isError
                        ? createPostMutation.error.message || 'Invalid request'
                        : ''
                    }
                    onSubmit={handleCreatePost}
                  
                  />
                </div>
    )
}