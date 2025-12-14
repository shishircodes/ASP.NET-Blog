import { Outlet, createFileRoute, redirect } from '@tanstack/react-router'
import { useAuthStore } from '@/store/authStore'
import { refreshAccessToken } from '@/api/axiosInstance'

export const Route = createFileRoute('/dashboard')({
  beforeLoad: async () => {
    const isAuthenticated = useAuthStore.getState().isAuthenticated

    if(!isAuthenticated){
      //Try to get new AccessToken using stored RefreshToken 
      await refreshAccessToken()
    }

    if (!isAuthenticated) {
      throw redirect({ to: '/login' })
    }
  },
  component: DashboardLayout,
})

function DashboardLayout() {
  return (
    <div>
      {/* optional sidebar / header here */}
      <Outlet />
    </div>
  )
}
