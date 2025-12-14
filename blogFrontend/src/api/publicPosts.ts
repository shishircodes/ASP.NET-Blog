// src/api/publicPosts.ts
import { api } from '@/api/axiosInstance' // ⬅️ change path if your axios instance is elsewhere

export type PublicPostSummary = {
  id: string
  slug: string
  title: string
  createdAt: string
}

export type PublicPostDetail = {
  id: string
  slug: string
  title: string
  content: string
  createdAt: string
}

export async function getPublicPosts(): Promise<PublicPostSummary[]> {
  const res = await api.get<PublicPostSummary[]>(
    '/api/Post/public/list',
  )
  return res.data
}

export async function getPublicPostBySlug(
  slug: string,
): Promise<PublicPostDetail> {
  const res = await api.get<PublicPostDetail>(
    `/api/Post/public/${slug}`,
  )
  return res.data
}
