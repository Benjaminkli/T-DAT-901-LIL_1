import { instance } from '@/axios/instance'
import type { AnalysisResponse, Analysis } from '@/types/api'

export const analysisService = {
  /**
   * Get analysis by article ID (authenticated users)
   */
  async getAnalysisByArticleId(
    articleId: string,
    page = 0,
    size = 20,
    sort: string[] = ['timestamp,desc']
  ): Promise<AnalysisResponse> {
    const params = new URLSearchParams({
      page: String(page),
      size: String(size),
      sort: sort.join(','),
      forceFirstAndLastRels: 'true'
    })

    const response = await instance.get<AnalysisResponse>(
      `/analysis/paginate/${articleId}?${params}`
    )
    return response.data
  },

  /**
   * Get preview analysis for an article (unauthenticated users - last 3)
   */
  async getPreviewAnalysis(articleId: string): Promise<Analysis[]> {
    const response = await instance.get<Analysis[]>(`/preview/${articleId}/analysis`)
    return response.data
  }
}
