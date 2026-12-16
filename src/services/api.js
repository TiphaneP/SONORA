const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080'

export async function apiRequest(path, options = {}) {
  const { headers = {}, ...config } = options

  let response
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...config,
      headers: {
        'Content-Type': 'application/json',
        ...headers,
      },
    })
  } catch {
    throw new Error(
      `Não foi possível conectar à API em ${API_URL}. Verifique se o backend Java está em execução e se a URL está correta.`
    )
  }

  if (response.status === 204) return null

  const contentType = response.headers.get('content-type') || ''
  const data = contentType.includes('application/json')
    ? await response.json()
    : await response.text()

  if (!response.ok) {
    const message =
      (typeof data === 'object' && (data.message || data.mensagem || data.error)) ||
      (typeof data === 'string' && data) ||
      `Erro na requisição (${response.status})`

    throw new Error(message)
  }

  return data
}

export { API_URL }
