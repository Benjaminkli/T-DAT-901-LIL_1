// Mock implementation of the API service
export const api = {
  getArticles: jest.fn(),
  getAnalysisByArticleId: jest.fn(),
  getMetrics: jest.fn(),
  getLatestAlerts: jest.fn(),
  getLatestArticles: jest.fn(),
  getCryptoInfo: jest.fn(),
  getAllCryptos: jest.fn()
}

export default api
