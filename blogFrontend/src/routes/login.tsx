
import { useMutation } from '@tanstack/react-query'
import { createFileRoute, useNavigate, redirect } from '@tanstack/react-router'
import { loginApi, type LoginInput, type LoginResponse } from '@/api/auth'
import { useAuthStore } from '@/store/authStore'
import { LoginForm } from '@/components/login-form'

export const Route = createFileRoute('/login')({
  beforeLoad: () => {
    const isAuthenticated = useAuthStore.getState().isAuthenticated

    console.log('login page', isAuthenticated)

    if (isAuthenticated) {
      throw redirect({
        to: '/dashboard',
      })
    }
  },
  component: LoginPage,
})

function LoginPage() {
  const navigate = useNavigate()
  const setAuth = useAuthStore((s) => s.setAuth)

  const loginMutation = useMutation<LoginResponse, Error, LoginInput>({
  mutationFn: loginApi,
  onSuccess: async (data) => {
    setAuth(data.accessToken)  // ✅ PASS THE TOKEN STRING

    await navigate({ to: '/dashboard' })
  },
})

  const handleLogin = (values: LoginInput) => {
    loginMutation.mutate(values)
  }



  return (
    <div className="flex min-h-svh w-full items-center justify-center p-6 md:p-10">
      <div className="w-full max-w-sm">
        <LoginForm 
          isLoading={loginMutation.isPending}
          errorMessage={
            loginMutation.isError
              ? loginMutation.error.message || 'Invalid login'
              : ''
          }
          onSubmit={handleLogin}/>
      </div>
    </div>
  )
}
