import type {
  AlertBo,
  AnalysisResponse,
  Article,
  ArticlesResponse,
  CryptoBo,
  Metrics,
  CryptoDayInfo,
} from '@/types/api'

import { instance } from '@/axios/instance'

export const api = {
  async getArticles(
    page = 0,
    size = 20,
    sort: string[] = ['publishedAt'],
    source?: string
  ): Promise<ArticlesResponse> {
    const params = new URLSearchParams({
      page: String(page),
      size: String(size),
      sort: sort.join(','),
      forceFirstAndLastRels: 'true'
    })

    if (source && source !== 'all') {
      params.append('source', source)
    }

    const response = await instance.get<ArticlesResponse>(`/articles?${params.toString()}`)
    return response.data
  },

  async getAnalysisByArticleId(
    articleId: string,
    page = 0,
    size = 20,
    sort: string[] = ['timestamp']
  ): Promise<AnalysisResponse> {
    const sortParam = encodeURIComponent(JSON.stringify(sort))
    const response = await instance.get<AnalysisResponse>(
      `/analysis/paginate/${articleId}?page=${String(page)}&size=${String(size)}&sort=${sortParam}&forceFirstAndLastRels=true`
    )
    return response.data
  },

  async getMetrics(): Promise<Metrics> {
    const response = await instance.get<Metrics>('/metrics')
    return response.data
  },

  async getLatestAlerts(limit = 3): Promise<AlertBo[]> {
    try {
      const response = await instance.get<{ _embedded: { alertBoList: AlertBo[] } }>(
        `/alerts?page=0&size=${String(limit)}&sort=timestamp,desc`
      )
      return response.data._embedded.alertBoList
    } catch {
      return []
    }
  },

  async getLatestArticles(limit = 3): Promise<Article[]> {
    try {
      const response = await this.getArticles(0, limit, ['publishedAt,desc'])
      return response._embedded.articleBoList
    } catch {
      return []
    }
  },

  async getCryptoInfo(symbol: string): Promise<CryptoBo> {
    const response = await instance.get<CryptoBo>(
      `/crypto/latest-info?symbol=${encodeURIComponent(symbol)}`
    )
    return response.data
  },

  async getAllCryptos(): Promise<string[]> {
    const response = await instance.get<string[]>('/crypto/all-symbols')
    return response.data
  },

  async getCryptoDayInfo(symbol: string): Promise<CryptoDayInfo> {
    const response = await instance.get<CryptoDayInfo>(
      `/crypto/crypto-day-info?symbol=${encodeURIComponent(symbol)}`
    )
    return response.data
  }
}

export default api
