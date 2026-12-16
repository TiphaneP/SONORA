import { apiRequest } from './api'

export const artistaService = {
  listar: (nome) => {
    const query = nome ? `?nome=${encodeURIComponent(nome)}` : ''
    return apiRequest(`/api/artistas${query}`)
  },

  cadastrarSolo: (dados) =>
    apiRequest('/api/artistas/solo', {
      method: 'POST',
      body: JSON.stringify(dados),
    }),

  cadastrarBanda: (dados) =>
    apiRequest('/api/artistas/banda', {
      method: 'POST',
      body: JSON.stringify(dados),
    }),

  atualizarStatusBanda: (id, status) =>
    apiRequest(`/api/artistas/banda/${id}/status?status=${encodeURIComponent(status)}`, {
      method: 'PATCH',
    }),
}
