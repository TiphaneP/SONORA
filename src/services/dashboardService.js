import { apiRequest } from './api'

export const dashboardService = {
  obterEstatisticas: () => apiRequest('/api/dashboard'),
}
