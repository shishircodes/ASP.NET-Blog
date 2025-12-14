import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { DataTable } from "@/components/data-table"
import {columns} from "@/components/posts-table-columns"
import { PostList } from "@/api/posts";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";

export const postsQuery = queryOptions({
  queryKey: ['posts'],
  queryFn: PostList,
})

export const Route = createFileRoute("/dashboard/posts/") ({
    loader: ({ context: { queryClient } }) => queryClient.ensureQueryData(postsQuery),
    component: Posts
})



function Posts(){
  const navigate = useNavigate()

  const { data } = useSuspenseQuery(postsQuery)
    return(
        <div className="container mx-auto py-10">
          <Button className="cursor-pointer" onClick={() => navigate({to:'/dashboard/posts/newpost'})}> Create Post</Button>
      <DataTable columns={columns} data={data} />
    </div>
    )
}

