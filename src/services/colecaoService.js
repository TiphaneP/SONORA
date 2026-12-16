import { apiRequest } from './api'

export const colecaoService = {
  criar: (dados) =>
    apiRequest('/api/colecoes', {
      method: 'POST',
      body: JSON.stringify(dados),
    }),

  atualizar: (id, dados) =>
    apiRequest(`/api/colecoes/${id}`, {
      method: 'PUT',
      body: JSON.stringify(dados),
    }),

  adicionarAlbum: (dados) =>
    apiRequest('/api/colecoes/albuns', {
      method: 'POST',
      body: JSON.stringify(dados),
    }),

  removerAlbum: (colecaoId, albumId) =>
    apiRequest(`/api/colecoes/${colecaoId}/albuns/${albumId}`, {
      method: 'DELETE',
    }),

  listarDoUsuario: (usuarioId) =>
    apiRequest(`/api/colecoes/usuario/${usuarioId}`),

  listarPublicasDoUsuario: (usuarioId) =>
    apiRequest(`/api/colecoes/usuario/${usuarioId}/publicas`),

  listarAlbuns: (colecaoId) =>
    apiRequest(`/api/colecoes/${colecaoId}/albuns`),
}
