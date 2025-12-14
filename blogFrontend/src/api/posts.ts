export type CreatePostInput = {
  title: string
  content: string
  isPublished: boolean
}

export type CreatePostResponse = {
  id: string
  slug: string
  title: string
  content: string
  isPublished: boolean
  createdAt: Date
  authorId: string
}

export type PostListResponse = {
  id: string
  slug: string
  title: string
  isPublished: boolean
  CreatedAt:Date
}

import { api } from '@/api/axiosInstance'

export async function createPost(input: CreatePostInput): Promise<CreatePostResponse> {
  const res = await api.post<CreatePostResponse>('/api/Post', input)
  return res.data
}

export async function editPostbyId(input: CreatePostInput, id: string) {
  const res = await api.put(`/api/Post/${id}`, input)
  return res.data
}

export async function getPostById(id : string) {
  const res = await api.get(`/api/post/${id}`)
  return res.data
}

export async function PostList(): Promise<PostListResponse[]> {
  const res = await api.get<PostListResponse[]>('/api/post/list')
  return res.data
}

export async function DeletePost(id : string) {
  const res = await api.delete(`/api/post/${id}`)
  return res.data
}

