import { ApiError } from './http'

/**
 * Mensagens em português para os códigos do Identity (ex.: DuplicateUserName) e para os erros de
 * validação de campos da API (chave "UserName"). As chaves são comparadas em minúsculas.
 */
const KNOWN_ERRORS: Record<string, string> = {
  duplicateusername: 'Esse username já está em uso.',
  invalidusername: 'Username inválido: use só letras sem acento, números e - . _ @ +',
  passwordtooshort: 'A senha precisa ter pelo menos 8 caracteres.',
  passwordmismatch: 'Senha atual incorreta.',
  username: 'O username precisa ter entre 3 e 30 caracteres.',
}

/** Códigos de erro devolvidos pela API (em minúsculas), para ligar cada erro ao campo certo. */
export function errorCodes(error: unknown): string[] {
  return error instanceof ApiError ? Object.keys(error.errors).map((code) => code.toLowerCase()) : []
}

/** A melhor mensagem de um erro para mostrar ao usuário. */
export function errorMessage(error: unknown): string {
  if (!(error instanceof ApiError)) return 'Algo deu errado. Tente de novo.'
  for (const code of errorCodes(error)) {
    const known = KNOWN_ERRORS[code]
    if (known) return known
  }
  return error.message
}

export function isApiError(error: unknown, status: number): error is ApiError {
  return error instanceof ApiError && error.status === status
}
