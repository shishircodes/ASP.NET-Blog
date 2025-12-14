import { Button } from '@/components/ui/button'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
export const Route = createFileRoute('/dashboard/')({
  component: Dashboard,
})

function Dashboard(){
  const navigate = useNavigate()
    return(
        <div >
          This is Dashboard
          <br/>
          <Button className="cursor-pointer" onClick={() => navigate({to:'/dashboard/posts'})}> Posts Page</Button>
        </div>
    )
}