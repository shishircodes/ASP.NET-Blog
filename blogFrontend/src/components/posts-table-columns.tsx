import { type ColumnDef } from "@tanstack/react-table"
import { Button } from "@/components/ui/button"
import { MoreHorizontal } from "lucide-react"
import { ArrowUpDown } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useMutation, useQueryClient } from "@tanstack/react-query"


import { type PostListResponse } from "@/api/posts"
import { DeletePost } from "@/api/posts"
import { useNavigate } from "@tanstack/react-router"
import { toast } from "sonner"
import { DeleteConfirmationButton } from "@/components/delete-confirmation-button"
import { useState } from "react"
import { CircleCheck, CircleX } from "lucide-react"



export const columns: ColumnDef<PostListResponse>[] = [
    {
        accessorKey: "title",
        header: ({ column }) => {
          return (
            <Button
              variant="ghost"
              onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
            >
              Title
              <ArrowUpDown className="ml-2 h-4 w-4" />
            </Button>
          )
        }, 
    },
    {
        accessorKey: "isPublished",
        header: "Published",
        cell:({row}) => {
          if (row.getValue("isPublished")){
            return <CircleCheck />
          }
          return <CircleX />
        }
    },
    {
        accessorKey: "createdAt",
        header:"Created At",
        cell: ({ row }) => {
            const value = row.getValue("createdAt") as string
            const date = new Date(value)
            return <span>{date.toLocaleDateString()}</span>
        },
    },
    {
    id: "actions",
    cell: ({ row }) => {
      const post = row.original

      const queryClient = useQueryClient()

const postDeleteMutation = useMutation({
  mutationFn: (id: string) => DeletePost(id),
  onSuccess: () => {
    // invalidate the posts list
    queryClient.invalidateQueries({ queryKey: ['posts'] })
    toast.success('Post deleted Successfully')
  },
  onError: (error) => {
    console.error("Delete failed", error)
  },
})

const navigate = useNavigate()

const [openDialog, setOpenDialog] = useState(false)
 
      return (
        <>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-8 w-8 p-0">
                <span className="sr-only">Open menu</span>
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Actions</DropdownMenuLabel>
              <DropdownMenuItem
                onClick={() => navigator.clipboard.writeText(post.id)}
                className="cursor-pointer"
              >
                Copy post ID
              </DropdownMenuItem>
              <DropdownMenuItem onClick={()=> navigate({
                to:'/dashboard/posts/$id/edit',
                params: {id: post.id.toString()}
                })}
                className="cursor-pointer"
              >
                Edit Post
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem  className="cursor-pointer" onSelect={() => setOpenDialog(true)}>Delete Post</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <DeleteConfirmationButton open={openDialog} onOpenChange={setOpenDialog} description={`This will permanently delete “${post.title}”.`} onConfirm={ () => postDeleteMutation.mutate(post.id)}/>
        </>
      )
    },
  },
]