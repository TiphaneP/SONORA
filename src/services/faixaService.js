import { apiRequest } from './api'

export const faixaService = {
  cadastrar: (dados) =>
    apiRequest('/api/faixas', {
      method: 'POST',
      body: JSON.stringify(dados),
    }),

  listarTracklist: (albumId, numeroEdicao) =>
    apiRequest(`/api/faixas/album/${albumId}/edicao/${numeroEdicao}`),

  obterDuracaoTotal: (albumId, numeroEdicao) =>
    apiRequest(`/api/faixas/album/${albumId}/edicao/${numeroEdicao}/duracao-total`),
}
