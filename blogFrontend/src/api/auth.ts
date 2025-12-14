// src/api/auth.ts
import { api } from './axiosInstance'

export type LoginInput = {
  username: string
  password: string
}

export type LoginResponse = {
  accessToken: string
}

export async function loginApi(data: LoginInput): Promise<LoginResponse> {
  const res = await api.post<LoginResponse>('/api/Auth/login', data)
  return res.data
}

// OPTIONAL — only if you have register endpoint
export type RegisterInput = {
  username: string
  password: string
}

export type RegisterResponse = {
  accessToken: string
  refreshToken: string
}

export async function registerApi(
  data: RegisterInput,
): Promise<RegisterResponse> {
  const res = await api.post<RegisterResponse>('/api/Auth/register', data)
  return res.data
}
