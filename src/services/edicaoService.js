import { apiRequest } from './api'

export const edicaoService = {
  cadastrar: (dados) =>
    apiRequest('/api/edicoes', {
      method: 'POST',
      body: JSON.stringify(dados),
    }),

  listarPorAlbum: (albumId) =>
    apiRequest(`/api/edicoes/album/${albumId}`),
}
