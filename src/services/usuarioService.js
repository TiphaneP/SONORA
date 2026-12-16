import { apiRequest } from './api'

export const usuarioService = {
  cadastrar: (dados) =>
    apiRequest('/api/usuarios', {
      method: 'POST',
      body: JSON.stringify(dados),
    }),

  login: ({ email, senha }) =>
    apiRequest('/api/usuarios/login', {
      method: 'POST',
      body: JSON.stringify({ email, senha }),
    }),

  listarTodos: () => apiRequest('/api/usuarios'),
}
