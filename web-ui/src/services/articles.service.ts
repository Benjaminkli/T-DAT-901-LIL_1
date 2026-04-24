import { instance } from '@/axios/instance'
import type { ArticlesResponse, Article } from '@/types/api'

export const articlesService = {
  /**
   * Get paginated articles (authenticated users)
   */
  async getArticles(
    page = 0,
    size = 20,
    sort: string[] = ['publishedAt,desc'],
    source?: string,
    search?: string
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

    if (search && search.trim()) {
      params.append('search', search.trim())
    }

    const response = await instance.get<ArticlesResponse>(`/articles?${params}`)
    return response.data
  },

  /**
   * Get preview articles (unauthenticated users - last 3 articles)
   */
  async getPreviewArticles(): Promise<Article[]> {
    const response = await instance.get<Article[]>('/preview/articles')
    return response.data
  },

  /**
   * Get article by ID
   */
  async getArticleById(articleId: string): Promise<Article> {
    const response = await instance.get<Article>(`/articles/${articleId}`)
    return response.data
  },

  /**
   * Get latest articles
   */
  async getLatestArticles(limit = 3): Promise<Article[]> {
    try {
      const response = await this.getArticles(0, limit, ['publishedAt,desc'])
      return response._embedded.articleBoList
    } catch {
      return []
    }
  }
}
