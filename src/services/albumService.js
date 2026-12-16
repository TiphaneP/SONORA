import { apiRequest } from './api'

export const albumService = {
  listar: () => apiRequest('/api/albuns'),

  listarPorGenero: (genero) =>
    apiRequest(`/api/albuns/genero/${encodeURIComponent(genero)}`),

  listarGeneros: () => apiRequest('/api/albuns/generos'),

  cadastrar: (dados) =>
    apiRequest('/api/albuns', {
      method: 'POST',
      body: JSON.stringify(dados),
    }),

  excluirDuplicidade: (id, adminId) =>
    apiRequest(`/api/albuns/${id}?adminId=${encodeURIComponent(adminId)}`, {
      method: 'DELETE',
    }),
}
