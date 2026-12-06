import { http } from './http'
import type { Category, CurrentUser, PicksPage, Ranking, VotingStatus } from './types'

export const authApi = {
  me: () => http.get<CurrentUser>('/api/auth/me', { allowUnauthorized: true }),
  signIn: (userName: string, password: string) =>
    http.post<CurrentUser>('/api/auth/signin', { userName, password }, { allowUnauthorized: true }),
  signUp: (userName: string, password: string) => http.post<CurrentUser>('/api/auth/signup', { userName, password }),
  logout: () => http.post('/api/auth/logout', undefined, { allowUnauthorized: true }),
  changePassword: (currentPassword: string, newPassword: string) =>
    http.post('/api/auth/change-password', { currentPassword, newPassword }),
}

export const votingApi = {
  status: () => http.get<VotingStatus>('/api/voting'),
}

export const categoriesApi = {
  list: () => http.get<Category[]>('/api/categories'),
}

export const picksApi = {
  mine: () => http.get<PicksPage>('/api/picks/me'),
  /** 403 com a votação aberta (RN04); 404 se o usuário não existe ou foi removido. */
  ofUser: (userId: string) => http.get<PicksPage>(`/api/picks/${encodeURIComponent(userId)}`),
  /** Registra ou troca o palpite. 409 com a votação fechada (RN01). */
  set: (categoryId: number, nomineeId: number) => http.put(`/api/picks/${categoryId}`, { nomineeId }),
}

export const rankingApi = {
  get: () => http.get<Ranking>('/api/ranking'),
}
