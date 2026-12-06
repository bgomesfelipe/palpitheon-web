// Validação no cliente espelhando a API (o Identity continua sendo quem decide).

/** Caracteres que o Identity aceita no username por padrão. */
const USERNAME_PATTERN = /^[A-Za-z0-9._@+-]+$/

export const USERNAME_MAX_LENGTH = 30
export const PASSWORD_MIN_LENGTH = 8

export function validateUserName(value: string): string | null {
  const name = value.trim()
  if (!name) return 'Informe o username.'
  if (name.length < 3 || name.length > USERNAME_MAX_LENGTH) return 'O username precisa ter entre 3 e 30 caracteres.'
  if (!USERNAME_PATTERN.test(name)) return 'Use só letras sem acento, números e - . _ @ +'
  return null
}

export function validateNewPassword(value: string): string | null {
  if (!value) return 'Informe a senha.'
  if (value.length < PASSWORD_MIN_LENGTH) return `A senha precisa ter pelo menos ${PASSWORD_MIN_LENGTH} caracteres.`
  return null
}

/** Só aceita caminhos internos no ?redirect= do login, para não mandar ninguém para outro site. */
export function safeRedirect(value: unknown): string {
  if (typeof value !== 'string') return '/'
  return value.startsWith('/') && !value.startsWith('//') && !value.startsWith('/\\') ? value : '/'
}
