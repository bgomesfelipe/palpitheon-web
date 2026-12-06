/** Erro de uma chamada à API, já com uma mensagem pronta para mostrar na tela. */
export class ApiError extends Error {
  readonly status: number
  /** Erros de validação (ValidationProblemDetails.errors), por campo ou por código do Identity. */
  readonly errors: Record<string, string[]>

  constructor(status: number, message: string, errors: Record<string, string[]> = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.errors = errors
  }
}

export interface RequestOptions {
  /** Não avisa o app sobre 401 (no /me inicial e no login, 401 é resposta esperada). */
  allowUnauthorized?: boolean
}

interface ProblemDetails {
  detail?: string
  errors?: Record<string, string[]>
}

let unauthorizedHandler: (() => void) | null = null

/** Chamado quando a API responde 401: sessão expirada ou usuário removido pelo admin. */
export function setUnauthorizedHandler(handler: () => void) {
  unauthorizedHandler = handler
}

function fallbackMessage(status: number): string {
  switch (status) {
    case 0:
      return 'Não foi possível falar com o servidor. Verifique sua conexão.'
    case 401:
      return 'Sua sessão expirou. Entre de novo.'
    case 403:
      return 'Você não tem acesso a isso.'
    case 404:
      return 'Não encontrado.'
    default:
      return status >= 500
        ? 'O servidor teve um problema. Tente de novo em instantes.'
        : 'Não foi possível concluir a ação.'
  }
}

async function toApiError(response: Response): Promise<ApiError> {
  let problem: ProblemDetails = {}
  try {
    problem = (await response.json()) as ProblemDetails
  } catch {
    // Corpo vazio ou que não é JSON: fica a mensagem padrão do status.
  }
  // O "title" do ProblemDetails vem em inglês; o "detail" da API já vem em português.
  return new ApiError(response.status, problem.detail ?? fallbackMessage(response.status), problem.errors ?? {})
}

async function request<T>(method: string, url: string, body?: unknown, options: RequestOptions = {}): Promise<T> {
  const headers: Record<string, string> = { Accept: 'application/json' }
  if (body !== undefined) headers['Content-Type'] = 'application/json'

  let response: Response
  try {
    response = await fetch(url, {
      method,
      headers,
      credentials: 'same-origin',
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch {
    throw new ApiError(0, fallbackMessage(0))
  }

  if (response.status === 401 && !options.allowUnauthorized) unauthorizedHandler?.()
  if (!response.ok) throw await toApiError(response)
  if (response.status === 204) return undefined as T
  return (await response.json()) as T
}

export const http = {
  get: <T>(url: string, options?: RequestOptions) => request<T>('GET', url, undefined, options),
  post: <T = void>(url: string, body?: unknown, options?: RequestOptions) => request<T>('POST', url, body, options),
  put: <T = void>(url: string, body?: unknown, options?: RequestOptions) => request<T>('PUT', url, body, options),
  delete: <T = void>(url: string, options?: RequestOptions) => request<T>('DELETE', url, undefined, options),
}
